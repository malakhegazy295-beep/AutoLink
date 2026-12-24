"use strict";
// AutoLink shared validation rules.
// Works in the browser (window.AutoLinkValidators) and in Node (require).
(function (root, factory) {
    if (typeof module === "object" && module.exports) {
        module.exports = factory();
    } else {
        root.AutoLinkValidators = factory();
    }
})(typeof self !== "undefined" ? self : this, function () {
    const MIN_CAR_YEAR = 1996;

    // Same rules as script.js
    const isValidEmail = (v) =>
        /^[A-Za-z0-9._%+-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/.test(v);

    const isStrongPassword = (v) =>
        v.length >= 8 && /[A-Za-z]/.test(v) && /\d/.test(v) &&
        /[^A-Za-z0-9\s]/.test(v) && !/\s/.test(v);

    const isValidCode = (v) => /^[PBCU][0-3][0-9A-F]{3}$/.test(v);

    const isValidYear = (y) =>
        Number.isInteger(y) && y >= MIN_CAR_YEAR && y <= new Date().getFullYear() + 1;

    const passesLuhn = (digits) => {
        let sum = 0, dbl = false;
        for (let i = digits.length - 1; i >= 0; i--) {
            let n = Number(digits[i]);
            if (dbl) { n *= 2; if (n > 9) n -= 9; }
            sum += n;
            dbl = !dbl;
        }
        return sum % 10 === 0;
    };

    const isValidExpiry = (v) => {
        const m = /^(\d{2})\/(\d{2})$/.exec(v);
        if (!m) return false;
        const month = Number(m[1]);
        return month >= 1 && month <= 12 && new Date(2000 + Number(m[2]), month, 1) > new Date();
    };

    // Each form validator returns a list of error keys (same keys as TEXT in script.js).
    const validateRegister = (d = {}) => {
        const e = [];
        if (!String(d.name || "").trim()) e.push("errName");
        if (!isValidEmail(String(d.email || "").trim())) e.push("errEmail");
        if (!["owner", "mechanic"].includes(d.role)) e.push("errRole");
        if (!isStrongPassword(String(d.password || ""))) e.push("errPass");
        return e;
    };

    const validateLogin = (d = {}) => {
        const e = [];
        if (!d.email || !d.password) e.push("errLogin");
        else if (!isValidEmail(String(d.email).trim())) e.push("errEmail");
        return e;
    };

    const validateDiagnosis = (d = {}) => {
        const e = [];
        if (!isValidCode(String(d.code || "").trim().toUpperCase())) e.push("errCode");
        if (!isValidYear(Number(d.year))) e.push("errYear");
        return e;
    };

    const validateRequest = (d = {}) => {
        const e = [];
        if (!Number.isInteger(Number(d.service)) || d.service < 0 || d.service > 4) e.push("errService");
        if (!String(d.area || "").trim()) e.push("errArea");
        if (!/^\d{4}-\d{2}-\d{2}$/.test(String(d.date || ""))) e.push("errDate");
        return e;
    };

    const validateOffer = (d = {}) => {
        const e = [];
        if (!(Number(d.price) > 0)) e.push("errPrice");
        if (!(Number(d.eta) > 0)) e.push("errEta");
        return e;
    };

    const validatePayment = (d = {}) => {
        const e = [];
        const digits = String(d.number || "").replace(/\D/g, "");
        if (!String(d.name || "").trim()) e.push("errCardName");
        if (digits.length < 13 || digits.length > 19 || !passesLuhn(digits)) e.push("errCardNum");
        if (!isValidExpiry(String(d.expiry || ""))) e.push("errCardExp");
        if (!/^\d{3,4}$/.test(String(d.cvv || ""))) e.push("errCardCvv");
        return e;
    };

    return {
        isValidEmail, isStrongPassword, isValidCode, isValidYear, passesLuhn, isValidExpiry,
        validateRegister, validateLogin, validateDiagnosis, validateRequest, validateOffer, validatePayment
    };
});
