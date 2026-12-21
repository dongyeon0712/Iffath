(function () {
  const D = window.DATA;
  const root = document.getElementById('root');

  // Flow order: step id → label, route
  const STEPS = [
    ['1', 'Quick start'], ['2', 'Home: first session'], ['3', 'Problem'], ['4', 'Compare and decide'],
    ['5', 'Hand off'], ['5a', 'For design'], ['5b', 'For engineering'], ['6', 'Weekly digest'],
    ['7', 'Home: return'], ['8', 'Results'], ['9', 'Setup: data'], ['10', 'Setup: goals'],
  ];
  const state = {
    goal: D.goals[0], goalOpen: false, url: 'https://yourstore.com', source: 'ga',
    sent: false, dismissed: false, answer: null, fix: 0, expanded: {},
    conn: Object.fromEntries(D.connections.map(c => [c.id, false])),
    files: Object.fromEntries(D.files.map(f => [f.name, f.inc])), sample: D.files.map(f => ({ ...f })), confirmDel: null, analysisAt: D.latest.analysis, pfilter: 'All', refreshing: false,
    freq: 'Weekly · Monday 9:00 am', channel: 'Email and Slack', view: 'Manager summary', alerts: true,
    approval: true, setupTab: 'goals', uploads: [], cfg: { ga: '', shopify: '', amp: '' }, cfgErr: '',
  };

  // ---------- helpers ----------
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const icon = (n, s = 16) => `<img src="assets/icons/${n}.svg" width="${s}" height="${s}" alt="">`;
  const badge = (t, tone = '') => `<span class="badge ${tone}">${esc(t)}</span>`;
  const btn = (t, o = {}) => `<button class="btn ${o.k || 'btn-primary'} ${o.sm ? 'btn-sm' : ''}" ${o.go ? `data-go="${o.go}"` : ''} ${o.act ? `data-act="${o.act}"` : ''} ${o.arg != null ? `data-arg="${esc(o.arg)}"` : ''}>${esc(t)}</button>`;
  const link = (t, go) => `<a class="link" tabindex="0" role="link" ${go ? `data-go="${go}"` : ''}>${t}</a>`;
  const toastMsg = msg => {
    document.querySelectorAll('.toast').forEach(e => e.remove());
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
  };

  // ---------- shell ----------
  const NAV = [
    ['home', 'Home', null, 'home'], ['problems', 'Problems', 2, 'problems'], ['studio', 'Studio', null, 'studio'], ['results', 'Results', null, 'results'],
    ['--'], ['setup', 'Setup', null, 'setup'], ['roadmap', 'Roadmap', null, 'roadmap'],
  ];
  const navTarget = k => ({ home: state.sent ? '7' : '2', problems: 'problems', studio: '5', results: '8', setup: '9', roadmap: null }[k]);

  function shell(active, crumbs, body) {
    const nav = NAV.map(n => {
      if (n[0] === '--') return `<hr class="hr" style="margin:8px 0 4px">`;
      const on = n[0] === active;
      return `<a class="nav-item ${on ? 'active' : ''}" tabindex="0" role="link" data-nav="${n[0]}" ${on ? 'aria-current="page"' : ''}>
        ${icon(n[3] + (on ? '-active' : ''))}
        <span class="grow ${on ? 'med' : ''}">${n[1]}</span>${n[2] ? `<span class="count">${n[2]}</span>` : ''}</a>`;
    }).join('');
    const cr = crumbs.map((c, i) => {
      const last = i === crumbs.length - 1;
      const el = last ? `<b>${esc(c[0])}</b>` : (c[1] ? `<a data-go="${c[1]}">${esc(c[0])}</a>` : `<span>${esc(c[0])}</span>`);
      return (i ? '<span class="sep">›</span>' : '') + el;
    }).join('');
    return `<div class="app">
      <aside class="sidebar">
        <div class="logo"><i>k</i><b>kae.do</b></div>
        <div style="position:relative">
          <button class="goal" data-act="goal" aria-haspopup="listbox" aria-expanded="${state.goalOpen}">
            <span class="cap">GOAL</span>
            <span class="goal-row"><span class="grow">${esc(state.goal)}</span>${icon('chevron', 14)}</span>
          </button>
          ${state.goalOpen ? `<div class="goal-menu" role="listbox">${D.goals.map(g => `<button role="option" data-act="setgoal" data-arg="${esc(g)}">${esc(g)}</button>`).join('')}</div>` : ''}
        </div>
        <div style="height:8px"></div>
        ${nav}
        <div class="side-user">
          <div class="avatar">${D.user.initial}</div>
          <div class="grow stack g1"><span class="med">${D.user.name}</span><span class="cap muted">${D.user.role}</span></div>
          ${icon('logout')}
        </div>
      </aside>
      <div class="right">
        <header class="topbar">
          <nav class="crumbs grow" aria-label="Breadcrumb">${cr}</nav>
          <div class="topbtn">${icon('search', 14)}<span class="muted">Search...</span><span class="cap">⌘K</span></div>
          <div class="topbtn med">⌘ AI</div>
          ${icon('help', 18)}${icon('bell', 18)}
        </header>
        <main class="main">${body}</main>
      </div>
    </div>`;
  }

  // ---------- screens ----------
  const S = {};

  S['1'] = () => `<div class="canvas"><div class="start">
    <div class="row g3"><div class="logo"><i>k</i><b>kae.do</b></div><span class="grow"></span><span class="muted">Step 1 of 2</span></div>
    <div class="cols g6">
      <section class="card grow stack g4" style="padding:24px">
        <h1 class="h-xl">Find your first wins in five minutes</h1>
        <p class="sec">Paste your site and connect one data source. No documents, no design files. We will read your pages and tell you what to fix first.</p>
        <label class="label muted" for="url">Your website</label>
        <div class="input"><input id="url" value="${esc(state.url)}" data-bind="url" autocomplete="off" spellcheck="false"><span id="urlok">${urlBadge()}</span></div>
        <div class="label muted">Connect one data source (read-only)</div>
        <div class="sources" role="radiogroup">${D.sources.map(s => `<button class="source ${state.source === s.id ? 'on' : ''}" role="radio" aria-checked="${state.source === s.id}" data-act="source" data-arg="${s.id}"><span class="med">${s.name}</span><span class="cap">${state.conn[cid(s.id)] && s.id !== 'rec' ? '✓ Connected · read-only' : s.sub}</span></button>`).join('')}</div>
        ${connectPanel()}
        ${dropzone()}
        <div class="row g3">${btn('Find my first wins', { go: '2' })}<span class="cap muted">About five minutes. We never sign in or submit anything on your site.</span></div>
      </section>
      <aside class="card w340 stack g3" style="padding:24px;width:420px">
        <div class="row g2">${icon('shield', 18)}<span class="t-s">How kae.do treats your data</span></div>
        ${D.commitment.map(c => `<div class="check">${icon('check', 14)}<div class="stack g1"><span class="med">${c[0]}</span><span class="sec">${c[1]}</span></div></div>`).join('')}
        <hr class="hr">
        <div class="row g2"><span class="grow">Nothing is sent anywhere until a person approves it</span>${badge('On', 'ok')}</div>
        ${link('Read the full data commitment →', '9')}
      </aside>
    </div></div></div>`;
  const cid = id => id === 'shopify' ? 'shop' : id;
  const SRC = {
    ga: { label: 'Google Analytics property', ph: 'G-XXXXXXXXXX or property ID', help: 'Find it in Google Analytics under Admin › Data streams. We request read-only access.', re: /^(G-[A-Z0-9]{6,}|\d{6,})$/i, err: 'Enter a Measurement ID like G-1A2B3C4D5E, or a numeric property ID.', type: 'text' },
    shopify: { label: 'Shopify store address', ph: 'yourstore.myshopify.com', help: 'We ask Shopify for read-only access to sales and visits. You approve it on Shopify.', re: /^(https?:\/\/)?[a-z0-9][a-z0-9-]*\.myshopify\.com\/?$/i, err: 'Enter your store address, like yourstore.myshopify.com.', type: 'text' },
    amp: { label: 'Amplitude project API key', ph: 'Paste your project API key', help: 'Use a read-only key. It is never shown again after you connect.', re: /^[a-z0-9]{16,64}$/i, err: 'That key looks too short. Paste the full project API key.', type: 'password' },
  };
  const connectPanel = () => {
    const src = SRC[state.source]; if (!src) return '';
    const id = state.source, on = state.conn[cid(id)];
    if (on) return `<div class="connect row g3"><span class="grow"><span class="med">${esc(D.sources.find(x => x.id === id).name)}</span> <span class="sec">is connected. kae.do can only read it.</span></span>${badge('Connected · read-only', 'ok')}${btn('Disconnect', { k: 'btn-secondary', sm: 1, act: 'disconnect', arg: id })}</div>`;
    return `<div class="connect stack g2"><label class="label muted" for="cfg">${src.label}</label>
      <div class="row g2"><div class="input grow" style="padding:8px 12px"><input id="cfg" type="${src.type}" placeholder="${src.ph}" value="${esc(state.cfg[id])}" data-cfg="${id}" autocomplete="off" spellcheck="false"></div>${btn('Connect', { act: 'connectsrc', arg: id })}</div>
      ${state.cfgErr ? `<span class="cap" style="color:var(--bad)" role="alert">${state.cfgErr}</span>` : `<span class="cap muted">${src.help}</span>`}</div>`;
  };
  const when = d => { const x = new Date(d); return x.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ', ' + x.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(' AM', ' am').replace(' PM', ' pm'); };
  const allFiles = () => [...state.sample.map(f => ({ ...f, kind: 'sample' })), ...state.uploads.map(u => ({ ...u, kind: 'upload' }))];
  const ago = d => { const m = Math.round((Date.now() - new Date(d)) / 60000); if (m < 1) return 'just now'; if (m < 60) return m + ' min ago'; const h = Math.round(m / 60); if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago'); const dd = Math.round(h / 24); return dd + (dd === 1 ? ' day ago' : ' days ago'); };
  const analysisStatus = () => `<div class="astatus" role="status" aria-live="polite">
      <span class="adot ${state.refreshing ? 'spin' : ''}"></span>
      <div class="stack"><span class="med">${state.refreshing ? 'Analyzing your latest data…' : 'Analysis ran ' + ago(state.analysisAt)}</span><span class="cap muted">${state.refreshing ? 'This takes a few seconds' : when(state.analysisAt)}</span></div>
      <button class="btn btn-secondary btn-sm" data-act="refresh" ${state.refreshing ? 'disabled' : ''}>${state.refreshing ? 'Refreshing' : 'Refresh'}</button></div>`;
  const fmt = n => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
  const dropzone = () => (state.source === 'rec' || state.uploads.length) ? `<div class="drop" data-drop tabindex="0">
      <div class="stack g1" style="align-items:center;text-align:center"><span class="med">Drag recordings or files here</span>
      <span class="cap muted">Video (MP4, WebM, MOV), CSV, XLSX or PDF. Read-only. You choose what is sent to the AI.</span></div>
      ${btn('Browse files', { k: 'btn-secondary', sm: 1, act: 'upload' })}
      ${state.uploads.length ? `<ul class="flist">${state.uploads.map((u, i) => `<li><span class="grow">${esc(u.name)}</span><span class="cap muted">${fmt(u.size)} · ${when(u.at)}</span><button class="link cap" data-act="rmfile" data-arg="${i}" aria-label="Remove ${esc(u.name)}">Remove</button></li>`).join('')}</ul>` : ''}</div>` : '';
  const urlBadge = () => /^https?:\/\/[^\s.]+\.[^\s]{2,}$/i.test(state.url.trim()) ? badge('Looks good', 'ok') : badge('Check the address', 'warn');

  const loopCards = (o) => `<div class="loop ${o.big ? 'big' : ''}">${o.cards.map(c => `<div class="card ${c.cur ? 'cur' : ''}" ${c.go ? `data-go="${c.go}" tabindex="0" role="link"` : ''} style="${c.go ? 'cursor:pointer' : ''}">
      <span class="n ${o.big ? '' : 't-s'}">${c.n}</span><span class="t-s">${c.t}</span><span class="sec">${c.d}</span>${badge(c.b, c.tone)}</div>`).join('')}</div>`;

  S['2'] = () => shell('home', [['kae.do'], ['Home']], `
    <div class="row g4 head-row"><div class="page-h grow"><h1 class="h-xl">We found 10 things in 4 minutes</h1><p class="muted">From your site (3 pages), Google Analytics (last 30 days) and 212 recordings. Sample data.</p></div>${analysisStatus()}</div>
    ${loopCards({ cards: [
      { n: 1, t: 'Identify', d: '10 things found', b: 'Done', tone: 'ok' },
      { n: 2, t: 'Decide', d: 'Start with #1', b: 'Start here', tone: 'brand', cur: 1, go: '3' },
      { n: 3, t: 'Hand off', d: 'Not yet', b: 'Next' }, { n: 4, t: 'Measure', d: 'Not yet', b: 'Later' }] })}
    <div class="cols">
      <div class="grow stack g4">
        ${state.dismissed ? `<div class="card row g3"><span class="grow sec">#1 snoozed. It will come back on Monday's digest.</span>${btn('Undo', { k: 'btn-secondary', sm: 1, act: 'undismiss' })}</div>` : `
        <div class="card stack g3" style="background:var(--brand-subtle);border-color:var(--brand)">
          <div class="row g2">${badge('#1 · Start here', 'brand')}<span class="chip">High</span>${badge('Fix', 'brand')}</div>
          <div class="row g4" style="align-items:flex-start"><div class="ph" style="width:120px;height:96px">Image</div>
            <div class="grow stack g2"><h2 class="h-l">State field can't be reached by Tab</h2><p class="sec">Keyboard shoppers get stuck on the shipping step. It is the cheapest fix with the clearest evidence.</p></div></div>
          <div class="row" style="align-self:flex-start;background:#fff;border:1px solid var(--border);border-radius:4px">
            <div class="stack g1" style="padding:12px"><span class="cap muted">Business impact</span><span class="med">+0.5% to +1.5%</span><span class="cap muted">About $2K to $6K a month</span></div>
            <div class="stack g1" style="padding:12px;align-items:flex-start"><span class="cap muted">Confidence</span>${badge('Medium', 'warn')}<span class="cap muted">2 of 3 sources agree</span></div></div>
          <div class="row g2">${btn('See evidence and options', { go: '3' })}${btn('Not now', { k: 'btn-ghost', act: 'dismiss' })}</div>
        </div>`}
        <div class="card stack g3"><span class="t-s">9 more findings, ranked</span>
          ${D.more.map(m => `<div class="list-row">${badge(m.tag, m.tone)}<span class="grow">${m.text}</span>${badge(m.conf, m.ct)}</div>`).join('')}
          ${link('See all in Problems →', 'problems')}</div>
      </div>
      <div class="w340 stack g4">
        <div class="card stack g3"><span class="t-s">What we learned about your store</span>
          ${[['Tone', 'Friendly, plain language'], ['Key journey', 'Browse → Cart → Checkout'], ['Look', 'Light, one blue accent']].map(r => `<div class="kv"><span class="k">${r[0]}</span><span class="grow">${r[1]}</span></div>`).join('')}
          ${link('Looks wrong? Edit →', '10')}</div>
        <div class="card stack g2"><span class="t-s">One quick question (optional)</span><p class="sec">Is checkout conversion your main goal this quarter?</p>
          ${state.answer ? `<p class="med">Thanks. Noted: “${esc(state.answer)}”. ${link('Change', '')}</p>` : `<div class="row g2">${btn('Yes', { k: 'btn-secondary', sm: 1, act: 'answer', arg: 'Yes' })}${btn('Something else', { k: 'btn-secondary', sm: 1, act: 'answer', arg: 'Something else' })}</div>`}</div>
      </div>
    </div>`);

  S.problems = () => {
    const all = D.problems.map((p, i) => ({ ...p, rank: i + 1 }));
    const f = state.pfilter, list = all.filter(p => f === 'All' || p.type === f);
    const cnt = t => t === 'All' ? all.length : all.filter(p => p.type === t).length;
    return shell('problems', [['kae.do'], ['Problems']], `
    <div class="page-h"><h1 class="h-xl">Problems</h1><p class="muted">${all.length} things found, ranked by impact and confidence. Analysis ran ${ago(state.analysisAt)}. Sample data.</p></div>
    <div class="row g2" role="group" aria-label="Filter by type">${['All', 'Fix', 'Opportunity'].map(t => `<button class="chip pick ${f === t ? 'on' : ''}" style="padding:4px 12px;border-radius:999px" aria-pressed="${f === t}" data-act="pfilter" data-arg="${t}">${t} · ${cnt(t)}</button>`).join('')}</div>
    <div class="card plist" style="padding:0">
      <div class="prow phead cap muted"><span></span><span>Problem</span><span>Business impact</span><span>Effort</span><span>Confidence</span><span></span></div>
      ${list.map(p => `<button class="prow" data-act="openp" data-arg="${p.rank}">
        <span class="rk ${p.rank === 1 ? 'top' : ''}">${p.rank}</span>
        <span class="stack g1" style="align-items:flex-start"><span class="med">${esc(p.t)}</span><span class="row g2">${badge(p.type, p.type === 'Fix' ? 'brand' : 'ok')}${p.isNew ? badge('New', 'warn') : ''}${p.rank === 1 && state.dismissed ? badge('Snoozed') : ''}</span></span>
        <span>${esc(p.impact)}</span><span class="sec">${esc(p.effort)}</span><span>${badge(p.conf, p.ct)}</span>${icon('chevron', 14).replace('<img', '<img style="transform:rotate(-90deg)"')}</button>`).join('')}
      ${list.length ? '' : '<p class="sec" style="padding:24px">Nothing here yet.</p>'}
    </div>
    <p class="cap muted">Sample data for layout review. Detail pages are built for #1 only.</p>`);
  };
  S['3'] = () => shell('problems', [['kae.do'], ['Problems', 'problems'], ["State field can't be reached by Tab"]], `
    <div class="page-h g8"><div class="row g2"><span class="chip">High</span>${badge('Fix', 'brand')}<span class="chip outline">Checkout, shipping address step</span></div>
      <h1 class="h-xl">State field can't be reached by Tab</h1><p class="muted">57 sessions affected · Based on your goal '${esc(state.goal)}' and your Dec 8 test. Sample data.</p></div>
    <div class="loop" style="grid-template-columns:1fr 1fr 1fr;align-items:start">
      <div class="card stack g1"><span class="cap muted">Business impact</span><span class="h-l">+0.5% to +1.5%</span><span class="cap muted">About $2K to $6K a month. Assumes 412 affected sessions a week and an average order of $64. ${link('Edit assumptions', '')}</span></div>
      <div class="card stack g1" style="align-items:flex-start"><span class="cap muted">Confidence</span>${badge('Medium', 'warn')}<span class="cap muted">2 of 3 sources agree across 57 sessions. Scored by measured result once released.</span></div>
      <div class="card stack g1" style="align-items:flex-start"><span class="cap muted">Data freshness</span>${badge('Fresh', 'ok')}<span class="cap muted">Analytics updated today 6:00 am. All documents are current.</span></div>
    </div>
    <div class="cols">
      <div class="card grow stack g3"><span class="t-s">What users do</span>
        ${D.clips.map(c => `<div class="row g3" style="align-items:flex-start"><div class="ph" style="width:150px;height:84px">▶ Clip 00:42</div><div class="grow stack g1"><span class="med">${c.t}</span><span class="cap muted">${c.m}</span>${link('Watch clips →', '')}</div></div>`).join('')}</div>
      <div class="card grow stack g3"><span class="t-s">Likely causes, most to least likely</span>
        ${D.causes.map((c, i) => `<div class="cause"><span class="n">${i + 1}</span><div class="grow stack g1"><span class="med">${c.t}</span><span class="cap muted">${c.e}</span></div>${badge(c.b, c.tone)}</div>`).join('')}</div>
    </div>
    <div class="card stack g2"><span class="t-s">What customers said about this step</span><div class="quotes">${D.quotes.map(q => `<div class="quote stack g1"><span>${q[0]}</span><span class="cap muted">${q[1]}</span></div>`).join('')}</div></div>
    <div class="row g3">${btn('Compare fixes', { go: '4' })}${btn('Not now', { k: 'btn-ghost', go: '2' })}<span class="grow"></span><span class="cap muted">Sample data for layout review.</span></div>`);

  S['4'] = () => shell('problems', [['kae.do'], ['Problems', 'problems'], ["State field can't be reached by Tab", '3'], ['Choose a fix']], `
    <div class="page-h"><h1 class="h-xl">Choose a fix</h1><p class="muted">Three ways to fix: State field can't be reached by Tab. We recommend the first.</p></div>
    <div class="cols opts">${D.fixes.map((f, i) => `<div class="card opt ${f.rec ? 'rec' : ''} ${state.fix === i ? 'sel' : ''}" style="padding:16px">
      ${f.rec ? `<span class="label brand" style="padding:4px 8px">Recommended</span>` : `<span class="chip" style="border-radius:999px;font-weight:500">Alternative</span>`}
      <span class="t-s" style="margin-bottom:4px">${f.name}</span>
      <dl style="width:100%;margin:0"><dt>Impact</dt><dd>${f.impact}</dd><dt>Effort</dt><dd>${f.effort}</dd><dt>Cost</dt><dd>${f.cost}</dd><dt>Confidence</dt><dd>${f.conf}</dd></dl>
      ${btn('Choose this fix', { k: f.rec ? 'btn-primary' : 'btn-secondary', act: 'choosefix', arg: i })}</div>`).join('')}</div>
    <div class="cols">
      <div class="card grow stack g2"><span class="t-s">Guardrail check</span>${D.guardrails.map(g => `<div class="list-row">${icon('check', 14)}<span class="grow">${g.n}</span><span class="cap muted">${g.v}</span></div>`).join('')}</div>
      <div class="card grow stack g1"><span class="t-s" style="margin-bottom:4px">Decision log (saved when you approve)</span>
        <span class="cap muted">Hypothesis</span><span class="val">A reachable State field lifts checkout completion</span>
        <span class="cap muted">Predicted</span><span class="val">${esc(D.fixes[state.fix].impact)}</span>
        <span class="cap muted">Measure on</span><span>Jan 5, two weeks after release</span></div>
    </div>
    <p class="sec">Nothing is sent anywhere until you approve it on the next screen.</p><p class="cap muted">Sample data for layout review.</p>`);

  // ----- change package (5 / 5a / 5b) -----
  const pkgTabs = cur => `<div class="tabs" role="tablist">${[['Overview', '5'], ['For design', '5a'], ['For engineering', '5b']].map(t => `<a class="tab ${cur === t[1] ? 'active' : ''}" role="tab" tabindex="0" aria-selected="${cur === t[1]}" data-go="${t[1]}">${t[0]}</a>`).join('')}</div>`;
  const review = (create, assignee) => `<div class="card stack g1" style="align-items:flex-start;gap:4px">
    ${state.sent ? badge('Sent · synced with Jira', 'ok') : badge('Waiting for your approval', 'warn')}
    <span class="t-s" style="margin:4px 0">Review before sending</span>
    <span class="cap muted">Will create</span><span class="val">${create}</span>
    <span class="cap muted">Assignee</span><span class="val">${assignee}</span>
    <span class="cap muted">Status sync</span><span class="val">On. The status updates here when the ticket changes.</span>
    <span class="cap muted">Sent by</span><span class="val">kae.do on behalf of Daniel</span>
    <hr class="hr" style="margin-bottom:8px">
    <div class="row g2">${state.sent ? btn('Continue to weekly digest', { go: '6' }) : btn('Approve and send', { act: 'send' })}${state.sent ? '' : btn('Edit', { k: 'btn-secondary', act: 'edit' })}</div>
    <span class="cap muted" style="margin-top:4px">Direct deployment to your live site is not offered.</span></div>`;
  const pkgHead = sub => `<div class="page-h"><h1 class="h-xl">Change package</h1><p class="muted">${sub}. Sample data.</p></div>`;
  const pkgShell = (crumbs, body) => shell('studio', [['kae.do'], ['Studio'], ...crumbs], body);

  S['5'] = () => pkgShell([['Change package']], `${pkgHead('Fix tab order on the State field · Ready to hand off')}${pkgTabs('5')}
    <div class="cols"><div class="card grow stack g2" style="padding:20px">
      <span class="cap muted">Problem</span><div class="field">Shoppers can't reach the State field with Tab on the shipping step. 57 sessions affected.</div>
      <span class="cap muted">Acceptance criteria</span><div class="field">• State field reachable by Tab<br>• Checkout logic unchanged<br>• Page view tracked for before and after</div>
      <span class="cap muted">User story</span><div class="field">As a keyboard shopper, I can reach the State field with Tab so I can finish checkout.</div>
      <span class="cap muted">Prompt for engineers (copy into your coding tool)</span><div class="field">${D.prompt}</div>
      <div class="row g2">${btn('Copy prompt', { k: 'btn-secondary', sm: 1, act: 'copy', arg: D.prompt })}${btn('Export to Figma (optional)', { k: 'btn-ghost', sm: 1, act: 'figma' })}</div>
    </div><div class="w310">${review('1 ticket in Jira · Project KAE', 'Marcus (Engineering)')}</div></div>`);

  const formPane = (tag, tone, after) => {
    const f = (n, l, v, extra = '') => `<div class="ff"><span class="num">${n}</span><div class="in"><span class="cap">${l}</span><div class="box">${v}</div></div></div>`;
    const state_ = after
      ? `<div class="ff"><span class="num">4</span><div class="in"><span class="cap">State</span><div class="box sm focus">WA ${icon('chevron', 14)}</div></div>${badge('Focus ring visible', 'ok')}</div>`
      : `<div class="ff"><span class="num skip">–</span><div class="in"><span class="cap">State</span><div class="box sm">WA ${icon('chevron', 14)}</div></div>${badge('Skipped by Tab', 'bad')}</div>`;
    return `<div class="pane"><div class="row g2">${badge(tag, tone)}<span class="t-s">Shipping address</span></div>
      ${f(1, 'Full name', 'Alex Rivera')}${f(2, 'Street address', '142 Pine St')}${f(3, 'City', 'Seattle')}${state_}${f(after ? 5 : 4, 'ZIP code', '98101')}
      <span class="cap muted">${after ? 'Tab order now: 1 to 5, State included.' : 'Tab order today: 1 to 4, State is skipped.'}</span></div>`;
  };
  S['5a'] = () => pkgShell([['Change package', '5'], ['For design']], `${pkgHead('Fix tab order on the State field · Design recommendation')}${pkgTabs('5a')}
    <div class="cols"><div class="grow stack g4">
      <div class="card stack g3"><div class="row g3"><span class="t-s grow">Recommended design: make the State field reachable and visible</span>${badge('Uses existing components', 'brand')}</div>
        <div class="ba">${formPane('Before', 'bad', false)}${formPane('After', 'ok', true)}</div></div>
      <div class="card stack g3"><span class="t-s">Specs for the designer, or for whoever builds it</span><dl class="specs">
        <dt>Component</dt><dd>Select (design system), variant Default, state Focus</dd>
        <dt>Focus ring</dt><dd>2px brand blue, 2px offset. Contrast 4.5:1 or better against the page</dd>
        <dt>Tap target</dt><dd>44 by 44 px minimum on mobile</dd>
        <dt>Copy</dt><dd>Label: State. Error: 'Choose your state to continue'</dd>
        <dt>Tokens</dt><dd>border/focus · radius/sm · space/3</dd>
        <dt>Do not change</dt><dd>Layout, colors, field order. Only focus behavior and the focus ring</dd></dl></div>
    </div><div class="w310 stack g4">
      <div class="card stack g3"><span class="t-s">Why this design</span>
        ${['57 sessions hit this step, 21 tab three times first', "Ticket #4471: 'Could not pick my state with the keyboard'", 'Meets WCAG 2.4.3 Focus Order and 2.4.7 Focus Visible'].map(t => `<div class="check">${icon('check', 14)}<span>${t}</span></div>`).join('')}
        <div class="row g2">${btn('▶ Clip 00:42', { k: 'btn-secondary', sm: 1, go: '3' })}${btn('Ticket #4471', { k: 'btn-secondary', sm: 1, act: 'ticket' })}</div></div>
      <div class="card stack g2"><span class="cap muted">Design effort</span><div class="row g2">${badge('Low', 'ok')}<span>About half a day</span></div><span class="cap muted">No designer on the team? Skip to 'For engineering'. It ships with the existing Select, no design review needed.</span></div>
      ${review('1 ticket in Jira · Project KAE, with the before/after and specs attached', 'Priya (Design)')}
      <div class="card stack g2" style="align-items:flex-start"><span class="cap muted">Other options</span>${btn('Copy design brief', { k: 'btn-secondary', act: 'copy', arg: 'Design brief: make the State field reachable and visible. Focus ring 2px brand blue, 2px offset; field order 1 to 5.' })}${btn('Export to Figma (optional)', { k: 'btn-ghost', sm: 1, act: 'figma' })}</div>
    </div></div>`);

  S['5b'] = () => pkgShell([['Change package', '5'], ['For engineering']], `${pkgHead('Fix tab order on the State field · Engineering recommendation')}${pkgTabs('5b')}
    <div class="cols"><div class="grow stack g4">
      <div class="card stack g3"><span class="t-s">Where to change</span><dl class="specs" style="grid-template-columns:110px 1fr">
        <dt>Page</dt><dd>Checkout › Shipping address step</dd><dt>Element</dt><dd>State field (custom dropdown, role=combobox, id=state)</dd>
        <dt>What we found</dt><dd>The element has no tabindex, so the browser skips it when you press Tab</dd>
        <dt>How we know</dt><dd>Read from your public page code and 3 session recordings. Your repository is not connected.</dd></dl></div>
      <div class="card stack g3"><div class="row g3"><span class="t-s grow">Suggested change (a starting point, review before using)</span>${badge('Not applied to your site', 'warn')}</div>
        <div class="diff"><div class="rm"><b>−</b><span>&lt;div role="combobox" id="state"&gt;</span></div><div class="add"><b>+</b><span>&lt;div role="combobox" id="state" tabindex="0" aria-expanded="false"&gt;</span></div><div class="add"><b>+</b><span>Open the list when Enter or Space is pressed</span></div></div>
        <span class="cap muted">kae.do never edits or deploys your site. You or your engineer decide what to use.</span></div>
      <div class="card stack g2"><span class="t-s">How to check it works</span><ol class="steps"><li>1. On desktop, open checkout and press Tab from the City field. State receives focus.</li><li>2. A screen reader announces 'State, combobox'.</li><li>3. Mobile checkout looks and behaves the same.</li><li>4. A 'shipping_step_viewed' event fires, so kae.do can measure the result.</li></ol></div>
    </div><div class="w310 stack g4">
      <div class="card stack g2"><span class="t-s">Estimate</span>
        <div class="row"><span class="grow sec">Effort</span>${badge('Low · about 1 day', 'ok')}</div><div class="row"><span class="grow sec">Risk</span>${badge('Low · one component', 'ok')}</div><div class="row"><span class="grow sec">Confidence</span>${badge('Medium · inferred from page code', 'warn')}</div></div>
      <div class="card stack g2"><span class="t-s">Guardrails</span>${['Page load time: no change expected', 'Checkout logic: unchanged'].map(t => `<div class="check">${icon('check', 14)}<span>${t}</span></div>`).join('')}</div>
      <div class="card stack g2" style="align-items:flex-start"><span class="t-s">Prompt for your coding tool</span><div class="field" style="width:100%">${D.prompt2}</div>${btn('Copy prompt', { k: 'btn-secondary', sm: 1, act: 'copy', arg: D.prompt2 })}</div>
      ${review('1 ticket in Jira · Project KAE, with the suggested change, test steps and prompt attached', 'Marcus (Engineering)')}
    </div></div>`);

  S['6'] = () => `<div class="canvas center">
    <section class="card mail stack g3" style="padding:24px">
      <div class="row"><div class="logo"><i style="width:22px;height:22px;font-size:12px">k</i><b style="font-weight:500">kae.do</b></div><span class="grow"></span><span class="cap muted">Monday 9:00 am</span></div>
      <h1 class="h-xl" style="margin-top:8px">3 things worth your time this week</h1>
      <p class="muted" style="margin-bottom:8px">For your goal: ${esc(state.goal)}. Sample data.</p>
      ${D.digest.map(d => `<div class="mail-item"><div class="ph" style="width:96px;height:68px">Image</div><div class="grow stack g1"><span><span class="med">#${d.n}</span>&nbsp; ${d.t}</span><span class="sec">${d.d}</span><div class="row g2"><span class="chip">Impact ${d.i}</span>${badge(d.c, d.ct)}</div></div></div>`).join('')}
      <div>${btn('Open kae.do', { go: '7' })}</div>
      <p class="cap muted">You are getting the ${state.view === 'Manager summary' ? 'manager summary' : 'working-level detail'}. Change how often or what you get.</p>
    </section>
    <aside class="card stack g3" style="width:324px;flex-shrink:0;padding:20px">
      <span class="t-s">Digest preferences</span>
      <label class="stack g1"><span class="cap muted">Frequency</span><select class="sel" data-bind="freq">${['Weekly · Monday 9:00 am', 'Weekly · Friday 4:00 pm', 'Every two weeks'].map(o => `<option ${state.freq === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
      <label class="stack g1"><span class="cap muted">Channel</span><select class="sel" data-bind="channel">${['Email and Slack', 'Email only', 'Slack only'].map(o => `<option ${state.channel === o ? 'selected' : ''}>${o}</option>`).join('')}</select></label>
      <div class="stack g1"><span class="cap muted">View</span><div class="row g2">${['Manager summary', 'Working-level detail'].map(v => `<button class="chip pick ${state.view === v ? 'on' : ''}" aria-pressed="${state.view === v}" data-act="view" data-arg="${v}" style="padding:4px 10px;border-radius:999px">${v}</button>`).join('')}</div></div>
      <hr class="hr">
      <div class="row g2"><span class="grow">Immediate alerts for emergencies only</span><button class="toggle" data-act="alerts" aria-pressed="${state.alerts}">${state.alerts ? badge('On', 'ok') : badge('Off')}</button></div>
      <span class="cap muted">Replaces the 37 unread notifications. Everything else waits for the digest.</span>
    </aside></div>`;

  S['7'] = () => shell('home', [['kae.do'], ['Home']], `
    <div class="page-h"><h1 class="h-xl">Good morning, ${D.user.name}</h1><p class="muted">Goal: ${esc(state.goal)} · Q1. Sample data.</p></div>
    ${loopCards({ big: 1, cards: [
      { n: 1, t: 'Identify', d: '2 new problems', b: 'Review', go: '3' },
      { n: 2, t: 'Decide', d: '1 waiting for you', b: 'Decide now', tone: 'brand', cur: 1, go: '4' },
      { n: 3, t: 'Hand off', d: '1 in development', b: 'Track', tone: 'warn', go: '5' },
      { n: 4, t: 'Measure', d: '1 result due Friday', b: 'See result', tone: 'ok', go: '8' }] })}
    <div class="cols">
      <div class="grow stack g4">
        <div class="hero"><span class="chip" style="font-weight:500">#1 · Recommended first action</span><h2 class="h-xl">Fix tab order on the State field</h2>
          <p>Blocks checkout for keyboard shoppers, one day of work, evidence from three sources.</p>
          <div class="row g2"><span class="chip">+0.5% to +1.5% checkout completion</span><span class="chip">Medium confidence</span><span class="chip">Low effort</span></div>
          ${btn('Compare fixes', { k: 'btn-white', go: '4' })}</div>
        <div class="card stack g1"><span class="t-s" style="margin-bottom:4px">Also this week</span>
          ${D.alsoThisWeek.map((a, i) => `<div><button class="acc" aria-expanded="${!!state.expanded[i]}" data-act="expand" data-arg="${i}"><div class="grow stack"><span class="med">${a.t}</span><span class="cap muted">${a.m}</span></div>${icon('chevron', 14)}</button>${state.expanded[i] ? `<div class="acc-body">${a.more}</div>` : ''}</div>`).join('')}</div>
      </div>
      <div class="w300 stack g4" style="width:290px">
        <div class="card stack g1"><span class="cap muted">Time saved this month</span><span class="h-xl" style="font-size:24px;line-height:32px">14 hours</span><span class="cap muted">Recording review and report comparison kae.do did for you.</span></div>
        <div class="card stack g3"><span class="t-s">Goals that need attention</span>${D.attention.map(a => `<div class="stack"><span class="med">${a[0]}</span><span class="cap muted">${a[1]}</span></div>`).join('')}</div>
      </div></div>
    <p class="cap muted">Sample data for layout review.</p>`);

  S['8'] = () => shell('results', [['kae.do'], ['Results']], `
    <div class="page-h"><h1 class="h-xl">Results</h1><p class="muted">Every fix you ship is measured one to two weeks later. Sample data.</p></div>
    <div class="cols"><div class="grow stack g4">
      <div class="card stack g3" style="padding:20px"><div class="row g3">${badge('Measured', 'ok')}<span class="t-s">Add a size chart to product pages · live since Dec 15</span></div>
        <div class="quotes"><div class="quote stack g1"><span class="cap muted">Before (Dec 1 to Dec 14)</span><span class="med">42 size tickets per 1,000 orders</span></div><div class="quote stack g1"><span class="cap muted">After (Dec 15 to Dec 28)</span><span class="med">31 size tickets per 1,000 orders</span></div></div>
        <div class="row g3"><span class="sec">Predicted −10%</span><span class="muted">→</span><span class="med">Measured −26%</span>${badge('Better than predicted', 'ok')}</div>
        <span class="cap muted">Why it differed</span><span class="sec">The chart also covered mobile pages, which the estimate did not include.</span>
        <div>${btn('Copy summary for leadership', { k: 'btn-secondary', sm: 1, act: 'copy', arg: 'Size chart on product pages: predicted −10% size tickets, measured −26% (42 → 31 per 1,000 orders). The chart also covered mobile pages, which the estimate did not include.' })}</div></div>
      <div class="card stack g3" style="padding:20px"><span class="t-s">Decision log</span>
        ${D.decisions.map(d => `<div class="rowitem"><div class="stack"><span class="med">${d.t}</span><span class="cap muted">${d.m}</span></div>${badge(d.b, d.tone)}</div>`).join('')}</div>
    </div><div class="w300 stack g4" style="width:290px">
      <div class="card stack g2"><span class="cap muted">Time saved this month</span><span class="h-xl" style="font-size:24px;line-height:32px">14 hours</span>
        <div class="bars" role="img" aria-label="Hours saved per week: ${D.weeks.map(w => w[0] + ' ' + w[1] / 5).join(', ')}">${D.weeks.map(w => `<div><i style="height:${w[1]}px"></i><span class="cap muted">${w[0]}</span></div>`).join('')}</div></div>
      <div class="card stack g2" style="background:var(--brand-subtle);border-color:#dbe8fe"><span class="t-s">This month</span>${['14 hours of analysis saved', '2 fixes shipped, 1 measured', 'Size tickets down 26%'].map(t => `<div class="check">${icon('check', 14)}<span>${t}</span></div>`).join('')}</div>
    </div></div>`);

  const setupTabs = cur => `<div class="tabs" role="tablist">${[['Data and trust', 'data', '9'], ['Goals and guardrails', 'goals', '10'], ['Team and plan', 'team', '10t']].map(t => `<a class="tab ${cur === t[1] ? 'active' : ''}" role="tab" tabindex="0" aria-selected="${cur === t[1]}" data-go="${t[2]}">${t[0]}</a>`).join('')}</div>`;
  const setupHead = sub => `<div class="page-h"><h1 class="h-xl">Setup</h1><p class="muted">${sub} Sample data.</p></div>`;

  S['9'] = () => shell('setup', [['kae.do'], ['Setup'], ['Data and trust']], `${setupHead('Connect only what you want. Everything is read-only.')}${setupTabs('data')}
    <div class="cols"><div class="grow stack g4">
      <div class="card stack g3" style="padding:20px"><span class="t-s">Connections (read-only)</span>
        ${D.connections.map(c => { const on = c.up ? state.uploads.length > 0 : state.conn[c.id]; const m = c.up ? (on ? state.uploads.length + ' uploaded' : 'No recordings yet') : c.m; return `<div class="rowitem"><div class="stack"><span class="med">${c.n}</span><span class="cap muted">${m}</span></div>
          <div class="row g2">${on ? badge(c.up ? 'Uploaded' : 'Connected · read-only', 'ok') : badge('Not connected', c.id === 'shop' ? 'brand' : '')}${btn(on ? 'Manage' : 'Connect', { k: 'btn-secondary', sm: 1, act: on && !c.up ? 'manage' : 'connect', arg: c.id })}</div></div>`; }).join('')}</div>
      <div class="card stack g3" style="padding:20px"><span class="t-s">Files kae.do can read</span>
        ${allFiles().length ? allFiles().map(f => `<div class="rowitem" style="align-items:flex-start"><div class="stack grow"><span class="med">${esc(f.name)}</span><span class="cap muted">Uploaded ${when(f.at)} · ${fmt(f.size)}</span></div>
          ${state.confirmDel === f.name ? `<div class="row g2"><span class="cap sec">Delete this file? This cannot be undone.</span>${btn('Delete', { k: 'btn-primary', sm: 1, act: 'delfile', arg: f.name })}${btn('Cancel', { k: 'btn-secondary', sm: 1, act: 'delcancel' })}</div>` :
          `<div class="row g2"><button data-act="file" data-arg="${esc(f.name)}" aria-pressed="${!!state.files[f.name]}" title="Click to ${state.files[f.name] ? 'exclude' : 'include'}">${state.files[f.name] ? badge('Included', 'ok') : badge('Excluded')}</button>${btn('Delete', { k: 'btn-ghost', sm: 1, act: 'delask', arg: f.name })}</div>`}</div>`).join('') : '<span class="sec">No files yet. Upload one to get started.</span>'}
        <div>${btn('Choose files to upload', { k: 'btn-secondary', sm: 1, act: 'upload' })}</div></div>
    </div><div class="w325"><div class="card stack g3" style="padding:20px"><div class="row g2">${icon('shield', 18)}<span class="t-s">Data commitment</span></div>
      ${D.commitment.map(c => `<div class="check">${icon('check', 14)}<div class="stack"><span class="med">${c[0]}</span><span class="sec">${c[1]}</span></div></div>`).join('')}
      <hr class="hr"><div class="row g2"><span class="grow">Require my approval before anything is sent</span><button data-act="approval" aria-pressed="${state.approval}">${state.approval ? badge('On', 'ok') : badge('Off', 'warn')}</button></div>
      <div class="row g2">${btn('Export my data', { k: 'btn-secondary', sm: 1, act: 'export' })}${btn('Delete my workspace', { k: 'btn-ghost', sm: 1, act: 'delete' })}</div></div></div></div>`);

  const teamCards = () => `<div class="card stack g3"><span class="t-s">Team and access</span>
      ${D.team.map(t => `<div class="row g2"><span class="med">${t[0]}</span><span class="sec grow">${t[1]}</span>${badge(t[2], t[3])}</div>`).join('')}
      <div>${btn('Invite someone', { k: 'btn-secondary', sm: 1, act: 'invite' })}</div></div>
    <div class="card stack g2"><div class="row g2"><span class="t-s grow">Workspace plan</span>${badge('$29 a month (sample)', 'brand')}</div>
      <span class="cap muted">30 analyses included each month. Extra analyses cost $2 each.</span>
      <div class="progress" role="progressbar" aria-valuenow="18" aria-valuemin="0" aria-valuemax="30"><i style="width:60%"></i></div><span class="med">18 of 30 analyses used · resets Jan 1</span></div>`;

  const S10 = tab => shell('setup', [['kae.do'], ['Setup'], [tab === 'team' ? 'Team and plan' : 'Goals and guardrails']], `${setupHead('One goal, its guardrails, and who can see what.')}${setupTabs(tab)}
    ${tab === 'team' ? `<div class="cols"><div class="stack g4 grow">${teamCards()}</div></div>` : `<div class="cols"><div class="grow stack g4">
      <div class="card stack g2" style="padding:20px"><div class="row g2"><span class="t-s">${esc(state.goal)}</span><span class="badge brand">Q1 2027</span><span class="grow"></span>${link('Add another goal', '')}</div>
        <span class="cap muted">North Star (required)</span><span class="val">${esc(state.goal)} · target +5%</span>
        <span class="cap muted">KPIs (optional)</span><span>Checkout conversion rate, abandonment rate</span>
        <span class="cap muted">Prefer a document? Upload it instead of filling in the form.</span></div>
      <div class="card stack g3" style="padding:20px"><span class="t-s">Guardrails: kae.do will not recommend a fix likely to worsen these</span>
        ${D.guardrails.map(g => `<div class="row g3"><span class="grow">${g.n}</span><span class="sec">${g.v}</span>${badge(g.s, g.t)}</div>`).join('')}</div>
    </div><div class="w310 stack g4">${teamCards()}</div></div>`}`);
  S['10'] = () => S10('goals');
  S['10t'] = () => S10('team');

  // ---------- router ----------
  const ORDER = STEPS.map(s => s[0]);
  const stepOf = r => r === '10t' ? '10' : r === 'problems' ? '3' : r;
  function route() {
    const r = (location.hash.replace(/^#\/?/, '') || '1');
    const id = S[r] ? r : '1';
    const i = ORDER.indexOf(stepOf(id));
    root.innerHTML = S[id]() + stepbar(i);
    document.title = `Step ${stepOf(id)} · ${STEPS[i][1]} · kae.do`;
    window.scrollTo(0, 0);
  }
  function stepbar(i) {
    return `<nav class="stepbar" aria-label="Flow steps">
      <button data-go="${ORDER[i - 1] || ''}" ${i === 0 ? 'disabled' : ''} aria-label="Previous step">← Back</button>
      <span class="ttl">Step ${STEPS[i][0]} · ${STEPS[i][1]}</span>
      <div class="dots">${STEPS.map((s, k) => `<button class="dot ${k === i ? 'on' : ''}" data-go="${s[0]}" title="${s[1]}" ${k === i ? 'aria-current="step"' : ''}>${s[0]}</button>`).join('')}</div>
      <button data-go="${ORDER[i + 1] || ''}" ${i === ORDER.length - 1 ? 'disabled' : ''} aria-label="Next step">Next →</button></nav>`;
  }
  const go = h => { if (h) location.hash = '#/' + h; };
  const rerender = () => { const y = window.scrollY; const a = document.activeElement; const key = a && a.dataset && (a.dataset.act + a.dataset.arg); route0(); window.scrollTo(0, y); if (key) { const el = [...document.querySelectorAll('[data-act]')].find(e => e.dataset.act + e.dataset.arg === key); el && el.focus({ preventScroll: true }); } };
  function route0() { const r = (location.hash.replace(/^#\/?/, '') || '1'); const id = S[r] ? r : '1'; const i = ORDER.indexOf(stepOf(id)); root.innerHTML = S[id]() + stepbar(i); }

  // ---------- events ----------
  const ACT = {
    goal: () => { state.goalOpen = !state.goalOpen; rerender(); },
    setgoal: a => { state.goal = a; state.goalOpen = false; rerender(); toastMsg('Goal switched to “' + a + '” (sample)'); },
    source: a => { state.source = a; state.cfgErr = ''; rerender(); },
    dismiss: () => { state.dismissed = true; rerender(); }, undismiss: () => { state.dismissed = false; rerender(); },
    answer: a => { state.answer = a; rerender(); },
    choosefix: a => { state.fix = +a; rerender(); go('5'); },
    send: () => { state.sent = true; rerender(); toastMsg('Ticket KAE-142 created in Jira (sample)'); },
    edit: () => toastMsg('Editing is not part of this prototype'),
    copy: a => { (navigator.clipboard ? navigator.clipboard.writeText(a) : Promise.reject()).then(() => toastMsg('Copied to clipboard'), () => toastMsg('Copy is blocked in this browser')); },
    figma: () => toastMsg('Export to Figma is optional and not wired up in the sample'),
    ticket: () => toastMsg('Ticket #4471: “Could not pick my state with the keyboard.”'),
    view: a => { state.view = a; rerender(); },
    alerts: () => { state.alerts = !state.alerts; rerender(); },
    expand: a => { state.expanded[a] = !state.expanded[a]; rerender(); },
    connectsrc: a => { const v = state.cfg[a].trim(); if (!SRC[a].re.test(v)) { state.cfgErr = v ? SRC[a].err : 'Enter a value to connect.'; rerender(); const i = document.getElementById('cfg'); i && i.focus(); return; } state.cfgErr = ''; state.conn[cid(a)] = true; state.cfg[a] = ''; rerender(); toastMsg('Connected, read-only (sample: nothing is sent anywhere)'); },
    disconnect: a => { state.conn[cid(a)] = false; rerender(); },
    connect: a => { state.source = a === 'shop' ? 'shopify' : a === 'rec' ? 'rec' : a; state.cfgErr = ''; go('1'); },
    manage: () => toastMsg('Manage connection (sample)'),
    file: a => { state.files[a] = !state.files[a]; rerender(); },
    upload: () => { const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.accept = '.mp4,.webm,.mov,.csv,.xlsx,.pdf,.json,.txt'; i.onchange = () => addFiles(i.files); i.click(); },
    pfilter: a => { state.pfilter = a; rerender(); },
    openp: a => { if (a === '1') go('3'); else toastMsg('Detail view is only built for #1 in this sample'); },
    refresh: () => { if (state.refreshing) return; state.refreshing = true; rerender(); setTimeout(() => { state.refreshing = false; state.analysisAt = new Date().toISOString(); rerender(); toastMsg('Analysis refreshed. No new findings (sample)'); }, 2200); },
    delask: a => { state.confirmDel = a; rerender(); },
    delcancel: () => { state.confirmDel = null; rerender(); },
    delfile: a => { state.sample = state.sample.filter(f => f.name !== a); state.uploads = state.uploads.filter(f => f.name !== a); delete state.files[a]; state.confirmDel = null; rerender(); toastMsg('Deleted ' + a); },
    rmfile: a => { const [f] = state.uploads.splice(+a, 1); delete state.files[f.name]; rerender(); },
    approval: () => { state.approval = !state.approval; rerender(); toastMsg(state.approval ? 'Approval required before anything is sent' : 'Warning: items would be sent without your approval'); },
    export: () => toastMsg('Export started (sample)'),
    delete: () => toastMsg('Deleting requires a confirmation (not wired up in the sample)'),
    invite: () => toastMsg('Invite link copied (sample)'),
  };
  function addFiles(list) {
    const n = [...list].filter(f => !state.uploads.some(u => u.name === f.name));
    n.forEach(f => { state.uploads.push({ name: f.name, size: f.size, at: new Date().toISOString() }); state.files[f.name] = true; });
    if (n.length) { rerender(); toastMsg(n.length + ' file' + (n.length > 1 ? 's' : '') + ' added (stays in your browser in this sample)'); }
  }
  document.addEventListener('dragover', e => { const d = e.target.closest && e.target.closest('[data-drop]'); if (d) { e.preventDefault(); d.classList.add('over'); } });
  document.addEventListener('dragleave', e => { const d = e.target.closest && e.target.closest('[data-drop]'); if (d) d.classList.remove('over'); });
  document.addEventListener('drop', e => { const d = e.target.closest && e.target.closest('[data-drop]'); if (d) { e.preventDefault(); addFiles(e.dataTransfer.files); } });
  document.addEventListener('click', e => {
    const nav = e.target.closest('[data-nav]');
    if (nav) { const t = navTarget(nav.dataset.nav); if (t) go(t); else toastMsg('Roadmap is not part of this flow'); return; }
    const a = e.target.closest('[data-act]');
    if (a) { e.preventDefault(); ACT[a.dataset.act] && ACT[a.dataset.act](a.dataset.arg); return; }
    const g = e.target.closest('[data-go]');
    if (g) { go(g.dataset.go); return; }
    if (state.goalOpen && !e.target.closest('.goal-menu')) { state.goalOpen = false; rerender(); }
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('a[role=link],a.tab,a.nav-item')) { e.preventDefault(); e.target.click(); }
    if (e.key === 'Enter' && e.target.dataset && e.target.dataset.cfg) { e.preventDefault(); ACT.connectsrc(e.target.dataset.cfg); }
    if (e.key === 'Escape' && state.goalOpen) { state.goalOpen = false; rerender(); }
  });
  document.addEventListener('input', e => {
    const b = e.target.dataset && e.target.dataset.bind;
    if (e.target.dataset && e.target.dataset.cfg) { state.cfg[e.target.dataset.cfg] = e.target.value; state.cfgErr = ''; }
    if (b === 'url') { state.url = e.target.value; const s = document.getElementById('urlok'); if (s) s.innerHTML = urlBadge(); }
  });
  document.addEventListener('change', e => { const b = e.target.dataset && e.target.dataset.bind; if (b && b !== 'url') { state[b] = e.target.value; } });
  window.addEventListener('hashchange', route);
  route();
})();
