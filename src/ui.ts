export function renderConsoleHtml(): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Cloud Dynasty — Success-Only Credits | Beyond Boundaries. Beyond Time.</title>
  <meta name="description" content="Built on Vision, United by Purpose, Defined by Infinity. Quality-gated Success-Only AI Credits billing infrastructure by Cloud Dynasty." />
  <meta property="og:title" content="Cloud Dynasty — Success-Only Credits" />
  <meta property="og:description" content="Beyond Boundaries, Beyond Time. Generate → Validate → Approve → Charge AI billing infrastructure." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,400;1,600&family=IBM+Plex+Mono:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;500;600;700&family=Space+Grotesk:wght@500;600&display=swap" rel="stylesheet" />
  <style>
    :root {
      /* Core */
      --cd-black: #030509;
      --cd-midnight: #080F1D;
      --cd-surface: #101827;

      /* Typography */
      --cd-ivory: #F4F3EF;
      --cd-muted: #929CAB;
      --cd-silver: #D9E0E8;

      /* Accents */
      --cd-platinum: #AAB7C8;
      --cd-gold: #C8A96B;
      --cd-blue: #315D91;
      --cd-violet: #6550A0;

      /* Borders */
      --cd-border: #252F3D;

      /* Fonts */
      --cd-heading: "Cormorant Garamond", Georgia, serif;
      --cd-display: "Instrument Serif", Georgia, serif;
      --cd-body: "Manrope", -apple-system, BlinkMacSystemFont, sans-serif;
      --cd-nav: "Space Grotesk", sans-serif;
      --cd-label: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace;

      /* Layout */
      --cd-radius: 14px;
      --cd-section-space: 120px;
      --cd-container: 1440px;

      /* Effects */
      --cd-transition: 400ms cubic-bezier(0.16, 1, 0.3, 1);
      --cd-shadow: 0 20px 60px #00000055;

      /* Semantic Data States (WCAG AA on Midnight Surfaces) */
      --cd-pass: #4ade80;
      --cd-warn: #C8A96B;
      --cd-fail: #f87171;
    }

    * { box-sizing: border-box; }

    html, body {
      margin: 0;
      padding: 0;
      background-color: var(--cd-black);
      color: var(--cd-ivory);
      font-family: var(--cd-body);
      font-size: 14.5px;
      line-height: 1.6;
      letter-spacing: 0.008em;
      -webkit-font-smoothing: antialiased;
      overflow-x: hidden;
    }

    /* Subtle Celestial Atmospheric Backdrop */
    body::before {
      content: "";
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 0;
      background:
        radial-gradient(ellipse 68% 46% at 82% 8%, rgba(49, 93, 145, 0.14), transparent 68%),
        radial-gradient(ellipse 52% 40% at 14% 88%, rgba(101, 80, 160, 0.09), transparent 68%),
        radial-gradient(ellipse 40% 30% at 50% 0%, rgba(200, 169, 107, 0.05), transparent 64%);
      animation: cdCosmicDrift 26s ease-in-out infinite alternate;
    }

    @keyframes cdCosmicDrift {
      0% { opacity: 0.85; transform: translate3d(0, 0, 0); }
      100% { opacity: 1; transform: translate3d(0, -10px, 0); }
    }

    @keyframes cdFadeIn {
      from { opacity: 0; transform: translateY(8px); }
      to { opacity: 1; transform: translateY(0); }
    }

    @keyframes cdEmblemOrbit {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    /* Refined Celestial Scroll Progress Indicator */
    .celestial-progress {
      position: fixed;
      top: 0;
      left: 0;
      width: 0%;
      height: 2px;
      background: linear-gradient(90deg, var(--cd-blue), var(--cd-platinum), var(--cd-gold));
      z-index: 100;
      pointer-events: none;
      transition: width 120ms ease-out;
    }

    .app-shell {
      position: relative;
      z-index: 1;
      display: flex;
      min-height: 100vh;
    }

    /* Sidebar — Midnight Navy */
    .sidebar {
      width: 268px;
      flex-shrink: 0;
      background: rgba(8, 15, 29, 0.92);
      border-right: 1px solid var(--cd-border);
      display: flex;
      flex-direction: column;
      padding: 22px 16px;
    }

    .sidebar-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 4px 8px 18px;
      border-bottom: 1px solid var(--cd-border);
      margin-bottom: 18px;
    }

    .sidebar-brand-title {
      font-family: var(--cd-heading);
      font-size: 19px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      background: linear-gradient(90deg, var(--cd-ivory) 0%, var(--cd-silver) 60%, var(--cd-platinum) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      white-space: nowrap;
    }

    .sidebar-brand-sub {
      font-family: var(--cd-label);
      font-size: 10.5px;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      color: var(--cd-gold);
      margin-top: 1px;
    }

    .nav-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
      flex: 1;
    }

    .nav-btn {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: space-between;
      width: 100%;
      text-align: left;
      background: transparent;
      border: 1px solid transparent;
      border-radius: 10px;
      padding: 10px 12px;
      font-family: var(--cd-nav);
      font-size: 13px;
      font-weight: 500;
      color: var(--cd-muted);
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 180ms ease, color 180ms ease, border-color 180ms ease;
    }

    .nav-btn:hover {
      background: rgba(16, 24, 39, 0.85);
      color: var(--cd-ivory);
    }

    .nav-btn.active {
      background: var(--cd-surface);
      color: var(--cd-ivory);
      border-color: var(--cd-border);
    }

    .nav-btn.active::after {
      content: "";
      position: absolute;
      left: 12px;
      right: 12px;
      bottom: 0;
      height: 1px;
      background: linear-gradient(90deg, var(--cd-gold), transparent);
    }

    .nav-idx {
      font-family: var(--cd-label);
      font-size: 11px;
      color: var(--cd-platinum);
      margin-right: 8px;
      opacity: 0.78;
    }

    .nav-btn.active .nav-idx {
      color: var(--cd-gold);
      opacity: 1;
    }

    .nav-count {
      font-family: var(--cd-label);
      font-variant-numeric: tabular-nums;
      font-size: 11.5px;
      color: var(--cd-platinum);
    }

    .sidebar-foot {
      padding-top: 16px;
      margin-top: 16px;
      border-top: 1px solid var(--cd-border);
      font-size: 11.5px;
      color: var(--cd-muted);
      line-height: 1.55;
    }

    .sidebar-foot strong {
      display: block;
      font-family: var(--cd-heading);
      font-size: 14px;
      font-weight: 600;
      letter-spacing: 0.06em;
      color: var(--cd-silver);
      margin-bottom: 3px;
    }

    /* Main Column */
    .main-col {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    /* Top Header — Transparent Midnight Glass (3-Zone Contract) */
    .top-bar {
      height: 64px;
      background: rgba(8, 15, 29, 0.78);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--cd-border);
      padding: 0 28px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 32px;
      position: sticky;
      top: 0;
      z-index: 30;
    }

    .top-brand-link {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
      color: var(--cd-ivory);
      font-family: var(--cd-heading);
      font-size: 18px;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
      white-space: nowrap;
      flex-shrink: 0;
    }

    .top-nav {
      display: flex;
      align-items: center;
      gap: 24px;
      min-width: 0;
    }

    .top-nav-link {
      position: relative;
      background: transparent;
      border: none;
      padding: 6px 0;
      font-family: var(--cd-nav);
      font-size: 13px;
      font-weight: 500;
      letter-spacing: 0.04em;
      color: var(--cd-silver);
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
      transition: color 180ms ease;
    }

    .top-nav-link::after {
      content: "";
      position: absolute;
      left: 0;
      right: 0;
      bottom: 0;
      height: 1px;
      background: linear-gradient(90deg, var(--cd-platinum), var(--cd-gold));
      transform: scaleX(0);
      transform-origin: left;
      transition: transform 240ms cubic-bezier(0.16, 1, 0.3, 1);
    }

    .top-nav-link:hover,
    .top-nav-link.active {
      color: var(--cd-ivory);
    }

    .top-nav-link:hover::after,
    .top-nav-link.active::after {
      transform: scaleX(1);
    }

    .header-actions {
      display: flex;
      align-items: center;
      gap: 12px;
      flex-shrink: 0;
    }

    .user-select {
      height: 36px;
      padding: 0 12px;
      border: 1px solid var(--cd-border);
      border-radius: 10px;
      background: var(--cd-surface);
      color: var(--cd-ivory);
      font-family: var(--cd-body);
      font-size: 12.5px;
      max-width: 220px;
    }

    /* Buttons — Metallic Gradient Outline & Dynasty Gold */
    .btn {
      position: relative;
      overflow: hidden;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      height: 38px;
      padding: 0 18px;
      border-radius: 10px;
      border: 1px solid var(--cd-border);
      font-family: var(--cd-nav);
      font-size: 12.5px;
      font-weight: 500;
      letter-spacing: 0.04em;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
      text-decoration: none;
      transition: transform 180ms ease, border-color 180ms ease, background-color 180ms ease, color 180ms ease;
    }

    .btn::before {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(120deg, transparent 20%, rgba(217, 224, 232, 0.12) 50%, transparent 80%);
      transform: translateX(-100%);
      transition: transform 550ms ease;
      pointer-events: none;
    }

    .btn:hover:not(:disabled)::before {
      transform: translateX(100%);
    }

    .btn:hover:not(:disabled) {
      transform: translateY(-1px);
    }

    .btn:disabled {
      opacity: 0.45;
      cursor: not-allowed;
    }

    .btn:focus-visible,
    .nav-btn:focus-visible,
    .top-nav-link:focus-visible,
    input:focus-visible,
    select:focus-visible {
      outline: 2px solid var(--cd-gold);
      outline-offset: 2px;
    }

    .btn-primary {
      background: linear-gradient(135deg, rgba(16, 24, 39, 0.95), rgba(8, 15, 29, 0.95));
      color: var(--cd-ivory);
      border-color: var(--cd-platinum);
    }

    .btn-primary:hover:not(:disabled) {
      border-color: var(--cd-ivory);
      background: linear-gradient(135deg, #172338, #0d172b);
    }

    .btn-accent {
      background: linear-gradient(135deg, #C8A96B 0%, #9E7E43 100%);
      color: var(--cd-black);
      border-color: var(--cd-gold);
      font-weight: 600;
    }

    .btn-accent:hover:not(:disabled) {
      background: linear-gradient(135deg, #d7b97d 0%, #b3904f 100%);
    }

    .btn-secondary {
      background: rgba(16, 24, 39, 0.72);
      color: var(--cd-silver);
      border-color: var(--cd-border);
    }

    .btn-secondary:hover:not(:disabled) {
      border-color: var(--cd-platinum);
      color: var(--cd-ivory);
    }

    .btn-danger {
      background: rgba(16, 24, 39, 0.72);
      color: var(--cd-fail);
      border-color: rgba(248, 113, 113, 0.35);
    }

    .btn-danger:hover:not(:disabled) {
      background: rgba(248, 113, 113, 0.12);
      border-color: var(--cd-fail);
    }

    .btn-sm {
      height: 31px;
      padding: 0 12px;
      font-size: 12px;
      border-radius: 8px;
    }

    /* Content Viewport */
    .content {
      padding: 28px;
      max-width: var(--cd-container);
      width: 100%;
      margin: 0 auto;
    }

    /* Sovereign Entrance Banner */
    .entrance-banner {
      background: linear-gradient(135deg, rgba(16, 24, 39, 0.92) 0%, rgba(8, 15, 29, 0.88) 70%, rgba(49, 93, 145, 0.16) 100%);
      border: 1px solid var(--cd-border);
      border-radius: var(--cd-radius);
      padding: 26px 28px;
      margin-bottom: 22px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 24px;
      box-shadow: var(--cd-shadow);
      animation: cdFadeIn var(--cd-transition);
    }

    .entrance-kicker {
      font-family: var(--cd-label);
      font-size: 11px;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: var(--cd-gold);
      margin-bottom: 8px;
    }

    .entrance-headline {
      margin: 0;
      font-family: var(--cd-heading);
      font-size: clamp(1.75rem, 2.8vw, 2.55rem);
      font-weight: 600;
      line-height: 1.12;
      letter-spacing: -0.01em;
      color: var(--cd-ivory);
      text-wrap: balance;
    }

    .entrance-italic {
      font-family: var(--cd-display);
      font-style: italic;
      font-weight: 400;
      color: var(--cd-silver);
      margin: 6px 0 10px;
      font-size: 18px;
    }

    .entrance-meta {
      font-size: 12.5px;
      color: var(--cd-muted);
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }

    /* Section Headings */
    .section-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
      margin-bottom: 22px;
    }

    .section-numeral {
      font-family: var(--cd-label);
      font-size: 11px;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: var(--cd-gold);
      margin-bottom: 4px;
    }

    .section-title {
      margin: 0;
      font-family: var(--cd-heading);
      font-size: 30px;
      font-weight: 600;
      letter-spacing: -0.01em;
      color: var(--cd-ivory);
      line-height: 1.15;
      text-wrap: balance;
    }

    .section-desc {
      margin: 6px 0 0;
      font-size: 13.5px;
      color: var(--cd-muted);
      max-width: 72ch;
    }

    /* KPI Strip — Midnight Glass Surfaces */
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }

    .kpi-box {
      background: rgba(16, 24, 39, 0.78);
      border: 1px solid var(--cd-border);
      border-radius: var(--cd-radius);
      padding: 18px 20px;
      transition: transform 200ms ease, border-color 200ms ease;
    }

    .kpi-box:hover {
      transform: translateY(-2px);
      border-color: rgba(170, 183, 200, 0.42);
    }

    .kpi-label {
      font-family: var(--cd-label);
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: var(--cd-muted);
      margin-bottom: 8px;
    }

    .kpi-value {
      font-family: var(--cd-label);
      font-variant-numeric: tabular-nums;
      font-size: 26px;
      font-weight: 600;
      color: var(--cd-ivory);
      letter-spacing: -0.02em;
    }

    .kpi-meta {
      margin-top: 8px;
      font-size: 12px;
      color: var(--cd-silver);
      opacity: 0.82;
    }

    /* Grid & Midnight Glass Panels */
    .two-col {
      display: grid;
      grid-template-columns: 5fr 7fr;
      gap: 20px;
      align-items: start;
    }

    .panel {
      background: rgba(16, 24, 39, 0.78);
      border: 1px solid var(--cd-border);
      border-radius: var(--cd-radius);
      padding: 22px;
    }

    .panel-title {
      margin: 0 0 16px;
      font-family: var(--cd-heading);
      font-size: 22px;
      font-weight: 600;
      color: var(--cd-ivory);
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }

    .divider {
      height: 1px;
      background: var(--cd-border);
      margin: 18px 0;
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
      font-family: var(--cd-label);
      font-size: 11px;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--cd-platinum);
      margin-bottom: 6px;
    }

    input[type="text"],
    input[type="email"],
    input[type="number"],
    select,
    textarea {
      width: 100%;
      min-height: 40px;
      padding: 8px 12px;
      border: 1px solid var(--cd-border);
      border-radius: 10px;
      background: var(--cd-midnight);
      color: var(--cd-ivory);
      font-family: var(--cd-body);
      font-size: 13.5px;
      transition: border-color 180ms ease;
    }

    input:focus, select:focus, textarea:focus {
      border-color: var(--cd-gold);
      outline: none;
    }

    .checkbox-row {
      display: flex;
      align-items: center;
      gap: 10px;
      font-family: var(--cd-body);
      text-transform: none;
      letter-spacing: 0;
      font-size: 13.5px;
      color: var(--cd-silver);
      cursor: pointer;
    }

    .checkbox-row input {
      width: 16px;
      height: 16px;
      accent-color: var(--cd-gold);
    }

    /* Segmented Controls */
    .seg-bar {
      display: inline-flex;
      background: var(--cd-midnight);
      border: 1px solid var(--cd-border);
      border-radius: 10px;
      padding: 4px;
      gap: 4px;
      flex-wrap: wrap;
    }

    .seg-btn {
      background: transparent;
      border: none;
      border-radius: 7px;
      padding: 6px 12px;
      font-family: var(--cd-nav);
      font-size: 12px;
      font-weight: 500;
      color: var(--cd-muted);
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 160ms ease, color 160ms ease;
    }

    .seg-btn.active {
      background: var(--cd-surface);
      color: var(--cd-ivory);
      border: 1px solid var(--cd-border);
    }

    /* Tables */
    .table-wrap {
      overflow-x: auto;
      border: 1px solid var(--cd-border);
      border-radius: var(--cd-radius);
      background: rgba(16, 24, 39, 0.72);
    }

    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }

    th, td {
      padding: 11px 14px;
      text-align: left;
      border-bottom: 1px solid var(--cd-border);
      vertical-align: middle;
    }

    th {
      font-family: var(--cd-label);
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--cd-platinum);
      background: var(--cd-midnight);
      white-space: nowrap;
    }

    tr:last-child td {
      border-bottom: none;
    }

    tbody tr:hover {
      background: rgba(49, 93, 145, 0.1);
    }

    .num {
      font-family: var(--cd-label);
      font-variant-numeric: tabular-nums;
      text-align: right;
      white-space: nowrap;
    }

    .mono {
      font-family: var(--cd-label);
      font-variant-numeric: tabular-nums;
    }

    /* Unboxed semantic status text (Zero-Pill Rule) */
    .status-text {
      font-family: var(--cd-label);
      font-weight: 600;
      font-size: 12px;
      white-space: nowrap;
    }
    .status-pass { color: var(--cd-pass); }
    .status-fail { color: var(--cd-fail); }
    .status-warn { color: var(--cd-warn); }
    .status-muted { color: var(--cd-muted); }

    /* Code / Report blocks */
    pre {
      margin: 0;
      background: var(--cd-black);
      color: var(--cd-silver);
      border: 1px solid var(--cd-border);
      border-radius: 10px;
      padding: 16px;
      font-family: var(--cd-label);
      font-size: 12px;
      line-height: 1.55;
      overflow-x: auto;
      max-height: 360px;
    }

    /* Pipeline Steps */
    .flow-list {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-bottom: 16px;
    }

    .flow-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 9px 0;
      border-bottom: 1px solid var(--cd-border);
      font-size: 13px;
      color: var(--cd-silver);
    }

    .flow-row:last-child {
      border-bottom: none;
    }

    .error-banner {
      margin-top: 12px;
      padding: 10px 14px;
      background: rgba(248, 113, 113, 0.1);
      border: 1px solid rgba(248, 113, 113, 0.35);
      border-radius: 10px;
      color: var(--cd-fail);
      font-size: 12.5px;
    }

    .info-strip {
      padding: 14px 18px;
      background: rgba(16, 24, 39, 0.85);
      border: 1px solid var(--cd-border);
      border-radius: var(--cd-radius);
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-bottom: 18px;
      font-size: 13px;
      color: var(--cd-silver);
    }

    /* Seven Pillars & Brand Architecture Grid */
    .pillars-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 18px;
      margin-bottom: 24px;
    }

    .pillar-card {
      background: rgba(16, 24, 39, 0.78);
      border: 1px solid var(--cd-border);
      border-radius: var(--cd-radius);
      padding: 22px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 12px;
      transition: transform 220ms ease, border-color 220ms ease;
    }

    .pillar-card:hover {
      transform: translateY(-2px);
      border-color: var(--cd-gold);
    }

    .pillar-num {
      font-family: var(--cd-label);
      font-size: 11px;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: var(--cd-gold);
    }

    .pillar-title {
      margin: 4px 0 0;
      font-family: var(--cd-heading);
      font-size: 24px;
      font-weight: 600;
      color: var(--cd-ivory);
    }

    .pillar-sub {
      font-family: var(--cd-display);
      font-style: italic;
      font-size: 17px;
      color: var(--cd-silver);
    }

    .swatch-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
      margin-bottom: 24px;
    }

    .swatch-box {
      border: 1px solid var(--cd-border);
      border-radius: 12px;
      overflow: hidden;
      background: var(--cd-surface);
    }

    .swatch-color {
      height: 54px;
      border-bottom: 1px solid var(--cd-border);
    }

    .swatch-info {
      padding: 10px 12px;
      font-size: 12.5px;
    }

    /* THE LIGHT REALM — Signature Contrast Section */
    .light-realm {
      margin-top: 48px;
      background: linear-gradient(155deg, #F4F3EF 0%, #D9E0E8 100%);
      color: #030509;
      border-radius: var(--cd-radius);
      border: 1px solid rgba(170, 183, 200, 0.7);
      padding: 44px 36px;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 28px;
    }

    .light-realm-kicker {
      font-family: var(--cd-label);
      font-size: 11px;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: #315D91;
      margin-bottom: 10px;
      font-weight: 600;
    }

    .light-realm-headline {
      margin: 0;
      font-family: var(--cd-heading);
      font-size: clamp(1.9rem, 3vw, 2.75rem);
      font-weight: 700;
      color: #030509;
      line-height: 1.1;
      text-wrap: balance;
    }

    .light-realm-sub {
      font-family: var(--cd-display);
      font-style: italic;
      font-size: 20px;
      color: #080F1D;
      margin: 10px 0 8px;
    }

    .light-realm-copy {
      margin: 0;
      color: #252F3D;
      font-size: 14.5px;
      max-width: 58ch;
    }

    .btn-light-realm {
      background: #080F1D;
      color: #F4F3EF;
      border: 1px solid #030509;
      height: 44px;
      padding: 0 22px;
      border-radius: 10px;
      font-family: var(--cd-nav);
      font-size: 12.5px;
      font-weight: 600;
      letter-spacing: 0.08em;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 180ms ease, transform 180ms ease;
    }

    .btn-light-realm:hover {
      background: #315D91;
      transform: translateY(-1px);
    }

    /* Monumental Dynasty Footer */
    .dynasty-footer {
      margin-top: 36px;
      padding: 40px 28px 32px;
      border-top: 1px solid var(--cd-border);
      background: rgba(8, 15, 29, 0.72);
    }

    .footer-inner {
      max-width: var(--cd-container);
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .footer-monument {
      font-family: var(--cd-heading);
      font-size: clamp(2.1rem, 4.4vw, 3.8rem);
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      background: linear-gradient(90deg, var(--cd-ivory) 0%, var(--cd-silver) 55%, var(--cd-gold) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      line-height: 1.05;
    }

    .footer-bottom {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      border-top: 1px solid var(--cd-border);
      padding-top: 18px;
      font-size: 12.5px;
      color: var(--cd-muted);
    }

    .footer-links {
      display: flex;
      gap: 20px;
      flex-wrap: wrap;
    }

    .footer-link {
      background: transparent;
      border: none;
      padding: 0;
      font-family: var(--cd-nav);
      font-size: 12.5px;
      color: var(--cd-silver);
      cursor: pointer;
    }

    .footer-link:hover {
      color: var(--cd-gold);
    }

    /* Modal */
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(3, 5, 9, 0.76);
      backdrop-filter: blur(8px);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 16px;
      z-index: 60;
    }
    .modal-backdrop.open {
      display: flex;
    }
    .modal {
      background: var(--cd-surface);
      border: 1px solid var(--cd-platinum);
      border-radius: var(--cd-radius);
      padding: 24px;
      width: 100%;
      max-width: 440px;
      box-shadow: var(--cd-shadow);
    }

    .view { display: none; }
    .view.active {
      display: block;
      animation: cdFadeIn 280ms cubic-bezier(0.16, 1, 0.3, 1);
    }

    @media (max-width: 1120px) {
      .kpi-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .two-col { grid-template-columns: 1fr; }
      .pillars-grid { grid-template-columns: 1fr; }
      .swatch-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .top-nav { display: none; }
    }

    @media (max-width: 768px) {
      .app-shell { flex-direction: column; }
      .sidebar {
        width: 100%;
        border-right: none;
        border-bottom: 1px solid var(--cd-border);
        padding: 12px 16px;
      }
      .nav-list {
        flex-direction: row;
        overflow-x: auto;
      }
      .sidebar-foot { display: none; }
      .top-bar { padding: 0 16px; gap: 12px; }
      .content { padding: 16px; }
      .field-row { grid-template-columns: 1fr; }
      .light-realm { padding: 28px 20px; }
    }

    @media (prefers-reduced-motion: reduce) {
      body::before,
      .entrance-banner,
      .view.active,
      .emblem-orbit {
        animation: none !important;
      }
      *, *::before, *::after {
        transition-duration: 0.01ms !important;
      }
    }

    @media print {
      .sidebar, .top-bar, .no-print, .celestial-progress, .light-realm, .dynasty-footer { display: none !important; }
      .content { max-width: 100%; padding: 0; }
      body { background: #ffffff; color: #030509; }
      .panel, .table-wrap, .kpi-box { break-inside: avoid; background: #ffffff; color: #030509; border-color: #cbd5e1; }
    }
  </style>
</head>
<body>
  <div class="celestial-progress" id="celestialProgress"></div>

  <div class="app-shell">
    <!-- Left Sidebar — Midnight Navy -->
    <aside class="sidebar">
      <div class="sidebar-brand">
        <svg width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <circle cx="20" cy="20" r="18" stroke="#AAB7C8" stroke-width="1" stroke-opacity="0.45" />
          <path d="M20 5L29 14L20 23L11 14L20 5Z" stroke="#C8A96B" stroke-width="1.35" />
          <path d="M9 26C12 22.5 16 21 20 21C24 21 28 22.5 31 26" stroke="#D9E0E8" stroke-width="1.35" stroke-linecap="round" />
          <path d="M13 30.5C15.5 28.5 17.7 27.8 20 27.8C22.3 27.8 24.5 28.5 27 30.5" stroke="#315D91" stroke-width="1.35" stroke-linecap="round" />
          <circle cx="20" cy="14" r="2" fill="#C8A96B" />
        </svg>
        <div>
          <div class="sidebar-brand-title">Cloud Dynasty</div>
          <div class="sidebar-brand-sub">Success-Only Credits</div>
        </div>
      </div>

      <nav class="nav-list" aria-label="Cloud Dynasty Workspace Navigation">
        <button class="nav-btn active" data-view="workbench" onclick="switchView('workbench', this)">
          <span><span class="nav-idx">01</span>Generation Workbench</span>
        </button>
        <button class="nav-btn" data-view="jobs" onclick="switchView('jobs', this)">
          <span><span class="nav-idx">02</span>Jobs &amp; Review</span>
          <span class="nav-count" id="navJobCount">0</span>
        </button>
        <button class="nav-btn" data-view="ledger" onclick="switchView('ledger', this)">
          <span><span class="nav-idx">03</span>Dual Ledger &amp; Holds</span>
          <span class="nav-count" id="navLedgerCount">0</span>
        </button>
        <button class="nav-btn" data-view="policies" onclick="switchView('policies', this)">
          <span><span class="nav-idx">04</span>Quality Policies</span>
        </button>
        <button class="nav-btn" data-view="economics" onclick="switchView('economics', this)">
          <span><span class="nav-idx">05</span>Goodput &amp; Experiments</span>
        </button>
        <button class="nav-btn" data-view="developer" onclick="switchView('developer', this)">
          <span><span class="nav-idx">06</span>Developer Portal</span>
        </button>
        <button class="nav-btn" data-view="architecture" onclick="switchView('architecture', this)">
          <span><span class="nav-idx">07</span>Architecture &amp; Audit</span>
        </button>
        <button class="nav-btn" data-view="dynasty" onclick="switchView('dynasty', this)">
          <span><span class="nav-idx">Ω</span>Dynasty Identity</span>
        </button>
      </nav>

      <div class="sidebar-foot">
        <strong>Beyond Boundaries. Beyond Time.</strong>
        Built on Vision, United by Purpose, Defined by Infinity.
      </div>
    </aside>

    <!-- Main Workspace -->
    <div class="main-col">
      <!-- Top Bar (Transparent Midnight Glass — Strict 3-Zone Contract) -->
      <header class="top-bar">
        <a href="#top" class="top-brand-link" onclick="event.preventDefault(); switchView('workbench');">
          <span>CLOUD DYNASTY</span>
        </a>

        <nav class="top-nav" aria-label="Editorial Navigation">
          <button class="top-nav-link active" data-top-view="workbench" onclick="switchView('workbench')">Workbench</button>
          <button class="top-nav-link" data-top-view="dynasty" onclick="switchView('dynasty')">Brand Pillars</button>
          <button class="top-nav-link" data-top-view="economics" onclick="switchView('economics')">Goodput Lab</button>
          <button class="top-nav-link" data-top-view="architecture" onclick="switchView('architecture')">Audit &amp; Exports</button>
        </nav>

        <div class="header-actions">
          <select id="userSwitcher" class="user-select" onchange="onUserChange()" aria-label="Select Active User"></select>
          <button class="btn btn-primary" onclick="openUserModal()">New User</button>
        </div>
      </header>

      <main class="content" id="top">
        <!-- Sovereign Entrance Strip -->
        <div class="entrance-banner">
          <div>
            <div class="entrance-kicker">Cloud Dynasty · Eternal Luxury × Digital Sovereignty</div>
            <h1 class="entrance-headline">Beyond Boundaries, Beyond Time.</h1>
            <div class="entrance-italic">We were made to redefine infinity — compute settles only when quality passes.</div>
            <div class="entrance-meta">
              <span>Success-Only Credits</span>
              <span aria-hidden="true">·</span>
              <span>Generate → Validate → Approve → Charge</span>
              <span aria-hidden="true">·</span>
              <span>Infinite Possibilities, One Eternal Dynasty</span>
            </div>
          </div>
          <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;">
            <button class="btn btn-secondary" onclick="switchView('dynasty')">Seven Pillars Architecture ↗</button>
          </div>
        </div>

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
              <div class="section-numeral">04 · The Creation</div>
              <h2 class="section-title">Quality-Gated Generation Workbench</h2>
              <p class="section-desc">Reserve credits before inference, run deterministic schema and quality checks, and commit user charges only on validated approval.</p>
            </div>
          </div>

          <div class="two-col">
            <div class="panel">
              <h3 class="panel-title">Submit Generation Request</h3>

              <div class="field">
                <label for="wbPrompt">Generation Prompt</label>
                <input id="wbPrompt" type="text" value="Generate a structured sovereign enterprise briefing for Cloud Dynasty" />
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

              <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:6px;">
                <button class="btn btn-accent" id="wbRunBtn" onclick="executeGeneration()">Run Quality-Gated Generation</button>
                <button class="btn btn-secondary" onclick="testDuplicateIdempotency()">Test Duplicate Request</button>
              </div>
              <div id="wbError" class="error-banner" style="display:none;"></div>
            </div>

            <div class="panel">
              <h3 class="panel-title">
                <span>Settlement &amp; Quality Inspection</span>
                <span id="wbResultStatus" class="status-text status-muted">Awaiting execution</span>
              </h3>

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
              <div class="section-numeral">02 · Sovereign Governance</div>
              <h2 class="section-title">Generation Jobs &amp; Operator Review</h2>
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
              <div class="section-numeral">03 · Dual-Ledger Treasury</div>
              <h2 class="section-title">Dual-Ledger Accounting &amp; Reservations</h2>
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
              <div class="section-numeral">04 · Quality Constitution</div>
              <h2 class="section-title">Quality Gate &amp; Abuse Protection Policies</h2>
              <p class="section-desc">Configure acceptance thresholds, schema strictness, human-in-the-loop approval gates, and retry / failure limits per task category.</p>
            </div>
          </div>

          <div class="two-col">
            <div class="panel">
              <h3 class="panel-title">Edit Task Quality Policy</h3>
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
                <button class="btn btn-accent" onclick="savePolicy()">Save Policy</button>
                <button class="btn btn-secondary" onclick="resetAbuseGuard()">Reset Active User Abuse Guard</button>
              </div>
              <div id="polSavedMsg" style="margin-top:10px;font-size:12.5px;color:var(--cd-pass);display:none;">Policy updated and logged to audit trail.</div>
            </div>

            <div class="panel">
              <h3 class="panel-title">Configured Policies</h3>
              <div id="policiesList"></div>
            </div>
          </div>
        </section>

        <!-- VIEW 5: GOODPUT, EXPERIMENTS & AUDIT -->
        <section id="view-economics" class="view">
          <div class="section-head">
            <div>
              <div class="section-numeral">05 · Celestial Intelligence</div>
              <h2 class="section-title">Goodput Unit Economics &amp; Baseline Experiments</h2>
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
            <h3 class="panel-title">
              <span>SOABI Expected Cost &amp; Contribution Margin Model (§17)</span>
              <span id="econSimStatus" class="status-text status-pass">Viable Margin</span>
            </h3>
            <div class="two-col" style="grid-template-columns:7fr 5fr;gap:20px;">
              <div>
                <div class="field-row">
                  <div class="field">
                    <label for="simUserCharge">User Charge per Approved Job (credits)</label>
                    <input id="simUserCharge" type="number" step="0.1" value="3.00" oninput="recomputeEconomics()" />
                  </div>
                  <div class="field">
                    <label for="simProviderCost">AI Provider Cost per Attempt (credits)</label>
                    <input id="simProviderCost" type="number" step="0.1" value="2.00" oninput="recomputeEconomics()" />
                  </div>
                </div>
                <div class="field-row">
                  <div class="field">
                    <label for="simEvalCost">Quality Eval + Infra Overhead (credits)</label>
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
            <h3 class="panel-title">
              <span>10-Category Ground-Truth Quality Calibration (§15)</span>
              <span id="datasetSummaryText" class="status-text status-pass"></span>
            </h3>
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
            <h3 class="panel-title">
              <span>E1–E12 Benchmark &amp; Baseline A / B / SOABI Comparison</span>
              <span id="expSummaryText" class="status-text status-pass"></span>
            </h3>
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

        <!-- VIEW 6: DEVELOPER PORTAL -->
        <section id="view-developer" class="view">
          <div class="section-head">
            <div>
              <div class="section-numeral">06 · The Connection</div>
              <h2 class="section-title">Developer Portal &amp; Webhook Gateway</h2>
              <p class="section-desc">Manage hashed developer API keys, inspect HMAC-SHA256 signed webhook deliveries, and integrate Cloud Dynasty Success-Only Credits into external AI platforms.</p>
            </div>
          </div>

          <div class="two-col" style="margin-bottom:20px;">
            <div class="panel">
              <h3 class="panel-title">API Keys</h3>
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
              <h3 class="panel-title">Register Signed Webhook Endpoint</h3>
              <div style="display:flex;gap:8px;margin-bottom:14px;">
                <input id="newWebhookUrl" type="text" placeholder="https://api.yourapp.com/webhooks/soabi" />
                <button class="btn btn-primary" onclick="createWebhook()">Add Webhook</button>
              </div>
              <div id="webhooksList"></div>
            </div>
          </div>

          <div class="two-col">
            <div class="panel">
              <h3 class="panel-title">Recent Signed Webhook Deliveries</h3>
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
              <h3 class="panel-title">Quick REST API Integration</h3>
              <pre id="devCurlSnippet">Loading integration snippet...</pre>
            </div>
          </div>
        </section>

        <!-- VIEW 7: ARCHITECTURE, TRACEABILITY & INDEPENDENT AUDIT -->
        <section id="view-architecture" class="view">
          <div class="section-head">
            <div>
              <div class="section-numeral">07 · The Legacy</div>
              <h2 class="section-title">SOABI Architecture, Independent Audit &amp; Traceability</h2>
              <p class="section-desc">Live dual-ledger invariant verification, state-machine diagram, requirement traceability matrix, risk register, and verifiable DOCX, PDF, CSV, Markdown, and JSON report exports.</p>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;" class="no-print">
              <button class="btn btn-secondary" onclick="refreshArchitectureAudit()">Re-Run Live Audit</button>
              <a class="btn btn-accent" href="/v1/export/report?format=docx" download="soabi-architecture-audit-report.docx">Export DOCX</a>
              <a class="btn btn-primary" href="/v1/export/report?format=pdf" download="soabi-architecture-audit-report.pdf">Export PDF</a>
              <a class="btn btn-secondary" href="/v1/export/report?format=csv" download="soabi-benchmark-dataset.csv">Export CSV</a>
              <a class="btn btn-secondary" href="/v1/export/report?format=markdown" download="soabi-architecture-audit-report.md">Export Markdown</a>
              <a class="btn btn-secondary" href="/v1/export/report?format=json&download=1" download="soabi-architecture-audit-report.json">Export JSON</a>
            </div>
          </div>

          <div class="panel" style="margin-bottom:20px;">
            <h3 class="panel-title">
              <span>Figure 1 — Success-Only Quality Gate &amp; Dual-Ledger State Machine</span>
              <span class="mono" style="font-size:12px;color:var(--cd-gold);">Generate → Validate → Approve → Charge</span>
            </h3>
            <div style="overflow-x:auto;">
              <svg viewBox="0 0 980 260" width="100%" style="min-width:740px;display:block;" role="img" aria-label="SOABI state machine and dual ledger architecture diagram">
                <defs>
                  <marker id="arrowPlat" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 z" fill="#AAB7C8" />
                  </marker>
                  <marker id="arrowGreen" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 z" fill="#4ade80" />
                  </marker>
                  <marker id="arrowRed" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 z" fill="#f87171" />
                  </marker>
                  <marker id="arrowGold" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                    <path d="M0,0 L8,4 L0,8 z" fill="#C8A96B" />
                  </marker>
                </defs>

                <!-- Step 1: Reserve -->
                <rect x="16" y="34" width="170" height="68" rx="10" fill="#080F1D" stroke="#252F3D" stroke-width="1.5" />
                <text x="101" y="61" text-anchor="middle" font-family="Manrope, sans-serif" font-size="13" font-weight="700" fill="#F4F3EF">1. Reserve Hold</text>
                <text x="101" y="81" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#AAB7C8">CREDITS_RESERVED</text>

                <!-- Step 2: Inference -->
                <line x1="186" y1="68" x2="228" y2="68" stroke="#AAB7C8" stroke-width="1.5" marker-end="url(#arrowPlat)" />
                <rect x="230" y="34" width="184" height="68" rx="10" fill="#080F1D" stroke="#252F3D" stroke-width="1.5" />
                <text x="322" y="61" text-anchor="middle" font-family="Manrope, sans-serif" font-size="13" font-weight="700" fill="#F4F3EF">2. AI Provider Call</text>
                <text x="322" y="81" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#AAB7C8">HF ZeroCPU / OpenAI</text>

                <!-- Step 3: Quality Engine -->
                <line x1="414" y1="68" x2="456" y2="68" stroke="#AAB7C8" stroke-width="1.5" marker-end="url(#arrowPlat)" />
                <rect x="458" y="24" width="214" height="88" rx="10" fill="#101827" stroke="#C8A96B" stroke-width="1.5" />
                <text x="565" y="50" text-anchor="middle" font-family="Manrope, sans-serif" font-size="13" font-weight="700" fill="#F4F3EF">3. 4-Level Quality Gate</text>
                <text x="565" y="69" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10.5" fill="#C8A96B">Validity · Ajv Schema</text>
                <text x="565" y="86" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10.5" fill="#D9E0E8">Completeness · Anti-Hallucination</text>

                <!-- Outcome A: PASS -> COMMIT -->
                <line x1="672" y1="42" x2="742" y2="42" stroke="#4ade80" stroke-width="1.5" marker-end="url(#arrowGreen)" />
                <rect x="744" y="14" width="220" height="54" rx="10" fill="rgba(74, 222, 128, 0.08)" stroke="#4ade80" stroke-width="1.25" />
                <text x="854" y="37" text-anchor="middle" font-family="Manrope, sans-serif" font-size="12.5" font-weight="700" fill="#4ade80">PASS → Commit Charge</text>
                <text x="854" y="54" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#D9E0E8">SUCCEEDED (User Paid)</text>

                <!-- Outcome B: MANUAL / PENDING -->
                <line x1="672" y1="74" x2="742" y2="104" stroke="#C8A96B" stroke-width="1.5" marker-end="url(#arrowGold)" />
                <rect x="744" y="80" width="220" height="54" rx="10" fill="rgba(200, 169, 107, 0.08)" stroke="#C8A96B" stroke-width="1.25" />
                <text x="854" y="103" text-anchor="middle" font-family="Manrope, sans-serif" font-size="12.5" font-weight="700" fill="#C8A96B">REVIEW / TIMEOUT Hold</text>
                <text x="854" y="120" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#D9E0E8">MANUAL_REVIEW / PENDING</text>

                <!-- Outcome C: FAIL -> RELEASE -->
                <line x1="672" y1="98" x2="742" y2="170" stroke="#f87171" stroke-width="1.5" marker-end="url(#arrowRed)" />
                <rect x="744" y="146" width="220" height="54" rx="10" fill="rgba(248, 113, 113, 0.08)" stroke="#f87171" stroke-width="1.25" />
                <text x="854" y="169" text-anchor="middle" font-family="Manrope, sans-serif" font-size="12.5" font-weight="700" fill="#f87171">FAIL → Auto-Release Hold</text>
                <text x="854" y="186" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#D9E0E8">0 User Credits Deducted</text>

                <!-- Parallel Dual Ledger: Infra Cost -->
                <line x1="322" y1="102" x2="322" y2="178" stroke="#AAB7C8" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#arrowPlat)" />
                <rect x="16" y="180" width="656" height="60" rx="10" fill="#080F1D" stroke="#315D91" stroke-width="1.5" />
                <text x="344" y="205" text-anchor="middle" font-family="Manrope, sans-serif" font-size="12.5" font-weight="700" fill="#F4F3EF">Isolated Platform Infra Cost Ledger (walletId = null)</text>
                <text x="344" y="224" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#AAB7C8">Records GPU compute, retry, and evaluation expenses independently of user wallet balances</text>
              </svg>
            </div>
          </div>

          <div class="two-col" style="margin-bottom:20px;">
            <div class="panel">
              <h3 class="panel-title">Figure 2 — Cross-Disciplinary Knowledge Graph</h3>
              <svg viewBox="0 0 480 210" width="100%" role="img" aria-label="SOABI cross-disciplinary dependency graph">
                <line x1="90" y1="50" x2="240" y2="50" stroke="#AAB7C8" stroke-width="1.4" stroke-opacity="0.6" />
                <line x1="240" y1="50" x2="390" y2="50" stroke="#AAB7C8" stroke-width="1.4" stroke-opacity="0.6" />
                <line x1="240" y1="50" x2="155" y2="155" stroke="#C8A96B" stroke-width="1.4" />
                <line x1="240" y1="50" x2="325" y2="155" stroke="#4ade80" stroke-width="1.4" />
                <line x1="155" y1="155" x2="325" y2="155" stroke="#315D91" stroke-width="1.4" />

                <rect x="20" y="26" width="140" height="48" rx="10" fill="#080F1D" stroke="#252F3D" stroke-width="1.5" />
                <text x="90" y="48" text-anchor="middle" font-size="11.5" font-weight="700" fill="#F4F3EF">AI &amp; LLM Infra</text>
                <text x="90" y="64" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#929CAB">Provider Adapters</text>

                <rect x="170" y="26" width="140" height="48" rx="10" fill="#101827" stroke="#C8A96B" stroke-width="1.5" />
                <text x="240" y="48" text-anchor="middle" font-size="11.5" font-weight="700" fill="#F4F3EF">Quality Gate QA</text>
                <text x="240" y="64" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#C8A96B">Ajv + HITL Policy</text>

                <rect x="320" y="26" width="140" height="48" rx="10" fill="#080F1D" stroke="#252F3D" stroke-width="1.5" />
                <text x="390" y="48" text-anchor="middle" font-size="11.5" font-weight="700" fill="#F4F3EF">Credit &amp; Billing</text>
                <text x="390" y="64" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#929CAB">Hold / Commit</text>

                <rect x="75" y="130" width="160" height="48" rx="10" fill="#080F1D" stroke="#4ade80" stroke-width="1.25" />
                <text x="155" y="152" text-anchor="middle" font-size="11.5" font-weight="700" fill="#4ade80">Dual Ledger Audit</text>
                <text x="155" y="168" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#D9E0E8">User vs Infra Cost</text>

                <rect x="255" y="130" width="150" height="48" rx="10" fill="#080F1D" stroke="#315D91" stroke-width="1.5" />
                <text x="330" y="152" text-anchor="middle" font-size="11.5" font-weight="700" fill="#F4F3EF">Trust &amp; Security</text>
                <text x="330" y="168" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#AAB7C8">HMAC + Abuse Guard</text>
              </svg>
            </div>

            <div class="panel">
              <h3 class="panel-title">
                <span>Figure 3 — Live Billing Comparison (E1–E12 Benchmark)</span>
                <span class="mono" style="font-size:11.5px;color:var(--cd-muted);" id="archChartCaption">Executed live</span>
              </h3>
              <svg id="archCostChart" viewBox="0 0 480 210" width="100%" role="img" aria-label="User credit billing comparison chart"></svg>
            </div>
          </div>

          <div class="panel" style="margin-bottom:20px;">
            <h3 class="panel-title">
              <span>Independent Verification Controls (Live Store Audit)</span>
              <span id="archAuditStatus" class="status-text status-pass">Checking...</span>
            </h3>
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
              <h3 class="panel-title">Requirements Traceability Matrix</h3>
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
              <h3 class="panel-title">Scope &amp; Risk Register</h3>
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
            <h3 class="panel-title">
              <span>Cloud Dynasty Ω — Five-Department Engineering &amp; Innovation Lab</span>
              <span class="mono" style="font-size:12px;color:var(--cd-gold);">Gen 1 Core → Gen 2 Intelligence → Gen 3 Enterprise</span>
            </h3>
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
                    <td>Cloud Dynasty design system, dual-ledger state machine, Figure 1–3 telemetry</td>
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

        <!-- VIEW 8: CLOUD DYNASTY BRAND ARCHITECTURE & SEVEN PILLARS -->
        <section id="view-dynasty" class="view">
          <div class="section-head">
            <div>
              <div class="section-numeral">Ω · Brand Constitution</div>
              <h2 class="section-title">We Were Never Made to Fit the Sky.</h2>
              <p class="section-desc">We were made to redefine infinity. Royal in presence, futuristic in execution, eternal in identity — the permanent Cloud Dynasty design language powering Success-Only Credits.</p>
            </div>
          </div>

          <div class="panel" style="margin-bottom:24px;">
            <div style="display:flex;flex-wrap:wrap;gap:28px;align-items:center;justify-content:space-between;">
              <div style="max-width:680px;">
                <div class="section-numeral">01 · The Core Design Philosophy</div>
                <h3 style="margin:4px 0 10px;font-family:var(--cd-heading);font-size:28px;color:var(--cd-ivory);">Eternal Luxury × Celestial Futurism × Digital Sovereignty</h3>
                <p style="margin:0;color:var(--cd-silver);">
                  <strong>Eternal:</strong> Timeless architecture independent of fleeting visual trends. &nbsp;·&nbsp;
                  <strong>Celestial:</strong> Cosmic depth across Infinite Black and Midnight Navy. &nbsp;·&nbsp;
                  <strong>Sovereign:</strong> Authoritative zero-waste financial precision. &nbsp;·&nbsp;
                  <strong>Intelligent:</strong> Clarity first — compute deducted solely upon verified quality.
                </p>
              </div>
              <div style="text-align:right;">
                <div class="mono" style="font-size:11px;color:var(--cd-gold);letter-spacing:0.14em;text-transform:uppercase;">Hybrid Eternal Direction</div>
                <div style="font-family:var(--cd-display);font-style:italic;font-size:22px;color:var(--cd-ivory);margin-top:4px;">Where Vision Becomes Legacy.</div>
              </div>
            </div>
          </div>

          <div class="section-numeral" style="margin-bottom:12px;">04 · The Seven Pillars of Cloud Dynasty</div>
          <div class="pillars-grid">
            <div class="pillar-card">
              <div>
                <div class="pillar-num">01 · The Entrance</div>
                <h3 class="pillar-title">The Dynasty Begins</h3>
                <div class="pillar-sub">Signature identity, celestial depth, and sovereign entrance.</div>
              </div>
              <div>
                <button class="btn btn-secondary btn-sm" onclick="switchView('workbench')">Enter Workbench ↗</button>
              </div>
            </div>

            <div class="pillar-card">
              <div>
                <div class="pillar-num">02 · The Identity</div>
                <h3 class="pillar-title">The DNA of a Dynasty</h3>
                <div class="pillar-sub">No quality approval equals no final user credit charge.</div>
              </div>
              <div>
                <button class="btn btn-secondary btn-sm" onclick="switchView('policies')">Inspect Quality Constitution ↗</button>
              </div>
            </div>

            <div class="pillar-card">
              <div>
                <div class="pillar-num">03 · The Empire</div>
                <h3 class="pillar-title">The Ecosystem</h3>
                <div class="pillar-sub">Multi-provider adapters, dual-ledger accounting, and reservation holds.</div>
              </div>
              <div>
                <button class="btn btn-secondary btn-sm" onclick="switchView('ledger')">Open Dual Ledger ↗</button>
              </div>
            </div>

            <div class="pillar-card">
              <div>
                <div class="pillar-num">04 · The Creation</div>
                <h3 class="pillar-title">Ideas Into Reality</h3>
                <div class="pillar-sub">4-tier deterministic schema, semantic, and human-review validation.</div>
              </div>
              <div>
                <button class="btn btn-secondary btn-sm" onclick="switchView('jobs')">Review Generation Jobs ↗</button>
              </div>
            </div>

            <div class="pillar-card">
              <div>
                <div class="pillar-num">05 · The Vision</div>
                <h3 class="pillar-title">Beyond the Horizon</h3>
                <div class="pillar-sub">Goodput margin modeling, 10-category calibration, and E1–E12 benchmarks.</div>
              </div>
              <div>
                <button class="btn btn-secondary btn-sm" onclick="switchView('economics')">Explore Goodput Lab ↗</button>
              </div>
            </div>

            <div class="pillar-card">
              <div>
                <div class="pillar-num">06 · The Legacy</div>
                <h3 class="pillar-title">Stories That Remain</h3>
                <div class="pillar-sub">Live system audit, traceability matrix, and DOCX / PDF / CSV proof exports.</div>
              </div>
              <div>
                <button class="btn btn-secondary btn-sm" onclick="switchView('architecture')">View Audit &amp; Reports ↗</button>
              </div>
            </div>
          </div>

          <div class="section-numeral" style="margin-bottom:12px;">02 · The Celestial Sovereignty Palette</div>
          <div class="swatch-grid">
            <div class="swatch-box">
              <div class="swatch-color" style="background:#030509;"></div>
              <div class="swatch-info"><strong>Infinite Black</strong><div class="mono" style="color:var(--cd-muted);">#030509</div></div>
            </div>
            <div class="swatch-box">
              <div class="swatch-color" style="background:#080F1D;"></div>
              <div class="swatch-info"><strong>Midnight Navy</strong><div class="mono" style="color:var(--cd-muted);">#080F1D</div></div>
            </div>
            <div class="swatch-box">
              <div class="swatch-color" style="background:#D9E0E8;"></div>
              <div class="swatch-info"><strong>Cloud Silver</strong><div class="mono" style="color:var(--cd-muted);">#D9E0E8 · Intelligence</div></div>
            </div>
            <div class="swatch-box">
              <div class="swatch-color" style="background:#F4F3EF;"></div>
              <div class="swatch-info"><strong>Eternal Ivory</strong><div class="mono" style="color:var(--cd-muted);">#F4F3EF · Light Realm</div></div>
            </div>
            <div class="swatch-box">
              <div class="swatch-color" style="background:#AAB7C8;"></div>
              <div class="swatch-info"><strong>Royal Platinum</strong><div class="mono" style="color:var(--cd-muted);">#AAB7C8</div></div>
            </div>
            <div class="swatch-box">
              <div class="swatch-color" style="background:#C8A96B;"></div>
              <div class="swatch-info"><strong>Dynasty Gold</strong><div class="mono" style="color:var(--cd-muted);">#C8A96B · Prestige</div></div>
            </div>
            <div class="swatch-box">
              <div class="swatch-color" style="background:#315D91;"></div>
              <div class="swatch-info"><strong>Cosmic Blue</strong><div class="mono" style="color:var(--cd-muted);">#315D91 · Infinity</div></div>
            </div>
            <div class="swatch-box">
              <div class="swatch-color" style="background:#6550A0;"></div>
              <div class="swatch-info"><strong>Nebula Violet</strong><div class="mono" style="color:var(--cd-muted);">#6550A0</div></div>
            </div>
          </div>

          <div class="panel">
            <h3 class="panel-title">03 · Typography &amp; 10-Point Eternal Design Constitution</h3>
            <p style="margin:0 0 12px;color:var(--cd-silver);">
              <strong>Cormorant Garamond</strong> (Primary Headings) &nbsp;·&nbsp;
              <strong>Instrument Serif</strong> (Editorial Italics) &nbsp;·&nbsp;
              <strong>Manrope</strong> (Body) &nbsp;·&nbsp;
              <strong>Space Grotesk</strong> (Navigation) &nbsp;·&nbsp;
              <strong>IBM Plex Mono</strong> (Technical Labels &amp; Tabular Numerals).
            </p>
            <div class="divider"></div>
            <div style="font-size:13px;color:var(--cd-muted);display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 24px;">
              <div>1. No generic templates.</div>
              <div>6. No inconsistent typography.</div>
              <div>2. No unnecessary visual clutter.</div>
              <div>7. No distracting animations.</div>
              <div>3. No excessive gradients.</div>
              <div>8. No compromise on accessibility.</div>
              <div>4. No random colour additions.</div>
              <div>9. No compromise on performance.</div>
              <div>5. No trend-dependent identity.</div>
              <div>10. Every digital experience feels like Cloud Dynasty.</div>
            </div>
          </div>
        </section>

        <!-- 07 · THE LIGHT REALM — Signature Contrast Section -->
        <section class="light-realm" aria-label="The Light Realm">
          <div>
            <div class="light-realm-kicker">A Different Dimension · 05</div>
            <h2 class="light-realm-headline">Not everything extraordinary lives in darkness.</h2>
            <div class="light-realm-sub">Some things are born in light.</div>
            <p class="light-realm-copy">
              A space dedicated to clarity, imagination, and the limitless possibilities of creation — where failed AI outputs cost users zero credits and transparent goodput governs every transaction.
            </p>
          </div>
          <div>
            <button class="btn-light-realm" onclick="switchView('economics')">DISCOVER THE VISION ↗</button>
          </div>
        </section>
      </main>

      <!-- 07 · THE CONNECTION — Monumental Dynasty Footer -->
      <footer class="dynasty-footer">
        <div class="footer-inner">
          <div>
            <div class="footer-monument">CLOUD DYNASTY</div>
            <div style="font-family:var(--cd-display);font-style:italic;font-size:19px;color:var(--cd-silver);margin-top:6px;">
              Beyond Boundaries. Beyond Time. — Built on Vision. United by Purpose. Defined by Infinity.
            </div>
          </div>
          <div class="footer-bottom">
            <span>The Future Has No Ceiling &nbsp;·&nbsp; An Empire of Infinite Possibilities &nbsp;·&nbsp; Born Beyond the Ordinary</span>
            <div class="footer-links">
              <button class="footer-link" onclick="switchView('dynasty')">Brand Constitution</button>
              <button class="footer-link" onclick="switchView('developer')">Developer Gateway</button>
              <button class="footer-link" onclick="switchView('architecture')">System Audit &amp; Exports</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  </div>

  <!-- Create User Modal (opened only on user click) -->
  <div class="modal-backdrop" id="userModal">
    <div class="modal">
      <h3 class="panel-title" style="margin-bottom:14px;">
        <span>Create User &amp; Credit Wallet</span>
        <button class="btn btn-secondary btn-sm" onclick="closeUserModal()">Close</button>
      </h3>
      <div class="field">
        <label for="newEmail">Email Address</label>
        <input id="newEmail" type="email" placeholder="engineer@clouddynasty.ai" />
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
        <button class="btn btn-accent" onclick="submitCreateUser()">Create Wallet</button>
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

    window.addEventListener("scroll", () => {
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop || document.body.scrollTop;
      const scrollHeight = doc.scrollHeight - doc.clientHeight;
      const pct = scrollHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / scrollHeight) * 100)) : 0;
      const bar = document.getElementById("celestialProgress");
      if (bar) bar.style.width = pct.toFixed(1) + "%";
    }, { passive: true });

    function switchView(viewId, btnEl) {
      document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
      document.querySelectorAll(".nav-btn").forEach(b => {
        b.classList.toggle("active", b.getAttribute("data-view") === viewId);
      });
      document.querySelectorAll(".top-nav-link").forEach(t => {
        t.classList.toggle("active", t.getAttribute("data-top-view") === viewId);
      });
      const target = document.getElementById("view-" + viewId);
      if (target) target.classList.add("active");
      if (btnEl) btnEl.classList.add("active");
      if (viewId === "architecture") {
        refreshArchitectureAudit();
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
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
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;color:var(--cd-muted);padding:28px;">No generation jobs match this filter.</td></tr>';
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
          '<td>' + j.provider + ' · <span style="color:var(--cd-muted)">' + j.model + '</span></td>' +
          '<td><span class="status-text ' + statusClass(j.status) + '">' + j.status + '</span></td>' +
          '<td>' + (j.quality_status || "—") + (j.failure_reason ? ' · <span style="color:var(--cd-muted)">' + j.failure_reason + '</span>' : '') + '</td>' +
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
        switchView("workbench");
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
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--cd-muted);padding:28px;">No ledger entries recorded yet.</td></tr>';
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
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--cd-muted);padding:28px;">No credit reservations found.</td></tr>';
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
        '<div style="padding:14px 0;border-bottom:1px solid var(--cd-border);">' +
          '<div style="font-weight:600;color:var(--cd-ivory);margin-bottom:4px;">' + p.name + ' <span class="mono" style="font-size:12px;color:var(--cd-gold)">(' + p.task_type + ')</span></div>' +
          '<div style="font-size:12.5px;color:var(--cd-silver);">' +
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
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--cd-muted);padding:28px;">No audit events recorded yet.</td></tr>';
        return;
      }
      tbody.innerHTML = state.auditLogs.slice(0, 30).map(l =>
        '<tr>' +
          '<td class="mono">' + fmtTime(l.created_at) + '</td>' +
          '<td>' + l.actor + '</td>' +
          '<td class="mono">' + l.entity_type + ' · ' + l.entity_id.slice(0, 8) + '…</td>' +
          '<td class="mono" style="color:var(--cd-gold);">' + l.action + '</td>' +
          '<td class="mono" style="font-size:12px;color:var(--cd-silver);">' + JSON.stringify(l.details) + '</td>' +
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
            '<td class="mono" style="font-size:11.5px;color:var(--cd-muted);">' + (s.failure_reason || "—") + '</td>' +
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
          ? '<div style="color:var(--cd-muted);font-size:13px;">No API keys created yet.</div>'
          : state.apiKeys.map(k =>
            '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--cd-border);gap:10px;">' +
              '<div>' +
                '<div style="font-weight:600;color:var(--cd-ivory);">' + k.name + '</div>' +
                '<div class="mono" style="font-size:12px;color:var(--cd-muted);">' + k.prefix + ' · ' + (k.active ? "Active" : "Revoked") + '</div>' +
              '</div>' +
              (k.active ? '<button class="btn btn-danger btn-sm" onclick="revokeApiKey(\\'' + k.id + '\\')">Revoke</button>' : '') +
            '</div>'
          ).join("");
      }

      const hooksEl = document.getElementById("webhooksList");
      if (hooksEl) {
        hooksEl.innerHTML = state.webhooks.length === 0
          ? '<div style="color:var(--cd-muted);font-size:13px;">No webhook endpoints registered.</div>'
          : state.webhooks.map(w =>
            '<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--cd-border);gap:10px;">' +
              '<div style="min-width:0;">' +
                '<div class="mono" style="font-size:12.5px;color:var(--cd-ivory);overflow:hidden;text-overflow:ellipsis;">' + w.url + '</div>' +
                '<div style="font-size:12px;color:var(--cd-muted);">Events: ' + w.events.join(", ") + '</div>' +
              '</div>' +
              '<button class="btn btn-danger btn-sm" onclick="deleteWebhook(\\'' + w.id + '\\')">Remove</button>' +
            '</div>'
          ).join("");
      }

      const delivBody = document.getElementById("webhookDeliveriesBody");
      if (delivBody) {
        delivBody.innerHTML = state.webhookDeliveries.length === 0
          ? '<tr><td colspan="5" style="text-align:center;color:var(--cd-muted);padding:20px;">No webhook events dispatched yet.</td></tr>'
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
          '    "input": { "prompt": "Generate sovereign Cloud Dynasty brief" },\\n' +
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

        const s = (report.benchmark_e1_to_e10 && report.benchmark_e1_to_e10.summary) || {};
        const bars = [
          { label: "Baseline A (Submit)", val: Number(s.baseline_a_total || 0), color: "#929CAB" },
          { label: "Baseline B (HTTP 200)", val: Number(s.baseline_b_total || 0), color: "#315D91" },
          { label: "SOABI User Charge", val: Number(s.soabi_total || 0), color: "#4ade80" },
          { label: "Credits Protected", val: Number(s.user_credits_protected || 0), color: "#C8A96B" },
        ];
        const maxVal = Math.max(10, ...bars.map(b => b.val));
        const chartSvg = document.getElementById("archCostChart");
        if (chartSvg) {
          chartSvg.innerHTML = bars.map((b, idx) => {
            const y = 18 + idx * 46;
            const barW = Math.round((b.val / maxVal) * 230);
            return '<text x="8" y="' + (y + 18) + '" font-size="11.5" font-weight="600" fill="#D9E0E8">' + b.label + '</text>' +
              '<rect x="168" y="' + (y + 4) + '" width="' + barW + '" height="20" rx="5" fill="' + b.color + '" />' +
              '<text x="' + (176 + barW) + '" y="' + (y + 18) + '" font-family="IBM Plex Mono, monospace" font-size="11.5" font-weight="600" fill="#F4F3EF">' + fmtNum(b.val) + ' cr</text>';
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
            '<td style="color:var(--cd-silver);">' + c.detail + '</td>' +
            '<td><span class="status-text ' + (c.passed ? "status-pass" : "status-fail") + '">' + (c.passed ? "PASS" : "FAIL") + '</span></td>' +
          '</tr>'
        ).join("");

        document.getElementById("archTraceBody").innerHTML = (data.traceability_matrix || []).map(r =>
          '<tr>' +
            '<td class="mono">' + r.req_id + '</td>' +
            '<td><div style="font-weight:500;">' + r.requirement + '</div><div class="mono" style="font-size:11.5px;color:var(--cd-muted);">' + r.module + '</div></td>' +
            '<td class="mono">' + r.test_cases + '</td>' +
            '<td><span class="status-text status-pass">' + r.status + '</span></td>' +
          '</tr>'
        ).join("");

        document.getElementById("archRiskBody").innerHTML = (data.risk_register || []).map(rk =>
          '<tr>' +
            '<td class="mono">' + rk.id + '</td>' +
            '<td><span class="status-text ' + (rk.severity === "High" ? "status-fail" : rk.severity === "Medium" ? "status-warn" : "status-muted") + '">' + rk.severity + '</span><div style="font-size:11.5px;color:var(--cd-muted);">' + rk.category + '</div></td>' +
            '<td><div>' + rk.finding + '</div><div style="font-size:12px;color:var(--cd-silver);margin-top:2px;">Mitigation: ' + rk.mitigation + '</div></td>' +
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
