# AutoLink Phase 1 - Vehicle Maintenance Subsystem (front-end prototype)

## How to run
1. Unzip the folder and open it in Visual Studio Code.
2. Right-click index.html -> "Open with Live Server" (or just double-click index.html).
3. The login page opens first. Click "Create account" and choose a role.

## Pages
- index.html     Login / register (Car owner or Mechanic), with an EN/AR switch. Car loader animation on every page.
- home.html      Home. Different content for car owner and mechanic.
- diagnosis.html Enter a trouble code (demo codes: P0300, P0171, P0420). The result follows the language switch.
- providers.html Registered mechanic accounts with rating and completed jobs.
- request.html   Car owner sends a repair request.
- bookings.html  Car owner compares offers, chooses one, follows status, rates the mechanic.
- jobs.html      Mechanic sees open requests, sends an offer, updates repair status.
- css/style.css  All styling (colours are CSS variables at the top).
- js/script.js   Arabic/English text, login rules, page features.
- js/server-check.js  Sends each form to the validation server before script.js handles it (login, register, diagnosis, request, offer, payment).
- server/server.js    Node validation server (no npm install). Run: node server/server.js
- server/validators.js  Shared validation rules used by the server (modular, reusable).

## Try the full flow (use two browser tabs of the same browser)
1. Tab 1: register as Car owner -> Request -> send a request.
2. Tab 2: register as Mechanic -> Jobs -> send an offer (price + hours).
3. Tab 1: Bookings -> Choose this offer.
4. Tab 2: Jobs -> Start repair -> Mark as done.
5. Tab 1: Bookings -> pay (cash or card) and rate the mechanic.
   Test card: 4242 4242 4242 4242, any future expiry, any 3-digit CVV. Only the brand and last 4 digits are saved.
   Tab 2: Jobs shows whether the customer paid by card or must pay cash.

## Themes and truck icon
- The car is now a truck icon (loader, login, home). It is drawn in js/script.js (truckSvg) and coloured by CSS classes.
- 5 colour themes: Sky (default), Sunset, Forest, Midnight (dark), Desert. Click the colour dots in the header or on the login page.
- The choice is remembered (localStorage key al_theme). To add a theme, copy one :root[data-theme="..."] block at the end of css/style.css,
  rename it, add its name to THEMES in js/script.js, and add a .sw[data-pick="..."] dot colour.

## Server-side validation (optional)
1. Open a terminal in this folder and run:  node server/server.js   (port 3000)
2. Open the site as usual. Every form is checked on the server too.
3. If the server is not running, the app still works with the client-side checks only (a warning appears in the browser console).

## AJAX (JSON)
- Each form is sent with fetch() as JSON to POST /api/validate/<form>.
- Replies: 200 {"ok":true} or 400 {"ok":false,"errors":["errEmail"]}.
- The button shows a spinner and double clicks are ignored. A server error stops the form;
  an unreachable or slow (3 s) server falls back to the checks in the browser.
- Test: node tests/ajax.test.js (starts the server itself; port 3000 must be free).

## Features
Arabic/English with right-to-left layout, responsive design, role-based pages,
form validation, safe text output (user text is escaped).

## Limitations (prototype)
- The validation server only checks data; it does not store anything. Accounts and requests are saved in the browser (localStorage).
  Passwords are NOT secure here; a real version needs a backend.
- Diagnosis uses a small demo list. A code is guidance, not a confirmed diagnosis.
- Mechanics are real accounts (no fixed list). Real payment gateway and admin dashboard are future work.

## Browser support
Chrome, Edge, Firefox, Safari (current versions; at least Chrome 80, Firefox 75, Safari 14).
Tip: run it with Live Server (http://localhost) rather than double-clicking, so every browser stores data the same way. Internet Explorer is not supported.
