const app = document.querySelector("#app");

async function api(path, options = {}) {
  const response = await fetch(path, { headers: { "Content-Type": "application/json" }, ...options });
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || "Request failed");
  return body;
}

function loginView(setupRequired) {
  app.innerHTML = `<section class="card login"><h1>Union MIS</h1><p>${setupRequired ? "Create the first administrator account. This setup is available only while no users exist." : "Sign in to access your assigned MIS workflow."}</p><form id="auth-form"><label for="username">Username</label><input id="username" required autocomplete="username"><label for="password">Password</label><input id="password" required type="password" autocomplete="current-password"><p id="error" class="error"></p><button>${setupRequired ? "Create administrator" : "Sign in"}</button></form></section>`;
  document.querySelector("#auth-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const error = document.querySelector("#error"); error.textContent = "";
    try {
      await api(setupRequired ? "/api/setup" : "/api/login", { method: "POST", body: JSON.stringify({ username: document.querySelector("#username").value, password: document.querySelector("#password").value }) });
      await loadApp();
    } catch (reason) { error.textContent = reason.message; }
  });
}

async function dashboard(user) {
  const reports = await api("/api/reports");
  app.innerHTML = `<header><div><h1>Union MIS</h1><p class="muted">Signed in as ${escapeHtml(user.username)} (${user.role === "admin" ? "Admin" : "Union User"})</p></div><button id="logout" class="secondary">Sign out</button></header>${user.role === "admin" ? `<section class="card"><h2>Administration</h2><form id="union-form"><label>New union</label><input id="union-name" required><button>Create union</button></form><form id="user-form"><label>Union User username</label><input id="user-name" required><label>Password</label><input id="user-password" type="password" required><label>Assigned union</label><select id="user-union" required></select><button>Create Union User</button></form><p id="admin-error" class="error"></p></section>` : ""}<section class="card"><h2>Reports</h2><p class="muted">The audited P1–P10 template metadata is available. Formula cells remain read-only and undocumented formula behavior is intentionally not evaluated.</p><div class="grid" id="reports"></div></section>`;
  const container = document.querySelector("#reports");
  reports.sheets.forEach((report) => {
    const button = document.createElement("button"); button.className = "report";
    button.innerHTML = `<strong>${report.name}</strong><span>${report.printArea} · ${report.formulaCells} audited formula cells</span>`;
    button.addEventListener("click", () => showReport(report.id)); container.append(button);
  });
  document.querySelector("#logout").addEventListener("click", async () => { await api("/api/logout", { method: "POST" }); await loadApp(); });
  if (user.role === "admin") await setupAdminForms();
}

async function setupAdminForms() {
  const unions = (await api("/api/unions")).unions;
  const select = document.querySelector("#user-union");
  unions.forEach((union) => { const option = document.createElement("option"); option.value = union.id; option.textContent = union.name; select.append(option); });
  const showError = (reason) => { document.querySelector("#admin-error").textContent = reason.message; };
  document.querySelector("#union-form").addEventListener("submit", async (event) => { event.preventDefault(); try { await api("/api/unions", { method: "POST", body: JSON.stringify({ name: document.querySelector("#union-name").value }) }); await loadApp(); } catch (reason) { showError(reason); } });
  document.querySelector("#user-form").addEventListener("submit", async (event) => { event.preventDefault(); try { await api("/api/users", { method: "POST", body: JSON.stringify({ username: document.querySelector("#user-name").value, password: document.querySelector("#user-password").value, role: "union_user", unionId: select.value }) }); document.querySelector("#user-form").reset(); } catch (reason) { showError(reason); } });
}

async function showReport(id) {
  const report = await api(`/api/reports/${id}`);
  app.innerHTML = `<header><div><h1>${report.name}</h1><p class="muted">Audited report-template metadata</p></div><button id="back" class="secondary">Back to reports</button></header><section class="card"><p>Print area: <strong>${report.printArea}</strong>. Rows: ${report.rows.length}; columns: ${report.cols.length}; formula cells: ${report.formulaCount}.</p><p class="muted">Cell-level rendering and data entry are deliberately unavailable until the audited input/output map and individual formulas are approved.</p><details><summary>Template metadata</summary><pre>${escapeHtml(JSON.stringify({ merges: report.merges, pageSetup: report.pageSetup, pageMargins: report.pageMargins, dataValidations: report.dataValidations }, null, 2))}</pre></details></section>`;
  document.querySelector("#back").addEventListener("click", loadApp);
}

function escapeHtml(value) { const node = document.createElement("span"); node.textContent = value; return node.innerHTML; }
async function loadApp() {
  try { const { user } = await api("/api/me"); await dashboard(user); }
  catch { const { setupRequired } = await api("/api/setup-status"); loginView(setupRequired); }
}
loadApp();
