"use strict";
// AJAX test: node tests/ajax.test.js   (Node 18+, port 3000 must be free)
const assert = require("assert");
const path = require("path");
const { spawn } = require("child_process");

const server = spawn(process.execPath, [path.join(__dirname, "../server/server.js")]);
const post = async (endpoint, body) => {
    const r = await fetch("http://localhost:3000/api/validate/" + endpoint, { method: "POST", body });
    return [r.status, await r.json()];
};
const json = JSON.stringify;
const CASES = [
    ["register", json({ name: "Ali", email: "a@b.com", role: "owner", password: "Passw0rd!" }), 200],
    ["register", json({}), 400, "errName"],
    ["login", json({ email: "bad", password: "x" }), 400, "errEmail"],
    ["diagnosis", json({ code: "P0300", year: "2018" }), 200],
    ["diagnosis", json({ code: "XYZ", year: "2018" }), 400, "errCode"],
    ["request", json({ service: "0", area: "Cairo", date: "2030-01-01" }), 200],
    ["offer", json({ price: "0", eta: "1" }), 400, "errPrice"],
    ["payment", json({ name: "Ali", number: "4242 4242 4242 4242", expiry: "12/35", cvv: "123" }), 200],
    ["login", "{broken", 400, "errJson"],
    ["login", "null", 400, "errJson"],
    ["nothing", "{}", 404, "errNotFound"]
];

server.stdout.once("data", async () => {
    try {
        for (const [endpoint, body, status, error] of CASES) {
            const [got, reply] = await post(endpoint, body);
            assert.strictEqual(got, status, `${endpoint} ${body}`);
            assert.strictEqual(reply.errors?.[0], error, `${endpoint} ${body}`);
        }
        console.log(`All ${CASES.length} AJAX tests passed.`);
    } catch (e) {
        console.error(e.message);
        process.exitCode = 1;
    } finally {
        server.kill();
    }
});
server.stderr.pipe(process.stderr);
