"use strict";

// AutoLink: sends each form to the validation server before the page's own code runs.
// Load it AFTER script.js:  <script src="script.js"></script><script src="server-check.js"></script>
(function () {
    // Same host as the page, so a phone on the same Wi-Fi can reach the server too
    const SERVER = `http://${location.hostname || "localhost"}:3000/api/validate/`;
    const TIMEOUT_MS = 3000;

    // Messages for error keys that script.js does not have
    const EXTRA = {
        en: {
            errRole: "Please choose a valid account type.",
            errService: "Please choose a valid service.",
            errArea: "Please enter your area.",
            errDate: "Please choose a valid day.",
            errPrice: "Please enter a price greater than zero.",
            errEta: "Please enter the arrival time in hours (more than zero).",
            errJson: "The data could not be read. Please try again.",
            errNotFound: "Validation service error. Please try again.",
            errServer: "The server had a problem. Please try again.",
            offline: "Server not reachable. Checked on this device only.",
            changed: "The page was updated. Please send again."
        },
        ar: {
            errRole: "اختار نوع حساب صحيح.",
            errService: "اختار خدمة صحيحة.",
            errArea: "اكتب منطقتك.",
            errDate: "اختار يوم صحيح.",
            errPrice: "اكتب سعر أكبر من صفر.",
            errEta: "اكتب وقت الوصول بالساعات (أكتر من صفر).",
            errJson: "تعذّر قراءة البيانات. حاول تاني.",
            errNotFound: "خطأ في خدمة التحقق. حاول تاني.",
            errServer: "حصلت مشكلة في السيرفر. حاول تاني.",
            offline: "السيرفر مش متاح. تم الفحص على جهازك بس.",
            changed: "الصفحة اتحدثت. ابعت تاني."
        }
    };

    // Which endpoint and which data each form sends
    const read = (form, name) => (form.elements[name] ? form.elements[name].value : "");

    function describe(form) {
        if (form.id === "authForm") {
            const registering = !document.querySelector("#nameBox").hidden;
            const data = {
                email: document.querySelector("#email").value.trim().toLowerCase(),
                password: document.querySelector("#pass").value
            };
            if (registering) {
                data.name = document.querySelector("#name").value.trim();
                data.role = document.querySelector("#role").value;
            }
            return { endpoint: registering ? "register" : "login", data };
        }
        if (form.id === "diagForm") {
            return { endpoint: "diagnosis", data: {
                code: document.querySelector("#code").value.trim().toUpperCase(),
                year: document.querySelector("#year").value
            } };
        }
        if (form.id === "reqForm") {
            return { endpoint: "request", data: {
                service: document.querySelector("#svc").value,
                area: document.querySelector("#area").value.trim(),
                date: document.querySelector("#date").value
            } };
        }
        if (form.classList.contains("offer-form")) {
            return { endpoint: "offer", data: { price: read(form, "price"), eta: read(form, "eta") } };
        }
        if (form.classList.contains("pay-form")) {
            return { endpoint: "payment", data: {
                name: read(form, "cname"), number: read(form, "cnum"),
                expiry: read(form, "cexp"), cvv: read(form, "ccvv")
            } };
        }
        return null;
    }

    function text(key) {
        const maxYear = new Date().getFullYear() + 1;
        const msg = TEXT[lang][key] ?? EXTRA[lang][key] ?? key;
        return String(msg).replace("{max}", maxYear);
    }

    function showError(form, key) {
        if (form.id === "authForm") {
            const box = document.querySelector("#msg");
            box.className = "msg err";
            box.textContent = text(key);
        } else if (form.id === "diagForm") {
            const box = document.createElement("p");
            box.className = "msg err";
            box.setAttribute("role", "alert");
            box.textContent = text(key);
            document.querySelector("#out2").replaceChildren(box);
        } else if (form.querySelector(".pay-msg")) {
            const box = form.querySelector(".pay-msg");
            box.className = "pay-msg msg err";
            box.textContent = text(key);
        } else {
            let box = form.querySelector("[data-server-msg]");
            if (!box) {
                box = document.createElement("p");
                box.setAttribute("data-server-msg", "");
                form.appendChild(box);
            }
            box.className = "msg err";
            box.textContent = text(key);
        }
    }

    // Send JSON, receive JSON. Throws if the server cannot be reached in time.
    async function postJson(endpoint, data) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
        try {
            const response = await fetch(SERVER + endpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json", "Accept": "application/json" },
                body: JSON.stringify(data),
                signal: controller.signal
            });
            // A reply that is not valid JSON becomes null and is treated as a server error
            const body = await response.json().catch(() => null);
            return { status: response.status, body };
        } finally {
            clearTimeout(timer);
        }
    }

    // Short message at the bottom of the screen
    function toast(key) {
        const box = document.createElement("div");
        box.className = "toast";
        box.setAttribute("role", "status");
        box.textContent = text(key);
        document.body.appendChild(box);
        setTimeout(() => box.remove(), 4000);
    }

    // Spinner on the button while waiting (not "disabled", so it keeps keyboard focus)
    function setBusy(form, busy) {
        form.setAttribute("aria-busy", String(busy));
        const button = form.querySelector('button[type="submit"], button:not([type])');
        if (button) {
            button.classList.toggle("is-loading", busy);
            button.setAttribute("aria-disabled", String(busy));
        }
    }

    function resubmit(form) {
        passThrough = true;
        try {
            if (form.requestSubmit) form.requestSubmit();
            else form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));   // older Safari
        } finally {
            passThrough = false;
        }
    }

    let passThrough = false;          // true while we re-submit a form the server accepted
    const pending = new WeakSet();    // forms still waiting for a reply

    document.addEventListener("submit", async (event) => {
        if (passThrough) return;

        const form = event.target;
        const info = describe(form);
        if (!info) return;

        // Stop the page's own handler until the server answers
        event.preventDefault();
        event.stopImmediatePropagation();

        if (pending.has(form)) return;   // ignore double clicks
        pending.add(form);
        setBusy(form, true);
        form.querySelectorAll("[data-server-msg]").forEach((box) => box.remove());

        let errorKey = null;
        try {
            const { status, body } = await postJson(info.endpoint, info.data);
            if (status === 400 && body && Array.isArray(body.errors)) errorKey = body.errors[0];
            else if (status !== 200 || !body || body.ok !== true) errorKey = "errServer";
        } catch {
            // Offline or too slow: the page's own checks still run
            console.warn("AutoLink: validation server not reachable, using client-side checks only.");
            toast("offline");
        }

        pending.delete(form);
        setBusy(form, false);

        if (!form.isConnected) return toast("changed");   // redrawn while we waited
        if (errorKey) return showError(form, errorKey);
        resubmit(form);
    }, true);   // capture phase, so this runs before script.js handlers
})();
