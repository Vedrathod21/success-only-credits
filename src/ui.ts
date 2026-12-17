export function renderConsoleHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Success-Only Credits — Cloud Dynasty Ω (SOABI)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #f8fafc;
      --surface: #ffffff;
      --surface-subtle: #f1f5f9;
      --border: #e2e8f0;
      --text: #0f172a;
      --text-secondary: #475569;
      --text-muted: #64748b;
      --accent: #d97706;
      --accent-hover: #b45309;
      --accent-tint: #fef3c7;
      --green: #16a34a;
      --red: #dc2626;
      --amber: #d97706;
      --font-sans: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif;
      --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
    }

    * { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      background: var(--bg);
      color: var(--text);
      font-family: var(--font-sans);
      font-size: 14px;
      line-height: 1.5;
      -webkit-font-smoothing: antialiased;
    }

    .app-shell {
      display: flex;
      min-height: 100vh;
    }

    /* Sidebar */
    .sidebar {
      width: 256px;
      flex-shrink: 0;
      background: var(--surface);
      border-right: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      padding: 20px 16px;
    }

    .brand-wordmark {
      font-size: 16px;
      font-weight: 700;
      color: var(--text);
      letter-spacing: -0.02em;
      padding: 4px 10px 16px;
      border-bottom: 1px solid var(--border);
      margin-bottom: 16px;
      white-space: nowrap;
    }

    .nav-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex: 1;
    }

    .nav-btn {
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      text-align: left;
      background: transparent;
      border: 1px solid transparent;
      border-radius: 6px;
      padding: 9px 10px;
      font-family: var(--font-sans);
      font-size: 13.5px;
      font-weight: 500;
      color: var(--text-secondary);
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 140ms cubic-bezier(0.16, 1, 0.3, 1), color 140ms ease;
    }

    .nav-btn:hover {
      background: var(--surface-subtle);
      color: var(--text);
    }

    .nav-btn.active {
      background: var(--surface-subtle);
      color: var(--text);
      font-weight: 600;
      border-color: var(--border);
    }

    .nav-count {
      font-family: var(--font-mono);
      font-variant-numeric: tabular-nums;
      font-size: 12px;
      color: var(--text-muted);
    }

    .sidebar-foot {
      padding-top: 16px;
      border-top: 1px solid var(--border);
      font-size: 12px;
      color: var(--text-muted);
      line-height: 1.5;
    }

    /* Main Column */
    .main-col {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    /* Top Header (3-zone contract) */
    .top-bar {
      height: 58px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      padding: 0 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 24px;
      position: sticky;
      top: 0;
      z-index: 20;
    }

    .breadcrumb {
      font-size: 13.5px;
      color: var(--text-muted);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .breadcrumb strong {
      color: var(--text);
      font-weight: 600;
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }

    .user-select {
      height: 36px;
      padding: 0 10px;
      border: 1px solid var(--border);
      border-radius: 6px;
      background: var(--surface);
      color: var(--text);
      font-family: var(--font-sans);
      font-size: 13px;
      max-width: 240px;
    }

    /* Buttons */
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 36px;
      padding: 0 14px;
      border-radius: 6px;
      border: 1px solid transparent;
      font-family: var(--font-sans);
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
      transition: background-color 140ms cubic-bezier(0.16, 1, 0.3, 1), border-color 140ms ease;
    }

    .btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .btn-primary {
      background: var(--text);
      color: #ffffff;
    }

    .btn-primary:hover:not(:disabled) {
      background: #1e293b;
    }

    .btn-accent {
      background: var(--accent);
      color: #ffffff;
    }

    .btn-accent:hover:not(:disabled) {
      background: var(--accent-hover);
    }

    .btn-secondary {
      background: var(--surface);
      color: var(--text);
      border-color: var(--border);
    }

    .btn-secondary:hover:not(:disabled) {
      background: var(--surface-subtle);
    }

    .btn-danger {
      background: var(--surface);
      color: var(--red);
      border-color: #fecaca;
    }

    .btn-danger:hover:not(:disabled) {
      background: #fef2f2;
    }

    .btn-sm {
      height: 30px;
      padding: 0 10px;
      font-size: 12px;
    }

    /* Content Viewport */
    .content {
      padding: 24px;
      max-width: 1220px;
      width: 100%;
    }

    .section-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
      margin-bottom: 20px;
    }

    .section-title {
      margin: 0;
      font-size: 20px;
      font-weight: 700;
      letter-spacing: -0.02em;
      text-wrap: balance;
    }

    .section-desc {
      margin: 4px 0 0;
      font-size: 13.5px;
      color: var(--text-secondary);
    }

    /* KPI Strip (single-elevation flat bordered strip) */
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 16px;
      margin-bottom: 20px;
    }

    .kpi-box {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 16px;
    }

    .kpi-label {
      font-size: 12px;
      font-weight: 500;
      color: var(--text-muted);
      margin-bottom: 6px;
    }

    .kpi-value {
      font-family: var(--font-mono);
      font-variant-numeric: tabular-nums;
      font-size: 24px;
      font-weight: 600;
      color: var(--text);
      letter-spacing: -0.02em;
    }

    .kpi-meta {
      margin-top: 6px;
      font-size: 12px;
      color: var(--text-muted);
    }

    /* Grid & Panels */
    .two-col {
      display: grid;
      grid-template-columns: 5fr 7fr;
      gap: 20px;
      align-items: start;
    }

    .panel {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 20px;
    }

    .panel-title {
      margin: 0 0 14px;
      font-size: 15px;
      font-weight: 600;
      color: var(--text);
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
    }

    .divider {
      height: 1px;
      background: var(--border);
      margin: 16px 0;
    }

    /* Forms */
    .field {
      margin-bottom: 14px;
    }

    .field-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    label {
      display: block;
      font-size: 12.5px;
      font-weight: 500;
      color: var(--text-secondary);
      margin-bottom: 5px;
    }

    input[type="text"],
    input[type="email"],
    input[type="number"],
    select,
    textarea {
      width: 100%;
      min-height: 38px;
      padding: 8px 10px;
      border: 1px solid var(--border);
      border-radius: 6px;
      background: var(--surface);
      color: var(--text);
      font-family: var(--font-sans);
      font-size: 13.5px;
    }

    input:focus, select:focus, textarea:focus {
      outline: 2px solid rgba(217, 119, 6, 0.25);
      border-color: var(--accent);
    }

    .checkbox-row {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: var(--text);
      cursor: pointer;
    }

    .checkbox-row input {
      width: 16px;
      height: 16px;
      accent-color: var(--accent);
    }

    /* Segmented Controls */
    .seg-bar {
      display: inline-flex;
      background: var(--surface-subtle);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 3px;
      gap: 2px;
      flex-wrap: wrap;
    }

    .seg-btn {
      background: transparent;
      border: none;
      border-radius: 4px;
      padding: 6px 12px;
      font-family: var(--font-sans);
      font-size: 12.5px;
      font-weight: 500;
      color: var(--text-secondary);
      cursor: pointer;
      white-space: nowrap;
    }

    .seg-btn.active {
      background: var(--surface);
      color: var(--text);
      font-weight: 600;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.06);
    }

    /* Tables */
    .table-wrap {
      overflow-x: auto;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: var(--surface);
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }

    th, td {
      padding: 10px 12px;
      text-align: left;
      border-bottom: 1px solid var(--border);
      vertical-align: middle;
    }

    th {
      font-size: 12px;
      font-weight: 600;
      color: var(--text-muted);
      background: var(--surface-subtle);
      white-space: nowrap;
    }

    tr:last-child td {
      border-bottom: none;
    }

    tbody tr:hover {
      background: #f8fafc;
    }

    .num {
      font-family: var(--font-mono);
      font-variant-numeric: tabular-nums;
      text-align: right;
      white-space: nowrap;
    }

    .mono {
      font-family: var(--font-mono);
      font-variant-numeric: tabular-nums;
    }

    /* Unboxed semantic status text (Zero-Pill Rule) */
    .status-text {
      font-weight: 600;
      font-size: 12.5px;
      white-space: nowrap;
    }
    .status-pass { color: var(--green); }
    .status-fail { color: var(--red); }
    .status-warn { color: var(--amber); }
    .status-muted { color: var(--text-muted); }

    /* Code / Report blocks */
    pre {
      margin: 0;
      background: #0f172a;
      color: #e2e8f0;
      border-radius: 6px;
      padding: 14px;
      font-family: var(--font-mono);
      font-size: 12px;
      line-height: 1.5;
      overflow-x: auto;
      max-height: 360px;
    }

    /* Pipeline Steps */
    .flow-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-bottom: 16px;
    }

    .flow-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 0;
      border-bottom: 1px solid var(--border);
      font-size: 13px;
    }

    .flow-row:last-child {
      border-bottom: none;
    }

    .error-banner {
      margin-top: 10px;
      padding: 10px 12px;
      background: #fef2f2;
      border: 1px solid #fecaca;
      border-radius: 6px;
      color: var(--red);
      font-size: 12.5px;
    }

    .info-strip {
      padding: 12px 16px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 8px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-bottom: 18px;
      font-size: 13px;
    }

    /* Modal */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.45);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 50;
    }
    .modal-backdrop.open {
      display: flex;
    }
    .modal {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 10px;
      padding: 22px;
      width: 100%;
      max-width: 440px;
    }

    .view { display: none; }
    .view.active { display: block; }

    @media (max-width: 1024px) {
      .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .two-col { grid-template-columns: 1fr; }
    }

    @media (max-width: 768px) {
      .app-shell { flex-direction: column; }
      .sidebar {
        width: 100%;
        border-right: none;
        border-bottom: 1px solid var(--border);
        padding: 12px 16px;
      }
      .nav-list {
        flex-direction: row;
        overflow-x: auto;
      }
      .sidebar-foot { display: none; }
      .top-bar { padding: 0 16px; }
      .content { padding: 16px; }
      .field-row { grid-template-columns: 1fr; }
    }

    @media print {
      .sidebar, .top-bar, .no-print { display: none !important; }
      .content { max-width: 100%; padding: 0; }
      body { background: #ffffff; }
      .panel, .table-wrap, .kpi-box { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="app-shell">
    <!-- Left Sidebar -->
    <aside class="sidebar">
      <div class="brand-wordmark">Success-Only Credits</div>
      <nav class="nav-list" aria-label="Workspace Navigation">
        <button class="nav-btn active" onclick="switchView('workbench', this)">
          <span>Generation Workbench</span>
        </button>
        <button class="nav-btn" onclick="switchView('jobs', this)">
          <span>Jobs &amp; Review</span>
          <span class="nav-count" id="navJobCount">0</span>
        </button>
        <button class="nav-btn" onclick="switchView('ledger', this)">
          <span>Dual Ledger &amp; Holds</span>
          <span class="nav-count" id="navLedgerCount">0</span>
        </button>
        <button class="nav-btn" onclick="switchView('policies', this)">
          <span>Quality Policies</span>
        </button>
        <button class="nav-btn" onclick="switchView('economics', this)">
          <span>Goodput &amp; Experiments</span>
        </button>
        <button class="nav-btn" onclick="switchView('developer', this)">
          <span>Developer Portal</span>
        </button>
        <button class="nav-btn" onclick="switchView('architecture', this)">
          <span>Architecture &amp; Audit</span>
        </button>
      </nav>
      <div class="sidebar-foot">
        Cloud Dynasty Ω<br />
        Generate → Validate → Approve → Charge
      </div>
    </aside>

    <!-- Main Workspace -->
    <div class="main-col">
      <header class="top-bar">
        <div class="breadcrumb">
          SOABI Workspace &nbsp;/&nbsp; <strong id="breadcrumbTitle">Generation Workbench</strong>
        </div>
        <div class="header-actions">
          <select id="userSwitcher" class="user-select" onchange="onUserChange()" aria-label="Select Active User"></select>
          <button class="btn btn-primary" onclick="openUserModal()">New User</button>
        </div>
      </header>

      <main class="content">
        <!-- Global Wallet & Goodput KPI Strip -->
        <div class="kpi-grid">
          <div class="kpi-box">
            <div class="kpi-label">Available User Credits</div>
            <div class="kpi-value" id="kpiAvail">—</div>
            <div class="kpi-meta" id="kpiUserEmail">Loading wallet...</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-label">Reserved (In-Flight / Hold)</div>
            <div class="kpi-value" id="kpiReserved">—</div>
            <div class="kpi-meta">Released automatically if quality fails</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-label">User Credits Protected</div>
            <div class="kpi-value status-pass" id="kpiSaved">—</div>
            <div class="kpi-meta" id="kpiTraditional">vs Traditional Compute Billing</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-label">Infra Cost Ledger (Platform)</div>
            <div class="kpi-value" id="kpiInfra">—</div>
            <div class="kpi-meta" id="kpiGoodput">Goodput Rate: —</div>
          </div>
        </div>

        <!-- VIEW 1: GENERATION WORKBENCH -->
        <section id="view-workbench" class="view active">
          <div class="section-head">
            <div>
              <h1 class="section-title">Quality-Gated Generation Workbench</h1>
              <p class="section-desc">Reserve credits before inference, run deterministic schema and quality checks, and commit user charges only on validated approval.</p>
            </div>
          </div>

          <div class="two-col">
            <div class="panel">
              <h2 class="panel-title">Submit Generation Request</h2>

              <div class="field">
                <label for="wbPrompt">Generation Prompt</label>
                <input id="wbPrompt" type="text" value="Generate a structured product report for SOABI Enterprise" />
              </div>

              <div class="field-row">
                <div class="field">
                  <label for="wbProvider">AI Provider Adapter</label>
                  <select id="wbProvider">
                    <option value="mock">Mock Structured LLM (2.0 infra)</option>
                    <option value="hf-zerocpu">HF ZeroCPU GPU Sim (3.5 infra)</option>
                    <option value="openai-compat">OpenAI-Compat Gateway (2.8 infra)</option>
                  </select>
                </div>
                <div class="field">
                  <label for="wbTaskType">Task &amp; Policy</label>
                  <select id="wbTaskType">
                    <option value="structured_text">structured_text</option>
                    <option value="code_generation">code_generation</option>
                  </select>
                </div>
              </div>

              <div class="field-row">
                <div class="field">
                  <label for="wbScenario">Execution Scenario</label>
                  <select id="wbScenario">
                    <option value="success">Valid Output → Quality PASS (Charge)</option>
                    <option value="missing_fields">Missing Fields → Quality FAIL (Release)</option>
                    <option value="empty">Empty Response → Technical FAIL (Release)</option>
                    <option value="invalid_json">Invalid JSON → Parse FAIL (Release)</option>
                    <option value="partial">Incomplete Fields → Score FAIL (Release)</option>
                    <option value="low_quality">Placeholder / Hallucination → FAIL (Release)</option>
                    <option value="error">Provider / CUDA Error → Release Credits</option>
                    <option value="timeout">Provider Timeout → PROVIDER_PENDING Hold</option>
                    <option value="needs_review">Domain Review Flag → MANUAL_REVIEW Hold</option>
                  </select>
                </div>
                <div class="field">
                  <label for="wbReserve">Reservation Credits</label>
                  <input id="wbReserve" type="number" value="25" min="1" step="1" />
                </div>
              </div>

              <div class="field">
                <label for="wbIdem">Idempotency Key (optional — prevents duplicate charges)</label>
                <input id="wbIdem" type="text" class="mono" placeholder="Auto-generated if empty" />
              </div>

              <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
                <button class="btn btn-accent" id="wbRunBtn" onclick="executeGeneration()">Run Quality-Gated Generation</button>
                <button class="btn btn-secondary" onclick="testDuplicateIdempotency()">Test Duplicate Request</button>
              </div>
              <div id="wbError" class="error-banner" style="display:none;"></div>
            </div>

            <div class="panel">
              <h2 class="panel-title">
                <span>Settlement &amp; Quality Inspection</span>
                <span id="wbResultStatus" class="status-text status-muted">Awaiting execution</span>
              </h2>

              <div id="wbFlowSummary" class="flow-list">
                <div class="flow-row">
                  <span>Reserved Credits</span>
                  <span class="mono" id="wbSumReserved">—</span>
                </div>
                <div class="flow-row">
                  <span>Final User Charge</span>
                  <span class="mono" id="wbSumCharged">—</span>
                </div>
                <div class="flow-row">
                  <span>Auto-Released Credits</span>
                  <span class="mono" id="wbSumReleased">—</span>
                </div>
                <div class="flow-row">
                  <span>Platform Infra Cost (Separate Ledger)</span>
                  <span class="mono" id="wbSumInfra">—</span>
                </div>
              </div>

              <div id="wbActionBar" style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px;"></div>

              <pre id="wbResultJson">Run a generation or select any job from the Jobs & Review tab to inspect its schema validation report, quality checks, and settlement record.</pre>
            </div>
          </div>
        </section>

        <!-- VIEW 2: JOBS & MANUAL REVIEW -->
        <section id="view-jobs" class="view">
          <div class="section-head">
            <div>
              <h1 class="section-title">Generation Jobs &amp; Operator Review</h1>
              <p class="section-desc">Audit every generation state, approve or reject manual review holds, reconcile timed-out provider calls, or retry failed runs without duplicate charges.</p>
            </div>
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
              <input id="jobSearch" type="text" placeholder="Search job ID, provider, reason..." style="width:240px;" oninput="renderJobsTable()" />
              <div class="seg-bar">
                <button class="seg-btn active" onclick="setJobFilter('all', this)">All</button>
                <button class="seg-btn" onclick="setJobFilter('succeeded', this)">Succeeded</button>
                <button class="seg-btn" onclick="setJobFilter('failed', this)">Failed</button>
                <button class="seg-btn" onclick="setJobFilter('manual_review', this)">Manual Review</button>
                <button class="seg-btn" onclick="setJobFilter('provider_pending', this)">Pending Timeout</button>
              </div>
            </div>
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Job ID</th>
                  <th>Provider · Model</th>
                  <th>Job State</th>
                  <th>Quality</th>
                  <th class="num">Reserved</th>
                  <th class="num">Charged</th>
                  <th class="num">Released</th>
                  <th class="num">Infra Cost</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody id="jobsTableBody"></tbody>
            </table>
          </div>
        </section>

        <!-- VIEW 3: DUAL LEDGER & RESERVATIONS -->
        <section id="view-ledger" class="view">
          <div class="section-head">
            <div>
              <h1 class="section-title">Dual-Ledger Accounting &amp; Reservations</h1>
              <p class="section-desc">Immutable user credit movements separated from actual provider compute expenses, plus active reservation holds and expiry TTLs.</p>
            </div>
            <div class="seg-bar">
              <button class="seg-btn active" onclick="setLedgerFilter('all', this)">All Entries</button>
              <button class="seg-btn" onclick="setLedgerFilter('user', this)">User Credit Ledger</button>
              <button class="seg-btn" onclick="setLedgerFilter('infra', this)">Infra Cost Ledger</button>
              <button class="seg-btn" onclick="setLedgerFilter('reservations', this)">Reservations</button>
            </div>
          </div>

          <div class="info-strip" id="invariantBanner">
            <span>Financial Invariant Check: <strong class="mono" id="invariantEquation">Loading...</strong></span>
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
              <button class="btn btn-secondary btn-sm" onclick="sweepExpiredHolds()">Sweep Expired TTL Holds</button>
              <span class="status-text status-pass" id="invariantStatus">Verified</span>
            </div>
          </div>

          <div class="table-wrap" id="ledgerTableWrap">
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Ledger</th>
                  <th>Entry Type</th>
                  <th>Job ID</th>
                  <th class="num">Amount</th>
                  <th class="num">Balance After</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody id="ledgerTableBody"></tbody>
            </table>
          </div>

          <div class="table-wrap" id="reservationsTableWrap" style="display:none;">
            <table>
              <thead>
                <tr>
                  <th>Reservation ID</th>
                  <th>Job ID</th>
                  <th>Status</th>
                  <th class="num">Amount</th>
                  <th>Created</th>
                  <th>Expires At</th>
                  <th>Settled At</th>
                </tr>
              </thead>
              <tbody id="reservationsTableBody"></tbody>
            </table>
          </div>
        </section>

        <!-- VIEW 4: QUALITY POLICIES -->
        <section id="view-policies" class="view">
          <div class="section-head">
            <div>
              <h1 class="section-title">Quality Gate &amp; Abuse Protection Policies</h1>
              <p class="section-desc">Configure acceptance thresholds, schema strictness, human-in-the-loop approval gates, and retry / failure limits per task category.</p>
            </div>
          </div>

          <div class="two-col">
            <div class="panel">
              <h2 class="panel-title">Edit Task Quality Policy</h2>
              <div class="field">
                <label for="polTaskType">Task Type</label>
                <select id="polTaskType" onchange="loadPolicyIntoForm()">
                  <option value="structured_text">structured_text</option>
                  <option value="code_generation">code_generation</option>
                </select>
              </div>
              <div class="field-row">
                <div class="field">
                  <label for="polCompleteness">Min Completeness (0.0 – 1.0)</label>
                  <input id="polCompleteness" type="number" step="0.1" min="0" max="1" value="1.0" />
                </div>
                <div class="field">
                  <label for="polMinScore">Min Quality Score (0.0 – 1.0)</label>
                  <input id="polMinScore" type="number" step="0.05" min="0" max="1" value="0.7" />
                </div>
              </div>
              <div class="field-row">
                <div class="field">
                  <label for="polMaxRetries">Max Retries Per Job</label>
                  <input id="polMaxRetries" type="number" min="0" max="10" value="2" />
                </div>
                <div class="field">
                  <label for="polMaxFailures">Abuse Guard Failure Limit</label>
                  <input id="polMaxFailures" type="number" min="1" max="50" value="5" />
                </div>
              </div>
              <div class="field">
                <label class="checkbox-row">
                  <input id="polSchemaValid" type="checkbox" checked />
                  <span>Enforce Strict Draft-07 JSON Schema Validation</span>
                </label>
              </div>
              <div class="field">
                <label class="checkbox-row">
                  <input id="polHumanApproval" type="checkbox" />
                  <span>Require Manual Human-in-the-Loop Approval Before Charging</span>
                </label>
              </div>
              <div style="display:flex;gap:10px;flex-wrap:wrap;">
                <button class="btn btn-primary" onclick="savePolicy()">Save Policy</button>
                <button class="btn btn-secondary" onclick="resetAbuseGuard()">Reset Active User Abuse Guard</button>
              </div>
              <div id="polSavedMsg" style="margin-top:10px;font-size:12.5px;color:var(--green);display:none;">Policy updated and logged to audit trail.</div>
            </div>

            <div class="panel">
              <h2 class="panel-title">Configured Policies</h2>
              <div id="policiesList"></div>
            </div>
          </div>
        </section>

        <!-- VIEW 5: GOODPUT, EXPERIMENTS & AUDIT -->
        <section id="view-economics" class="view">
          <div class="section-head">
            <div>
              <h1 class="section-title">Goodput Unit Economics &amp; Baseline Experiments</h1>
              <p class="section-desc">Compare Baseline A (Charge on Submit) and Baseline B (Charge on HTTP 200) against SOABI quality-gated settlement, evaluate the 10-category labeled ground-truth dataset, and model platform margin.</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-secondary" id="runDatasetBtn" onclick="runDatasetEval()">Evaluate 10-Category Dataset</button>
              <button class="btn btn-accent" id="runExpBtn" onclick="runExperiments()">Run E1–E12 Experiment Suite</button>
            </div>
          </div>

          <div class="kpi-grid">
            <div class="kpi-box">
              <div class="kpi-label">Traditional Compute Charge</div>
              <div class="kpi-value" id="econTraditional">—</div>
              <div class="kpi-meta">Charged regardless of quality</div>
            </div>
            <div class="kpi-box">
              <div class="kpi-label">Success-Only Net Revenue</div>
              <div class="kpi-value" id="econRevenue">—</div>
              <div class="kpi-meta">Committed only on quality PASS</div>
            </div>
            <div class="kpi-box">
              <div class="kpi-label">User Credits Protected</div>
              <div class="kpi-value status-pass" id="econSaved">—</div>
              <div class="kpi-meta">Zero deduction on failed jobs</div>
            </div>
            <div class="kpi-box">
              <div class="kpi-label">Platform Net Margin</div>
              <div class="kpi-value" id="econMargin">—</div>
              <div class="kpi-meta">Net revenue minus infra ledger</div>
            </div>
          </div>

          <!-- Section 17 Unit Economics & Expected Cost Simulator -->
          <div class="panel" style="margin-bottom:20px;">
            <h2 class="panel-title">
              <span>SOABI Expected Cost &amp; Contribution Margin Model (Blueprint §17)</span>
              <span id="econSimStatus" class="status-text status-pass">Viable Margin</span>
            </h2>
            <div class="two-col" style="grid-template-columns:7fr 5fr;gap:20px;">
              <div>
                <div class="field-row">
                  <div class="field">
                    <label for="simUserCharge">User Charge per Approved Job (₹ / cr)</label>
                    <input id="simUserCharge" type="number" step="0.1" value="3.00" oninput="recomputeEconomics()" />
                  </div>
                  <div class="field">
                    <label for="simProviderCost">AI Provider Cost per Attempt (₹ / cr)</label>
                    <input id="simProviderCost" type="number" step="0.1" value="2.00" oninput="recomputeEconomics()" />
                  </div>
                </div>
                <div class="field-row">
                  <div class="field">
                    <label for="simEvalCost">Quality Eval + Infra Overhead (₹ / cr)</label>
                    <input id="simEvalCost" type="number" step="0.05" value="0.30" oninput="recomputeEconomics()" />
                  </div>
                  <div class="field">
                    <label for="simSuccessProb">Goodput Success Probability (%)</label>
                    <input id="simSuccessProb" type="number" min="1" max="100" step="1" value="85" oninput="recomputeEconomics()" />
                  </div>
                </div>
              </div>
              <div class="flow-list" style="margin:0;">
                <div class="flow-row">
                  <span>Expected Cost per Attempt</span>
                  <span class="mono" id="simExpectedCost">—</span>
                </div>
                <div class="flow-row">
                  <span>Expected Revenue per Attempt</span>
                  <span class="mono" id="simExpectedRev">—</span>
                </div>
                <div class="flow-row">
                  <span>Net Contribution per Attempt</span>
                  <span class="mono" id="simContribution">—</span>
                </div>
                <div class="flow-row">
                  <span>Break-Even Goodput Rate</span>
                  <span class="mono" id="simBreakEven">—</span>
                </div>
              </div>
            </div>
          </div>

          <div id="datasetResultPanel" class="panel" style="margin-bottom:20px;display:none;">
            <h2 class="panel-title">
              <span>10-Category Ground-Truth Quality Calibration (§15)</span>
              <span id="datasetSummaryText" class="status-text status-pass"></span>
            </h2>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Ground-Truth Category</th>
                    <th>Policy</th>
                    <th>Human Label</th>
                    <th>Engine Decision</th>
                    <th class="num">Score</th>
                    <th>Reason</th>
                    <th class="num">Latency</th>
                    <th>Match</th>
                  </tr>
                </thead>
                <tbody id="datasetTableBody"></tbody>
              </table>
            </div>
          </div>

          <div id="experimentResultPanel" class="panel" style="margin-bottom:20px;display:none;">
            <h2 class="panel-title">
              <span>E1–E12 Benchmark &amp; Baseline A / B / SOABI Comparison</span>
              <span id="expSummaryText" class="status-text status-pass"></span>
            </h2>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Experiment Case</th>
                    <th>Provider</th>
                    <th>Status</th>
                    <th class="num">Baseline A (Submit)</th>
                    <th class="num">Baseline B (HTTP 200)</th>
                    <th class="num">SOABI Charge</th>
                    <th class="num">Released</th>
                    <th>Assertion</th>
                  </tr>
                </thead>
                <tbody id="expTableBody"></tbody>
              </table>
            </div>
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Actor</th>
                  <th>Entity</th>
                  <th>Action</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody id="auditTableBody"></tbody>
            </table>
          </div>
        </section>

        <!-- VIEW 6: DEVELOPER PORTAL (API KEYS, SIGNED WEBHOOKS & SNIPPETS) -->
        <section id="view-developer" class="view">
          <div class="section-head">
            <div>
              <h1 class="section-title">Developer Portal &amp; Webhook Gateway</h1>
              <p class="section-desc">Manage hashed developer API keys, inspect HMAC-SHA256 signed webhook deliveries, and integrate SOABI into external AI applications.</p>
            </div>
          </div>

          <div class="two-col" style="margin-bottom:20px;">
            <div class="panel">
              <h2 class="panel-title">API Keys</h2>
              <div style="display:flex;gap:8px;margin-bottom:14px;">
                <input id="newKeyName" type="text" placeholder="Production Service Key" />
                <button class="btn btn-primary" onclick="createApiKey()">Generate Key</button>
              </div>
              <div id="newKeyBanner" class="info-strip" style="display:none;margin-bottom:14px;">
                <span>New Secret Key: <strong class="mono" id="newKeySecret"></strong></span>
              </div>
              <div id="apiKeysList"></div>
            </div>

            <div class="panel">
              <h2 class="panel-title">Register Signed Webhook Endpoint</h2>
              <div style="display:flex;gap:8px;margin-bottom:14px;">
                <input id="newWebhookUrl" type="text" placeholder="https://api.yourapp.com/webhooks/soabi" />
                <button class="btn btn-primary" onclick="createWebhook()">Add Webhook</button>
              </div>
              <div id="webhooksList"></div>
            </div>
          </div>

          <div class="two-col">
            <div class="panel">
              <h2 class="panel-title">Recent Signed Webhook Deliveries</h2>
              <div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Event</th>
                      <th>Job ID</th>
                      <th>HMAC Signature</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody id="webhookDeliveriesBody"></tbody>
                </table>
              </div>
            </div>

            <div class="panel">
              <h2 class="panel-title">Quick REST API Integration</h2>
              <pre id="devCurlSnippet">Loading integration snippet...</pre>
            </div>
          </div>
        </section>

        <!-- VIEW 7: ARCHITECTURE, TRACEABILITY & INDEPENDENT AUDIT -->
        <section id="view-architecture" class="view">
          <div class="section-head">
            <div>
              <h1 class="section-title">SOABI Architecture, Independent Audit &amp; Traceability</h1>
              <p class="section-desc">Live dual-ledger invariant verification, state-machine diagram, requirement traceability matrix, risk register, and verifiable JSON/Markdown report exports.</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;" class="no-print">
              <button class="btn btn-secondary" onclick="refreshArchitectureAudit()">Re-Run Live Audit</button>
              <a class="btn btn-accent" href="/v1/export/report?format=docx" download="soabi-architecture-audit-report.docx" style="text-decoration:none;">Export DOCX</a>
              <a class="btn btn-primary" href="/v1/export/report?format=pdf" download="soabi-architecture-audit-report.pdf" style="text-decoration:none;">Export PDF</a>
              <a class="btn btn-secondary" href="/v1/export/report?format=csv" download="soabi-benchmark-dataset.csv" style="text-decoration:none;">Export CSV</a>
              <a class="btn btn-secondary" href="/v1/export/report?format=markdown" download="soabi-architecture-audit-report.md" style="text-decoration:none;">Export Markdown</a>
              <a class="btn btn-secondary" href="/v1/export/report?format=json&download=1" download="soabi-architecture-audit-report.json" style="text-decoration:none;">Export JSON</a>
            </div>
          </div>

          <div class="panel" style="margin-bottom:20px;">
            <h2 class="panel-title">
              <span>Figure 1 — Success-Only Quality Gate &amp; Dual-Ledger State Machine</span>
              <span class="mono" style="font-size:12px;color:var(--text-muted);">Generate → Validate → Approve → Charge</span>
            </h2>
            <div style="overflow-x:auto;">
              <svg viewBox="0 0 980 260" width="100%" style="min-width:740px;display:block;" role="img" aria-label="SOABI state machine and dual ledger architecture diagram">
                <defs>
                  <marker id="arrowSlate" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 z" fill="#475569" />
                  </marker>
                  <marker id="arrowGreen" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 z" fill="#16a34a" />
                  </marker>
                  <marker id="arrowRed" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 z" fill="#dc2626" />
                  </marker>
                  <marker id="arrowAmber" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 z" fill="#d97706" />
                  </marker>
                </defs>

                <!-- Step 1: Reserve -->
                <rect x="16" y="34" width="170" height="68" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
                <text x="101" y="61" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="#0f172a">1. Reserve Hold</text>
                <text x="101" y="81" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" fill="#475569">CREDITS_RESERVED</text>

                <!-- Step 2: Inference -->
                <line x1="186" y1="68" x2="228" y2="68" stroke="#475569" stroke-width="1.5" marker-end="url(#arrowSlate)" />
                <rect x="230" y="34" width="184" height="68" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
                <text x="322" y="61" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="#0f172a">2. AI Provider Call</text>
                <text x="322" y="81" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" fill="#475569">HF ZeroCPU / OpenAI</text>

                <!-- Step 3: Quality Engine -->
                <line x1="414" y1="68" x2="456" y2="68" stroke="#475569" stroke-width="1.5" marker-end="url(#arrowSlate)" />
                <rect x="458" y="24" width="214" height="88" rx="6" fill="#fffbeb" stroke="#d97706" stroke-width="1.5" />
                <text x="565" y="50" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="13" font-weight="700" fill="#0f172a">3. 4-Level Quality Gate</text>
                <text x="565" y="69" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#92400e">Validity · Ajv Schema</text>
                <text x="565" y="86" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#92400e">Completeness · Anti-Hallucination</text>

                <!-- Outcome A: PASS -> COMMIT -->
                <line x1="672" y1="42" x2="742" y2="42" stroke="#16a34a" stroke-width="1.5" marker-end="url(#arrowGreen)" />
                <rect x="744" y="14" width="220" height="54" rx="6" fill="#f0fdf4" stroke="#86efac" stroke-width="1.5" />
                <text x="854" y="37" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5" font-weight="700" fill="#166534">PASS → Commit Charge</text>
                <text x="854" y="54" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" fill="#15803d">SUCCEEDED (User Paid)</text>

                <!-- Outcome B: MANUAL / PENDING -->
                <line x1="672" y1="74" x2="742" y2="104" stroke="#d97706" stroke-width="1.5" marker-end="url(#arrowAmber)" />
                <rect x="744" y="80" width="220" height="54" rx="6" fill="#fffbeb" stroke="#fcd34d" stroke-width="1.5" />
                <text x="854" y="103" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5" font-weight="700" fill="#92400e">REVIEW / TIMEOUT Hold</text>
                <text x="854" y="120" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" fill="#b45309">MANUAL_REVIEW / PENDING</text>

                <!-- Outcome C: FAIL -> RELEASE -->
                <line x1="672" y1="98" x2="742" y2="170" stroke="#dc2626" stroke-width="1.5" marker-end="url(#arrowRed)" />
                <rect x="744" y="146" width="220" height="54" rx="6" fill="#fef2f2" stroke="#fecaca" stroke-width="1.5" />
                <text x="854" y="169" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5" font-weight="700" fill="#991b1b">FAIL → Auto-Release Hold</text>
                <text x="854" y="186" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" fill="#b91c1c">0 User Credits Deducted</text>

                <!-- Parallel Dual Ledger: Infra Cost -->
                <line x1="322" y1="102" x2="322" y2="178" stroke="#475569" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#arrowSlate)" />
                <rect x="16" y="180" width="656" height="60" rx="6" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.5" />
                <text x="344" y="205" text-anchor="middle" font-family="Plus Jakarta Sans, sans-serif" font-size="12.5" font-weight="700" fill="#0f172a">Isolated Platform Infra Cost Ledger (walletId = null)</text>
                <text x="344" y="224" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" fill="#475569">Records GPU compute, retry, and evaluation expenses independently of user wallet balances</text>
              </svg>
            </div>
          </div>

          <div class="two-col" style="margin-bottom:20px;">
            <div class="panel">
              <h2 class="panel-title">Figure 2 — Cross-Disciplinary Knowledge Graph</h2>
              <svg viewBox="0 0 480 210" width="100%" role="img" aria-label="SOABI cross-disciplinary dependency graph">
                <line x1="90" y1="50" x2="240" y2="50" stroke="#94a3b8" stroke-width="1.5" />
                <line x1="240" y1="50" x2="390" y2="50" stroke="#94a3b8" stroke-width="1.5" />
                <line x1="240" y1="50" x2="155" y2="155" stroke="#d97706" stroke-width="1.5" />
                <line x1="240" y1="50" x2="325" y2="155" stroke="#16a34a" stroke-width="1.5" />
                <line x1="155" y1="155" x2="325" y2="155" stroke="#475569" stroke-width="1.5" />

                <rect x="20" y="26" width="140" height="48" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
                <text x="90" y="48" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">AI &amp; LLM Infra</text>
                <text x="90" y="64" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="#64748b">Provider Adapters</text>

                <rect x="170" y="26" width="140" height="48" rx="6" fill="#fffbeb" stroke="#d97706" stroke-width="1.5" />
                <text x="240" y="48" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Quality Gate QA</text>
                <text x="240" y="64" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="#92400e">Ajv + HITL Policy</text>

                <rect x="320" y="26" width="140" height="48" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5" />
                <text x="390" y="48" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Credit &amp; Billing</text>
                <text x="390" y="64" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="#64748b">Hold / Commit</text>

                <rect x="75" y="130" width="160" height="48" rx="6" fill="#f0fdf4" stroke="#86efac" stroke-width="1.5" />
                <text x="155" y="152" text-anchor="middle" font-size="11.5" font-weight="700" fill="#166534">Dual Ledger Audit</text>
                <text x="155" y="168" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="#15803d">User vs Infra Cost</text>

                <rect x="255" y="130" width="150" height="48" rx="6" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.5" />
                <text x="330" y="152" text-anchor="middle" font-size="11.5" font-weight="700" fill="#0f172a">Trust &amp; Security</text>
                <text x="330" y="168" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="#475569">HMAC + Abuse Guard</text>
              </svg>
            </div>

            <div class="panel">
              <h2 class="panel-title">
                <span>Figure 3 — Live Billing Comparison (E1–E12 Benchmark)</span>
                <span class="mono" style="font-size:11.5px;color:var(--text-muted);" id="archChartCaption">Executed live</span>
              </h2>
              <svg id="archCostChart" viewBox="0 0 480 210" width="100%" role="img" aria-label="User credit billing comparison chart"></svg>
            </div>
          </div>

          <div class="panel" style="margin-bottom:20px;">
            <h2 class="panel-title">
              <span>Independent Verification Controls (Live Store Audit)</span>
              <span id="archAuditStatus" class="status-text status-pass">Checking...</span>
            </h2>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Control ID</th>
                    <th>Verification Control</th>
                    <th>Measured Evidence</th>
                    <th>Details</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody id="archAuditBody"></tbody>
              </table>
            </div>
          </div>

          <div class="two-col">
            <div class="panel">
              <h2 class="panel-title">Requirements Traceability Matrix</h2>
              <div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Req</th>
                      <th>Requirement &amp; Module</th>
                      <th>Tests</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody id="archTraceBody"></tbody>
                </table>
              </div>
            </div>

            <div class="panel">
              <h2 class="panel-title">Scope &amp; Risk Register</h2>
              <div class="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Severity · Area</th>
                      <th>Finding &amp; Mitigation</th>
                    </tr>
                  </thead>
                  <tbody id="archRiskBody"></tbody>
                </table>
              </div>
            </div>
          </div>

          <div class="panel" style="margin-top:20px;">
            <h2 class="panel-title">
              <span>Cloud Dynasty Ω — Five-Department Team Architecture &amp; Innovation Lab</span>
              <span class="mono" style="font-size:12px;color:var(--text-muted);">Gen 1 Core → Gen 2 Intelligence → Gen 3 Enterprise</span>
            </h2>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Department / Innovation</th>
                    <th>Discovered Roles &amp; Engines</th>
                    <th>Delivered Artifact &amp; Mechanism</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>1. Research &amp; Intelligence</strong></td>
                    <td>AI Billing Researcher, FinTech Economist, LLM Evaluator</td>
                    <td>HF ZeroCPU &amp; goodput gap analysis; 10-category ground-truth calibration</td>
                    <td><span class="status-text status-pass">Delivered</span></td>
                  </tr>
                  <tr>
                    <td><strong>2. Concept &amp; Architecture</strong></td>
                    <td>Product Architect, API Designer, Data Visualization</td>
                    <td>Dual-ledger state machine, light SaaS workbench, Figure 1–3 SVG telemetry</td>
                    <td><span class="status-text status-pass">Delivered</span></td>
                  </tr>
                  <tr>
                    <td><strong>3. Engineering &amp; Dev</strong></td>
                    <td>Backend Engineer, Billing Architect, Quality Engineer</td>
                    <td>CreditEngine (versioned holds), Ajv QualityEngine, JobService, HMAC webhooks</td>
                    <td><span class="status-text status-pass">Delivered</span></td>
                  </tr>
                  <tr>
                    <td><strong>4. Testing, Audit &amp; QA</strong></td>
                    <td>QA Architect, Billing Validator, Security Auditor</td>
                    <td>5-control live store audit, E1–E12 benchmark suite, API key &amp; abuse guards</td>
                    <td><span class="status-text status-pass">Verified</span></td>
                  </tr>
                  <tr>
                    <td><strong>5. Strategy &amp; Delivery</strong></td>
                    <td>Program Director, Release Manager, Documentation</td>
                    <td>Unit economics simulator (§17) &amp; live DOCX, PDF, CSV, Markdown, JSON exports</td>
                    <td><span class="status-text status-pass">Delivered</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </main>
    </div>
  </div>

  <!-- Create User Modal (opened only on user click) -->
  <div class="modal-backdrop" id="userModal">
    <div class="modal">
      <h2 class="panel-title" style="margin-bottom:14px;">
        <span>Create User &amp; Credit Wallet</span>
        <button class="btn btn-secondary btn-sm" onclick="closeUserModal()">Close</button>
      </h2>
      <div class="field">
        <label for="newEmail">Email Address</label>
        <input id="newEmail" type="email" placeholder="engineer@company.com" />
      </div>
      <div class="field">
        <label for="newName">Full Name</label>
        <input id="newName" type="text" placeholder="Alex Rivera" />
      </div>
      <div class="field">
        <label for="newCredits">Initial Credits</label>
        <input id="newCredits" type="number" value="500" min="1" />
      </div>
      <div id="modalError" class="error-banner" style="display:none;"></div>
      <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px;">
        <button class="btn btn-secondary" onclick="closeUserModal()">Cancel</button>
        <button class="btn btn-primary" onclick="submitCreateUser()">Create Wallet</button>
      </div>
    </div>
  </div>

  <script>
    const state = {
      users: [],
      activeUserId: "",
      jobs: [],
      ledger: [],
      reservations: [],
      policies: [],
      analytics: null,
      auditLogs: [],
      apiKeys: [],
      webhooks: [],
      webhookDeliveries: [],
      jobFilter: "all",
      ledgerFilter: "all",
      selectedJob: null,
    };

    const viewTitles = {
      workbench: "Generation Workbench",
      jobs: "Jobs & Review",
      ledger: "Dual Ledger & Holds",
      policies: "Quality Policies",
      economics: "Goodput & Experiments",
      developer: "Developer Portal",
      architecture: "Architecture & Audit",
    };

    function switchView(viewId, btnEl) {
      document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
      document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
      document.getElementById("view-" + viewId).classList.add("active");
      if (btnEl) btnEl.classList.add("active");
      document.getElementById("breadcrumbTitle").textContent = viewTitles[viewId] || viewId;
      if (viewId === "architecture") {
        refreshArchitectureAudit();
      }
    }

    function fmtNum(n) {
      if (n === null || n === undefined || Number.isNaN(Number(n))) return "—";
      return Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
    }

    function fmtTime(iso) {
      if (!iso) return "—";
      return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    }

    function statusClass(status) {
      if (status === "succeeded" || status === "passed") return "status-pass";
      if (status === "manual_review" || status === "provider_pending") return "status-warn";
      if (status === "failed") return "status-fail";
      return "status-muted";
    }

    async function loadAllData() {
      const [usersRes, policiesRes] = await Promise.all([
        fetch("/v1/users").then(r => r.json()),
        fetch("/v1/policies").then(r => r.json()),
      ]);

      state.users = usersRes.users || [];
      state.policies = policiesRes.policies || [];

      if (!state.activeUserId && state.users.length > 0) {
        state.activeUserId = state.users[0].id;
      }

      renderUserSelect();
      await refreshUserScopedData();
      renderPoliciesPanel();
    }

    async function refreshUserScopedData() {
      if (!state.activeUserId) return;
      const uid = encodeURIComponent(state.activeUserId);

      const ledgerQueryType = state.ledgerFilter === "reservations" ? "all" : state.ledgerFilter;
      const [balRes, jobsRes, ledgerRes, resvRes, analyticsRes, auditRes, keysRes, hooksRes] = await Promise.all([
        fetch("/v1/credits/balance?user_id=" + uid).then(r => r.json()),
        fetch("/v1/generations?user_id=" + uid).then(r => r.json()),
        fetch("/v1/ledger?user_id=" + uid + "&ledger_type=" + ledgerQueryType).then(r => r.json()),
        fetch("/v1/credits/reservations?user_id=" + uid).then(r => r.json()),
        fetch("/v1/analytics?user_id=" + uid).then(r => r.json()),
        fetch("/v1/audit-logs").then(r => r.json()),
        fetch("/v1/api-keys").then(r => r.json()),
        fetch("/v1/webhooks").then(r => r.json()),
      ]);

      state.jobs = jobsRes.jobs || [];
      state.ledger = ledgerRes.entries || [];
      state.reservations = resvRes.reservations || [];
      state.analytics = analyticsRes;
      state.auditLogs = auditRes.logs || [];
      state.apiKeys = keysRes.api_keys || [];
      state.webhooks = hooksRes.endpoints || [];
      state.webhookDeliveries = hooksRes.deliveries || [];

      const activeUser = state.users.find(u => u.id === state.activeUserId);
      document.getElementById("kpiAvail").textContent = fmtNum(balRes.available_credits);
      document.getElementById("kpiReserved").textContent = fmtNum(balRes.reserved_credits);
      document.getElementById("kpiUserEmail").textContent = activeUser ? activeUser.email + " · v" + balRes.version : "";

      document.getElementById("kpiSaved").textContent = fmtNum(analyticsRes.user_credits_saved);
      document.getElementById("kpiTraditional").textContent = "Traditional billing: " + fmtNum(analyticsRes.traditional_compute_would_charge) + " credits";
      document.getElementById("kpiInfra").textContent = fmtNum(analyticsRes.infra_cost_total);
      document.getElementById("kpiGoodput").textContent = "Goodput Rate: " + analyticsRes.goodput_rate_percent + "% (" + analyticsRes.succeeded + "/" + analyticsRes.total_jobs + ")";

      document.getElementById("navJobCount").textContent = String(state.jobs.length);
      document.getElementById("navLedgerCount").textContent = String(state.ledger.length);

      // Financial invariant verification
      const lhs = Number((balRes.available_credits + balRes.reserved_credits).toFixed(2));
      const rhs = Number((balRes.initial_credits - balRes.net_charged).toFixed(2));
      document.getElementById("invariantEquation").textContent =
        "Available (" + fmtNum(balRes.available_credits) + ") + Reserved (" + fmtNum(balRes.reserved_credits) + ") = " +
        fmtNum(lhs) + "  |  Initial (" + fmtNum(balRes.initial_credits) + ") - Net Charged (" + fmtNum(balRes.net_charged) + ") = " + fmtNum(rhs);
      const invEl = document.getElementById("invariantStatus");
      if (Math.abs(lhs - rhs) < 0.01) {
        invEl.textContent = "Invariant Balanced";
        invEl.className = "status-text status-pass";
      } else {
        invEl.textContent = "Invariant Drift";
        invEl.className = "status-text status-fail";
      }

      // Economics view KPIs
      document.getElementById("econTraditional").textContent = fmtNum(analyticsRes.traditional_compute_would_charge);
      document.getElementById("econRevenue").textContent = fmtNum(analyticsRes.user_credits_charged);
      document.getElementById("econSaved").textContent = fmtNum(analyticsRes.user_credits_saved);
      document.getElementById("econMargin").textContent = fmtNum(analyticsRes.platform_net_margin);

      renderJobsTable();
      renderLedgerTable();
      renderReservationsTable();
      renderAuditTable();
      renderDeveloperPortal();
      refreshArchitectureAudit();

      if (!state.selectedJob && state.jobs.length > 0) {
        inspectJob(state.jobs[0]);
      } else if (state.selectedJob) {
        const updated = state.jobs.find(j => j.job_id === state.selectedJob.job_id);
        if (updated) inspectJob(updated);
      }
    }

    function renderUserSelect() {
      const sel = document.getElementById("userSwitcher");
      sel.innerHTML = state.users.map(u =>
        '<option value="' + u.id + '"' + (u.id === state.activeUserId ? ' selected' : '') + '>' +
          (u.name || u.email) + ' (' + u.email + ')' +
        '</option>'
      ).join("");
    }

    async function onUserChange() {
      state.activeUserId = document.getElementById("userSwitcher").value;
      state.selectedJob = null;
      await refreshUserScopedData();
    }

    async function executeGeneration(customIdem) {
      const errEl = document.getElementById("wbError");
      errEl.style.display = "none";
      const btn = document.getElementById("wbRunBtn");
      btn.disabled = true;

      const prompt = document.getElementById("wbPrompt").value;
      const provider = document.getElementById("wbProvider").value;
      const task_type = document.getElementById("wbTaskType").value;
      const force_scenario = document.getElementById("wbScenario").value;
      const reservation_credits = Number(document.getElementById("wbReserve").value || 25);
      const idempotency_key = customIdem || document.getElementById("wbIdem").value.trim() || null;

      try {
        const res = await fetch("/v1/generations?user_id=" + encodeURIComponent(state.activeUserId), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider,
            model: provider === "hf-zerocpu" ? "hf-llama-3-70b" : provider === "openai-compat" ? "gpt-4o-structured" : "mock-structured",
            task_type,
            input: { prompt },
            billing: { reservation_credits, charge_mode: "success_only" },
            force_scenario,
            ...(idempotency_key ? { idempotency_key } : {})
          })
        });
        const data = await res.json();
        if (!res.ok) {
          errEl.textContent = data.detail || "Generation failed";
          errEl.style.display = "block";
          return;
        }
        state.selectedJob = data;
        await loadAllData();
      } catch (e) {
        errEl.textContent = String(e);
        errEl.style.display = "block";
      } finally {
        btn.disabled = false;
      }
    }

    async function testDuplicateIdempotency() {
      const keyInput = document.getElementById("wbIdem");
      const key = keyInput.value.trim() || ("idem-" + Date.now());
      keyInput.value = key;
      await executeGeneration(key);
      await executeGeneration(key);
    }

    function inspectJob(job) {
      state.selectedJob = job;
      const statusEl = document.getElementById("wbResultStatus");
      statusEl.textContent = job.status.toUpperCase() + (job.quality_status ? " · Quality " + job.quality_status.toUpperCase() : "");
      statusEl.className = "status-text " + statusClass(job.status);

      document.getElementById("wbSumReserved").textContent = fmtNum(job.credits_reserved);
      document.getElementById("wbSumCharged").textContent = fmtNum(job.credits_charged) + (job.refunded_credits > 0 ? " (Refunded " + fmtNum(job.refunded_credits) + ")" : "");
      document.getElementById("wbSumReleased").textContent = fmtNum(job.credits_released);
      document.getElementById("wbSumInfra").textContent = fmtNum(job.infra_cost_credits);

      const actionBar = document.getElementById("wbActionBar");
      const actions = [];
      if (job.status === "manual_review") {
        actions.push('<button class="btn btn-accent btn-sm" onclick="reviewJob(\\'' + job.job_id + '\\', \\'approve\\')">Approve &amp; Charge</button>');
        actions.push('<button class="btn btn-danger btn-sm" onclick="reviewJob(\\'' + job.job_id + '\\', \\'reject\\')">Reject &amp; Release</button>');
        actions.push('<button class="btn btn-secondary btn-sm" onclick="cancelJob(\\'' + job.job_id + '\\')">Cancel Job</button>');
      }
      if (job.status === "provider_pending") {
        actions.push('<button class="btn btn-danger btn-sm" onclick="reconcileJob(\\'' + job.job_id + '\\', \\'fail\\')">Reconcile Timeout (Release)</button>');
        actions.push('<button class="btn btn-secondary btn-sm" onclick="reconcileJob(\\'' + job.job_id + '\\', \\'succeed\\')">Recover &amp; Validate</button>');
        actions.push('<button class="btn btn-secondary btn-sm" onclick="cancelJob(\\'' + job.job_id + '\\')">Cancel Job</button>');
      }
      if (job.status === "failed") {
        actions.push('<button class="btn btn-secondary btn-sm" onclick="retryJob(\\'' + job.job_id + '\\')">Smart Retry (No Duplicate Charge)</button>');
      }
      if (job.status === "succeeded" && !job.refunded_credits) {
        actions.push('<button class="btn btn-secondary btn-sm" onclick="refundJob(\\'' + job.job_id + '\\')">Issue Compensating Refund</button>');
      }
      actionBar.innerHTML = actions.join("");
      document.getElementById("wbResultJson").textContent = JSON.stringify(job, null, 2);
    }

    async function reviewJob(jobId, decision) {
      await fetch("/v1/generations/" + encodeURIComponent(jobId) + "/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, reviewer: "ops-admin", notes: decision === "approve" ? "Verified domain accuracy" : "Failed manual review" })
      });
      await loadAllData();
    }

    async function reconcileJob(jobId, resolution) {
      await fetch("/v1/generations/" + encodeURIComponent(jobId) + "/reconcile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resolution })
      });
      await loadAllData();
    }

    async function retryJob(jobId) {
      const res = await fetch("/v1/generations/" + encodeURIComponent(jobId) + "/retry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ force_scenario: "success" })
      });
      const data = await res.json();
      if (res.ok) state.selectedJob = data;
      await loadAllData();
    }

    async function refundJob(jobId) {
      await fetch("/v1/generations/" + encodeURIComponent(jobId) + "/refund", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: "operator_quality_dispute" })
      });
      await loadAllData();
    }

    async function cancelJob(jobId) {
      await fetch("/v1/generations/" + encodeURIComponent(jobId) + "/cancel", { method: "POST" });
      await loadAllData();
    }

    function setJobFilter(filter, btnEl) {
      state.jobFilter = filter;
      btnEl.parentElement.querySelectorAll(".seg-btn").forEach(b => b.classList.remove("active"));
      btnEl.classList.add("active");
      renderJobsTable();
    }

    function renderJobsTable() {
      const tbody = document.getElementById("jobsTableBody");
      const query = (document.getElementById("jobSearch").value || "").toLowerCase();
      let list = state.jobs;
      if (state.jobFilter !== "all") {
        list = list.filter(j => j.status === state.jobFilter);
      }
      if (query) {
        list = list.filter(j =>
          j.job_id.toLowerCase().includes(query) ||
          j.provider.toLowerCase().includes(query) ||
          (j.failure_reason || "").toLowerCase().includes(query)
        );
      }

      if (list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:var(--text-muted);padding:28px;">No generation jobs match this filter.</td></tr>';
        return;
      }

      tbody.innerHTML = list.map(j => {
        const acts = [];
        acts.push('<button class="btn btn-secondary btn-sm" onclick="openJobInWorkbench(\\'' + j.job_id + '\\')">Inspect</button>');
        if (j.status === "manual_review") {
          acts.push('<button class="btn btn-accent btn-sm" onclick="reviewJob(\\'' + j.job_id + '\\', \\'approve\\')">Approve</button>');
          acts.push('<button class="btn btn-danger btn-sm" onclick="reviewJob(\\'' + j.job_id + '\\', \\'reject\\')">Reject</button>');
        } else if (j.status === "provider_pending") {
          acts.push('<button class="btn btn-danger btn-sm" onclick="reconcileJob(\\'' + j.job_id + '\\', \\'fail\\')">Release</button>');
        } else if (j.status === "failed") {
          acts.push('<button class="btn btn-secondary btn-sm" onclick="retryJob(\\'' + j.job_id + '\\')">Retry</button>');
        }
        return '<tr>' +
          '<td class="mono">' + j.job_id.slice(0, 8) + '…</td>' +
          '<td>' + j.provider + ' · <span style="color:var(--text-muted)">' + j.model + '</span></td>' +
          '<td><span class="status-text ' + statusClass(j.status) + '">' + j.status + '</span></td>' +
          '<td>' + (j.quality_status || "—") + (j.failure_reason ? ' · <span style="color:var(--text-muted)">' + j.failure_reason + '</span>' : '') + '</td>' +
          '<td class="num">' + fmtNum(j.credits_reserved) + '</td>' +
          '<td class="num">' + fmtNum(j.credits_charged) + '</td>' +
          '<td class="num">' + fmtNum(j.credits_released) + '</td>' +
          '<td class="num">' + fmtNum(j.infra_cost_credits) + '</td>' +
          '<td style="display:flex;gap:6px;flex-wrap:wrap;">' + acts.join("") + '</td>' +
        '</tr>';
      }).join("");
    }

    function openJobInWorkbench(jobId) {
      const job = state.jobs.find(j => j.job_id === jobId);
      if (job) {
        inspectJob(job);
        switchView("workbench", document.querySelectorAll(".nav-btn")[0]);
      }
    }

    async function setLedgerFilter(filter, btnEl) {
      state.ledgerFilter = filter;
      btnEl.parentElement.querySelectorAll(".seg-btn").forEach(b => b.classList.remove("active"));
      btnEl.classList.add("active");
      const showResv = filter === "reservations";
      document.getElementById("ledgerTableWrap").style.display = showResv ? "none" : "block";
      document.getElementById("reservationsTableWrap").style.display = showResv ? "block" : "none";
      await refreshUserScopedData();
    }

    function renderLedgerTable() {
      const tbody = document.getElementById("ledgerTableBody");
      if (state.ledger.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:28px;">No ledger entries recorded yet.</td></tr>';
        return;
      }
      tbody.innerHTML = state.ledger.map(e => {
        const ledgerCls = e.ledger === "INFRA_COST" ? "status-warn" : "status-pass";
        return '<tr>' +
          '<td class="mono">' + fmtTime(e.created_at) + '</td>' +
          '<td><span class="status-text ' + ledgerCls + '">' + e.ledger + '</span></td>' +
          '<td class="mono">' + e.entry_type + '</td>' +
          '<td class="mono">' + (e.job_id ? e.job_id.slice(0, 8) + '…' : "—") + '</td>' +
          '<td class="num">' + fmtNum(e.amount) + '</td>' +
          '<td class="num">' + (e.balance_after !== null ? fmtNum(e.balance_after) : "—") + '</td>' +
          '<td>' + e.description + '</td>' +
        '</tr>';
      }).join("");
    }

    function renderReservationsTable() {
      const tbody = document.getElementById("reservationsTableBody");
      if (!tbody) return;
      if (state.reservations.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:28px;">No credit reservations found.</td></tr>';
        return;
      }
      tbody.innerHTML = state.reservations.map(r => {
        const cls = r.status === "committed" ? "status-pass" : r.status === "active" ? "status-warn" : "status-muted";
        return '<tr>' +
          '<td class="mono">' + r.id.slice(0, 8) + '…</td>' +
          '<td class="mono">' + r.job_id.slice(0, 8) + '…</td>' +
          '<td><span class="status-text ' + cls + '">' + r.status + '</span></td>' +
          '<td class="num">' + fmtNum(r.amount) + '</td>' +
          '<td class="mono">' + fmtTime(r.created_at) + '</td>' +
          '<td class="mono">' + fmtTime(r.expires_at) + '</td>' +
          '<td class="mono">' + fmtTime(r.settled_at) + '</td>' +
        '</tr>';
      }).join("");
    }

    function loadPolicyIntoForm() {
      const taskType = document.getElementById("polTaskType").value;
      const p = state.policies.find(x => x.task_type === taskType);
      if (!p) return;
      document.getElementById("polCompleteness").value = p.minimum_completeness;
      document.getElementById("polMinScore").value = p.minimum_score;
      document.getElementById("polMaxRetries").value = p.max_retries;
      document.getElementById("polMaxFailures").value = p.max_consecutive_failures;
      document.getElementById("polSchemaValid").checked = p.schema_valid;
      document.getElementById("polHumanApproval").checked = p.require_human_approval;
    }

    function renderPoliciesPanel() {
      loadPolicyIntoForm();
      const el = document.getElementById("policiesList");
      el.innerHTML = state.policies.map(p =>
        '<div style="padding:12px 0;border-bottom:1px solid var(--border);">' +
          '<div style="font-weight:600;margin-bottom:4px;">' + p.name + ' <span class="mono" style="font-size:12px;color:var(--text-muted)">(' + p.task_type + ')</span></div>' +
          '<div style="font-size:12.5px;color:var(--text-secondary);">' +
            'Schema Strict: <strong>' + (p.schema_valid ? "Yes" : "No") + '</strong> · ' +
            'Min Completeness: <strong class="mono">' + p.minimum_completeness + '</strong> · ' +
            'Min Score: <strong class="mono">' + p.minimum_score + '</strong> · ' +
            'Human Approval: <strong>' + (p.require_human_approval ? "Required" : "Auto") + '</strong> · ' +
            'Max Retries: <strong class="mono">' + p.max_retries + '</strong>' +
          '</div>' +
        '</div>'
      ).join("");
    }

    async function savePolicy() {
      const body = {
        task_type: document.getElementById("polTaskType").value,
        minimum_completeness: Number(document.getElementById("polCompleteness").value),
        minimum_score: Number(document.getElementById("polMinScore").value),
        max_retries: Number(document.getElementById("polMaxRetries").value),
        max_consecutive_failures: Number(document.getElementById("polMaxFailures").value),
        schema_valid: document.getElementById("polSchemaValid").checked,
        require_human_approval: document.getElementById("polHumanApproval").checked,
      };
      await fetch("/v1/policies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });
      const msg = document.getElementById("polSavedMsg");
      msg.style.display = "block";
      setTimeout(() => { msg.style.display = "none"; }, 2500);
      await loadAllData();
    }

    async function resetAbuseGuard() {
      if (!state.activeUserId) return;
      await fetch("/v1/users/" + encodeURIComponent(state.activeUserId) + "/reset-guard", { method: "POST" });
      await loadAllData();
    }

    function renderAuditTable() {
      const tbody = document.getElementById("auditTableBody");
      if (state.auditLogs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:28px;">No audit events recorded yet.</td></tr>';
        return;
      }
      tbody.innerHTML = state.auditLogs.slice(0, 30).map(l =>
        '<tr>' +
          '<td class="mono">' + fmtTime(l.created_at) + '</td>' +
          '<td>' + l.actor + '</td>' +
          '<td class="mono">' + l.entity_type + ' · ' + l.entity_id.slice(0, 8) + '…</td>' +
          '<td class="mono">' + l.action + '</td>' +
          '<td class="mono" style="font-size:12px;color:var(--text-secondary);">' + JSON.stringify(l.details) + '</td>' +
        '</tr>'
      ).join("");
    }

    async function sweepExpiredHolds() {
      await fetch("/v1/credits/reservations/sweep", { method: "POST" });
      await loadAllData();
    }

    function recomputeEconomics() {
      const revEl = document.getElementById("simUserCharge");
      if (!revEl) return;
      const charge = Number(revEl.value || 0);
      const prov = Number(document.getElementById("simProviderCost").value || 0);
      const evalCost = Number(document.getElementById("simEvalCost").value || 0);
      const pSuccess = Math.min(1, Math.max(0.01, Number(document.getElementById("simSuccessProb").value || 85) / 100));
      const expectedCost = prov * pSuccess + prov * (1 - pSuccess) + evalCost;
      const expectedRev = charge * pSuccess;
      const contribution = expectedRev - expectedCost;
      const breakEven = charge > 0 ? Math.min(999, (expectedCost / charge) * 100) : 100;

      document.getElementById("simExpectedCost").textContent = expectedCost.toFixed(2);
      document.getElementById("simExpectedRev").textContent = expectedRev.toFixed(2);
      const contribEl = document.getElementById("simContribution");
      contribEl.textContent = (contribution >= 0 ? "+" : "") + contribution.toFixed(2);
      contribEl.className = "mono " + (contribution >= 0 ? "status-pass" : "status-fail");
      document.getElementById("simBreakEven").textContent = breakEven <= 100 ? breakEven.toFixed(1) + "%" : "Unprofitable (>100%)";

      const stEl = document.getElementById("econSimStatus");
      if (contribution >= 0) {
        stEl.textContent = "Profitable (+ " + contribution.toFixed(2) + " / attempt)";
        stEl.className = "status-text status-pass";
      } else {
        stEl.textContent = "Deficit (" + contribution.toFixed(2) + " / attempt)";
        stEl.className = "status-text status-fail";
      }
    }

    async function runDatasetEval() {
      const btn = document.getElementById("runDatasetBtn");
      btn.disabled = true;
      try {
        const res = await fetch("/v1/research/dataset/evaluate", { method: "POST" }).then(r => r.json());
        const panel = document.getElementById("datasetResultPanel");
        panel.style.display = "block";
        const m = res.metrics || {};
        document.getElementById("datasetSummaryText").textContent =
          "Agreement " + ((m.human_agreement_rate || 0) * 100).toFixed(0) + "% · " +
          "Precision " + ((m.precision || 0) * 100).toFixed(0) + "% · Recall " + ((m.recall || 0) * 100).toFixed(0) + "% · " +
          "FAR " + ((m.false_acceptance_rate || 0) * 100).toFixed(0) + "% · " +
          (m.avg_eval_latency_ms || 0) + "ms avg";

        document.getElementById("datasetTableBody").innerHTML = (res.samples || []).map(s =>
          '<tr>' +
            '<td class="mono">' + s.sample_id + '</td>' +
            '<td>' + s.category + '</td>' +
            '<td class="mono">' + s.policy_version + '</td>' +
            '<td><span class="status-text ' + statusClass(s.human_ground_truth) + '">' + s.human_ground_truth + '</span></td>' +
            '<td><span class="status-text ' + statusClass(s.engine_decision) + '">' + s.engine_decision + '</span></td>' +
            '<td class="num">' + Number(s.score || 0).toFixed(2) + '</td>' +
            '<td class="mono" style="font-size:11.5px;color:var(--text-muted);">' + (s.failure_reason || "—") + '</td>' +
            '<td class="num">' + s.latency_ms + 'ms</td>' +
            '<td><span class="status-text ' + (s.agreement ? "status-pass" : "status-fail") + '">' + (s.agreement ? "AGREE" : "MISMATCH") + '</span></td>' +
          '</tr>'
        ).join("");
        await refreshUserScopedData();
      } finally {
        btn.disabled = false;
      }
    }

    async function runExperiments() {
      const btn = document.getElementById("runExpBtn");
      btn.disabled = true;
      try {
        const res = await fetch("/v1/experiments/run", { method: "POST" }).then(r => r.json());
        const panel = document.getElementById("experimentResultPanel");
        panel.style.display = "block";
        document.getElementById("expSummaryText").textContent =
          res.summary.assertions_passed + "/" + res.summary.total_cases + " Passed · " +
          "Baseline A: " + fmtNum(res.summary.baseline_a_total) + " vs SOABI: " + fmtNum(res.summary.soabi_total) +
          " (Protected: " + fmtNum(res.summary.user_credits_protected) + ") · " +
          "Precision " + (res.summary.precision * 100).toFixed(0) + "% · Recall " + (res.summary.recall * 100).toFixed(0) + "% · " +
          res.summary.avg_eval_latency_ms + "ms/job";

        document.getElementById("expTableBody").innerHTML = (res.cases || []).map(c =>
          '<tr>' +
            '<td class="mono">' + c.id + '</td>' +
            '<td>' + c.name + '</td>' +
            '<td class="mono">' + c.provider + '</td>' +
            '<td><span class="status-text ' + statusClass(c.actual_status) + '">' + c.actual_status + '</span></td>' +
            '<td class="num">' + fmtNum(c.baseline_a_charge) + '</td>' +
            '<td class="num">' + fmtNum(c.baseline_b_charge) + '</td>' +
            '<td class="num">' + fmtNum(c.soabi_charge) + '</td>' +
            '<td class="num">' + fmtNum(c.released_credits) + '</td>' +
            '<td><span class="status-text ' + (c.passed_assertion ? "status-pass" : "status-fail") + '">' + (c.passed_assertion ? "PASS" : "FAIL") + '</span></td>' +
          '</tr>'
        ).join("");
        await refreshUserScopedData();
      } finally {
        btn.disabled = false;
      }
    }

    function renderDeveloperPortal() {
      const keysEl = document.getElementById("apiKeysList");
      if (keysEl) {
        keysEl.innerHTML = state.apiKeys.length === 0
          ? '<div style="color:var(--text-muted);font-size:13px;">No API keys created yet.</div>'
          : state.apiKeys.map(k =>
            '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);gap:10px;">' +
              '<div>' +
                '<div style="font-weight:600;">' + k.name + '</div>' +
                '<div class="mono" style="font-size:12px;color:var(--text-muted);">' + k.prefix + ' · ' + (k.active ? "Active" : "Revoked") + '</div>' +
              '</div>' +
              (k.active ? '<button class="btn btn-danger btn-sm" onclick="revokeApiKey(\\'' + k.id + '\\')">Revoke</button>' : '') +
            '</div>'
          ).join("");
      }

      const hooksEl = document.getElementById("webhooksList");
      if (hooksEl) {
        hooksEl.innerHTML = state.webhooks.length === 0
          ? '<div style="color:var(--text-muted);font-size:13px;">No webhook endpoints registered.</div>'
          : state.webhooks.map(w =>
            '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border);gap:10px;">' +
              '<div style="min-width:0;">' +
                '<div class="mono" style="font-size:12.5px;overflow:hidden;text-overflow:ellipsis;">' + w.url + '</div>' +
                '<div style="font-size:12px;color:var(--text-muted);">Events: ' + w.events.join(", ") + '</div>' +
              '</div>' +
              '<button class="btn btn-danger btn-sm" onclick="deleteWebhook(\\'' + w.id + '\\')">Remove</button>' +
            '</div>'
          ).join("");
      }

      const delivBody = document.getElementById("webhookDeliveriesBody");
      if (delivBody) {
        delivBody.innerHTML = state.webhookDeliveries.length === 0
          ? '<tr><td colspan="5" style="text-align:center;color:var(--text-muted);padding:20px;">No webhook events dispatched yet.</td></tr>'
          : state.webhookDeliveries.slice(0, 12).map(d =>
            '<tr>' +
              '<td class="mono">' + fmtTime(d.created_at) + '</td>' +
              '<td class="mono">' + d.event_type + '</td>' +
              '<td class="mono">' + (d.job_id ? d.job_id.slice(0, 8) + '…' : "—") + '</td>' +
              '<td class="mono">' + d.signature.slice(0, 18) + '…</td>' +
              '<td><span class="status-text status-pass">' + d.status_code + ' OK</span></td>' +
            '</tr>'
          ).join("");
      }

      const snippetEl = document.getElementById("devCurlSnippet");
      if (snippetEl) {
        const origin = window.location.origin;
        const uid = state.activeUserId || "<USER_ID>";
        snippetEl.textContent =
          'curl -X POST "' + origin + '/v1/generations?user_id=' + uid + '" \\\\\\n' +
          '  -H "Content-Type: application/json" \\\\\\n' +
          '  -d \\'{\\n' +
          '    "provider": "hf-zerocpu",\\n' +
          '    "model": "hf-llama-3-70b",\\n' +
          '    "task_type": "structured_text",\\n' +
          '    "input": { "prompt": "Generate product report" },\\n' +
          '    "acceptance_policy": { "schema_valid": true, "minimum_completeness": 1.0 },\\n' +
          '    "billing": { "reservation_credits": 25, "charge_mode": "success_only" }\\n' +
          '  }\\'';
      }
    }

    async function createApiKey() {
      const name = document.getElementById("newKeyName").value.trim() || "Developer Key";
      const res = await fetch("/v1/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, user_id: state.activeUserId })
      }).then(r => r.json());
      if (res.secret_key) {
        document.getElementById("newKeySecret").textContent = res.secret_key;
        document.getElementById("newKeyBanner").style.display = "flex";
      }
      document.getElementById("newKeyName").value = "";
      await loadAllData();
    }

    async function revokeApiKey(id) {
      await fetch("/v1/api-keys/" + encodeURIComponent(id), { method: "DELETE" });
      await loadAllData();
    }

    async function createWebhook() {
      const url = document.getElementById("newWebhookUrl").value.trim();
      if (!url) return;
      await fetch("/v1/webhooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, events: ["*"] })
      });
      document.getElementById("newWebhookUrl").value = "";
      await loadAllData();
    }

    async function deleteWebhook(id) {
      await fetch("/v1/webhooks/" + encodeURIComponent(id), { method: "DELETE" });
      await loadAllData();
    }

    async function refreshArchitectureAudit() {
      const statusEl = document.getElementById("archAuditStatus");
      if (!statusEl) return;
      try {
        const [data, report] = await Promise.all([
          fetch("/v1/architecture/audit").then(r => r.json()),
          fetch("/v1/export/report?format=json").then(r => r.json()),
        ]);
        statusEl.textContent = data.overall_status + " · " + data.checks_passed + "/" + data.total_checks + " Controls Verified";
        statusEl.className = "status-text " + (data.overall_status === "PASS" ? "status-pass" : "status-fail");

        // Populate live SVG cost comparison chart from executed E1-E10 summary
        const s = (report.benchmark_e1_to_e10 && report.benchmark_e1_to_e10.summary) || {};
        const bars = [
          { label: "Baseline A (Submit)", val: Number(s.baseline_a_total || 0), color: "#94a3b8" },
          { label: "Baseline B (HTTP 200)", val: Number(s.baseline_b_total || 0), color: "#64748b" },
          { label: "SOABI User Charge", val: Number(s.soabi_total || 0), color: "#16a34a" },
          { label: "Credits Protected", val: Number(s.user_credits_protected || 0), color: "#d97706" },
        ];
        const maxVal = Math.max(10, ...bars.map(b => b.val));
        const chartSvg = document.getElementById("archCostChart");
        if (chartSvg) {
          chartSvg.innerHTML = bars.map((b, idx) => {
            const y = 18 + idx * 46;
            const barW = Math.round((b.val / maxVal) * 230);
            return '<text x="8" y="' + (y + 18) + '" font-size="11.5" font-weight="600" fill="#334155">' + b.label + '</text>' +
              '<rect x="168" y="' + (y + 4) + '" width="' + barW + '" height="20" rx="4" fill="' + b.color + '" />' +
              '<text x="' + (176 + barW) + '" y="' + (y + 18) + '" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="600" fill="#0f172a">' + fmtNum(b.val) + ' cr</text>';
          }).join("");
        }
        const cap = document.getElementById("archChartCaption");
        if (cap && s.assertions_passed !== undefined) {
          cap.textContent = s.assertions_passed + "/" + s.total_cases + " Passed · " + s.avg_eval_latency_ms + "ms/job";
        }

        document.getElementById("archAuditBody").innerHTML = (data.checks || []).map(c =>
          '<tr>' +
            '<td class="mono">' + c.id + '</td>' +
            '<td style="font-weight:500;">' + c.control + '</td>' +
            '<td class="mono">' + c.measured + '</td>' +
            '<td style="color:var(--text-secondary);">' + c.detail + '</td>' +
            '<td><span class="status-text ' + (c.passed ? "status-pass" : "status-fail") + '">' + (c.passed ? "PASS" : "FAIL") + '</span></td>' +
          '</tr>'
        ).join("");

        document.getElementById("archTraceBody").innerHTML = (data.traceability_matrix || []).map(r =>
          '<tr>' +
            '<td class="mono">' + r.req_id + '</td>' +
            '<td><div style="font-weight:500;">' + r.requirement + '</div><div class="mono" style="font-size:11.5px;color:var(--text-muted);">' + r.module + '</div></td>' +
            '<td class="mono">' + r.test_cases + '</td>' +
            '<td><span class="status-text status-pass">' + r.status + '</span></td>' +
          '</tr>'
        ).join("");

        document.getElementById("archRiskBody").innerHTML = (data.risk_register || []).map(rk =>
          '<tr>' +
            '<td class="mono">' + rk.id + '</td>' +
            '<td><span class="status-text ' + (rk.severity === "High" ? "status-fail" : rk.severity === "Medium" ? "status-warn" : "status-muted") + '">' + rk.severity + '</span><div style="font-size:11.5px;color:var(--text-muted);">' + rk.category + '</div></td>' +
            '<td><div>' + rk.finding + '</div><div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">Mitigation: ' + rk.mitigation + '</div></td>' +
          '</tr>'
        ).join("");
      } catch (err) {
        statusEl.textContent = "Audit Error";
        statusEl.className = "status-text status-fail";
      }
    }

    function openUserModal() {
      document.getElementById("modalError").style.display = "none";
      document.getElementById("userModal").classList.add("open");
    }

    function closeUserModal() {
      document.getElementById("userModal").classList.remove("open");
    }

    async function submitCreateUser() {
      const errEl = document.getElementById("modalError");
      errEl.style.display = "none";
      const email = document.getElementById("newEmail").value.trim();
      const name = document.getElementById("newName").value.trim();
      const initial_credits = Number(document.getElementById("newCredits").value || 500);

      const res = await fetch("/v1/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name, initial_credits })
      });
      const data = await res.json();
      if (!res.ok) {
        errEl.textContent = data.detail || "Unable to create user";
        errEl.style.display = "block";
        return;
      }
      state.activeUserId = data.id;
      state.selectedJob = null;
      closeUserModal();
      await loadAllData();
    }

    recomputeEconomics();
    loadAllData();
  </script>
</body>
</html>`;
}
