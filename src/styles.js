const { SPECIAL_BADGE } = require('./constants');

function styles() {
  return `
:root {
  color-scheme: light;
  --ink: #17232b;
  --muted: #60707a;
  --line: #d9c9a4;
  --paper: #fffaf0;
  --paper-strong: #ffffff;
  --page: #f2ead9;
  --navy: #102a3a;
  --navy-2: #183f55;
  --blue: #2c6d9b;
  --gold: #f6b739;
  --gold-dark: #c87818;
  --orange: #ef7e24;
  --cream: #fff1c8;
  --shadow: 0 18px 42px rgba(30, 42, 48, .12);
  --radius: 8px;
}

* { box-sizing: border-box; }

html {
  scroll-behavior: smooth;
}

body {
  margin: 0;
  background:
    linear-gradient(135deg, rgba(16, 42, 58, .08) 0 1px, transparent 1px 34px),
    radial-gradient(circle at top right, rgba(246, 183, 57, .22), transparent 360px),
    var(--page);
  color: var(--ink);
  font-family: "Segoe UI", Roboto, Arial, Helvetica, sans-serif;
  letter-spacing: 0;
}

a {
  color: inherit;
}

:focus-visible {
  outline: 3px solid var(--gold);
  outline-offset: 3px;
}

.sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  width: 320px;
  background:
    linear-gradient(160deg, rgba(246, 183, 57, .16), transparent 34%),
    linear-gradient(180deg, var(--navy), #071922);
  color: #ffffff;
  padding: 24px 18px 28px;
  overflow: auto;
  scrollbar-color: rgba(246, 183, 57, .65) rgba(255, 255, 255, .08);
}

.sidebar::before {
  content: "";
  display: block;
  width: 104px;
  height: 6px;
  margin: 0 0 18px;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--gold), var(--orange), var(--blue));
  box-shadow: 0 0 0 1px rgba(255, 255, 255, .18);
}

.brand-kicker {
  color: var(--gold);
  display: block;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: .14em;
  text-transform: uppercase;
}

.brand h1 {
  color: #fff7dd;
  font-family: "Arial Narrow", "Segoe UI Condensed", "Segoe UI", Arial, sans-serif;
  font-size: clamp(34px, 4vw, 46px);
  font-weight: 900;
  line-height: .95;
  margin: 10px 0 12px;
  text-transform: uppercase;
}

.brand p {
  border-bottom: 1px solid rgba(255, 255, 255, .14);
  color: #c9d9df;
  margin: 0 0 20px;
  padding: 0 0 20px;
}

.club-index {
  display: grid;
  gap: 5px;
}

.club-index a {
  align-items: center;
  border: 1px solid transparent;
  border-radius: var(--radius);
  color: #f5fbff;
  display: flex;
  gap: 10px;
  justify-content: space-between;
  min-height: 38px;
  padding: 9px 10px 9px 12px;
  text-decoration: none;
  transition: background .16s ease, border-color .16s ease, transform .16s ease;
}

.club-index a:hover,
.club-index a:focus-visible {
  background: rgba(255, 255, 255, .11);
  border-color: rgba(246, 183, 57, .42);
  transform: translateX(3px);
}

.club-index span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.club-index strong {
  background: rgba(246, 183, 57, .14);
  border: 1px solid rgba(246, 183, 57, .35);
  border-radius: 999px;
  color: var(--cream);
  font-size: 13px;
  min-width: 30px;
  padding: 2px 8px;
  text-align: center;
}

.content {
  margin-left: 320px;
  padding: 34px 30px 48px;
}

.toolbar {
  align-items: center;
  display: flex;
  justify-content: space-between;
  gap: 20px;
  margin: 0 auto 26px;
  max-width: 1260px;
}

.toolbar h2 {
  color: var(--navy);
  font-family: "Arial Narrow", "Segoe UI Condensed", "Segoe UI", Arial, sans-serif;
  font-size: clamp(34px, 5vw, 56px);
  font-weight: 900;
  line-height: .95;
  margin: 0 0 8px;
  text-transform: uppercase;
}

.toolbar p {
  color: var(--muted);
  font-size: 14px;
  font-weight: 650;
  margin: 0;
}

button {
  background: linear-gradient(180deg, var(--orange), var(--gold-dark));
  border: 1px solid rgba(104, 55, 8, .22);
  border-radius: var(--radius);
  box-shadow: 0 10px 22px rgba(200, 120, 24, .24);
  color: #fffaf0;
  cursor: pointer;
  font-weight: 850;
  min-height: 42px;
  padding: 10px 16px;
  text-transform: uppercase;
}

button:hover {
  filter: brightness(.96);
}

.club,
.leader {
  background: var(--paper-strong);
  border: 1px solid rgba(217, 201, 164, .9);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  margin: 0 auto 24px;
  max-width: 1260px;
  overflow: hidden;
}

.club-header,
.leader-header {
  align-items: center;
  background:
    linear-gradient(90deg, rgba(16, 42, 58, .96), rgba(24, 63, 85, .92)),
    var(--navy);
  border-bottom: 4px solid var(--gold);
  color: #ffffff;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 22px;
}

.club-header p,
.leader-header p {
  color: #f3c86a;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: .08em;
  margin: 0 0 4px;
  text-transform: uppercase;
}

.club-header h2,
.leader-header h2 {
  font-size: clamp(22px, 3vw, 30px);
  line-height: 1.05;
  margin: 0;
}

.club-header > span,
.leader-header > span {
  background: rgba(255, 255, 255, .11);
  border: 1px solid rgba(255, 255, 255, .22);
  border-radius: 999px;
  color: #fff7dd;
  font-size: 13px;
  font-weight: 850;
  padding: 7px 11px;
  white-space: nowrap;
}

.leader-color-chip {
  align-items: center;
  display: inline-flex;
  gap: 8px;
}

.leader-color-chip b {
  border: 2px solid rgba(255, 255, 255, .45);
  border-radius: 999px;
  display: inline-block;
  flex: 0 0 auto;
  height: 14px;
  width: 14px;
}

.mission-print-header {
  display: none;
}

.teams,
.leader-body {
  display: grid;
  gap: 16px;
  padding: 18px;
}

.leader-body {
  gap: 18px;
}

.leader-period {
  border: 1px solid rgba(217, 201, 164, .9);
  border-radius: var(--radius);
  overflow: hidden;
}

.leader-period-header {
  align-items: center;
  display: flex;
  justify-content: space-between;
  padding: 14px 16px;
}

.leader-period-header p {
  font-size: 12px;
  font-weight: 900;
  letter-spacing: .1em;
  margin: 0;
  text-transform: uppercase;
}

.leader-period-header h3 {
  font-family: "Arial Narrow", "Segoe UI Condensed", "Segoe UI", Arial, sans-serif;
  font-size: 22px;
  font-weight: 900;
  margin: 0;
  text-transform: uppercase;
}

.leader-period--morning .leader-period-header {
  background: linear-gradient(90deg, #f6b739, #ffd978);
  color: #3f2a0c;
}

.leader-period--afternoon .leader-period-header {
  background: linear-gradient(90deg, #183f55, #2c6d9b);
  color: #ffffff;
}

.leader-period-turns {
  display: grid;
  gap: 14px;
  padding: 14px;
}

.leader-section {
  border: 1px solid rgba(217, 201, 164, .9);
  border-radius: var(--radius);
  overflow: hidden;
}

.leader-section h4 {
  background: #f5ead0;
  color: #554129;
  font-size: 13px;
  font-weight: 850;
  letter-spacing: .08em;
  margin: 0;
  padding: 10px 14px;
  text-transform: uppercase;
}

.leader-section h4 span {
  color: var(--muted);
  font-weight: 700;
  letter-spacing: 0;
  margin-left: 6px;
  text-transform: none;
}

.team {
  overflow-x: auto;
}

.team-sheet {
  background: var(--paper);
  border: 1px solid rgba(217, 201, 164, .9);
  border-radius: var(--radius);
  overflow: hidden;
}

.team-header {
  align-items: center;
  background:
    linear-gradient(90deg, rgba(16, 42, 58, .96), rgba(24, 63, 85, .92)),
    var(--navy);
  border-bottom: 4px solid var(--gold);
  color: #ffffff;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 22px;
}

.team-header h3 {
  color: #ffffff;
  font-size: clamp(22px, 3vw, 30px);
  line-height: 1.05;
  margin: 0;
}

.team-header p {
  color: #f3c86a;
  font-size: 13px;
  font-weight: 850;
  letter-spacing: .08em;
  margin: 0 0 4px;
  text-transform: uppercase;
}

.team-header span {
  background: rgba(255, 255, 255, .11);
  border: 1px solid rgba(255, 255, 255, .22);
  border-radius: 999px;
  color: #fff7dd;
  font-size: 13px;
  font-weight: 850;
  padding: 7px 11px;
  text-align: right;
  white-space: nowrap;
}

.route-table,
.leader-table {
  display: grid;
  margin: 0 auto;
  max-width: 760px;
  min-width: 620px;
  width: 100%;
}

.leader-table {
  min-width: 0;
  max-width: none;
}

.route-head,
.route-row,
.leader-head,
.leader-row {
  display: grid;
}

.route-head,
.route-row {
  grid-template-columns: 78px minmax(140px, 1fr) 120px 118px 118px;
}

.leader-head,
.leader-row {
  grid-template-columns: 64px minmax(210px, 1fr) minmax(210px, 1.15fr) 180px;
}

.route-head,
.leader-head {
  background: #f5ead0;
  color: #554129;
  font-size: 12px;
  font-weight: 850;
  letter-spacing: .05em;
  text-transform: uppercase;
}

.route-head span,
.route-row span,
.leader-head span,
.leader-row span {
  border-bottom: 1px solid rgba(217, 201, 164, .72);
  padding: 11px 12px;
}

.route-row:last-child span,
.leader-row:last-child span {
  border-bottom: 0;
}

.route-row:nth-child(odd),
.leader-row:nth-child(odd) {
  background: rgba(255, 255, 255, .68);
}

.route-row:nth-child(even),
.leader-row:nth-child(even) {
  background: rgba(255, 250, 240, .78);
}

.route-row:hover,
.leader-row:hover {
  background: #fff3cf;
}

.route-row span,
.leader-row span {
  align-items: center;
  display: flex;
  gap: 7px;
  min-width: 0;
}

.round {
  color: var(--orange);
  font-weight: 900;
}

.color {
  border: 2px solid rgba(23, 35, 43, .16);
  border-radius: 999px;
  display: inline-block;
  flex: 0 0 auto;
  height: 14px;
  width: 14px;
}

.color-azul { background: #2c6d9b; }
.color-verde { background: #2e8b57; }
.color-rojo { background: #d43f27; }
.color-morado { background: #7b3fbf; }

.badge-special {
  align-items: center;
  background: linear-gradient(180deg, #f6b739, #ef7e24);
  border: 1px solid rgba(104, 55, 8, .32);
  border-radius: 999px;
  box-shadow: 0 4px 10px rgba(200, 120, 24, .28);
  color: #2a1a05;
  display: inline-flex;
  font-size: 11px;
  font-weight: 900;
  letter-spacing: .08em;
  line-height: 1;
  margin-left: 8px;
  padding: 4px 9px;
  text-transform: uppercase;
  vertical-align: middle;
  white-space: nowrap;
}

.team-header span {
  align-items: center;
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
  justify-content: flex-end;
}

.team-special .team-sheet {
  border: 2px solid #ef7e24;
  box-shadow: var(--shadow), 0 0 0 4px rgba(246, 183, 57, .18);
}

@media (max-width: 900px) {
  .sidebar {
    position: static;
    width: auto;
    max-height: 360px;
    border-bottom: 4px solid var(--gold);
  }

  .content {
    margin-left: 0;
    padding: 22px 14px 34px;
  }

  .toolbar,
  .club-header,
  .leader-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .team-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .team-header span {
    text-align: left;
  }

  .leader-period-header {
    align-items: flex-start;
    flex-direction: column-reverse;
    gap: 3px;
  }
}

@media print {
  @page {
    size: A4 portrait;
    margin: 12mm;
  }

  * {
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  body {
    background: #ffffff;
    color: #17232b;
  }

  body::before {
    background: url("logo-club.png") center center / 260px auto no-repeat;
    content: "";
    inset: 0;
    opacity: .08;
    pointer-events: none;
    position: fixed;
    z-index: 0;
  }

  .sidebar,
  .toolbar button,
  .club-header {
    display: none;
  }

  .leaderboard-page .toolbar,
  .leaderboard-page .leader-screen-header {
    display: none;
  }

  .content {
    margin: 0;
    padding: 0;
    position: relative;
    z-index: 1;
  }

  .toolbar {
    display: block;
    margin: 0 auto 8mm;
    max-width: 180mm;
    padding: 0;
    text-align: center;
  }

  .toolbar h2 {
    color: var(--navy);
    font-size: 24px;
    line-height: 1.05;
  }

  .toolbar p {
    font-size: 10px;
  }

  .club,
  .leader {
    box-shadow: none;
    border: 0;
    border-radius: 0;
    break-inside: auto;
    margin: 0;
    max-width: none;
    overflow: visible;
  }

  .teams,
  .leader-body {
    display: block;
    padding: 0;
  }

  .leaderboard-page .leader-print-page {
    break-after: page;
    border: 0;
    border-radius: 0;
    margin: 0;
    overflow: visible;
    page-break-after: always;
  }

  .leaderboard-page .leader:last-child .leader-print-page:last-child {
    break-after: auto;
    page-break-after: auto;
  }

  .leaderboard-page .mission-print-header {
    align-items: center;
    display: flex;
    margin-bottom: 3mm;
    padding: 3mm 4mm;
  }

  .leaderboard-page .mission-print-header h2 {
    font-size: 17px;
  }

  .leaderboard-page .mission-print-header p,
  .leaderboard-page .mission-print-header > span {
    font-size: 9px;
  }

  .leaderboard-page .leader-period-header {
    break-after: avoid;
    margin-bottom: 2mm;
    padding: 2mm 3mm;
  }

  .leaderboard-page .leader-period-header h3 {
    font-size: 15px;
  }

  .leaderboard-page .leader-period-header p {
    font-size: 8px;
  }

  .leaderboard-page .leader-period-turns {
    display: block;
    padding: 0;
  }

  .leaderboard-page .leader-section {
    break-inside: avoid;
    margin-bottom: 2mm;
    page-break-inside: avoid;
  }

  .leaderboard-page .leader-section h4 {
    font-size: 9px;
    padding: 1.5mm 2.5mm;
  }

  .leaderboard-page .leader-table {
    min-width: 0;
    width: 100%;
  }

  .leaderboard-page .leader-head,
  .leaderboard-page .leader-row {
    grid-template-columns: 10mm 55mm 70mm 45mm;
  }

  .leaderboard-page .leader-head span,
  .leaderboard-page .leader-row span {
    font-size: 8.5px;
    line-height: 1.15;
    padding: 1.25mm 2mm;
  }

  .team {
    break-after: page;
    break-inside: avoid;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto;
    min-height: 273mm;
    overflow: visible;
    page-break-after: always;
    page-break-inside: avoid;
  }

  .team:last-child {
    break-after: auto;
    page-break-after: auto;
  }

  .team-sheet {
    background: rgba(255, 250, 240, .9);
    border: 1px solid #d9c9a4;
    border-radius: 6px;
    box-shadow: none;
    overflow: hidden;
    width: 180mm;
  }

  .team-header {
    align-items: center;
    background:
      linear-gradient(90deg, rgba(16, 42, 58, .96), rgba(24, 63, 85, .92)),
      var(--navy);
    border-bottom: 4px solid var(--gold);
    padding: 12px 14px;
  }

  .team-header h3 {
    color: #ffffff;
    font-size: 22px;
  }

  .team-header p {
    color: #f3c86a;
    font-size: 11px;
  }

  .team-header span {
    color: #fff7dd;
    font-size: 11px;
  }

  .route-table {
    margin: 0 auto;
    max-width: 170mm;
    min-width: 0;
    width: 170mm;
  }

  .route-head,
  .route-row {
    grid-template-columns: 18mm 45mm 30mm 36mm 36mm;
  }

  .route-head {
    font-size: 10px;
  }

  .route-head span,
  .route-row span {
    font-size: 11px;
    padding: 7px 8px;
  }

  .badge-special {
    background: #f6b739;
    border: 1px solid #b87411;
    box-shadow: none;
    color: #2a1a05;
    font-size: 9px;
    margin-left: 6px;
    padding: 2px 6px;
  }

  .team-special .team-sheet {
    border: 2px solid #b87411;
    box-shadow: none;
  }
}`;
}

function colorClass(color) {
  return `color-${color.toLowerCase()}`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function slugify(value) {
  return String(value)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function stripBadgeSuffix(value) {
  const pattern = new RegExp(`\\s*\\[${SPECIAL_BADGE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\]$`);
  return String(value).replace(pattern, '').trim();
}

module.exports = {
  styles,
  colorClass,
  escapeHtml,
  slugify,
  stripBadgeSuffix,
};
