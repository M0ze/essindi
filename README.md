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