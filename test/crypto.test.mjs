import { test } from "node:test";
import assert from "node:assert/strict";
import { encryptNote, decryptNote } from "../js/secretnote.js";

test("roundtrips a note", async () => {
  const note = "my recovery code is 4411";
  const blob = await encryptNote("a shared phrase", note);
  assert.equal(blob.startsWith("ESS1."), true);
  assert.equal(await decryptNote(blob, "a shared phrase"), note);
});

test("wrong passphrase is rejected", async () => {
  const blob = await encryptNote("correct horse", "secret");
  await assert.rejects(() => decryptNote(blob, "wrong horse"), /Could not decrypt/);
});

test("garbage input is rejected with a clear message", async () => {
  await assert.rejects(() => decryptNote("not-a-note", "x"), /not an Essindi note/);
});

test("empty inputs are refused", async () => {
  await assert.rejects(() => encryptNote("", "x"), /Add a passphrase/);
  await assert.rejects(() => encryptNote("pass", ""), /Add some text/);
});