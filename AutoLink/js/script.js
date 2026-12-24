
"use strict";

// Older browsers do not have Object.hasOwn
if (!Object.hasOwn) {
    Object.hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
}

// AutoLink main script: texts, login, header and page features

// Texts in English and Arabic

// ---- Database connection (PHP + SQL Server) ----
function dbCall(data) {
    const x = new XMLHttpRequest();
    x.open("POST", "data.php", false); // wait, so data is saved before the page changes
    x.setRequestHeader("Content-Type", "application/json");
    try { x.send(JSON.stringify(data)); return { status: x.status, ...JSON.parse(x.responseText) }; }
    catch (e) { alert("Cannot reach PHP. Start Apache and open http://localhost/AutoLink/"); return { status: 0 }; }
}
let dbSnapshot = new Map();
function dbLoad() {
    const reply = dbCall({ action: "load" });
    if (reply.status === 401) {
        sessionStorage.removeItem("al_user");
        location.replace("index.html");
    }
    if (reply.status !== 200) return false;
    const before = localStorage.getItem("al_db");
    localStorage.setItem("al_db", JSON.stringify(reply.requests));
    localStorage.setItem("al_users", JSON.stringify(reply.users));
    dbSnapshot = new Map(reply.requests.map((r) => [r.id, JSON.stringify(r)]));
    return before !== localStorage.getItem("al_db");
}
function dbSave(requests) {
    const changed = requests.filter((r) => dbSnapshot.get(r.id) !== JSON.stringify(r));
    if (changed.length && dbCall({ action: "save", requests: changed }).status === 200) {
        changed.forEach((r) => dbSnapshot.set(r.id, JSON.stringify(r)));
    } else if (changed.length) {
        alert("Could not save to the database.");
    }
}

const TEXT = {
    en: {

        loading: "Loading…",
        nHome: "Home",
        nDiag: "Diagnosis",
        nProv: "Mechanics",
        nReq: "Request",
        nBook: "Bookings",
        nPay: "Payment",
        nJobs: "Jobs",
        nOut: "Log out",

        loginH: "Welcome to AutoLink",
        loginS: "Log in to fix your car easily.",
        name: "Your name",
        role: "I am a…",
        rOwner: "Car owner",
        rMech: "Mechanic",
        email: "Email",
        pass: "Password",
        signin: "Log in",
        signup: "Create account",
        toReg: "New here? Create an account",
        toLog: "I already have an account",
        errLogin: "Please enter your email and password.",
        errEmail: "Please write a valid email, for example name@example.com.",
        errPass: "Password must be at least 8 characters and include letters, a digit and a special character (e.g. ! @ # $).",
        errBad: "Wrong email or password.",
        errUsed: "This email already has an account.",
        errName: "Please enter your name.",

        hi: "Hello",
        sub: "Tell us what your car shows. We find a mechanic near you.",
        a1: "My car shows a warning",
        a2: "Find a mechanic",
        a3: "Help on the road",
        how: "How it works",
        s1: "Type the code",
        s2: "Mechanics send prices",
        s3: "Choose and book",

        dH: "Check a warning code",
        dS: "Type the code you see on the car screen (example: P0300).",
        make: "Car make",
        model: "Model",
        year: "Year",
        code: "Warning code",
        check: "Check code",
        errCode: "The code must look like P0300 (a letter and 4 characters).",
        errYear: "Please enter a year between 1996 and {max}.",
        mean: "What it may mean",
        causes: "Possible causes",
        none: "This code is not in our demo list yet. Please ask a mechanic.",
        warn: "A code is not a final diagnosis. A mechanic must check your car.",
        askMech: "Ask a mechanic",

        pH: "Mechanics near you",
        pS: "Registered mechanics. Send a request and they reply with their own offer.",
        noMech: "No mechanic accounts yet.",
        jobsDone: "Completed jobs",
        noRating: "No ratings yet",
        all: "All services",
        from: "From",
        egp: "EGP",
        ask: "Request service",

        rH: "Request a mechanic",
        rS: "Tell us about the problem. Mechanics will send you prices.",
        service: "Service",
        mech: "Mechanic",
        any: "Any mechanic",
        area: "Your area",
        desc: "What is the problem?",
        date: "Preferred day",
        today: "Today",
        tomorrow: "Tomorrow",
        getLoc: "📍 Share my location",
        locWait: "Getting your location…",
        locOk: "Location saved.",
        locDenied: "Location permission was denied.",
        locFail: "Could not get your location. Please try again.",
        locNone: "Your browser does not support location.",
        send: "Send request",

        bH: "My bookings",
        bS: "See offers, choose a mechanic, and follow your repair.",
        noReq: "No requests yet.",
        offers: "Offers",
        noOffers: "No offers yet. Mechanics will reply soon.",
        eta: "Arrives in (hours)",
        hrs: "h",
        accept: "Choose this offer",
        rate: "Rate the mechanic",
        thanks: "Thank you!",

        payH: "Payment",
        payS: "Pay for your finished repairs by cash or card.",
        noPay: "No finished repairs to pay for yet.",
        payCash: "Cash",
        payCard: "Card",
        payCashNote: "Pay {amount} EGP in cash directly to the mechanic.",
        payCashBtn: "Confirm cash payment",
        payCashDone: "Cash payment chosen: pay {amount} EGP to the mechanic.",
        cardName: "Name on card",
        cardNum: "Card number",
        cardExp: "Expiry (MM/YY)",
        cardCvv: "CVV",
        payBtn: "Pay {amount} EGP",
        paying: "Processing payment…",
        payDone: "Paid {amount} EGP by {brand} card ending {last4} ✅",
        payDemo: "Demo only: no real money is charged and only the last 4 digits are saved. Test card: 4242 4242 4242 4242.",
        errCardName: "Please enter the name on the card.",
        errCardNum: "The card number is not valid.",
        errCardExp: "The expiry date is not valid, or the card has expired.",
        errCardCvv: "The CVV must be 3 or 4 digits.",
        payPaid: "Paid by card ✅ ({amount} EGP)",
        payCollect: "Collect {amount} EGP in cash from the customer.",
        payWait: "The customer has not paid yet.",

        jH: "Jobs for mechanics",
        jS: "See car problems and send your price.",
        yourPrice: "Your price (EGP)",
        sendOffer: "Send offer",
        offerSent: "Offer sent. Waiting for the customer.",
        noJobs: "No jobs right now.",
        start: "Start repair",
        finish: "Mark as done",
        from2: "Customer",

        sv: ["Engine", "Brakes", "Battery", "Tyres", "Air conditioning"],
        st: ["Waiting for offers", "Mechanic chosen", "Repair in progress", "Completed"]
    },

    ar: {

        loading: "جارٍ التحميل…",
        nHome: "الرئيسية",
        nDiag: "الفحص",
        nProv: "الميكانيكية",
        nReq: "طلب خدمة",
        nBook: "حجوزاتي",
        nPay: "الدفع",
        nJobs: "الشغل",
        nOut: "خروج",

        loginH: "أهلاً بيك في أوتو لينك",
        loginS: "سجّل دخولك وصلّح عربيتك بسهولة.",
        name: "اسمك",
        role: "أنا…",
        rOwner: "صاحب عربية",
        rMech: "ميكانيكي",
        email: "البريد الإلكتروني",
        pass: "كلمة السر",
        signin: "دخول",
        signup: "إنشاء حساب",
        toReg: "جديد؟ اعمل حساب",
        toLog: "عندي حساب بالفعل",
        errLogin: "اكتب البريد وكلمة السر.",
        errEmail: "اكتب بريد صحيح، مثال: name@example.com.",
        errPass: "كلمة السر لازم تكون 8 خانات على الأقل وفيها حروف ورقم ورمز خاص (مثل ! @ # $).",
        errBad: "البريد أو كلمة السر غلط.",
        errUsed: "البريد ده عنده حساب بالفعل.",
        errName: "اكتب اسمك من فضلك.",

        hi: "أهلاً",
        sub: "قولنا إيه اللي ظاهر في العربية، ونلاقيلك ميكانيكي قريب منك.",
        a1: "العربية فيها علامة تحذير",
        a2: "دوّر على ميكانيكي",
        a3: "محتاج مساعدة على الطريق",
        how: "إزاي بيشتغل؟",
        s1: "اكتب الكود",
        s2: "الميكانيكية تبعتلك الأسعار",
        s3: "اختار واحجز",

        dH: "افحص كود التحذير",
        dS: "اكتب الكود اللي ظاهر على شاشة العربية (مثال: P0300).",
        make: "ماركة العربية",
        model: "الموديل",
        year: "سنة الصنع",
        code: "كود التحذير",
        check: "افحص الكود",
        errCode: "الكود لازم يبقى زي P0300 (حرف و4 خانات).",
        errYear: "اكتب سنة بين 1996 و{max}.",
        mean: "ممكن يعني إيه",
        causes: "الأسباب المحتملة",
        none: "الكود ده مش في القائمة التجريبية. اسأل ميكانيكي.",
        warn: "الكود مش تشخيص نهائي. لازم ميكانيكي يفحص العربية.",
        askMech: "اسأل ميكانيكي",

        pH: "ميكانيكية قريبين منك",
        pS: "الميكانيكية المسجلين. ابعت طلب وهيردوا بعرضهم الخاص.",
        noMech: "مفيش حسابات ميكانيكية لسه.",
        jobsDone: "شغل منتهي",
        noRating: "مفيش تقييمات لسه",
        all: "كل الخدمات",
        from: "من",
        egp: "جنيه",
        ask: "اطلب الخدمة",

        rH: "اطلب ميكانيكي",
        rS: "احكيلنا المشكلة والميكانيكية هيبعتولك الأسعار.",
        service: "الخدمة",
        mech: "الميكانيكي",
        any: "أي ميكانيكي",
        area: "منطقتك",
        desc: "إيه المشكلة؟",
        date: "اليوم المناسب",
        today: "النهاردة",
        tomorrow: "بكرة",
        getLoc: "📍 شارك موقعي",
        locWait: "جارٍ تحديد موقعك…",
        locOk: "تم حفظ الموقع.",
        locDenied: "تم رفض إذن الموقع.",
        locFail: "تعذّر تحديد موقعك. حاول تاني.",
        locNone: "المتصفح مش بيدعم تحديد الموقع.",
        send: "ابعت الطلب",

        bH: "حجوزاتي",
        bS: "شوف العروض، اختار ميكانيكي، وتابع التصليح.",
        noReq: "لا توجد طلبات.",
        offers: "العروض",
        noOffers: "مفيش عروض لسه. الميكانيكية هيردوا قريب.",
        eta: "يوصل خلال (ساعات)",
        hrs: "س",
        accept: "اختار العرض ده",
        rate: "قيّم الميكانيكي",
        thanks: "شكراً ليك!",

        payH: "الدفع",
        payS: "ادفع تكلفة التصليحات المنتهية كاش أو بالكارت.",
        noPay: "مفيش تصليحات منتهية للدفع لسه.",
        payCash: "كاش",
        payCard: "كارت",
        payCashNote: "ادفع {amount} جنيه كاش للميكانيكي مباشرة.",
        payCashBtn: "تأكيد الدفع كاش",
        payCashDone: "تم اختيار الدفع كاش: ادفع {amount} جنيه للميكانيكي.",
        cardName: "الاسم على الكارت",
        cardNum: "رقم الكارت",
        cardExp: "تاريخ الانتهاء (شهر/سنة)",
        cardCvv: "رمز الأمان CVV",
        payBtn: "ادفع {amount} جنيه",
        paying: "جاري تنفيذ الدفع…",
        payDone: "تم دفع {amount} جنيه بكارت {brand} ينتهي بـ {last4} ✅",
        payDemo: "نسخة تجريبية: مفيش فلوس حقيقية بتتسحب، وبيتحفظ آخر 4 أرقام بس. كارت تجربة: 4242 4242 4242 4242.",
        errCardName: "اكتب الاسم الموجود على الكارت.",
        errCardNum: "رقم الكارت مش صحيح.",
        errCardExp: "تاريخ الانتهاء مش صحيح أو الكارت منتهي.",
        errCardCvv: "رمز الأمان لازم يكون 3 أو 4 أرقام.",
        payPaid: "تم الدفع بالكارت ✅ ({amount} جنيه)",
        payCollect: "حصّل {amount} جنيه كاش من العميل.",
        payWait: "العميل لسه ما دفعش.",

        jH: "شغل الميكانيكية",
        jS: "شوف مشاكل العربيات وابعت سعرك.",
        yourPrice: "سعرك (جنيه)",
        sendOffer: "ابعت العرض",
        offerSent: "تم إرسال العرض. في انتظار العميل.",
        noJobs: "مفيش شغل دلوقتي.",
        start: "ابدأ التصليح",
        finish: "تم الانتهاء",
        from2: "العميل",

        sv: ["المحرك", "الفرامل", "البطارية", "الإطارات", "التكييف"],
        st: ["في انتظار العروض", "تم اختيار الميكانيكي", "التصليح شغال", "تم الانتهاء"]
    }
};

// Demo trouble codes
const CODES = {
    P0300: {
        en: [
            "Random engine misfire",
            "The engine is not burning fuel smoothly in one or more cylinders.",
            ["Worn spark plugs", "Ignition coil problem", "Fuel injector problem"]
        ],
        ar: [
            "اهتزاز عشوائي في المحرك",
            "المحرك مش بيحرق الوقود بانتظام في سلندر أو أكتر.",
            ["بوجيهات تعبانة", "مشكلة في الكويل", "مشكلة في البخاخات"]
        ]
    },

    P0171: {
        en: [
            "Fuel mixture too lean",
            "Too much air or too little fuel reaches the engine.",
            ["Air leak", "Dirty air sensor", "Weak fuel pump"]
        ],
        ar: [
            "خليط الوقود فقير",
            "هوا زيادة أو بنزين قليل داخل المحرك.",
            ["تسريب هوا", "حساس هوا متسخ", "طلمبة بنزين ضعيفة"]
        ]
    },

    P0420: {
        en: [
            "Catalytic converter efficiency low",
            "The exhaust cleaner is not working as well as expected.",
            ["Old catalytic converter", "Faulty oxygen sensor", "Exhaust leak"]
        ],
        ar: [
            "كفاءة الكتاليزر منخفضة",
            "جهاز تنقية العادم مش شغال زي المطلوب.",
            ["كتالايزر قديم", "حساس أكسجين عاطل", "تسريب في الشكمان"]
        ]
    }
};

// Mechanics list
function getMechanics() {
    const requests = getRequests();

    return Object.entries(getUsers())
        .filter(([, account]) => account.role === "mechanic")
        .map(([email, account]) => {
            const mine = requests.filter((request) => request.chosen?.by === email);
            const rated = mine.filter((request) => request.rating);
            const average = rated.length
                ? rated.reduce((sum, request) => sum + request.rating, 0) / rated.length
                : 0;

            return {
                email,
                name: account.name,
                rating: average ? average.toFixed(1) : "",
                done: mine.filter((request) => request.status === STATUS.DONE).length
            };
        });
}

// Repair steps
const STATUS = {
    WAITING: 0,
    CHOSEN: 1,
    IN_PROGRESS: 2,
    DONE: 3
};

// Pages each role can open
const ALLOWED_PAGES = {
    owner: ["home.html", "diagnosis.html", "providers.html", "request.html", "bookings.html", "payment.html"],
    mechanic: ["home.html", "jobs.html"]
};

// Header links for each role
const NAV_LINKS = {
    owner: [
        ["home.html", "nHome"],
        ["diagnosis.html", "nDiag"],
        ["providers.html", "nProv"],
        ["request.html", "nReq"],
        ["bookings.html", "nBook"],
        ["payment.html", "nPay"]
    ],
    mechanic: [
        ["home.html", "nHome"],
        ["jobs.html", "nJobs"]
    ]
};

const MIN_CAR_YEAR = 1996;
const LOADER_MS = 1900;

const wheelSvg = (cx) => `
    <g class="wheel">
        <circle class="t-hub" cx="${cx}" cy="57" r="5.5"/>
        <path d="M${cx} 52v10M${cx - 5} 57h10" stroke="#7d93a8" stroke-width="2"/>
    </g>`;

// Truck drawing (SVG)
const truckSvg = (withEffects) => `
<svg viewBox="0 0 190 70" width="${withEffects ? 170 : 88}"
     style="overflow:visible" aria-hidden="true" focusable="false">

    ${withEffects ? `
        <g class="speed t-line" stroke-width="3" stroke-linecap="round">
            <path d="M-8 18h-34"/>
            <path d="M-2 31h-48"/>
            <path d="M-8 44h-30"/>
        </g>
        <polygon class="beam" points="178,44 246,30 246,60" fill="#ffd54a"/>
        <circle class="puff" cx="108" cy="4" r="5" fill="#9bb0c4"/>
        <circle class="puff p2" cx="108" cy="4" r="4" fill="#9bb0c4"/>
    ` : ""}

    <rect class="t-dark" x="105" y="2" width="6" height="24" rx="3"/>
    <rect class="t-body" x="4" y="6" width="106" height="44" rx="6"/>
    <rect class="t-stripe" x="4" y="37" width="106" height="5"/>
    <rect class="t-ring" x="34" y="15" width="22" height="11" rx="5.5"/>
    <rect class="t-ring" x="49" y="15" width="22" height="11" rx="5.5"/>
    <path class="t-cab" d="M114 18h34q6 0 9 4l15 15q3 3 3 8v5q0 3-3 3h-58z"/>
    <path class="t-glass" d="M122 24h24q3 0 5 2l10 10h-39z"/>
    <rect class="t-dark" x="2" y="50" width="176" height="7" rx="3"/>
    <rect x="169" y="40" width="9" height="6" rx="3" fill="#fff3b0"/>
    <rect x="1" y="38" width="6" height="8" rx="2" fill="#e5322d"/>

    <circle class="t-dark" cx="28" cy="57" r="11"/>
    <circle class="t-dark" cx="58" cy="57" r="11"/>
    <circle class="t-dark" cx="146" cy="57" r="11"/>
    ${[28, 58, 146].map(wheelSvg).join("")}
</svg>
`;

let lang = localStorage.getItem("al_lang") === "ar" ? "ar" : "en";

const $ = (selector) => document.querySelector(selector);

// Get a text in the current language
const t = (key, values = {}) => {
    const text = TEXT[lang][key];

    if (typeof text !== "string") {
        return text;
    }

    return text.replace(/\{(\w+)\}/g, (_, name) => values[name] ?? "");
};

const currentPage = location.pathname.split("/").pop() || "index.html";

// Stop user text from becoming HTML
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
}[char]));

const isValidEmail = (value) =>
    /^[A-Za-z0-9._%+-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/.test(value);

const isStrongPassword = (value) =>
    value.length >= 8 &&
    /[A-Za-z]/.test(value) &&
    /\d/.test(value) &&
    /[^A-Za-z0-9\s]/.test(value) &&
    !/\s/.test(value);

// Read saved data safely
function readJson(storage, key, fallback) {
    try {
        return JSON.parse(storage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

// Payment: only safe fields are kept (never the full card number or CVV)
const PAY_BRANDS = ["Visa", "Mastercard", "Amex", "Card"];

const normalizePayment = (payment) => {
    if (!payment || !["card", "cash"].includes(payment.method)) {
        return null;
    }

    return {
        method: payment.method,
        brand: PAY_BRANDS.includes(payment.brand) ? payment.brand : "Card",
        last4: /^\d{4}$/.test(String(payment.last4)) ? String(payment.last4) : "",
        amount: Number(payment.amount) || 0,
        paidAt: Number(payment.paidAt) || 0
    };
};

// Support accounts saved by older versions
const normalizeUser = (account) => ({
    name: account.name,
    role: account.role,
    password: account.password ?? account.pw
});

// Support requests saved by older versions
const normalizeRequest = (request) => ({
    ...request,
    service: request.service ?? request.s ?? 0,
    mechanic: request.mechanic ?? request.mech ?? "any",
    description: request.description ?? request.desc ?? "",
    status: request.status ?? request.st ?? STATUS.WAITING,
    rating: request.rating ?? request.rate ?? 0,
    offers: Array.isArray(request.offers) ? request.offers : [],
    chosen: request.chosen ?? null,
    payment: normalizePayment(request.payment)
});

const getUsers = () => {
    const stored = readJson(localStorage, "al_users", {});

    return Object.fromEntries(
        Object.entries(stored).map(([email, account]) => [email, normalizeUser(account)])
    );
};

const getRequests = () => readJson(localStorage, "al_db", []).map(normalizeRequest);

const saveRequests = (requests) => {
    localStorage.setItem("al_db", JSON.stringify(requests));
    dbSave(requests);
};

const findRequest = (requests, id) => requests.find((request) => String(request.id) === String(id));

// Show an error or success message
function showMessage(element, key, type = "err") {
    element.className = `msg ${type}`;
    element.textContent = t(key);
}

const user = readJson(sessionStorage, "al_user", null);
const isValidUser = Boolean(user && ALLOWED_PAGES[user.role]);
const isLoginPage = currentPage === "index.html";

// Decide if the visitor must go to another page
function getRedirect() {
    if (!isLoginPage && !isValidUser) {
        return "index.html";
    }

    if (isLoginPage && isValidUser) {
        return "home.html";
    }

    if (isValidUser && !ALLOWED_PAGES[user.role].includes(currentPage)) {
        return "home.html";
    }

    return null;
}

// Add the loader and the header
function buildChrome() {
    document.body.insertAdjacentHTML("afterbegin", `
        <div id="loader">
            <div class="scene">
                <div class="road"></div>
                <div class="car-icon"><span>${truckSvg(true)}</span></div>
            </div>
            <p data-i="loading"></p>
        </div>
    `);

    document.querySelectorAll("[data-car]").forEach((element) => {
        element.innerHTML = truckSvg(false);
    });

    if (!isValidUser) {
        return;
    }

    const links = NAV_LINKS[user.role].map(([href, key]) => `
        <a href="${href}" class="${href === currentPage ? "active" : ""}" data-i="${key}"></a>
    `).join("");

    document.body.insertAdjacentHTML("afterbegin", `
        <header class="site-header">
            <div class="container">
                <a class="logo" href="home.html">Auto<span>Link</span></a>
                <nav class="nav" aria-label="Main">
                    ${links}
                    <button class="lang" id="lang" type="button"></button>
                    <button id="out" type="button" data-i="nOut"></button>
                </nav>
            </div>
        </header>
    `);

    $("#out").onclick = () => {
        dbCall({ action: "logout" });
            sessionStorage.removeItem("al_user");
        location.href = "index.html";
    };
}

// Colour themes
const THEMES = ["sky", "sunset", "forest", "midnight", "desert"];
const THEME_NAMES = { sky: "Sky", sunset: "Sunset", forest: "Forest", midnight: "Midnight", desert: "Desert" };

function getTheme() {
    try {
        const saved = localStorage.getItem("al_theme");
        return THEMES.includes(saved) ? saved : "sky";
    } catch {
        return "sky";
    }
}

function setTheme(name) {
    document.documentElement.setAttribute("data-theme", name);

    try {
        localStorage.setItem("al_theme", name);
    } catch {  }

    document.querySelectorAll("[data-pick]").forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.pick === name));
    });
}

function mountThemePicker() {
    const host = $("#lang");

    if (!host) {
        return;
    }

    host.insertAdjacentHTML("beforebegin", `
        <div class="themes" role="group" aria-label="Colour theme">
            ${THEMES.map((name) => `
                <button class="sw" type="button" data-pick="${name}"
                        aria-label="${THEME_NAMES[name]}" title="${THEME_NAMES[name]}"
                        aria-pressed="false"></button>`).join("")}
        </div>
    `);

    document.addEventListener("click", (event) => {
        const button = event.target.closest("[data-pick]");

        if (button) {
            setTheme(button.dataset.pick);
        }
    });

    setTheme(getTheme());
}

// Write all texts in the current language
function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-i]").forEach((element) => {
        element.textContent = t(element.dataset.i);
    });

    document.querySelectorAll("[data-n]").forEach((element) => {
        element.textContent = `${t(element.dataset.n)} ${user ? user.name : ""}`.trim();
    });

    const langButton = $("#lang");

    if (langButton) {
        langButton.textContent = lang === "ar" ? "EN" : "عربي";
    }

    fillServiceSelects();

    if (typeof window.draw === "function") {
        window.draw();
    }
}

// Fill the service dropdowns
function fillServiceSelects() {
    document.querySelectorAll("[data-sv]").forEach((select) => {
        const chosen = select.value;
        const allOption = select.dataset.sv === "all"
            ? `<option value="">${t("all")}</option>`
            : "";

        select.innerHTML = allOption + t("sv")
            .map((name, index) => `<option value="${index}">${name}</option>`)
            .join("");

        const hasChosen = chosen !== "" && [...select.options].some((option) => option.value === chosen);

        if (hasChosen) {
            select.value = chosen;
        }
    });
}

function toggleLang() {
    lang = lang === "en" ? "ar" : "en";
    localStorage.setItem("al_lang", lang);
    applyLang();
}

// Login page
function initLogin() {
    let isRegistering = false;

    const messageBox = $("#msg");

    const syncForm = () => {
        $("#nameBox").hidden = !isRegistering;
        $("#roleBox").hidden = !isRegistering;
        $("#go").textContent = t(isRegistering ? "signup" : "signin");
        $("#sw").textContent = t(isRegistering ? "toLog" : "toReg");
        $("#pass").autocomplete = isRegistering ? "new-password" : "current-password";
    };

    $("#sw").onclick = () => {
        isRegistering = !isRegistering;
        messageBox.className = "";
        messageBox.textContent = "";
        syncForm();
    };

    $("#authForm").onsubmit = (event) => {
        event.preventDefault();

        const email = $("#email").value.trim().toLowerCase();
        const password = $("#pass").value;
        const users = getUsers();

        if (!email || !password) {
            return showMessage(messageBox, "errLogin");
        }

        if (!isValidEmail(email)) {
            return showMessage(messageBox, "errEmail");
        }

        if (isRegistering && !isStrongPassword(password)) {
            return showMessage(messageBox, "errPass");
        }

        const reply = dbCall({
            action: isRegistering ? "register" : "login",
            email,
            password,
            name: $("#name").value.trim(),
            role: $("#role").value
        });

        if (reply.status !== 200) {
            return showMessage(messageBox, reply.error || "errBad");
        }

        sessionStorage.setItem("al_user", JSON.stringify({
            email: reply.email,
            name: reply.name,
            role: reply.role
        }));

        location.href = "home.html";
    };

    window.draw = syncForm;
}

// Home page
function initHome() {
    $("#ownerBox").hidden = user.role !== "owner";
    $("#mechBox").hidden = user.role !== "mechanic";
}

// Diagnosis page
function initDiagnosis() {
    const output = $("#out2");
    const maxYear = new Date().getFullYear() + 1;

    let lastCheck = null;

    const renderError = (key) => {
        output.innerHTML = `<p class="msg err">${t(key, { max: maxYear })}</p>`;
    };

    const renderResult = ({ code, vehicle }) => {
        const info = CODES[code][lang];

        output.innerHTML = `
            <div class="card result">
                <h2>${code} – ${info[0]}</h2>
                ${vehicle ? `<p class="meta">🚗 ${escapeHtml(vehicle)}</p>` : ""}
                <p><b>${t("mean")}:</b> ${info[1]}</p>
                <p><b>${t("causes")}:</b></p>
                <ul>${info[2].map((cause) => `<li>${cause}</li>`).join("")}</ul>
                <p class="note">${t("warn")}</p>
                <a class="btn" href="request.html">${t("askMech")}</a>
            </div>
        `;
    };

    $("#diagForm").onsubmit = (event) => {
        event.preventDefault();

        const code = $("#code").value.trim().toUpperCase();
        const year = Number($("#year").value);
        const vehicle = [$("#make").value, $("#model").value, $("#year").value]
            .map((part) => part.trim())
            .filter(Boolean)
            .join(" ");

        lastCheck = null;

        if (!/^[PBCU][0-3][0-9A-F]{3}$/.test(code)) {
            return renderError("errCode");
        }

        if (!Number.isInteger(year) || year < MIN_CAR_YEAR || year > maxYear) {
            return renderError("errYear");
        }

        if (!Object.hasOwn(CODES, code)) {
            return renderError("none");
        }

        lastCheck = { code, vehicle };
        renderResult(lastCheck);
    };

    window.draw = () => {
        if (lastCheck) {
            renderResult(lastCheck);
        }
    };
}

// Mechanics page
function initProviders() {
    window.draw = () => {
        const mechanics = getMechanics();

        $("#list").innerHTML = mechanics.length
            ? mechanics.map((mechanic) => `
                <article class="card prov">
                    <h3>🔧 ${escapeHtml(mechanic.name)}</h3>
                    <span class="stars">${mechanic.rating ? "★ " + mechanic.rating : t("noRating")}</span>
                    <p class="meta">${t("jobsDone")}: ${mechanic.done}</p>
                    <a class="btn" href="request.html?p=${encodeURIComponent(mechanic.email)}">${t("ask")}</a>
                </article>
            `).join("")
            : `<p class="card">${t("noMech")}</p>`;
    };
}

// Request page
function initRequest() {
    const mechanicSelect = $("#mech");
        const requestedMechanic = new URLSearchParams(location.search).get("p");
    const dateInput = $("#date");

    const toIso = (date) => {
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${date.getFullYear()}-${month}-${day}`;
    };

    const todayIso = toIso(new Date());
    dateInput.min = todayIso;
    dateInput.value = todayIso;

    const locButton = $("#getLoc");
    const locStatus = $("#locStatus");
    let location_ = null;
    let locKey = null;

    const setLocStatus = (key, type) => {
        locKey = key;
        locStatus.className = key ? `msg ${type}` : "";
        locStatus.textContent = key ? t(key) : "";
    };

    locButton.onclick = () => {
        if (!navigator.geolocation) {
            return setLocStatus("locNone", "err");
        }

        setLocStatus("locWait", "ok");

        navigator.geolocation.getCurrentPosition(
            (position) => {
                location_ = {
                    lat: Number(position.coords.latitude.toFixed(6)),
                    lng: Number(position.coords.longitude.toFixed(6))
                };
                setLocStatus("locOk", "ok");
            },
            (error) => {
                location_ = null;
                setLocStatus(error.code === 1 ? "locDenied" : "locFail", "err");
            },
            { enableHighAccuracy: true, timeout: 10000 }
        );
    };

    window.draw = () => {
        const chosen = mechanicSelect.value || requestedMechanic || "any";

        mechanicSelect.innerHTML = `<option value="any">${t("any")}</option>` +
            getMechanics().map((mechanic) =>
                `<option value="${escapeHtml(mechanic.email)}">${escapeHtml(mechanic.name)}</option>`
            ).join("");

        mechanicSelect.value = chosen;

        if (mechanicSelect.value !== chosen) {
            mechanicSelect.value = "any";
        }

        locButton.textContent = t("getLoc");

        if (locKey) {
            locStatus.textContent = t(locKey);
        }
    };

    $("#reqForm").onsubmit = (event) => {
        event.preventDefault();

        const area = $("#area").value.trim();

        if (!area) {
            $("#area").focus();
            return;
        }

        if (!dateInput.value || dateInput.value < toIso(new Date())) {
            dateInput.value = toIso(new Date());
            dateInput.focus();
            return;
        }

        const requests = getRequests();

        requests.unshift({
            id: Date.now(),
            owner: user.email,
            ownerName: user.name,
            service: Number($("#svc").value),
            area,
            mechanic: mechanicSelect.value,
            description: $("#desc").value.trim(),
            date: dateInput.value,
            location: location_,
            offers: [],
            status: STATUS.WAITING,
            chosen: null,
            rating: 0
        });

        saveRequests(requests);
        location.href = "bookings.html";
    };
}

// Bookings page (car owner)
const renderOffers = (request) => {
    if (!request.offers.length) {
        return `<p>${t("noOffers")}</p>`;
    }

    return `<h4>${t("offers")}</h4>` + request.offers.map((offer, index) => `
        <div class="offer">
            <span>
                <b>${escapeHtml(offer.name)}</b><br>
                ⏱ ${Number(offer.eta)} ${t("hrs")}
            </span>
            <b>${Number(offer.price)} ${t("egp")}</b>
            <button class="btn" type="button" data-accept="${request.id}:${index}">${t("accept")}</button>
        </div>
    `).join("");
};

const renderRating = (request) => {
    if (request.rating) {
        return `
            <p class="stars">
                ${"★".repeat(request.rating)}${"☆".repeat(5 - request.rating)} – ${t("thanks")}
            </p>
        `;
    }

    return `
        <p><b>${t("rate")}</b></p>
        <div class="rate">
            ${[1, 2, 3, 4, 5].map((stars) => `
                <button type="button" data-rate="${request.id}:${stars}" aria-label="${stars}">
                    ${"★".repeat(stars)}
                </button>
            `).join("")}
        </div>
    `;
};

// Payment: remembers cash or card for each request
const payChoice = {};

// Checks a card number for typing mistakes
const passesLuhn = (digits) => {
    let sum = 0;
    let double = false;

    for (let i = digits.length - 1; i >= 0; i--) {
        let n = Number(digits[i]);

        if (double) {
            n *= 2;

            if (n > 9) {
                n -= 9;
            }
        }

        sum += n;
        double = !double;
    }

    return sum % 10 === 0;
};

// Guess the card brand from the first digits
const cardBrand = (digits) => {
    if (/^4/.test(digits)) {
        return "Visa";
    }

    if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(digits)) {
        return "Mastercard";
    }

    if (/^3[47]/.test(digits)) {
        return "Amex";
    }

    return "Card";
};

// Expiry must be a real month and not in the past
const isValidExpiry = (value) => {
    const match = /^(\d{2})\/(\d{2})$/.exec(value);

    if (!match) {
        return false;
    }

    const month = Number(match[1]);
    const year = 2000 + Number(match[2]);

    return month >= 1 && month <= 12 && new Date(year, month, 1) > new Date();
};

// Payment box for the car owner
const renderPayment = (request) => {
    const amount = Number(request.chosen.price);
    const pay = request.payment;

    if (pay) {
        const text = pay.method === "card"
            ? t("payDone", { amount, brand: escapeHtml(pay.brand), last4: escapeHtml(pay.last4) })
            : t("payCashDone", { amount });

        return `<p class="msg ok">${text}</p>`;
    }

    const method = payChoice[request.id];

    const picker = `
        <h4>${t("payH")}</h4>
        <div class="pay-methods">
            <button type="button" class="btn pay-opt ${method === "cash" ? "on" : ""}"
                    data-method="${request.id}:cash" aria-pressed="${method === "cash"}">💵 ${t("payCash")}</button>
            <button type="button" class="btn pay-opt ${method === "card" ? "on" : ""}"
                    data-method="${request.id}:card" aria-pressed="${method === "card"}">💳 ${t("payCard")}</button>
        </div>
    `;

    if (method === "cash") {
        return picker + `
            <p>${t("payCashNote", { amount })}</p>
            <button class="btn" type="button" data-cash="${request.id}">${t("payCashBtn")}</button>
        `;
    }

    if (method === "card") {
        return picker + `
            <form class="pay-form" data-pay="${request.id}" novalidate>
                <label>${t("cardName")}
                    <input name="cname" autocomplete="cc-name">
                </label>
                <label>${t("cardNum")}
                    <input name="cnum" inputmode="numeric" autocomplete="cc-number"
                           maxlength="23" placeholder="0000 0000 0000 0000" dir="ltr">
                </label>
                <div class="row">
                    <label>${t("cardExp")}
                        <input name="cexp" inputmode="numeric" autocomplete="cc-exp"
                               maxlength="5" placeholder="MM/YY" dir="ltr">
                    </label>
                    <label>${t("cardCvv")}
                        <input name="ccvv" inputmode="numeric" autocomplete="cc-csc"
                               maxlength="4" placeholder="123" dir="ltr">
                    </label>
                </div>
                <p class="note">${t("payDemo")}</p>
                <p class="pay-msg" role="alert"></p>
                <button class="btn btn-spaced">${t("payBtn", { amount })}</button>
            </form>
        `;
    }

    return picker;
};

// Bookings page: payment status or a link to the payment page
const renderPayLink = (request) => {
    if (request.payment) {
        return renderPayment(request);
    }

    return `<p><a class="btn" href="payment.html">💳 ${t("payH")}</a></p>`;
};

const renderBooking = (request) => {
    const statusNames = t("st");

    const progress = statusNames.map((name, index) => `
        <span class="${index <= request.status ? "on" : ""}">${name}</span>
    `).join("");

    let body;

    if (request.status === STATUS.WAITING) {
        body = renderOffers(request);
    } else {
        body = `
            <div class="offer">
                <span><b>${escapeHtml(request.chosen.name)}</b></span>
                <b>${Number(request.chosen.price)} ${t("egp")}</b>
            </div>
        `;

        if (request.status === STATUS.DONE) {
            body += renderPayLink(request);
            body += renderRating(request);
        }
    }

    return `
        <article class="card stack-gap">
            <div class="req-head">
                <h3>🔧 ${t("sv")[request.service]} – ${escapeHtml(request.area)}</h3>
                <span class="pill">${statusNames[request.status]}</span>
            </div>
            ${request.description ? `<p class="meta">${escapeHtml(request.description)}</p>` : ""}
            <div class="prog">${progress}</div>
            ${body}
        </article>
    `;
};

function initBookings() {
    window.draw = () => {
        const mine = getRequests().filter((request) => request.owner === user.email);

        $("#bk").innerHTML = mine.length
            ? mine.map(renderBooking).join("")
            : `<p class="card">${t("noReq")}</p>`;
    };

    $("#bk").onclick = (event) => {
        const button = event.target.closest("button");

        if (!button) {
            return;
        }

        const requests = getRequests();
        const [acceptId, offerIndex] = (button.dataset.accept || "").split(":");
        const [rateId, stars] = (button.dataset.rate || "").split(":");

        if (acceptId) {
            const request = findRequest(requests, acceptId);
            const offer = request?.offers[offerIndex];

            if (!offer || request.owner !== user.email || request.status !== STATUS.WAITING) {
                return window.draw();
            }

            request.chosen = offer;
            request.status = STATUS.CHOSEN;
        } else if (rateId) {
            const request = findRequest(requests, rateId);

            if (!request || request.owner !== user.email || request.status !== STATUS.DONE || request.rating) {
                return window.draw();
            }

            request.rating = Number(stars);
        } else {
            return;
        }

        saveRequests(requests);
        window.draw();
    };
}

// Payment page (car owner)
function initPayment() {
    window.draw = () => {
        const done = getRequests().filter((request) =>
            request.owner === user.email && request.status === STATUS.DONE
        );

        $("#pay").innerHTML = done.length
            ? done.map((request) => `
                <article class="card stack-gap">
                    <div class="req-head">
                        <h3>🔧 ${t("sv")[request.service]} – ${escapeHtml(request.area)}</h3>
                        <b>${Number(request.chosen.price)} ${t("egp")}</b>
                    </div>
                    <p class="meta">${escapeHtml(request.chosen.name)}</p>
                    ${renderPayment(request)}
                </article>
            `).join("")
            : `<p class="card">${t("noPay")}</p>`;
    };

    $("#pay").onclick = (event) => {
        const button = event.target.closest("button");

        if (!button) {
            return;
        }

        // Cash or card choice only changes what is shown
        const [methodId, method] = (button.dataset.method || "").split(":");

        if (methodId) {
            payChoice[methodId] = method === "card" ? "card" : "cash";
            return window.draw();
        }

        const cashId = button.dataset.cash;

        if (!cashId) {
            return;
        }

        const requests = getRequests();
        const request = findRequest(requests, cashId);

        // Cash: the mechanic collects the money
        if (!request || request.owner !== user.email || request.status !== STATUS.DONE || request.payment) {
            return window.draw();
        }

        request.payment = {
            method: "cash",
            amount: Number(request.chosen.price),
            paidAt: Date.now()
        };

        saveRequests(requests);
        window.draw();
    };

    // Format card fields while typing
    $("#pay").addEventListener("input", (event) => {
        const field = event.target;
        const digits = field.value.replace(/\D/g, "");

        if (field.name === "cnum") {
            field.value = digits.slice(0, 19).replace(/(.{4})(?=.)/g, "$1 ");
        } else if (field.name === "cexp") {
            field.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2, 4)}` : digits;
        } else if (field.name === "ccvv") {
            field.value = digits.slice(0, 4);
        }
    });

    $("#pay").onsubmit = (event) => {
        event.preventDefault();

        const form = event.target;
        const requestId = form.dataset.pay;

        if (!requestId) {
            return;
        }

        const message = form.querySelector(".pay-msg");
        const fail = (key) => {
            message.className = "pay-msg msg err";
            message.textContent = t(key);
        };

        const holder = form.elements.cname.value.trim();
        const digits = form.elements.cnum.value.replace(/\D/g, "");
        const expiry = form.elements.cexp.value;
        const cvv = form.elements.ccvv.value;

        if (!holder) {
            return fail("errCardName");
        }

        if (digits.length < 13 || digits.length > 19 || !passesLuhn(digits)) {
            return fail("errCardNum");
        }

        if (!isValidExpiry(expiry)) {
            return fail("errCardExp");
        }

        if (!/^\d{3,4}$/.test(cvv)) {
            return fail("errCardCvv");
        }

        // Save only the brand and last 4 digits
        const brand = cardBrand(digits);
        const last4 = digits.slice(-4);

        form.querySelector("button").disabled = true;
        message.className = "pay-msg msg";
        message.textContent = t("paying");

        // Demo only: a real app would call a payment gateway here
        setTimeout(() => {
            const requests = getRequests();
            const request = findRequest(requests, requestId);

            if (request && request.owner === user.email && request.status === STATUS.DONE && !request.payment) {
                request.payment = {
                    method: "card",
                    brand,
                    last4,
                    amount: Number(request.chosen.price),
                    paidAt: Date.now()
                };

                saveRequests(requests);
            }

            window.draw();
        }, 1200);
    };
}

// Jobs page (mechanic): payment info
const renderJobPayment = (request) => {
    const amount = Number(request.chosen.price);

    if (!request.payment) {
        return `<p class="msg">${t("payWait")}</p>`;
    }

    return request.payment.method === "card"
        ? `<p class="msg ok">${t("payPaid", { amount })}</p>`
        : `<p class="msg ok">${t("payCollect", { amount })}</p>`;
};

const renderJobAction = (request) => {
    const myOffer = request.offers.find((offer) => offer.by === user.email);

    if (request.status === STATUS.WAITING) {
        if (myOffer) {
            return `
                <p class="msg ok">
                    ${t("offerSent")} (${Number(myOffer.price)} ${t("egp")})
                </p>
            `;
        }

        return `
            <form class="offer-form" data-id="${request.id}">
                <input type="number" name="price" min="1" step="1"
                       placeholder="${t("yourPrice")}" aria-label="${t("yourPrice")}" required>
                <input type="number" name="eta" min="1" step="1"
                       placeholder="${t("eta")}" aria-label="${t("eta")}" required>
                <button class="btn">${t("sendOffer")}</button>
            </form>
        `;
    }

    const summary = `
        <p><b>${t("st")[request.status]}</b> – ${Number(request.chosen.price)} ${t("egp")}</p>
    `;

    if (request.status === STATUS.CHOSEN) {
        return summary + `
            <button class="btn" type="button" data-go="${request.id}:${STATUS.IN_PROGRESS}">${t("start")}</button>
        `;
    }

    if (request.status === STATUS.IN_PROGRESS) {
        return summary + `
            <button class="btn" type="button" data-go="${request.id}:${STATUS.DONE}">${t("finish")}</button>
        `;
    }

    return summary + renderJobPayment(request) + (request.rating ? `<p class="stars">${"★".repeat(request.rating)}</p>` : "");
};

const renderJob = (request) => `
    <article class="card stack-gap">
        <h3>🔧 ${t("sv")[request.service]} – ${escapeHtml(request.area)}</h3>
        <p class="meta">
            ${t("from2")}: ${escapeHtml(request.ownerName)}
            ${request.description ? ` · ${escapeHtml(request.description)}` : ""}
            ${request.date ? ` · 📅 ${escapeHtml(request.date)}` : ""}
            ${request.location ? ` · <a href="https://www.google.com/maps?q=${Number(request.location.lat)},${Number(request.location.lng)}" target="_blank" rel="noopener">📍</a>` : ""}
        </p>
        ${renderJobAction(request)}
    </article>
`;

function initJobs() {
    const jobsBox = $("#jobs");

    window.draw = () => {
        const requests = getRequests();

        const myJobs = requests.filter((request) => request.chosen?.by === user.email);

        const openJobs = requests.filter((request) =>
            request.status === STATUS.WAITING &&
            (request.mechanic === "any" || request.mechanic === user.email || !String(request.mechanic).includes("@"))
        );
        const list = [...myJobs, ...openJobs.filter((request) => !myJobs.includes(request))];

        jobsBox.innerHTML = list.length
            ? list.map(renderJob).join("")
            : `<p class="card">${t("noJobs")}</p>`;
    };

    jobsBox.onsubmit = (event) => {
        event.preventDefault();

        const form = event.target;
        const requests = getRequests();
        const request = findRequest(requests, form.dataset.id);

        const price = Number(form.elements.price.value);
        const eta = Number(form.elements.eta.value);

        const isValid = Number.isFinite(price) && price > 0 && Number.isFinite(eta) && eta > 0;
        const isOpen = request && request.status === STATUS.WAITING;
        const alreadySent = request && request.offers.some((offer) => offer.by === user.email);

        if (!isValid || !isOpen || alreadySent) {
            return window.draw();
        }

        request.offers.push({
            by: user.email,
            name: user.name,
            price,
            eta
        });

        saveRequests(requests);
        window.draw();
    };

    jobsBox.onclick = (event) => {
        const button = event.target.closest("[data-go]");

        if (!button) {
            return;
        }

        const [id, nextStatus] = button.dataset.go.split(":");
        const requests = getRequests();
        const request = findRequest(requests, id);

        if (!request || request.chosen?.by !== user.email || Number(nextStatus) !== request.status + 1) {
            return window.draw();
        }

        request.status = Number(nextStatus);

        saveRequests(requests);
        window.draw();
    };
}

const PAGE_INITIALIZERS = {
    "index.html": initLogin,
    "home.html": initHome,
    "diagnosis.html": initDiagnosis,
    "providers.html": initProviders,
    "request.html": initRequest,
    "bookings.html": initBookings,
    "payment.html": initPayment,
    "jobs.html": initJobs
};

// Refresh when another tab changes data
function watchOtherTabs() {
    window.addEventListener("storage", () => {
        const isLivePage = currentPage === "bookings.html" || currentPage === "payment.html" || currentPage === "jobs.html";

        const isTyping = document.activeElement?.closest("form");

        if (isLivePage && !isTyping && typeof window.draw === "function") {
            window.draw();
        }
    });
}

// Run the page
function start() {
    const redirect = getRedirect();

    if (redirect) {
        location.replace(redirect);
        return;
    }

    if (!isLoginPage) {
        dbLoad();
        setInterval(() => {
            const live = ["bookings.html", "jobs.html"].includes(currentPage);
            if (live && !document.activeElement?.closest("form") && dbLoad()) window.draw?.();
        }, 5000);
    }

    buildChrome();
    mountThemePicker();

    PAGE_INITIALIZERS[currentPage]?.();

    const langButton = $("#lang");

    if (langButton) {
        langButton.onclick = toggleLang;
    }

    applyLang();
    watchOtherTabs();

    // On phones the menu scrolls sideways: keep the current page visible
    $(".nav a.active")?.scrollIntoView({ block: "nearest", inline: "center" });

    setTimeout(() => $("#loader").classList.add("done"), LOADER_MS);
}

start();
