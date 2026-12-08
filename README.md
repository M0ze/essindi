# Essindi

Check a message before it costs you money — and a working inventory of the
scam patterns used against mobile-money users in Uganda.

Paste an SMS, WhatsApp message or a call script. Essindi points at the tells
(urgent deadlines, requests for codes, "pay to release", fake authority) and
says what to do. It runs entirely in the browser: no account, no server, no
message leaves the phone.

It also has a client-side "secret note" for sending a one-off password or
recovery code without putting it in WhatsApp.

## What this is not

- Not a bank, telco, police or cyber authority. It does not report anything.
- A rule-based helper, not a verdict. It can miss scams and it can flag
  ordinary messages. When money is at risk, verify by another route.
- Not custom cryptography. The secret note uses the browser's standard
  WebCrypto (PBKDF2-SHA256 + AES-GCM 256). Do not use it for your PIN.

## Run it

    cd essindi
    python3 -m http.server 8130
    # open http://localhost:8130

Encryption needs a secure context (https or localhost). Deploy to any static
host with https and it just works.

## Test

    npm test

11 tests cover the checker's detection rules and the crypto roundtrip, including
that a wrong passphrase is rejected.

## Structure

    index.html            entry, four views
    css/style.css         mobile-first, light high-contrast (daylight, cheap phones)
    js/data.js            the pattern inventory + example messages
    js/checker.js         explainable rules and scoring
    js/secretnote.js      AES-GCM note encryption/decryption
    js/app.js             UI wiring + self-test mode (?selftest=1&iter=1000)
    test/                 node:test suites

## The inventory

`js/data.js` holds the patterns. Each entry has the script shape, the flags to
look for, and the response. This is the compounding asset: every real message
a user reports (with permission) can become a new entry or sharpen an existing
one, and the registry is also the content you sell to institutions.

## Self-test in a browser

    # serve, then open:
    # http://localhost:8130/?selftest=1&iter=1000

Runs the checker cases and a crypto roundtrip and writes results into the page.

## Documents

- [docs/PITCH.md](docs/PITCH.md) — one-page pitch for a SACCO, market
  association, church, school or boda stage. Includes the starting price, the
  explicit limits, and the ask.
- [docs/FREE-SESSION-SCRIPT.md](docs/FREE-SESSION-SCRIPT.md) — the 30-minute
  member session, minute by minute, with the objection handling and the
  follow-up steps.

## Deploy

The site is static (no build step). Two options:

**GitHub Pages** (already live for this repo): Settings → Pages → Deploy from
a branch → `main` / `/ (root)` → Save. Then
`https://m0ze.github.io/essindi/`.

**Vercel**: import the GitHub repo, framework preset `Other`, build command
empty, output directory `.`. Deploy. Vercel gives you a preview URL and
production on push to `main`. Either host works; the app uses ES modules and
needs https for the secret note (both provide it).

After any deploy, open the site on a phone and check: the checker produces a
verdict, the patterns list shows 12 cards, the secret note encrypts and
decrypts, and nothing horizontal scrolls.

## Status and limits

- Working and tested: checker (11 automated tests + browser self-test), pattern
  inventory (12 entries), secret note (roundtrip and wrong-passphrase tests).
- Not included: accounts, saving reports, a backend, or any phone integration.
  This is a static tool plus a document. Reporting and the weekly brief are
  manual until there is a reason to automate them.
- The checker is rule-based and can be wrong in both directions. It does not
  know about messages it has no pattern for. Treat it as a second opinion, not
  the decision.
- No user data is collected or stored. The secret note never leaves the browser.