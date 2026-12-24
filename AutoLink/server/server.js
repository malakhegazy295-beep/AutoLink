"use strict";
// AutoLink validation server. No npm install needed: run  node server.js
// Endpoints (POST, JSON body):
//   /api/validate/register | login | diagnosis | request | offer | payment
// Reply: { ok: true } or 400 { ok: false, errors: ["errEmail", ...] }
const http = require("http");
const V = require("./validators.js");

const ROUTES = {
    register: V.validateRegister,
    login: V.validateLogin,
    diagnosis: V.validateDiagnosis,
    request: V.validateRequest,
    offer: V.validateOffer,
    payment: V.validatePayment
};

const send = (res, status, body) => {
    res.writeHead(status, {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type"
    });
    res.end(JSON.stringify(body));
};

http.createServer((req, res) => {
    if (req.method === "OPTIONS") return send(res, 204, {});
    const match = /^\/api\/validate\/(\w+)$/.exec(req.url);
    const validate = match && Object.hasOwn(ROUTES, match[1]) ? ROUTES[match[1]] : null;

    if (req.method !== "POST" || !validate) return send(res, 404, { ok: false, errors: ["errNotFound"] });

    let raw = "";
    req.on("data", (chunk) => {
        raw += chunk;
        if (raw.length > 10_000) req.destroy();   // reject huge bodies
    });
    req.on("end", () => {
        let data;
        try { data = JSON.parse(raw || "{}"); }
        catch { return send(res, 400, { ok: false, errors: ["errJson"] }); }
        // "null", numbers and arrays are valid JSON but not form data
        if (!data || typeof data !== "object" || Array.isArray(data)) {
            return send(res, 400, { ok: false, errors: ["errJson"] });
        }

        const errors = validate(data);   // card data is checked and never stored or logged
        errors.length ? send(res, 400, { ok: false, errors }) : send(res, 200, { ok: true });
    });
}).listen(3000, () => console.log("AutoLink validation server on http://localhost:3000"));
