import { test } from "node:test";
import assert from "node:assert/strict";
import { checkMessage } from "../js/checker.js";
import { EXAMPLES } from "../js/data.js";

const score = (text) => checkMessage(text).score;

test("ordinary messages are not flagged", () => {
  assert.equal(score("Meeting moved to 4pm at the shop. I will bring the stock list."), 0);
  assert.equal(score("Here is the invoice you asked for, thanks for your business."), 0);
});

test("SIM deactivation scam is high confidence", () => {
  const r = checkMessage(EXAMPLES[0].text);
  assert.equal(r.verdict.level, "high");
  assert.ok(r.score >= 8);
  assert.ok(r.hits.some((h) => h.id === "account-threat"));
  assert.ok(r.hits.some((h) => h.id === "link"));
});

test("OTP request is caught even without the word OTP", () => {
  const r = checkMessage("Hello, this is MTN. Reply with the 6-digit code we just sent you.");
  assert.ok(r.hits.some((h) => h.id === "otp-request"));
});

test("wrong-transfer / mule-liability scam is caught", () => {
  const r = checkMessage(EXAMPLES[2].text);
  assert.ok(r.score >= 4);
  assert.ok(r.hits.some((h) => h.id === "mule-liability"));
});

test("prize release fee is caught", () => {
  const r = checkMessage(EXAMPLES[3].text);
  assert.ok(r.score >= 4);
  assert.ok(r.hits.some((h) => h.id === "prize"));
});

test("guaranteed return is caught", () => {
  const r = checkMessage(EXAMPLES[4].text);
  assert.ok(r.score >= 4);
  assert.ok(r.hits.some((h) => h.id === "guaranteed-return"));
});

test("the example set is complete and unique", () => {
  const labels = EXAMPLES.map((e) => e.label);
  assert.equal(labels.length, 6);
  assert.equal(new Set(labels).size, labels.length);
  assert.ok(EXAMPLES.every((e) => e.text && e.label));
});