import { REGISTRY, EXAMPLES } from "./data.js";
import { checkMessage } from "./checker.js";
import { encryptNote, decryptNote } from "./secretnote.js";

const $ = (sel) => document.querySelector(sel);

const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function showView(name) {
  document.querySelectorAll(".tab").forEach((t) => {
    t.setAttribute("aria-selected", String(t.dataset.view === name));
  });
  ["check", "patterns", "secret", "protect"].forEach((v) => {
    const el = document.getElementById("view-" + v);
    if (el) el.hidden = v !== name;
  });
}

function renderExamples() {
  const box = $("#examples");
  EXAMPLES.forEach((ex) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.textContent = ex.label;
    b.addEventListener("click", () => {
      $("#msg").value = ex.text;
      runCheck();
      $("#msg").focus();
    });
    box.appendChild(b);
  });
}

function runCheck() {
  const out = $("#result");
  const text = $("#msg").value;
  if (!text.trim()) {
    out.innerHTML = "";
    return;
  }

  const r = checkMessage(text);
  const hits = r.hits.length
    ? r.hits.map((h) => `<li>${esc(h.label)}</li>`).join("")
    : "<li>No red flag matched. That is not a guarantee.</li>";

  out.innerHTML = `
    <div class="verdict ${esc(r.verdict.level)}">
      <p class="head">${esc(r.verdict.headline)}</p>
      <p class="score">Signal ${r.score} · ${r.hits.length} red flag${r.hits.length === 1 ? "" : "s"} · ${r.links} link(s) · ${r.phones} number(s)</p>
      <ul>${hits}</ul>
    </div>
    <div class="warnbox">
      <strong>What to do</strong>
      <ul>${r.actions.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
    </div>
    <p class="fine">${esc(r.disclaimer)}</p>
  `;
}

function renderRegistry(filter = "") {
  const f = filter.trim().toLowerCase();
  const items = REGISTRY.filter((p) => {
    if (!f) return true;
    return `${p.name} ${p.vector} ${p.flags.join(" ")} ${p.action}`.toLowerCase().includes(f);
  });

  $("#registry").innerHTML = items
    .map(
      (p) => `
    <article class="card">
      <h3>${esc(p.name)}<span class="sev sev-${esc(p.severity)}">${esc(p.severity)}</span></h3>
      <p class="meta">${esc(p.vector)}</p>
      <div class="example">“${esc(p.example)}”</div>
      <p><strong>What to look for</strong></p>
      <ul class="flags">${p.flags.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      <p><strong>What to do</strong> ${esc(p.action)}</p>
    </article>`
    )
    .join("");

  $("#count").textContent = `${items.length} of ${REGISTRY.length} patterns in the inventory.`;
}

function secretStatus(message, isError) {
  let el = document.getElementById("secretStatus");
  if (!el) {
    el = document.createElement("p");
    el.id = "secretStatus";
    el.className = "fine";
    $("#copyBtn").after(el);
  }
  el.textContent = message;
  el.style.color = isError ? "var(--red)" : "var(--teal)";
}

async function doEncrypt() {
  try {
    const blob = await encryptNote($("#pass").value, $("#secretIn").value);
    $("#secretOut").value = blob;
    secretStatus("Encrypted. The whole string is the secret — send it together with the passphrase separately.", false);
  } catch (e) {
    secretStatus(e.message, true);
  }
}

async function doDecrypt() {
  try {
    const plain = await decryptNote($("#secretOut").value, $("#pass").value);
    $("#secretIn").value = plain;
    secretStatus("Decrypted. Read it, then clear this page.", false);
  } catch (e) {
    secretStatus(e.message, true);
  }
}

async function doCopy() {
  const text = $("#secretOut").value;
  if (!text) {
    secretStatus("Nothing to copy yet.", true);
    return;
  }
  try {
    await navigator.clipboard.writeText(text);
    secretStatus("Copied.", false);
  } catch (e) {
    secretStatus("Copy failed — select the text and copy manually.", true);
  }
}

function wire() {
  document.querySelectorAll(".tab").forEach((t) => {
    t.addEventListener("click", () => showView(t.dataset.view));
  });

  $("#checkBtn").addEventListener("click", runCheck);
  $("#clearBtn").addEventListener("click", () => {
    $("#msg").value = "";
    $("#result").innerHTML = "";
    $("#msg").focus();
  });
  $("#msg").addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") runCheck();
  });

  $("#q").addEventListener("input", (e) => renderRegistry(e.target.value));

  $("#encBtn").addEventListener("click", doEncrypt);
  $("#decBtn").addEventListener("click", doDecrypt);
  $("#copyBtn").addEventListener("click", doCopy);
}

async function runSelftest() {
  const results = [];
  const add = (name, ok) => results.push({ name, ok: Boolean(ok) });

  const sim = checkMessage(EXAMPLES[0].text);
  add("SIM-deactivation scam is flagged high", sim.verdict.level === "high" && sim.score >= 8);

  const benign = checkMessage(EXAMPLES[5].text);
  add("Ordinary message is not flagged", benign.score === 0);

  const otp = checkMessage("Hello, this is MTN. Reply with the 6-digit code we just sent you.");
  add("OTP request is caught", otp.hits.some((h) => h.id === "otp-request"));

  const pass = "a shared phrase";
  const note = "my recovery code is 4411";
  const blob = await encryptNote(pass, note);
  add("Encrypt/decrypt roundtrip", (await decryptNote(blob, pass)) === note);
  add("Different passphrase fails", await decryptNote(blob, "wrong").then(() => false).catch(() => true));
  add("Garbage input is rejected", await decryptNote("not-a-note", pass).then(() => false).catch(() => true));

  const box = document.getElementById("selftest");
  const passed = results.filter((r) => r.ok).length;
  box.hidden = false;
  box.innerHTML =
    `<h2>Self-test</h2><p>${passed}/${results.length} passed</p><ul>` +
    results
      .map((r) => `<li data-result="${r.ok ? "pass" : "fail"}">${r.ok ? "PASS" : "FAIL"} — ${esc(r.name)}</li>`)
      .join("") +
    "</ul>";

  console.log("ESSINDI SELFTEST", passed, "/", results.length, results);
  return passed === results.length;
}

wire();
renderRegistry();

const params = new URLSearchParams(location.search);
if (params.has("selftest")) {
  const box = document.getElementById("selftest");
  box.hidden = false;
  box.innerHTML = "<h2>Self-test</h2><p>Running…</p>";
  runSelftest()
    .then((ok) => {
      document.title = ok ? "ESSINDI: PASS" : "ESSINDI: FAIL";
    })
    .catch((e) => {
      box.innerHTML = `<h2>Self-test</h2><p data-result="error">ERROR — ${esc(e && e.message ? e.message : e)}</p>`;
      console.error(e);
    });
}