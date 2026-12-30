/* The three job drawings. Each one is an SVG string plus a draw(s) function,
   where s is how far you have scrolled, counted in bullet points (0 = start of the first one). */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const seg = (s, a, b) => ease((s - a) / (b - a));          // 0 before a, 1 after b, smooth between
const lerp = (a, b, t) => a + (b - a) * t;
const show = (el, o) => { el.style.opacity = o; el.style.visibility = o < .01 ? 'hidden' : 'visible'; };
const put = (el, x, y, k = 1, r = 0) => el.setAttribute('transform', `translate(${x} ${y}) rotate(${r}) scale(${k})`);

const SCENES = {};

/* ------------------------------------------------------------------ Bizcuit
   One long track. The coin rolls along it and the camera follows. */
SCENES.bizcuit = {
  label: 'A euro coin rolls past a payment request, through a bank, past a wall of accounts, an audit sheet and an alert bell, to a stack of cloud services',
  box: '0 0 600 440',
  svg() {
    const Y = this.Y, pts = [];
    for (let x = -300; x <= 4400; x += 10) pts.push(`${x} ${Y(x).toFixed(1)}`);
    const line = 'M' + pts.join('L');
    const grid = [...Array(98)].map((_, i) => `<rect x="${1286 + (i % 14) * 38}" y="${74 + (i / 14 | 0) * 29}" width="31" height="21" rx="5"/>`).join('');
    const sheet = (x, t, c) => `<g class="${c}"><rect x="${x}" y="54" width="196" height="232" rx="14" fill="#fff" stroke="var(--sand)" stroke-width="2"/><text x="${x + 20}" y="90">${t}</text>${
      [0, 1, 2, 3, 4].map(i => `<g class="row"><rect x="${x + 20}" y="${112 + i * 32}" width="${[92, 70, 104, 80, 96][i]}" height="11" rx="5.5" fill="var(--sand)"/><rect x="${x + 142}" y="${112 + i * 32}" width="34" height="11" rx="5.5" fill="var(--accent)"/></g>`).join('')}</g>`;
    const block = (x, y, w, t, f, c = '#fff') => `<g class="blk"><rect x="${x}" y="${y}" width="${w}" height="66" rx="12" fill="${f}"/><text x="${x + w / 2}" y="${y + 41}" text-anchor="middle" fill="${c}">${t}</text></g>`;
    return `<g class="world">
      <path d="${line}" fill="none" stroke="var(--line)" stroke-width="9"/>
      <clipPath id="bzc"><rect class="past" x="-400" y="0" height="440" width="10"/></clipPath>
      <path d="${line}" fill="none" stroke="var(--accent)" stroke-width="9" clip-path="url(#bzc)"/>

      <g class="ask"><rect x="196" y="66" width="250" height="196" rx="20" fill="var(--cream)" stroke="var(--sand)" stroke-width="2"/>
        <text x="222" y="106" class="dim">Invoice</text><text x="222" y="156" class="lg">€1,250.00</text>
        <rect class="btn1" x="222" y="190" width="198" height="48" rx="24" fill="var(--ink)"/><text class="btn1t" x="321" y="221" text-anchor="middle" fill="#fff">Pay by bank</text></g>

      <g class="lab" text-anchor="middle">${[['Created', 716], ['Approved', 844], ['With the bank', 996], ['Confirmed', 1150]].map(([t, x]) => `<g><circle cx="${x}" cy="${Y(x)}" r="11" stroke-width="6"/><text x="${x}" y="426">${t}</text></g>`).join('')}</g>

      <g class="grid">${grid}</g>
      ${sheet(1960, 'Bank', 'sa')}${sheet(2196, 'Auditor', 'sb')}
      <g class="ok"><circle cx="2392" cy="66" r="30" fill="var(--accent)"/><path d="M2379 67l9 10 17-20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>

      <g class="bell"><path d="M0 0v14M-58 128c14-14 16-30 16-60a42 48 0 0 1 84 0c0 30 2 46 16 60z" fill="var(--accent)" stroke="var(--accent)" stroke-width="10" stroke-linejoin="round"/><circle cx="0" cy="148" r="14" fill="var(--ink)"/></g>
      <g class="note1"><rect x="0" y="0" width="244" height="86" rx="18" fill="#fff" stroke="var(--sand)" stroke-width="2"/><circle cx="34" cy="43" r="12" fill="var(--accent)"/><text x="62" y="38">Bank connection</text><text x="62" y="64" class="dim">Time to renew it</text></g>

      <g class="coin"><circle r="33" fill="var(--coin)"/><circle r="26" fill="none" stroke="#fff" stroke-width="2" opacity=".35"/><text y="12" text-anchor="middle" fill="#fff" class="eur">€</text></g>

      ${block(3262, 262, 150, 'ECS', 'var(--ink)')}${block(3420, 262, 160, 'Lambda', 'var(--accent)')}${block(3262, 188, 110, 'S3', 'var(--sand)', 'var(--ink)')}${block(3380, 188, 200, 'EventBridge', 'var(--beige)', 'var(--ink)')}${block(3340, 114, 160, 'SQS', 'var(--ink)')}

      <g class="bank"><path d="M812 154L930 78l118 76z" fill="var(--accent)"/><rect x="826" y="160" width="208" height="18" fill="var(--ink)"/>${[840, 890, 940, 990].map(x => `<rect x="${x}" y="178" width="30" height="156" fill="var(--beige)"/><rect x="${x + 21}" y="178" width="9" height="156" fill="var(--sand)"/>`).join('')}<rect x="816" y="334" width="228" height="16" fill="var(--ink)"/></g>
    </g>`;
  },
  Y: x => 356 + 7 * Math.sin(x / 210),
  init(r) {
    const q = s => r.querySelector(s), all = s => [...r.querySelectorAll(s)];
    Object.assign(this, { r, world: q('.world'), past: q('.past'), coin: q('.coin'), btn: q('.btn1'), btnt: q('.btn1t'), lab: all('.lab g'), grid: all('.grid rect'), sb: all('.sb .row'), sa: all('.sa .row'), okk: q('.ok'), bell: q('.bell'), note: q('.note1'), blk: all('.blk') });
  },
  draw(s) {
    // the camera rests on one picture per bullet point and moves on as the text changes; the coin never stops
    const i = Math.floor(s + .16), f = s - i, x = Math.min(3622, 620 * i + (f < .12 ? lerp(-80, 130, (f + .16) / .28) : lerp(130, 540, (f - .12) / .72)));
    const cam = [1, 2, 3, 4, 5].reduce((c, k) => c + 620 * seg(s, k - .16, k + .12), 0);
    this.world.setAttribute('transform', `translate(${-cam} 0)`);
    this.coin.setAttribute('transform', `translate(${x} ${this.Y(x) - 38}) rotate(${x / 33 * 57.3})`);
    this.past.setAttribute('width', x + 400);
    const paid = s > .42; this.btn.setAttribute('fill', paid ? 'var(--accent)' : 'var(--ink)'); this.btnt.textContent = paid ? 'Payment sent' : 'Pay by bank';
    this.lab.forEach((g, i) => g.classList.toggle('on', x >= [716, 844, 996, 1150][i] - 4));
    const n = seg(s, 1.9, 2.75) * 98; this.grid.forEach((e, i) => e.setAttribute('fill', i < n ? 'var(--accent)' : 'var(--beige)'));
    this.sb.forEach((g, i) => { const t = seg(s, 3.1 + i * .1, 3.32 + i * .1); show(g, t); g.setAttribute('transform', `translate(${-236 * (1 - t)} 0)`); });
    const k = seg(s, 3.68, 3.82); put(this.okk, 2392 * (1 - k), 66 * (1 - k), k);
    put(this.bell, 2710, 76, 1.25, Math.sin((s - 4.1) * 34) * 16 * seg(s, 4.1, 4.25) * (1 - seg(s, 4.6, 4.95)));
    const m = seg(s, 4.28, 4.48); show(this.note, m); put(this.note, 2800, lerp(150, 96, m));
    this.blk.forEach((g, i) => { const t = seg(s, 4.95 + i * .1, 5.2 + i * .1); show(g, t > 0 ? 1 : 0); g.setAttribute('transform', `translate(0 ${-330 * (1 - t)})`); });
  }
};

/* ------------------------------------------------------------------ Ivoyant
   A redrawn, simplified workflow editor in the spirit of Koodisi. */
SCENES.ivoyant = {
  label: 'A workflow editor: steps appear on a canvas, fields are mapped, an error is caught and fixed, a step is moved, and the workflow is deployed',
  box: '0 0 640 460',
  N: [['Start', 92, 150], ['Context', 182, 150], ['Find employee', 288, 150], ['Choose', 392, 150], ['Deductions', 500, 98], ['Not found', 500, 206], ['Return', 594, 98]],
  E: [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [4, 6]],
  G: ['M-6-8L8 0L-6 8z', 'M0-10L9-5V5L0 10L-9 5V-5z', 'M7 7l5 5M8-1a8 8 0 1 1-16 0a8 8 0 0 1 16 0z', 'M-10-7h4l12 14h4M-10 7h4L6-7h4', 'M-9-8H9M-9 0H9M-9 8H3', 'M2-11L-6 2h6l-2 9L6-2H0z', 'M-7-7H7V7H-7z'],
  svg() {
    const src = ['employeeId', 'employeeNumber', 'badgeNumber', 'startDate'], tgt = ['id', 'number', 'badge', 'joined'];
    return `<rect x="1" y="1" width="638" height="458" rx="18" fill="#fff" stroke="var(--sand)" stroke-width="2"/>
      <clipPath id="ivc"><rect x="2" y="2" width="636" height="456" rx="17"/></clipPath>
      <g clip-path="url(#ivc)">
      <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.3" fill="var(--line)"/></pattern><rect x="46" y="46" width="594" height="414" fill="url(#dots)"/>
      <g class="canvas">
        ${this.E.map(() => '<path class="e" fill="none" stroke-width="3" pathLength="1"/>').join('')}
        ${this.N.map(([t], i) => `<g class="n"><rect x="-23" y="-23" width="46" height="46" rx="${i == 0 || i == 6 ? 23 : 12}" stroke-width="3"/><path d="${this.G[i]}" fill="none" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><text y="43" text-anchor="middle">${t}</text></g>`).join('')}
        <g class="bang"><circle r="12" fill="#bf3326"/><path d="M0-6V1M0 5.500v.1" stroke="#fff" stroke-width="3.200" stroke-linecap="round"/></g>
        <g class="refs"><rect x="-92" y="-19" width="184" height="38" rx="19" fill="var(--ink)"/><text y="6" text-anchor="middle" fill="#fff">2 references updated</text></g>
        <path class="cur" d="M0 0l0 24 6.500-6 4.500 10 5-2.200-4.500-9.800 9-1z" fill="var(--ink)" stroke="#fff" stroke-width="2"/>
      </g>
      <g class="map"><rect x="46" y="0" width="594" height="232" fill="var(--cream)"/><path d="M46 0H640M46 42H640" stroke="var(--sand)" stroke-width="2"/><text x="66" y="27" class="b">Data mapper</text>
        ${src.map((t, i) => `<text x="66" y="${78 + i * 36}">${t}</text><circle cx="222" cy="${73 + i * 36}" r="5"/>`).join('')}
        ${tgt.map((t, i) => `<circle cx="352" cy="${73 + i * 36}" r="5"/><text x="368" y="${78 + i * 36}">${t}</text>`).join('')}
        ${[[0, 1], [1, 0], [2, 3], [3, 2]].map(([a, b]) => `<path class="m" pathLength="1" fill="none" stroke="var(--accent)" stroke-width="3" d="M222 ${73 + a * 36}C280 ${73 + a * 36} 294 ${73 + b * 36} 352 ${73 + b * 36}"/>`).join('')}
        ${src.map((t, i) => `<text class="x" x="450" y="${78 + [1, 0, 3, 2][i] * 36}">$.${['employeeId', 'number', 'badge', 'startDate'][i]}</text>`).join('')}
      </g>
      <rect x="0" y="0" width="640" height="46" fill="#fff"/><path d="M0 46H640" stroke="var(--sand)" stroke-width="2"/><circle cx="23" cy="23" r="9" fill="var(--accent)"/><text x="60" y="29">Workflows / Get employee deductions</text>
      <g class="dep"><rect x="528" y="8" width="98" height="30" rx="8"/><text x="577" y="28.500" text-anchor="middle" fill="#fff">Deploy</text></g>
      <rect x="0" y="46" width="46" height="414" fill="#fff"/><path d="M46 46V460" stroke="var(--sand)" stroke-width="2"/>${[0, 1, 2, 3, 4].map(i => `<rect x="14" y="${68 + i * 40}" width="18" height="18" rx="5" fill="${i == 1 ? 'var(--accent)' : 'var(--line)'}"/>`).join('')}
      <g class="err"><rect x="46" y="424" width="594" height="36" fill="#fff"/><path d="M46 424H640" stroke="var(--sand)" stroke-width="2"/><circle cx="70" cy="442" r="7"/><text x="88" y="448"></text></g>
      </g>`;
  },
  init(r) {
    const q = s => r.querySelector(s), all = s => [...r.querySelectorAll(s)];
    Object.assign(this, { canvas: q('.canvas'), e: all('.e'), n: all('.n'), bang: q('.bang'), refs: q('.refs'), cur: q('.cur'), map: q('.map'), m: all('.m'), x: all('.x'), dep: q('.dep rect'), dept: q('.dep text'), err: q('.err'), errc: q('.err circle'), errt: q('.err text') });
  },
  draw(s) {
    const open = seg(s, 1.85, 2.15) * (1 - seg(s, 2.9, 3.1));
    this.canvas.setAttribute('transform', `translate(0 ${lerp(78, -6, open)})`);
    const drag = seg(s, 4.15, 4.6), pos = this.N.map(([, x, y]) => [x, y]); pos[4] = [lerp(500, 440, drag), lerp(98, 282, drag)];
    const born = i => seg(s, -.25 + i * .22, .05 + i * .22), run = i => s > 5.12 + i * .09;
    const bad = s > 3.12 && s < 3.6, fixed = s >= 3.6;
    this.n.forEach((g, i) => { put(g, ...pos[i], born(i)); g.setAttribute('class', 'n' + (run(i) ? ' run' : i == 3 && bad ? ' bad' : '')); });
    this.e.forEach((p, i) => { const [a, b] = this.E[i], [x1, y1] = pos[a], [x2, y2] = pos[b], h = Math.max(24, Math.abs(x2 - x1) / 2);
      p.setAttribute('d', `M${x1 + 25} ${y1}C${x1 + 25 + h * .6} ${y1} ${x2 - 25 - h * .6} ${y2} ${x2 - 25} ${y2}`);
      p.style.strokeDasharray = 1; p.style.strokeDashoffset = 1 - born(b); p.setAttribute('stroke', run(b) ? 'var(--accent)' : 'var(--sand)'); });
    const b = bad ? seg(s, 3.12, 3.24) : 0; put(this.bang, pos[3][0] + 22, pos[3][1] - 22, b);
    show(this.refs, seg(s, 4.55, 4.68) * (1 - seg(s, 4.95, 5.05))); put(this.refs, 500, 338);
    show(this.cur, seg(s, 4, 4.12) * (1 - seg(s, 4.75, 4.9))); put(this.cur, pos[4][0] + 10, pos[4][1] + 8);
    this.map.setAttribute('transform', `translate(0 ${lerp(470, 228, open)})`);
    this.m.forEach((p, i) => { const t = seg(s, 2.2 + i * .12, 2.42 + i * .12); p.style.strokeDasharray = 1; p.style.strokeDashoffset = 1 - t; show(this.x[i], t); });
    show(this.err, seg(s, 3, 3.12) * (1 - seg(s, 3.95, 4.08)));
    this.errc.setAttribute('fill', fixed ? 'var(--accent)' : bad ? '#bf3326' : 'var(--sand)');
    this.errt.textContent = fixed ? 'No errors. Safe to run' : bad ? '1 error: Choose points to a field that was renamed' : 'Checking every step';
    const live = s > 5.72; this.dep.setAttribute('fill', live ? 'var(--accent)' : 'var(--ink)'); this.dept.textContent = live ? 'Deployed' : 'Deploy';
  }
};

/* ------------------------------------------------------------------ Revo Video
   A shoppable video: what shoppers saw, then what it ran on. */
SCENES.revo = {
  label: 'A shoppable video of a blue mug. Four servers become one, two shoppers buy at once without a clash, and the video plays on a phone, tablet and laptop',
  box: '0 0 600 460',
  svg() {
    const vid = (x, y, w, h, c = '') => `<svg class="${c}" x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><use href="#vid"/></svg>`;
    return `<defs><g id="vid"><rect x="-100" y="-100" width="300" height="300" fill="var(--cream)"/><circle cx="50" cy="40" r="31" fill="#fff"/><rect x="-100" y="68" width="300" height="140" fill="var(--sand)"/>
        <path d="M65 45h7a9 9 0 0 1 0 18h-7" fill="none" stroke="var(--deep)" stroke-width="5"/><path d="M33 38h33v26a9 9 0 0 1-9 9H42a9 9 0 0 1-9-9z" fill="var(--accent)"/><path d="M58 38h8v26a9 9 0 0 1-9 9h-4a5 9 0 0 0 5-9z" fill="var(--deep)"/><ellipse cx="49.500" cy="38" rx="16.500" ry="3.600" fill="#5b3d26"/>
        <path class="steam" d="M44 31c-4-5 4-7 0-13M54 31c-4-5 4-7 0-13" fill="none" stroke="var(--sand)" stroke-width="2.400" stroke-linecap="round"/></g></defs>
      ${[-1, 1].map(d => `<g class="side"><rect x="-68" y="-122" width="136" height="244" rx="20" fill="#fff"/>${vid(-62, -116, 124, 232)}<rect x="-65" y="-119" width="130" height="238" rx="18" fill="none" stroke="#fff" stroke-width="7"/><circle r="22" fill="#fff" cy="60"/><path d="M-6 50l16 10-16 10z" fill="var(--ink)"/></g>`).join('')}

      <g class="srv">${[0, 1, 2, 3].map(i => `<g class="sv"><rect x="-125" y="-29" width="250" height="58" rx="12"/><circle cx="-98" r="6"/><circle cx="-78" r="6"/><text x="104" y="7" text-anchor="end">${i == 3 ? '' : 'Server'}</text></g>`).join('')}<text class="cost" x="282" y="96"></text><text class="costl" x="282" y="128">of the old running cost</text></g>

      <g class="race"><rect x="292" y="176" width="136" height="108" rx="18" fill="#fff"/><text x="360" y="212" text-anchor="middle">Mugs left</text><text class="stock" x="360" y="262" text-anchor="middle">5</text>
        <g class="lock"><rect x="-17" y="-4" width="34" height="27" rx="6" fill="var(--ink)"/><path d="M-10-4v-8a10 10 0 0 1 20 0v8" fill="none" stroke="var(--ink)" stroke-width="6"/></g>
        <g class="ra"><rect x="-62" y="-22" width="124" height="44" rx="22" fill="var(--accent)"/><text y="7" text-anchor="middle" fill="#fff">Shopper A</text></g><g class="rb"><rect x="-62" y="-22" width="124" height="44" rx="22" fill="var(--ink)"/><text y="7" text-anchor="middle" fill="#fff">Shopper B</text></g></g>

      <g class="devs"><g class="lap"><rect x="0" y="0" width="300" height="196" rx="14" fill="var(--ink)"/>${vid(10, 10, 280, 176)}<path d="M-26 196h352l-12 18H-14z" fill="#8f8269"/><rect x="24" y="166" width="252" height="7" rx="3.500" fill="#fff" opacity=".7"/><rect class="bar" x="24" y="166" height="7" rx="3.500" fill="var(--accent)"/></g>
        <g class="tab"><rect x="0" y="0" width="190" height="134" rx="14" fill="var(--ink)"/>${vid(9, 9, 172, 116)}<rect x="22" y="108" width="146" height="6" rx="3" fill="#fff" opacity=".7"/><rect class="bar" x="22" y="108" height="6" rx="3" fill="var(--accent)"/></g></g>

      <g class="ph"><rect x="-100" y="-180" width="200" height="360" rx="30" fill="var(--ink)"/>${vid(-91, -171, 182, 342, 'pv')}<rect x="-95.500" y="-175.500" width="191" height="351" rx="26" fill="none" stroke="var(--ink)" stroke-width="9"/>
        <rect x="-76" y="-154" width="152" height="5" rx="2.500" fill="var(--sand)"/><rect class="play" x="-76" y="-154" height="5" rx="2.500" fill="var(--accent)"/>
        <g class="card"><rect x="-78" y="66" width="156" height="92" rx="16" fill="#fff"/><text x="-62" y="92">Blue mug</text><text x="62" y="92" text-anchor="end" class="dim">$18</text><rect class="add" x="-64" y="106" width="128" height="38" rx="19"/><text class="addt" y="131" text-anchor="middle" fill="#fff"></text></g></g>`;
  },
  init(r) {
    const q = s => r.querySelector(s), all = s => [...r.querySelectorAll(s)];
    Object.assign(this, { side: all('.side'), srv: q('.srv'), sv: all('.sv'), cost: q('.cost'), race: q('.race'), stock: q('.stock'), lock: q('.lock'), ra: q('.ra'), rb: q('.rb'), devs: q('.devs'), lap: q('.lap'), tab: q('.tab'), bar: all('.bar'), ph: q('.ph'), play: q('.play'), card: q('.card'), add: q('.add'), addt: q('.addt') });
  },
  draw(s) {
    const go = seg(s, .82, 1.12), end = seg(s, 2.85, 3.12);
    put(this.ph, lerp(lerp(300, 128, go), 96, end), lerp(230, 262, end), lerp(lerp(1.14, 1, go), .8, end));
    this.play.setAttribute('width', 152 * clamp(s / 4 + .04));
    const c = seg(s, .16, .34); show(this.card, c * (1 - end)); this.card.setAttribute('transform', `translate(0 ${40 * (1 - c)})`);
    const got = s > .55; this.add.setAttribute('fill', got ? 'var(--accent)' : 'var(--ink)'); this.addt.textContent = got ? 'Added' : 'Add to cart';
    this.side.forEach((g, i) => { const d = i ? 1 : -1, t = seg(s, -.4, .3); show(g, 1 - go); put(g, 300 + d * lerp(300, 205, t) + d * 160 * go, 230, .98); });

    show(this.srv, go * (1 - seg(s, 1.86, 2.04)));
    this.sv.forEach((g, i) => { const t = i == 3 ? 0 : seg(s, 1.28 + i * .12, 1.56 + i * .12); put(g, 407 + t * 70, 192 + i * 66 + t * 330, 1, t * (i % 2 ? -28 : 34)); show(g, 1 - seg(t, .5, .95)); g.classList.toggle('l', i == 3 && s > 1.62); });
    this.sv[3].querySelector('text').textContent = s > 1.62 ? 'Lambda and SQS' : 'Server';
    this.cost.textContent = Math.round(100 - 75 * seg(s, 1.28, 1.8)) + '%';

    show(this.race, seg(s, 1.98, 2.14) * (1 - seg(s, 2.84, 3)));
    const a = seg(s, 2.2, 2.36), a2 = seg(s, 2.44, 2.54), b = seg(s, 2.5, 2.66), b2 = seg(s, 2.72, 2.82);
    put(this.ra, lerp(530, 432, a), lerp(130, 230, a), 1 - .25 * a); show(this.ra, 1 - a2);
    put(this.rb, lerp(530, 432, b), lerp(340, 230, b), 1 - .25 * b); show(this.rb, 1 - b2);
    this.stock.textContent = 5 - (s > 2.44) - (s > 2.72);
    const shut = (s > 2.3 && s < 2.48) || (s > 2.6 && s < 2.76); put(this.lock, 360, shut ? 160 : 146, 1); this.lock.style.opacity = shut ? 1 : .35;

    show(this.devs, end); put(this.lap, lerp(330, 262, end), 52); put(this.tab, lerp(260, 206, end), lerp(330, 300, end));
    const f = seg(s, 3.12, 3.7); this.bar[0].setAttribute('width', 252 * f); this.bar[1].setAttribute('width', 146 * f);
  }
};
