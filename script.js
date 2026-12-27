// Ironbark Plumbing — "the dispatch desk" behaviour

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// Menu
const burger = $('.burger'), nav = $('.nav');
burger?.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  burger.setAttribute('aria-expanded', String(open));
  burger.textContent = open ? 'CLOSE' : 'MENU';
});

// Reveal on scroll
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .12 }) : null;
$$('.rise').forEach(el => io ? io.observe(el) : el.classList.add('in'));

// Year
$$('[data-year]').forEach(el => el.textContent = new Date().getFullYear());

// Live-ish dispatch status (demo: derived from the time of day)
const h = new Date().getHours();
const onRoad = h >= 7 && h < 18 ? 3 : 2;
const eta = h >= 7 && h < 18 ? 41 : 52;
$$('[data-onroad]').forEach(el => el.textContent = onRoad);
$$('[data-eta]').forEach(el => el.textContent = eta);

// ---- Triage problem picker ----
const problems = {
  drain:   { title: 'Blocked drain', code: 'PL-02', cause: 'Usually grease, wipes or tree roots in the pipe.', fix: 'Camera inspection to find the cause, then high-pressure jetting to clear it.', price: 'From $189', urgent: 2, cta: 'quote' },
  hot:     { title: 'No hot water', code: 'PL-03', cause: 'A failed element or thermostat, a pilot light out, or a tank at the end of its life.', fix: 'Test and repair on the spot. If it needs replacing, a new system the same day.', price: 'From $220', urgent: 3, cta: 'quote' },
  leak:    { title: 'Leaking tap or toilet', code: 'PL-05', cause: 'A worn washer, cartridge or cistern valve.', fix: 'Replace the worn part, usually in under an hour.', price: 'From $149', urgent: 1, cta: 'quote' },
  bill:    { title: 'Water bill jumped', code: 'PL-04', cause: 'A hidden leak in a wall, under the slab or underground.', fix: 'Thermal and acoustic leak detection, without ripping up floors.', price: 'From $290', urgent: 2, cta: 'quote' },
  gas:     { title: 'Smell of gas', code: 'PL-06', cause: 'A leaking fitting or appliance. Treat it as an emergency.', fix: 'Leave the building, don’t use switches, and call your gas distributor’s emergency line first. Then call us.', price: 'Priced on the phone', urgent: 4, cta: 'call' },
  burst:   { title: 'Burst pipe or flooding', code: 'PL-01', cause: 'A split pipe, failed flexible hose or a sewer backup.', fix: 'Turn off your water main now. We isolate, repair and help with the clean-up.', price: 'Fixed price on arrival', urgent: 4, cta: 'call' },
};
const ticket = $('#ticket');
$$('.key').forEach(k => k.addEventListener('click', () => {
  $$('.key').forEach(o => o.setAttribute('aria-pressed', String(o === k)));
  const p = problems[k.dataset.problem];
  if (!p || !ticket) return;
  const bars = [1, 2, 3, 4].map(n => `<i class="${n <= p.urgent ? 'on' : ''}"></i>`).join('');
  const urgentWord = ['', 'Book when it suits', 'This week', 'Today', 'Right now'][p.urgent];
  const btn = p.cta === 'call'
    ? '<a class="btn copper" href="tel:0355500123">Call 03 5550 0123</a>'
    : `<a class="btn" href="contact.html?job=${k.dataset.problem}">Get a fixed quote</a>`;
  ticket.innerHTML = `
    <div class="ticket-head mono"><span>Job type ${p.code}</span><span>Ironbark triage</span></div>
    <h3>${p.title}</h3>
    <dl>
      <dt>Likely cause</dt><dd>${p.cause}</dd>
      <dt>What we do</dt><dd>${p.fix}</dd>
      <dt>Typical price</dt><dd><span class="price">${p.price}</span></dd>
      <dt>How urgent</dt><dd>${urgentWord}<div class="urgency" aria-hidden="true">${bars}</div></dd>
    </dl>${btn}`;
  ticket.classList.remove('swap'); void ticket.offsetWidth; ticket.classList.add('swap');
}));

// ---- Arrival lookup with a schematic map ----
const suburbs = [
  ['Coburg', 150, 170, 12], ['Brunswick', 148, 214, 15], ['Brunswick East', 172, 212, 18], ['Pascoe Vale', 122, 150, 15],
  ['Glenroy', 120, 108, 20], ['Fawkner', 158, 112, 18], ['Preston', 196, 162, 18], ['Reservoir', 202, 112, 24],
  ['Thornbury', 196, 198, 20], ['Northcote', 198, 226, 24], ['Essendon', 92, 196, 25], ['Moonee Ponds', 104, 228, 28],
  ['Fitzroy North', 182, 252, 28], ['Carlton North', 158, 250, 26], ['Heidelberg', 256, 170, 32], ['Bundoora', 226, 68, 35],
];
const svg = $('#map');
if (svg) {
  const ns = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs, parent = svg) => { const e = document.createElementNS(ns, tag); Object.entries(attrs).forEach(([a, v]) => e.setAttribute(a, v)); parent.appendChild(e); return e; };
  [60, 100, 140].forEach(r => mk('circle', { cx: 150, cy: 170, r, fill: 'none', stroke: 'rgba(14,42,48,.14)', 'stroke-dasharray': '3 5' }));
  suburbs.forEach(([name, x, y]) => {
    const g = mk('g', { class: 'sub', 'data-name': name });
    mk('line', { x1: 150, y1: 170, x2: x, y2: y, stroke: 'rgba(14,42,48,.1)' }, g);
    mk('circle', { cx: x, cy: y, r: name === 'Coburg' ? 0 : 5, fill: '#0e2a30' }, g);
    const t = mk('text', { x: x + 8, y: y + 4, 'font-size': 9, 'font-family': 'IBM Plex Mono, monospace', fill: '#5d6a6c' }, g);
    t.textContent = name.toUpperCase();
    g.addEventListener('click', () => lookup(name));
  });
  mk('rect', { x: 142, y: 162, width: 16, height: 16, fill: '#b8612a' });
  const dt = mk('text', { x: 160, y: 186, 'font-size': 9, 'font-family': 'IBM Plex Mono, monospace', 'font-weight': 600, fill: '#0e2a30' });
  dt.textContent = 'DEPOT';
}
const out = $('#lookup-out');
function lookup(raw) {
  if (!out) return;
  const q = raw.trim().toLowerCase();
  const hit = suburbs.find(s => s[0].toLowerCase() === q) || suburbs.find(s => s[0].toLowerCase().startsWith(q));
  $$('#map .sub').forEach(g => g.classList.toggle('on', hit && g.dataset.name === hit[0]));
  if (!q) { out.innerHTML = '<p class="err" style="display:block">Type a suburb first.</p>'; return; }
  if (!hit) {
    out.innerHTML = `<p><strong>${raw}</strong> isn’t on our regular run, but we may still cover it. <a href="tel:0355500123">Call to check</a>.</p>`;
    return;
  }
  const [name, , , mins] = hit;
  out.innerHTML = `<span class="mono">${name}</span><div class="num">${mins}<small>MIN</small></div>
    <div class="route" aria-hidden="true"><i style="left:calc(${Math.min(mins / 40, 1) * 100}% - 12px)"></i></div>
    <p style="margin-top:14px">Typical drive from our Coburg depot when a plumber is free.</p>`;
}
$('#lookup-form')?.addEventListener('submit', e => { e.preventDefault(); lookup($('#suburb-q').value); });
$$('.suburb-list button').forEach(b => b.addEventListener('click', () => { $('#suburb-q').value = b.textContent; lookup(b.textContent); }));

// ---- Work-order form (contact page) ----
const form = $('#wo-form');
if (form) {
  const job = new URLSearchParams(location.search).get('job');
  const pre = job && form.querySelector(`input[name="service"][value="${job}"]`);
  if (pre) pre.checked = true;
  const rules = {
    name: v => v.trim().length >= 2 || 'Enter your name.',
    phone: v => /^(\+?61|0)[2-478]\d{8}$/.test(v.replace(/[\s()-]/g, '')) || 'Enter an Australian phone number.',
    suburb: v => v.trim().length >= 2 || 'Enter your suburb.',
  };
  const check = el => {
    const rule = rules[el.name]; if (!rule) return true;
    const r = rule(el.value), f = el.closest('.field');
    f.classList.toggle('bad', r !== true);
    if (r !== true) f.querySelector('.err').textContent = r;
    return r === true;
  };
  $$('input, textarea', form).forEach(el => {
    el.addEventListener('blur', () => check(el));
    el.addEventListener('input', () => el.closest('.field')?.classList.contains('bad') && check(el));
  });
  form.addEventListener('change', e => { if (e.target.name === 'service') $('#svc-field').classList.remove('bad'); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = $$('input[name=name], input[name=phone], input[name=suburb]', form).map(check).every(Boolean);
    const svcOk = !!form.querySelector('input[name="service"]:checked');
    $('#svc-field').classList.toggle('bad', !svcOk);
    if (!ok || !svcOk) { form.querySelector('.bad input')?.focus(); return; }
    // DEMO ONLY: nothing is sent. For a real client, connect this form to Netlify Forms or similar.
    $('#thanks-name').textContent = form.elements.name.value.trim().split(' ')[0];
    form.hidden = true;
    const t = $('#thanks'); t.classList.add('show'); t.focus();
  });
}
