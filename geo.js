/* Figures for vectors, matrices and surfaces (Mathematics 2). Two kinds of block; app/jd.js must be loaded first.

   ```geo      a plane (2D) or a space (3D, turned by dragging) with vectors, lines, planes, grids and surfaces
   alt: …                                  what the figure shows (required)
   caption: …                              a line under the figure (the build renders its $maths$)
   param: c1 -3 3 2 c₁ | step=0.5          a slider: name, lowest, highest, start, label ("| int": whole numbers)
   let: u = (1, 2)                         a named value: a number, a vector (a, b) or (a, b, c), or a matrix
   let: A = cols((2, 0), (0, 1))           … with + − * / ^, A*u, A*B, and the functions dot norm cross unit proj angle deg
                                           rad det inv T rank trace solve rows cols col row entry X Y Z at id rot,
                                           besides those of ```live (sqrt, abs, sin, cos, exp, min, max, …)
   panel: Input                            starts a panel (panels stand side by side); a figure with one panel needs none
   view: -3 3 -3 3                         the part drawn: x from, to; y from, to. Six numbers: a space, x, y and z
                                           (| free: the three axes need not share one scale; nogrid; noaxes;
                                           yaw=40 pitch=25: from where a space is first seen, in degrees)
                                           (| stack: on a phone this figure's panels stand one under the other,
                                           as a plane beside a space always does: for panels with much to read)
   axes: x₁ x₂                             the names of the axes
   vec: u | from=(0, 0) color=1 label="u = {u}" tag="u"      an arrow (label: its line in the legend; tag: words at its tip)
   point: (1, 2) | color=2 label="…" tag="P" drop            a dot (drop: in 3D, a dashed line down to the floor)
   seg: (0, 0), (1, 2) | dashed            a segment.  path: P, Q, R, … | closed      poly: P, Q, R, … (filled)
   para: u, v | from=P                     the parallelogram on u and v.  solid: u, v, w   the box on three edges (3D)
   line: (0, 1) along (1, 2)               the whole line through a point, cut at the edge of the view; or  line: x + 2*y = 3
   plane: x + y + z = 0                    a plane (3D); or  plane: P along u and v
   span: u          span: u, v             the line (in 3D also the plane) through 0 that the vectors span
   grid: u, v | n=6                        the lattice of lines of the basis u, v (the grid a matrix with columns u, v makes)
   arc: u, v | r=0.6 tag="θ"               the angle from u to v
   curve: (cos(t), sin(t)) | t=0..2*pi     the path of a point that moves with t
   surface: x^2 + y^2 | mesh=22 where=x^2+y^2<4       z = f(x, y) over the view (3D)
   level: x^2 + y^2 = 4                    a level curve f(x, y) = c (2D)
   text: (1, 1) | tag="ker f"              words at a place
   read: f(v) | A*v | exact=(6, 1)         a line under the picture: text = value (exact: checked by the build;
                                           maybe: the value may not exist for some sliders, and is then "no value")
   check: det(A) ~ -5                      the build stops if the two differ (numbers, vectors or matrices; | tol=)
   case: Standard basis                    a button; the lines after it belong to this case
   ```
   Colours as in ```live: 1 blue (the accent), 2 orange, 3 green, 4 purple, 0 grey. Text in label="…", tag="…" and read
   lines may hold {expr}: its value. The names x, y, z, t, s and k are taken (surfaces, curves and equations use them).
   Maths in any words (labels, tags, read lines, sliders, cases, panels, axes, vars, names) is LaTeX between $ and $:
   tag="$e_1$", label="$A\mathbf{v} = \val{A*v}$" (\val{expr} inside the maths: a matrix comes out as a matrix).

   ```rows     a row reduction, or a matrix product, to step through, with exact fractions
   matrix: 1 2 0 3; 2 3 0 3; 1 1 1 2       the rows, separated by ";"
   aug: 1                                  the last column is the right-hand side (drawn after a bar)
   op: R2 - 2 R1, R3 - R1                  one step: its row operations, in order (also  -1 R2,  1/2 R1,  R1 / 2,  R1 <-> R2)
                                           (C3 + C1: the same on columns; a figure that uses one needs "stop: any".
                                           aug: 3 on a 3 × 6 matrix [P | I]: at the end the right part is P's inverse)
   result: 1 0 0 -3; 0 1 0 3; 0 0 1 2      the page's last matrix (checked). It must be the reduced row echelon form,
   stop: ref                               … unless this line says the steps stop at a row echelon form (or "any")
   rank: 3          nullity: 1             the page's numbers (checked)
   basis: 3 -3 -2 1                        a basis vector of the null space on the page (checked: the matrix times it is 0)
   vars: x₁ x₂ x₃ x₄                       the names of the unknowns
   product: 45 125 150; 40 120 170 * 2; 1; 2          instead of matrix: a product, worked one entry at a time
   expect: 515; 540                        the product on the page (checked)
   names: P x                              names written over the two matrices
   case: …                                 a button, as above
   ```
   The same code runs in the build (REV.geoParse, geoCheck, rowsParse, rowsCheck: no DOM) and in the page (REV.geoMount). */
(function (root) {
  'use strict';
  const REV = (root.REV = root.REV || {});
  const KIT = REV.jdKit;
  if (!KIT) throw new Error('geo.js needs jd.js to be loaded first');
  const FN = KIT.FN, CONST = KIT.CONST, fields = KIT.fields, splitTop = KIT.splitTop, rng = KIT.rng;

  /* ---------------------------------------------------------------- values: numbers, vectors, matrices */
  const isA = Array.isArray, isM = a => isA(a) && isA(a[0]), isV = a => isA(a) && !isA(a[0]);
  const fail = m => { throw new Error(m); };
  const n4 = x => String(+(+x).toFixed(4));
  const showV = a => (isM(a) ? '[' + a.map(r => r.map(n4).join(' ')).join('; ') + ']' : isA(a) ? '(' + a.map(n4).join(', ') + ')' : n4(a));
  const shape = (a, b) => isA(a) === isA(b) && (!isA(a) || (a.length === b.length && a.every((x, i) => shape(x, b[i]))));
  function add(a, b) { if (!shape(a, b)) fail('cannot add ' + showV(a) + ' and ' + showV(b)); return isA(a) ? a.map((x, i) => add(x, b[i])) : a + b; }
  function sub(a, b) { if (!shape(a, b)) fail('cannot subtract ' + showV(b) + ' from ' + showV(a)); return isA(a) ? a.map((x, i) => sub(x, b[i])) : a - b; }
  const scale = (a, k) => (isA(a) ? a.map(x => scale(x, k)) : a * k);
  function mul(a, b) {
    if (!isA(a)) return scale(b, a);
    if (!isA(b)) return scale(a, b);
    if (isM(a) && isV(b)) { if (a[0].length !== b.length) fail('a matrix with ' + a[0].length + ' columns cannot multiply ' + showV(b)); return a.map(r => r.reduce((s, x, j) => s + x * b[j], 0)); }
    if (isM(a) && isM(b)) { if (a[0].length !== b.length) fail('these matrices cannot be multiplied: ' + a[0].length + ' columns against ' + b.length + ' rows'); return a.map(r => b[0].map((_, j) => r.reduce((s, x, k) => s + x * b[k][j], 0))); }
    return fail('vector × vector: write dot(u, v) or cross(u, v)');
  }
  const needV = (u, name) => (isV(u) ? u : fail(name + ' needs a vector, not ' + showV(u)));
  const needM = (A, name) => (isM(A) ? A : fail(name + ' needs a matrix, not ' + showV(A)));
  const dot = (u, v) => { needV(u, 'dot'); needV(v, 'dot'); if (u.length !== v.length) fail('dot: ' + showV(u) + ' and ' + showV(v) + ' have different sizes'); return u.reduce((s, x, i) => s + x * v[i], 0); };
  const norm = u => Math.sqrt(dot(u, u));
  const cross = (u, v) => { needV(u, 'cross'); needV(v, 'cross'); if (u.length !== 3 || v.length !== 3) fail('cross needs two vectors of R³'); return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; };
  const T = A => needM(A, 'T')[0].map((_, j) => A.map(r => r[j]));
  // Gauss–Jordan with the largest pivot: the reduced form, the rank, the pivot columns and (square, full rank) the determinant
  function elim(A) {
    const M = A.map(r => r.slice()), m = M.length, n = M[0].length, piv = [];
    let det = 1, r = 0;
    for (let c = 0; c < n && r < m; c++) {
      let p = r;
      for (let i = r + 1; i < m; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
      if (Math.abs(M[p][c]) < 1e-10) continue;
      if (p !== r) { const t = M[p]; M[p] = M[r]; M[r] = t; det = -det; }
      const d = M[r][c]; det *= d;
      for (let j = 0; j < n; j++) M[r][j] /= d;
      for (let i = 0; i < m; i++) if (i !== r) { const f = M[i][c]; if (f) for (let j = 0; j < n; j++) M[i][j] -= f * M[r][j]; }
      piv.push(c); r++;
    }
    return { R: M, rank: r, piv, det: m === n && r === n ? det : 0 };
  }
  function inv(A) {
    needM(A, 'inv'); const n = A.length;
    if (A[0].length !== n) fail('inv needs a square matrix');
    const E = elim(A.map((row, i) => row.concat(A.map((_, j) => (i === j ? 1 : 0)))));
    if (E.piv.length < n || !E.piv.slice(0, n).every((c, i) => c === i)) fail('this matrix has no inverse (its determinant is 0)');
    return E.R.map(row => row.slice(n));
  }
  const VFN = {
    dot, norm, cross, T, inv,
    unit: u => scale(u, 1 / norm(u)),
    proj: (u, v) => scale(v, dot(u, v) / dot(v, v)),
    angle: (u, v) => Math.acos(Math.max(-1, Math.min(1, dot(u, v) / (norm(u) * norm(v))))),
    deg: r => r * 180 / Math.PI, rad: d => d * Math.PI / 180,
    X: u => needV(u, 'X')[0], Y: u => needV(u, 'Y')[1], Z: u => needV(u, 'Z')[2],
    at: (u, i) => needV(u, 'at')[Math.round(i) - 1],
    rows: (...r) => r.map(x => needV(x, 'rows').slice()),
    cols: (...c) => T(c.map(x => needV(x, 'cols').slice())),
    col: (A, j) => needM(A, 'col').map(r => r[Math.round(j) - 1]),
    row: (A, i) => needM(A, 'row')[Math.round(i) - 1].slice(),
    entry: (A, i, j) => needM(A, 'entry')[Math.round(i) - 1][Math.round(j) - 1],
    det: A => (needM(A, 'det').length === A[0].length ? elim(A).det : fail('det needs a square matrix')),
    rank: A => elim(needM(A, 'rank')).rank,
    trace: A => needM(A, 'trace').reduce((s, r, i) => s + r[i], 0),
    solve: (A, b) => mul(inv(A), needV(b, 'solve')),
    id: n => Array.from({ length: Math.round(n) }, (_, i) => Array.from({ length: Math.round(n) }, (_, j) => (i === j ? 1 : 0))),
    rot: th => [[Math.cos(th), -Math.sin(th)], [Math.sin(th), Math.cos(th)]],
  };

  /* ---------------------------------------------------------------- expressions whose values may be vectors */
  const TOKEN = /\s*(?:(\d+\.?\d*(?:e[+-]?\d+)?|\.\d+)|([A-Za-z_][A-Za-z_0-9]*)|([-+*/^(),]))/y;
  const BIN = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 3 };
  function compileV(src, names) {
    src = String(src);
    const toks = [];
    for (let pos = 0; pos < src.length && /\S/.test(src.slice(pos));) {
      TOKEN.lastIndex = pos;
      const m = TOKEN.exec(src);
      if (!m) fail('cannot read "' + src.slice(pos).trim() + '" in "' + src + '"');
      toks.push(m[1] != null ? { n: parseFloat(m[1]) } : m[2] != null ? { id: m[2] } : { op: m[3] });
      pos = TOKEN.lastIndex;
    }
    let i = 0;
    const peek = () => toks[i], take = () => toks[i++], is = (t, o) => !!t && t.op === o;
    const need = o => { if (!is(take(), o)) fail('"' + o + '" is missing in "' + src + '"'); };
    const list = () => { const a = [sum(1)]; while (is(peek(), ',')) { take(); a.push(sum(1)); } need(')'); return a; };
    function primary() {
      const t = take();
      if (!t) fail('"' + src + '" ends too soon');
      if (t.n != null) { const n = t.n; return () => n; }
      if (t.op === '(') {
        const a = list();
        if (a.length === 1) return a[0];
        return v => a.map(f => { const x = f(v); if (isA(x)) fail('a vector inside a vector in "' + src + '"'); return x; });
      }
      if (t.op === '-') { const e = sum(3); return v => { const x = e(v); return isA(x) ? scale(x, -1) : -x; }; }
      if (t.op === '+') return sum(3);
      if (t.id != null) {
        if (names.includes(t.id)) { const k = t.id; return v => v[k]; }
        if (VFN[t.id] || FN[t.id]) {
          const vf = VFN[t.id], f = vf || FN[t.id], name = t.id;
          need('(');
          const a = list();
          return v => { const q = a.map(g => g(v)); if (!vf && q.some(isA)) fail(name + '() takes numbers, not vectors, in "' + src + '"'); return f(...q); };
        }
        if (t.id in CONST) { const c = CONST[t.id]; return () => c; }
        fail('unknown name "' + t.id + '" in "' + src + '"');
      }
      return fail('unexpected "' + t.op + '" in "' + src + '"');
    }
    function sum(min) {
      let l = primary();
      for (;;) {
        const t = peek(), p = t && t.op ? BIN[t.op] : 0;
        if (!p || p < min) return l;
        take();
        const r = sum(t.op === '^' ? p : p + 1), a = l, o = t.op;
        l = o === '+' ? v => add(a(v), r(v)) : o === '-' ? v => sub(a(v), r(v)) : o === '*' ? v => mul(a(v), r(v))
          : o === '/' ? v => { const x = a(v), y = r(v); if (isA(y)) fail('cannot divide by a vector in "' + src + '"'); return isA(x) ? scale(x, 1 / y) : x / y; }
            : v => { const x = a(v), y = r(v); if (isA(x) || isA(y)) fail('a power needs numbers in "' + src + '"'); return Math.pow(x, y); };
      }
    }
    const e = sum(1);
    if (i < toks.length) { const t = toks[i]; fail('unexpected "' + (t.op || t.id || t.n) + '" in "' + src + '"'); }
    return e;
  }
  // "x^2 + y^2 < 4, x > 0": every part must hold
  function cond(src, ex) {
    const gs = splitTop(String(src), ',').flatMap(q => {
      const parts = q.split(/(<=|>=|<|>)/).map(s => s.trim()), out = [];
      if (parts.length < 3 || parts.length % 2 === 0) fail('"' + q.trim() + '" is not an inequality');
      for (let k = 0; k + 2 < parts.length; k += 2) { const L = ex(parts[k]), R = ex(parts[k + 2]), lt = parts[k + 1][0] === '<'; out.push(v => (lt ? R(v) - L(v) : L(v) - R(v))); }
      return out;
    });
    return v => gs.every(g => g(v) >= 0);
  }

  // a value as the page would write it: whole numbers, simple fractions such as 1/3, else three decimals
  const gcdN = (a, b) => { while (b) { const t = a % b; a = b; b = t; } return a; };
  function fmtq(x) {
    if (isA(x)) return isM(x) ? '[' + x.map(r => r.map(fmtq).join('  ')).join(' ; ') + ']' : '(' + x.map(fmtq).join(', ') + ')';
    if (typeof x !== 'number' || !isFinite(x)) return '—';
    const r = Math.round(x);
    if (Math.abs(x - r) < 1e-9) return (r < 0 ? '−' : '') + Math.abs(r);
    for (const q of [3, 6, 7, 9, 11, 12, 13, 14, 15]) {
      const p = x * q, pr = Math.round(p);
      if (Math.abs(p - pr) < 1e-9 && Math.abs(pr) < 1000 && gcdN(Math.abs(pr), q) === 1) return (pr < 0 ? '−' : '') + Math.abs(pr) + '/' + q;
    }
    const a = Math.abs(x);
    return (x < 0 ? '−' : '') + String(+a.toFixed(a >= 100 ? 1 : 3));
  }
  // the same inside maths ($…$ in a label): −3 → -3, 1/3 → \frac{1}{3}, a matrix in brackets
  function texq(x) {
    if (isA(x)) return isM(x) ? '\\begin{bmatrix}' + x.map(r => r.map(texq).join(' & ')).join(' \\\\ ') + '\\end{bmatrix}' : '(' + x.map(texq).join(', ') + ')';
    const t = fmtq(x);
    return t === '—' ? '\\text{—}' : t.replace('−', '-').replace(/^(-?)(\d+)\/(\d+)$/, '$1\\frac{$2}{$3}');
  }
  const textOf = (parts, v) => KIT.liveFill(parts, v, fmtq, texq);

  /* ---------------------------------------------------------------- the block's text */
  const MARKS = ['vec', 'point', 'seg', 'path', 'poly', 'para', 'solid', 'line', 'plane', 'span', 'grid', 'arc', 'curve', 'surface', 'level', 'text'];
  function geoParse(text) {
    const spec = { params: [], cases: [], common: [] };
    let cur = null;
    for (const raw of String(text).split('\n')) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      const m = /^([a-z]+):\s*(.*)$/.exec(line);
      if (!m) fail('cannot read the line "' + line + '"');
      const k = m[1], val = m[2].trim();
      if (k === 'alt' || k === 'caption') spec[k] = val;
      else if (k === 'param') spec.params.push(val);
      else if (k === 'case') { cur = { name: val, lines: [] }; spec.cases.push(cur); }
      else if (MARKS.includes(k) || ['let', 'read', 'check', 'panel', 'view', 'axes'].includes(k)) (cur ? cur.lines : spec.common).push([k, val]);
      else fail('unknown key "' + k + '"');
    }
    if (!spec.cases.length) spec.cases.push({ name: '', lines: [] });
    return spec;
  }
  const BARE = 'dashed|thin|thick|drop|free|nogrid|noaxes|nofill|closed|int|pct|nohead|maybe';
  const OPT_EXPR = new RegExp('^\\s*([a-z]+)=(.*?)(?=\\s+[a-z]+=|\\s+(?:' + BARE + ')\\b|$)\\s*', 'i');
  function opts(parts) {
    const o = {};
    for (const part of parts) {
      let rest = part, m;
      while (rest.trim()) {
        m = /^\s*([a-z]+)=("[^"]*")\s*/i.exec(rest) || OPT_EXPR.exec(rest) || /^\s*([a-z]+)\s*/i.exec(rest);
        if (!m) fail('cannot read the option "' + rest + '"');
        o[m[1]] = m[2] == null ? true : m[2].replace(/^"|"$/g, '');
        rest = rest.slice(m[0].length);
      }
    }
    return o;
  }
  const RESERVED = ['x', 'y', 'z', 't', 's', 'k'];
  // names separated by spaces, a $…$ kept whole: "$x_1$ $\\langle u, v\\rangle$"
  const words = s => String(s || '').match(/\$[^$]*\$|\S+/g) || [];
  const taken = name => RESERVED.includes(name) || name in CONST || name in FN || name in VFN;

  function geoPrep(spec) {
    const params = spec.params.map(p => {
      const parts = fields(p), [name, lo, hi, start, ...lab] = parts[0].split(/\s+/), o = opts(parts.slice(1));
      if (!/^[A-Za-z_]\w*$/.test(name) || taken(name) || [lo, hi, start].some(t => !isFinite(+t))) fail('cannot read the param "' + p + '" (x, y, z, t, s, k, e, pi and function names are taken)');
      return { name, lo: +lo, hi: +hi, v: +start, label: lab.join(' ') || name, int: !!o.int, step: o.step ? +o.step : null };
    });
    const cases = spec.cases.map(c => {
      const lines = spec.common.concat(c.lines);
      const names = [...RESERVED, ...params.map(p => p.name)];
      for (const [k, val] of lines) if (k === 'let') {
        const m = /^([A-Za-z_]\w*)\s*=/.exec(val);
        if (!m) fail('"let: ' + val + '" needs name = …');
        if (taken(m[1])) fail('the name "' + m[1] + '" is taken (x, y, z, t, s, k, e, pi and function names)');
        names.push(m[1]);
      }
      const ex = s => compileV(String(s).trim(), names);
      const text = s => KIT.liveSplit(s, ex);     // "u = {u}", "$A\\mathbf{u} = \\val{A*u}$"
      const panels = [], lets = [], reads = [], checks = [];
      let cur = null;
      const mk = title => { const p = { title, view: null, marks: [], axes: null, o: {} }; panels.push(p); return p; };
      const pan = () => cur || (cur = mk(''));
      const mark = (k, head, o) => {
        const m = { k, color: o.color == null ? (k === 'grid' ? 0 : 1) : +o.color, label: o.label ? text(o.label) : null, tag: o.tag ? text(o.tag) : null,
          dashed: !!o.dashed, thin: !!o.thin, thick: !!o.thick, drop: !!o.drop, nofill: !!o.nofill, closed: !!o.closed, nohead: !!o.nohead,
          alpha: o.alpha ? +o.alpha : null, from: o.from ? ex(o.from) : null };
        const list = () => splitTop(head, ',').map(s => ex(s));
        if (k === 'text' && !m.tag) fail('text: needs tag="…"');
        if (k === 'vec' || k === 'point' || k === 'text') m.p = ex(head);
        else if (['seg', 'path', 'poly', 'para', 'solid', 'grid', 'arc', 'span'].includes(k)) {
          m.pts = list();
          const need = { seg: [2, 2], path: [2, 999], poly: [3, 999], para: [2, 2], solid: [3, 3], grid: [2, 2], arc: [2, 2], span: [1, 2] }[k];
          if (m.pts.length < need[0] || m.pts.length > need[1]) fail(k + ': needs ' + (need[0] === need[1] ? need[0] : need[1] > 9 ? 'at least ' + need[0] : need[0] + ' or ' + need[1]) + ' vectors, got ' + m.pts.length);
          if (k === 'grid') m.n = o.n ? ex(o.n) : null;
          if (k === 'arc') m.r = o.r ? ex(o.r) : null;
        } else if (k === 'line' || k === 'plane') {
          const al = head.split(/\s+along\s+/);
          if (al.length === 2) {
            m.p = ex(al[0]); m.dirs = al[1].split(/\s+and\s+/).map(s => ex(s));
            if (m.dirs.length !== (k === 'line' ? 1 : 2)) fail(k + ': needs ' + (k === 'line' ? 'one direction' : 'two directions, "u and v"'));
          } else {
            const eq = head.split('=');
            if (eq.length !== 2) fail(k + ': needs "P along D" or an equation');
            m.eq = [ex(eq[0]), ex(eq[1])];
          }
        } else if (k === 'curve') {
          m.p = ex(head);
          const r = String(o.t || '0..1').split('..');
          if (r.length !== 2) fail('curve: needs t=a..b');
          m.t0 = ex(r[0]); m.t1 = ex(r[1]); m.steps = o.steps ? +o.steps : 120;
        } else if (k === 'surface') { m.f = ex(head); m.mesh = o.mesh ? +o.mesh : 22; m.where = o.where ? cond(o.where, ex) : null; }
        else if (k === 'level') {
          const eq = head.split('=');
          if (eq.length !== 2) fail('level: needs f(x, y) = c');
          m.eq = [ex(eq[0]), ex(eq[1])];
        }
        return m;
      };
      for (const [k, val] of lines) {
        const parts = fields(' ' + val), head = parts[0], o = opts(parts.slice(k === 'read' ? 2 : 1));
        if (k === 'let') { const i = val.indexOf('='); lets.push({ name: val.slice(0, i).trim(), f: ex(val.slice(i + 1)) }); }
        else if (k === 'panel') cur = panels.find(p => p.title === head) || mk(head);
        else if (k === 'view') {
          const t = head.split(/\s+/);
          if (t.length !== 4 && t.length !== 6) fail('view: needs 4 numbers (a plane) or 6 (a space)');
          pan().view = t.map(ex); Object.assign(pan().o, o);
        } else if (k === 'axes') pan().axes = words(head);
        else if (k === 'read') reads.push({ text: text(head), f: parts[1] ? ex(parts[1]) : null, exact: o.exact ? ex(o.exact) : null, pct: !!o.pct, maybe: !!o.maybe });
        else if (k === 'check') { const t = head.split('~'); if (t.length !== 2) fail('check: needs a ~ b'); checks.push({ a: ex(t[0]), b: ex(t[1]), src: head, tol: o.tol ? +o.tol : 1e-3 }); }
        else pan().marks.push(mark(k, head, o));
      }
      if (!panels.length) fail('the figure has nothing to draw');
      const src = lines.map(q => q[1]).join('\n');
      return { name: c.name || '', panels, lets, reads, checks, uses: params.filter(p => new RegExp('\\b' + p.name + '\\b').test(KIT.noTex(src))).map(p => p.name) };
    });
    return { params, cases };
  }

  /* ---------------------------------------------------------------- geometry (no DOM) */
  const lerp = (a, b, s) => a.map((x, i) => x + (b[i] - x) * s);
  // the part of the line P + tD inside the view (a plane or a space), as its two ends
  function clipLine(P, D, view) {
    let t0 = -Infinity, t1 = Infinity;
    for (let i = 0; i < P.length; i++) {
      const lo = view[2 * i], hi = view[2 * i + 1];
      if (Math.abs(D[i]) < 1e-12) { if (P[i] < lo - 1e-9 || P[i] > hi + 1e-9) return null; continue; }
      let a = (lo - P[i]) / D[i], b = (hi - P[i]) / D[i];
      if (a > b) { const t = a; a = b; b = t; }
      if (a > t0) t0 = a;
      if (b < t1) t1 = b;
    }
    return t1 > t0 && isFinite(t0) && isFinite(t1) ? [P.map((x, i) => x + t0 * D[i]), P.map((x, i) => x + t1 * D[i])] : null;
  }
  // where the plane through P0 with normal n cuts the box of the view: its corners, in order round the middle
  function planePoly(P0, n, view) {
    const c = [[view[0], view[1]], [view[2], view[3]], [view[4], view[5]]], d = dot(n, P0), pts = [];
    for (let a = 0; a < 3; a++) {
      if (Math.abs(n[a]) < 1e-12) continue;        // these edges run along the plane; their ends come from the other edges
      const b1 = (a + 1) % 3, b2 = (a + 2) % 3;
      for (const u of c[b1]) for (const w of c[b2]) {
        const t = (d - n[b1] * u - n[b2] * w) / n[a];
        if (t >= c[a][0] - 1e-9 && t <= c[a][1] + 1e-9) {
          const q = [0, 0, 0]; q[a] = Math.max(c[a][0], Math.min(c[a][1], t)); q[b1] = u; q[b2] = w;
          if (!pts.some(p => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) < 1e-7)) pts.push(q);
        }
      }
    }
    if (pts.length < 3) return null;
    const ctr = pts.reduce((s, p) => add(s, p), [0, 0, 0]).map(x => x / pts.length), nn = scale(n, 1 / norm(n));
    const e1 = scale(sub(pts[0], ctr), 1 / norm(sub(pts[0], ctr))), e2 = cross(nn, e1);
    const ang = p => Math.atan2(dot(sub(p, ctr), e2), dot(sub(p, ctr), e1));
    return pts.map(p => [ang(p), p]).sort((p, q) => p[0] - q[0]).map(p => p[1]);
  }
  // lhs = rhs, which must be linear in x, y (and z): the vector a and the number d of  a · X = d
  function linear(eq, v, dim) {
    const g = () => { const L = eq[0](v), R = eq[1](v); if (isA(L) || isA(R)) fail('an equation needs a number on each side'); return L - R; };
    const keep = [v.x, v.y, v.z], a = [];
    v.x = 0; v.y = 0; v.z = 0; const g0 = g();
    v.x = 1; a.push(g() - g0); v.x = 0;
    v.y = 1; a.push(g() - g0); v.y = 0;
    if (dim === 3) { v.z = 1; a.push(g() - g0); v.z = 0; }
    v.x = 1; v.y = -2; v.z = dim === 3 ? 3 : 0; const g1 = g();
    v.x = keep[0]; v.y = keep[1]; v.z = keep[2];
    if (Math.abs(g1 - g0 - (a[0] - 2 * a[1] + (dim === 3 ? 3 * a[2] : 0))) > 1e-9 * (1 + Math.abs(g1))) fail('the equation is not linear in x, y' + (dim === 3 ? ', z' : ''));
    if (a.some(q => !isFinite(q)) || !isFinite(g0)) fail('the equation has no value');
    return a.every(q => Math.abs(q) < 1e-12) ? null : { a, d: -g0 };
  }
  // keep the part of a polygon in space with sign × (z − zc) ≥ 0
  function clipZ(pts, zc, sign) {
    if (!pts) return null;
    const out = [], n = pts.length;
    for (let k = 0; k < n; k++) {
      const P = pts[k], Qp = pts[(k + 1) % n], gp = sign * (P[2] - zc), gq = sign * (Qp[2] - zc);
      if (gp >= 0) out.push(P);
      if ((gp >= 0) !== (gq >= 0)) out.push(lerp(P, Qp, gp / (gp - gq)));
    }
    return out.length >= 3 ? out : null;
  }

  // one mark → the simple shapes to draw: arrow, dot, seg, path, poly, text
  function primsOf(m, v, view, dim) {
    const O = new Array(dim).fill(0), out = [];
    const pos = (f, what) => {
      const p = f(v);
      if (!isV(p) || p.some(x => typeof x !== 'number' || !isFinite(x))) fail('a ' + (what || m.k) + ' has no value: ' + showV(p));
      if (p.length !== dim) fail('"' + m.k + '" needs ' + dim + ' numbers here, got ' + showV(p));
      return p;
    };
    const from = m.from ? pos(m.from, 'from') : O;
    const st = { color: m.color, dashed: m.dashed, thin: m.thin, thick: m.thick, alpha: m.alpha };
    const tag = m.tag ? textOf(m.tag, v) : '';
    const floor = dim === 3 ? (view[4] <= 0 && view[5] >= 0 ? 0 : view[4]) : 0;
    const drop = p => { if (m.drop && dim === 3 && Math.abs(p[2] - floor) > 1e-9) { out.push({ t: 'seg', a: p, b: [p[0], p[1], floor], color: m.color, dashed: true, thin: true }); out.push({ t: 'dot', p: [p[0], p[1], floor], color: m.color, small: true }); } };
    const lineOf = (P, D) => { const s = clipLine(P, D, view); if (s) out.push({ t: 'seg', a: s[0], b: s[1], tag, ...st }); };
    const planeOf = (P0, n) => { if (norm(n) < 1e-12) return; const q = planePoly(P0, n, view); if (q) out.push({ t: 'poly', pts: q, flat: true, tag, ...st }); };
    switch (m.k) {
      case 'vec': { const b = add(from, pos(m.p)); out.push({ t: 'arrow', a: from, b, tag, nohead: m.nohead, ...st }); drop(b); break; }
      case 'point': { const p = pos(m.p); out.push({ t: 'dot', p, tag, ...st }); drop(p); break; }
      case 'text': out.push({ t: 'text', p: pos(m.p), tag, ...st }); break;
      case 'seg': out.push({ t: 'seg', a: pos(m.pts[0]), b: pos(m.pts[1]), tag, ...st }); break;
      case 'path': out.push({ t: 'path', pts: m.pts.map(f => pos(f)), closed: m.closed, ...st }); break;
      case 'poly': out.push({ t: 'poly', pts: m.pts.map(f => pos(f)), nofill: m.nofill, edge: true, tag, ...st }); break;
      case 'para': { const u = pos(m.pts[0]), w = pos(m.pts[1]); out.push({ t: 'poly', pts: [from, add(from, u), add(add(from, u), w), add(from, w)], nofill: m.nofill, edge: true, tag, ...st }); break; }
      case 'solid': {
        if (dim !== 3) fail('a solid needs a space (a view of six numbers)');
        const [a, b, c] = m.pts.map(f => pos(f)), P = (i, j, k) => add(add(add(from, scale(a, i)), scale(b, j)), scale(c, k));
        [[[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]],
          [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]]
          .forEach(f => out.push({ t: 'poly', pts: f.map(q => P(q[0], q[1], q[2])), edge: true, nofill: m.nofill, ...st }));
        break;
      }
      case 'grid': {
        const u = pos(m.pts[0]), w = pos(m.pts[1]), n = m.n ? Math.round(m.n(v)) : 8;
        for (let i = -n; i <= n; i++) {
          const s1 = clipLine(add(from, scale(u, i)), w, view), s2 = clipLine(add(from, scale(w, i)), u, view);
          if (s1) out.push({ t: 'seg', a: s1[0], b: s1[1], grid: true, ...st });
          if (s2) out.push({ t: 'seg', a: s2[0], b: s2[1], grid: true, ...st });
        }
        break;
      }
      case 'line':
        if (m.eq) {
          if (dim !== 2) fail('a line by its equation needs a plane; in a space write "P along D"');
          const L = linear(m.eq, v, 2);
          if (L) { const q = dot(L.a, L.a); lineOf(scale(L.a, L.d / q), [-L.a[1], L.a[0]]); }
        } else lineOf(pos(m.p), pos(m.dirs[0], 'direction'));
        break;
      case 'plane':
        if (dim !== 3) fail('a plane needs a space (a view of six numbers)');
        if (m.eq) { const L = linear(m.eq, v, 3); if (L) planeOf(scale(L.a, L.d / dot(L.a, L.a)), L.a); }
        else planeOf(pos(m.p), cross(pos(m.dirs[0], 'direction'), pos(m.dirs[1], 'direction')));
        break;
      case 'span':
        if (m.pts.length === 1) lineOf(O, pos(m.pts[0]));
        else { if (dim !== 3) fail('the span of two vectors is drawn only in a space'); const n = cross(pos(m.pts[0]), pos(m.pts[1])); if (norm(n) < 1e-12) lineOf(O, norm(pos(m.pts[0])) > 1e-12 ? pos(m.pts[0]) : pos(m.pts[1])); else planeOf(O, n); }
        break;
      case 'arc': {
        const u = pos(m.pts[0]), w = pos(m.pts[1]), nu = norm(u), nw = norm(w);
        if (nu < 1e-9 || nw < 1e-9) break;
        const a = scale(u, 1 / nu), b = scale(w, 1 / nw), th = Math.acos(Math.max(-1, Math.min(1, dot(a, b))));
        if (th < 1e-6 || th > Math.PI - 1e-6) break;
        const r = m.r ? m.r(v) : Math.min(0.45 * Math.min(nu, nw), 0.16 * (view[1] - view[0])), pts = [];
        const at = s => add(from, scale(add(scale(a, Math.sin((1 - s) * th) / Math.sin(th)), scale(b, Math.sin(s * th) / Math.sin(th))), r));
        for (let i = 0; i <= 24; i++) pts.push(at(i / 24));
        out.push({ t: 'path', pts, ...st });
        if (tag) out.push({ t: 'text', p: add(from, scale(sub(at(0.5), from), 1.5)), tag, ...st });
        break;
      }
      case 'curve': {
        const t0 = m.t0(v), t1 = m.t1(v), keep = v.t;
        let run = [];
        const flush = () => { if (run.length > 1) out.push({ t: 'path', pts: run, ...st }); run = []; };
        for (let i = 0; i <= m.steps; i++) {
          v.t = t0 + (t1 - t0) * i / m.steps;
          const p = m.p(v);
          if (isV(p) && p.length === dim && p.every(x => typeof x === 'number' && isFinite(x))) run.push(p); else flush();
        }
        flush(); v.t = keep;
        if (!out.length) fail('the curve has no point with a value');
        break;
      }
      case 'surface': {
        if (dim !== 3) fail('a surface needs a space (a view of six numbers)');
        const n = Math.max(4, Math.min(48, Math.round(m.mesh))), [x0, x1, y0, y1, z0, z1] = view, keep = [v.x, v.y], val = [];
        for (let i = 0; i <= n; i++) {
          val.push([]);
          for (let j = 0; j <= n; j++) {
            v.x = x0 + (x1 - x0) * i / n; v.y = y0 + (y1 - y0) * j / n;
            const z = m.f(v);
            val[i].push(typeof z === 'number' && isFinite(z) && (!m.where || m.where(v)) ? z : NaN);
          }
        }
        v.x = keep[0]; v.y = keep[1];
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
          const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => [x0 + (x1 - x0) * a / n, y0 + (y1 - y0) * b / n, val[a][b]]);
          if (q.some(p => isNaN(p[2]))) continue;
          const poly = clipZ(clipZ(q, z0, 1), z1, -1);
          if (poly) out.push({ t: 'poly', pts: poly, surf: true, ...st });
        }
        if (!out.length) fail('the surface is nowhere inside the view');
        break;
      }
      case 'level': {
        if (dim !== 2) fail('a level curve needs a plane (a view of four numbers)');
        const N = 72, [x0, x1, y0, y1] = view, keep = [v.x, v.y], val = [];
        for (let i = 0; i <= N; i++) {
          val.push([]);
          for (let j = 0; j <= N; j++) { v.x = x0 + (x1 - x0) * i / N; v.y = y0 + (y1 - y0) * j / N; const L = m.eq[0](v), R = m.eq[1](v); val[i].push(typeof L === 'number' && typeof R === 'number' ? L - R : NaN); }
        }
        v.x = keep[0]; v.y = keep[1];
        const P = (i, j) => [x0 + (x1 - x0) * i / N, y0 + (y1 - y0) * j / N];
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
          const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], cut = [];
          for (let e = 0; e < 4; e++) {
            const A = c[e], B = c[(e + 1) % 4], ga = val[A[0]][A[1]], gb = val[B[0]][B[1]];
            if (!isFinite(ga) || !isFinite(gb)) { cut.length = 0; break; }
            if ((ga >= 0) !== (gb >= 0)) cut.push(lerp(P(A[0], A[1]), P(B[0], B[1]), ga / (ga - gb)));
          }
          for (let e = 0; e + 1 < cut.length; e += 2) out.push({ t: 'seg', a: cut[e], b: cut[e + 1], ...st });
        }
        break;
      }
    }
    return out;
  }

  // everything a case shows, for the sliders' values
  function geoState(C, ci, vals) {
    const c = C.cases[ci], v = { x: 0, y: 0, z: 0, t: 0, s: 0, k: 0 };
    C.params.forEach(p => { v[p.name] = vals && p.name in vals ? vals[p.name] : p.v; });
    for (const l of c.lets) v[l.name] = l.f(v);
    const panels = c.panels.map(p => {
      if (!p.view) fail('a panel needs a view');
      const view = p.view.map(f => { const q = f(v); if (typeof q !== 'number' || !isFinite(q)) fail('the view has no value'); return q; }), dim = view.length / 2;
      for (let i = 0; i < dim; i++) if (!(view[2 * i + 1] > view[2 * i])) fail('the view is empty');
      const prims = [];
      for (const m of p.marks) { const q = primsOf(m, v, view, dim); q.forEach(r => { r.m = m; }); prims.push(...q); }
      return { p, view, dim, prims };
    });
    return { c, v, panels };
  }
  const near = (a, b, tol) => (isA(a) || isA(b) ? shape(a, b) && (isA(a) ? a.every((x, i) => near(x, b[i], tol)) : false) : Math.abs(a - b) <= tol * Math.max(1e-9, Math.abs(b)) + 1e-9);

  function geoCheck(text) {
    const errs = [];
    let C;
    try { C = geoPrep(geoParse(text)); } catch (e) { return [e.message]; }
    C.cases.forEach((c, ci) => {
      const tag = c.name ? 'case "' + c.name + '": ' : '';
      try {
        const tries = [null], r = rng(11);
        let dead = false;
        for (let t = 0; t < 4; t++) { const o = {}; C.params.forEach(p => { let x = p.lo + (p.hi - p.lo) * r(); if (p.int) x = Math.round(x); else if (p.step) x = p.lo + Math.round((x - p.lo) / p.step) * p.step; o[p.name] = x; }); tries.push(o); }
        // the two ends of every slider too
        C.params.forEach(p => { tries.push({ [p.name]: p.lo }); tries.push({ [p.name]: p.hi }); });
        tries.forEach((vals, ti) => {
          const at = ti ? ' (at ' + JSON.stringify(vals) + ')' : '';
          let st;
          if (dead) return;
          try { st = geoState(C, ci, vals); } catch (e) { errs.push(tag + e.message + at); if (!ti) dead = true; return; }
          const v = st.v;
          for (const rd of c.reads) {
            if (!rd.f) continue;
            const got = rd.f(v), name = textOf(rd.text, v);
            if ((isA(got) ? got.flat() : [got]).some(x => typeof x !== 'number' || !isFinite(x))) { if (!rd.maybe) errs.push(tag + '"' + name + '" has no value' + at + ' (maybe: it may have none, and the page then says "no value")'); }
            else if (rd.exact) { const want = rd.exact(v); if (!near(got, want, 2e-3)) errs.push(tag + '"' + name + '" is ' + showV(got) + ' but exact says ' + showV(want) + at); }
          }
          if (!ti) for (const ch of c.checks) { const a = ch.a(v), b = ch.b(v); if (!near(a, b, ch.tol)) errs.push(tag + 'check ' + ch.src + ': ' + showV(a) + ' against ' + showV(b)); }
          if (!ti && !st.panels.some(p => p.prims.length)) errs.push(tag + 'nothing is drawn');
        });
      } catch (e) { errs.push(tag + e.message); }
    });
    return errs;
  }
  REV.geoParse = geoParse;
  REV.geoCheck = geoCheck;
  REV.geoFn = VFN;

  /* ================================================================ ```rows: row reduction and products, exactly */
  const gcdB = (a, b) => { if (a < 0n) a = -a; if (b < 0n) b = -b; while (b) { const t = a % b; a = b; b = t; } return a; };
  const Q = (n, d) => { if (d === 0n) fail('division by 0'); if (d < 0n) { n = -n; d = -d; } const g = gcdB(n, d) || 1n; return { n: n / g, d: d / g }; };
  const Q0 = Q(0n, 1n), Q1 = Q(1n, 1n);
  function qParse(s) {
    s = String(s).trim().replace(/−/g, '-');
    let m = /^(-?\d+)\/(\d+)$/.exec(s);
    if (m) return Q(BigInt(m[1]), BigInt(m[2]));
    m = /^(-?)(\d*)\.(\d+)$/.exec(s);
    if (m) { const n = BigInt((m[2] || '0') + m[3]); return Q(m[1] ? -n : n, 10n ** BigInt(m[3].length)); }
    if (/^-?\d+$/.test(s)) return Q(BigInt(s), 1n);
    return fail('cannot read the number "' + s + '"');
  }
  const qAdd = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), qSub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
  const qMul = (a, b) => Q(a.n * b.n, a.d * b.d), qDiv = (a, b) => Q(a.n * b.d, a.d * b.n), qNeg = a => Q(-a.n, a.d);
  const qZero = a => a.n === 0n, qEq = (a, b) => a.n === b.n && a.d === b.d;
  const qStr = a => (a.n < 0n ? '−' : '') + String(a.n < 0n ? -a.n : a.n) + (a.d === 1n ? '' : '/' + a.d);
  const qPar = a => (a.n < 0n ? '(' + qStr(a) + ')' : qStr(a));         // inside a product: 2 × (−3)
  function mParse(s, what) {
    const M = String(s).split(';').map(r => r.trim().split(/[\s,]+/).filter(Boolean).map(qParse));
    if (!M.length || !M[0].length || M.some(r => r.length !== M[0].length)) fail((what || 'a matrix') + ' needs rows of equal length: "' + s + '"');
    return M;
  }
  const mEq = (A, B) => A.length === B.length && A.every((r, i) => r.length === B[i].length && r.every((x, j) => qEq(x, B[i][j])));
  const mStr = M => M.map(r => r.map(qStr).join(' ')).join('; ');
  function opParse(src) {
    let t = String(src).replace(/−/g, '-').replace(/\s+/g, '');
    const NUM = '(\\d+(?:\\/\\d+)?|\\d*\\.\\d+)';
    // a column operation is read as the same operation on rows, and marked
    if (/C\d/.test(t)) { if (/R\d/.test(t)) fail('"' + src + '" mixes rows and columns'); const o = opParse(t.replace(/C(\d)/g, 'R$1')); o.col = true; return o; }
    let m = /^R(\d+)<->R(\d+)$/.exec(t);
    if (m) return { kind: 'swap', i: +m[1] - 1, j: +m[2] - 1 };
    m = new RegExp('^R(\\d+)([+-])' + NUM + '?\\*?R(\\d+)$').exec(t);
    if (m) { let c = m[3] ? qParse(m[3]) : Q1; if (m[2] === '-') c = qNeg(c); return { kind: 'add', i: +m[1] - 1, j: +m[4] - 1, c }; }
    m = new RegExp('^R(\\d+)\\/' + NUM + '$').exec(t);
    if (m) return { kind: 'scale', i: +m[1] - 1, c: qDiv(Q1, qParse(m[2])), div: qParse(m[2]) };
    m = new RegExp('^(-?)' + NUM + '?\\*?R(\\d+)$').exec(t);
    if (m && (m[1] || m[2])) { let c = m[2] ? qParse(m[2]) : Q1; if (m[1]) c = qNeg(c); return { kind: 'scale', i: +m[3] - 1, c }; }
    return fail('cannot read the row operation "' + src + '"');
  }
  const SUBS = '₀₁₂₃₄₅₆₇₈₉', subn = n => String(n).split('').map(ch => SUBS[+ch]).join('');
  function opText(op) {
    const L = op.col ? 'C' : 'R', w = op.col ? 'column ' : 'row ';
    const R = i => L + subn(i + 1), abs = c => qStr(c.n < 0n ? qNeg(c) : c), one = c => (c.n === 1n || c.n === -1n) && c.d === 1n, neg = op.c && op.c.n < 0n;
    if (op.kind === 'swap') return [R(op.i) + ' ↔ ' + R(op.j), 'swap ' + w + (op.i + 1) + ' and ' + w + (op.j + 1)];
    if (op.kind === 'scale') return op.div ? [R(op.i) + ' ÷ ' + qStr(op.div), 'divide ' + w + (op.i + 1) + ' by ' + qStr(op.div)]
      : [(one(op.c) ? (neg ? '−' : '') : qStr(op.c) + ' ') + R(op.i), 'multiply ' + w + (op.i + 1) + ' by ' + qStr(op.c)];
    return [R(op.i) + (neg ? ' − ' : ' + ') + (one(op.c) ? '' : abs(op.c) + ' ') + R(op.j), (neg ? 'subtract ' : 'add ') + (one(op.c) ? '' : abs(op.c) + ' × ') + w + (op.j + 1) + (neg ? ' from ' : ' to ') + w + (op.i + 1)];
  }
  // the reduced row echelon form of the first nc columns (the others are carried along), exactly
  function rref(M0, nc) {
    const M = M0.map(r => r.slice()), m = M.length, piv = [];
    let r = 0;
    for (let c = 0; c < nc && r < m; c++) {
      let p = r;
      while (p < m && qZero(M[p][c])) p++;
      if (p === m) continue;
      if (p !== r) { const t = M[p]; M[p] = M[r]; M[r] = t; }
      const d = M[r][c];
      M[r] = M[r].map(x => qDiv(x, d));
      for (let i = 0; i < m; i++) if (i !== r && !qZero(M[i][c])) { const f = M[i][c]; M[i] = M[i].map((x, j) => qSub(x, qMul(f, M[r][j]))); }
      piv.push(c); r++;
    }
    return { R: M, piv, rank: r };
  }
  const lead = (row, nc) => { for (let j = 0; j < nc; j++) if (!qZero(row[j])) return j; return -1; };
  function echelon(M, nc) {      // 0: not an echelon form; 1: a row echelon form; 2: the reduced one
    let last = -1, zero = false, red = true;
    for (let i = 0; i < M.length; i++) {
      const j = lead(M[i], nc);
      if (j < 0) { zero = true; continue; }
      if (zero || j <= last) return 0;
      last = j;
      if (!qEq(M[i][j], Q1)) red = false;
      for (let k = 0; k < M.length; k++) if (k !== i && !qZero(M[k][j])) { if (k > i) return 0; red = false; }
    }
    return red ? 2 : 1;
  }

  const ROW_KEYS = ['matrix', 'aug', 'op', 'result', 'rank', 'nullity', 'basis', 'vars', 'stop', 'product', 'expect', 'names', 'pivots'];
  function rowsParse(text) {
    const spec = { cases: [], common: [] };
    let cur = null;
    for (const raw of String(text).split('\n')) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      const m = /^([a-z]+):\s*(.*)$/.exec(line);
      if (!m) fail('cannot read the line "' + line + '"');
      const k = m[1], val = m[2].trim();
      if (k === 'alt' || k === 'caption') spec[k] = val;
      else if (k === 'case') { cur = { name: val, lines: [] }; spec.cases.push(cur); }
      else if (ROW_KEYS.includes(k)) (cur ? cur.lines : spec.common).push([k, val]);
      else fail('unknown key "' + k + '"');
    }
    if (!spec.cases.length) spec.cases.push({ name: '', lines: [] });
    return spec;
  }
  function rowsPrep(spec) {
    return { cases: spec.cases.map(c => {
      const L = spec.common.concat(c.lines), all = k => L.filter(l => l[0] === k).map(l => l[1]), get = k => { const q = all(k); return q.length ? q[q.length - 1] : null; };
      const errs = [], name = c.name || '';
      if (get('product')) {
        const f = get('product').split('*');
        if (f.length !== 2) fail('product: needs two matrices with * between them');
        const A = mParse(f[0], 'the first matrix'), B = mParse(f[1], 'the second matrix');
        if (A[0].length !== B.length) fail('the product needs as many columns in the first matrix (' + A[0].length + ') as rows in the second (' + B.length + ')');
        const P = A.map(r => B[0].map((_, j) => r.reduce((s, x, k) => qAdd(s, qMul(x, B[k][j])), Q0)));
        if (get('expect') && !mEq(P, mParse(get('expect'), 'expect'))) errs.push('the product is ' + mStr(P) + ', but expect says ' + get('expect'));
        return { name, kind: 'product', A, B, P, names: words(get('names')), errs };
      }
      if (!get('matrix')) fail('a rows figure needs a matrix: or a product: line');
      const M0 = mParse(get('matrix'), 'matrix'), m = M0.length, n = M0[0].length, aug = +(get('aug') || 0), nc = n - aug;
      if (!(aug >= 0 && nc >= 1)) fail('aug: must leave at least one column');
      const steps = [{ M: M0, ops: [], rows: [], cols: [], detail: [] }];
      let hasCol = false;
      for (const line of all('op')) {
        let M = steps[steps.length - 1].M.map(r => r.slice());
        const ops = splitTop(line, ',').map(opParse), rows = [], cols = [], detail = [], flip = X => X[0].map((_, j) => X.map(r => r[j]));
        if (ops.some(o => o.col) && !ops.every(o => o.col)) fail('"' + line + '": a step is made of row operations or of column operations, not both');
        const byCol = ops[0].col;
        if (byCol) { M = flip(M); hasCol = true; }
        for (const op of ops) {
          if (op.i >= M.length || (op.j != null && op.j >= M.length) || op.i === op.j) fail('"' + line + '": there is no such ' + (byCol ? 'column' : 'row'));
          const old = M[op.i];
          if (op.kind === 'swap') { M[op.i] = M[op.j]; M[op.j] = old; rows.push(op.i, op.j); detail.push(''); continue; }
          if (op.kind === 'scale') {
            if (qZero(op.c)) fail('"' + line + '": a row cannot be multiplied by 0');
            M[op.i] = old.map(x => qMul(x, op.c));
            detail.push('(' + old.map(x => (op.div ? qStr(x) + ' ÷ ' + qPar(op.div) : qPar(op.c) + ' × ' + qPar(x))).join(',  ') + ')');
          } else {
            const src = M[op.j], neg = op.c.n < 0n, ac = neg ? qNeg(op.c) : op.c, one = ac.n === 1n && ac.d === 1n;
            M[op.i] = old.map((x, j) => qAdd(x, qMul(op.c, src[j])));
            detail.push('(' + old.map((x, j) => qStr(x) + (neg ? ' − ' : ' + ') + (one ? '' : qStr(ac) + ' × ') + qPar(src[j])).join(',  ') + ')');
          }
          rows.push(op.i);
        }
        if (byCol) { M = flip(M); cols.push(...rows); rows.length = 0; }
        steps.push({ M, ops, rows, cols, detail });
      }
      const fin = steps[steps.length - 1].M, E = rref(M0, nc), stop = get('stop') || 'rref', form = echelon(fin, nc);
      if (get('result') && !mEq(fin, mParse(get('result'), 'result'))) errs.push('the steps end at ' + mStr(fin) + ', but result says ' + get('result'));
      if (hasCol && stop === 'rref') errs.push('steps with column operations need "stop: any" (the pivots of a row reduction cannot be read after them)');
      else if (stop === 'rref' && form !== 2) errs.push('the steps end at ' + mStr(fin) + ', which is not the reduced row echelon form (stop: ref or stop: any if that is meant)');
      if (stop === 'ref' && form === 0) errs.push('the steps end at ' + mStr(fin) + ', which is not a row echelon form');
      const free = []; for (let j = 0; j < nc; j++) if (!E.piv.includes(j)) free.push(j);
      const basis = free.map(f => { const u = new Array(nc).fill(Q0); u[f] = Q1; E.piv.forEach((p, r) => { u[p] = qNeg(E.R[r][f]); }); return u; });
      if (get('rank') != null && +get('rank') !== E.rank) errs.push('the rank is ' + E.rank + ', not ' + get('rank'));
      if (get('nullity') != null && +get('nullity') !== free.length) errs.push('the nullity is ' + free.length + ', not ' + get('nullity'));
      if (get('pivots') != null && get('pivots').split(/\s+/).map(Number).join() !== E.piv.map(p => p + 1).join()) errs.push('the pivot columns are ' + E.piv.map(p => p + 1).join(' ') + ', not ' + get('pivots'));
      const given = all('basis').map(b => b.trim().split(/[\s,]+/).map(qParse));
      given.forEach(u => {
        if (u.length !== nc) { errs.push('basis: ' + u.map(qStr).join(' ') + ' needs ' + nc + ' numbers'); return; }
        if (M0.some(r => !qZero(r.slice(0, nc).reduce((s, x, j) => qAdd(s, qMul(x, u[j])), Q0)))) errs.push('basis: the matrix times (' + u.map(qStr).join(', ') + ') is not 0');
      });
      if (given.length && given.every(u => u.length === nc)) {
        if (given.length !== free.length) errs.push('the null space needs ' + free.length + ' basis vectors; ' + given.length + ' are given');
        else if (rref(given, nc).rank !== given.length) errs.push('the basis vectors given are not independent');
      }
      // one solution of an augmented system (free variables 0), or none
      let solution = null, consistent = true;
      if (aug === 1) {
        consistent = !E.R.some(r => lead(r, nc) < 0 && !qZero(r[nc]));
        if (consistent) { solution = new Array(nc).fill(Q0); E.piv.forEach((p, r) => { solution[p] = E.R[r][nc]; }); }
      }
      const vars = words(get('vars'));
      for (let j = vars.length; j < nc; j++) vars.push('x' + subn(j + 1));
      const homog = aug > 0 && M0.every(r => r.slice(nc).every(qZero));
      return { name, kind: 'reduce', steps, aug, nc, m, n, homog, hasCol, piv: E.piv, rank: E.rank, free, basis, shown: given.length ? given : basis, form, vars, solution, consistent, errs };
    }) };
  }
  function rowsCheck(text) {
    let C;
    try { C = rowsPrep(rowsParse(text)); } catch (e) { return [e.message]; }
    return C.cases.flatMap(c => c.errs.map(m => (c.name ? 'case "' + c.name + '": ' : '') + m));
  }
  REV.rowsParse = rowsParse;
  REV.rowsCheck = rowsCheck;
  if (typeof document === 'undefined') return;

  /* ================================================================ the figures on the page */
  const esc = KIT.esc, rgb = KIT.rgb, h = KIT.h, COL = KIT.LIVE_COL, FB = KIT.LIVE_FB, mathHtml = KIT.mathHtml, kx = KIT.kx;
  const rgba = (c, a) => 'rgba(' + c + ',' + a + ')';
  // a row reduction's own maths (R₂ − 2 R₁, (1 − 2 × 3, 2/3), −1/2) as TeX, to typeset
  const uniTex = s => String(s).replace(/([RC])([₀-₉]+)/g, (_, L, d) => L + '_{' + [...d].map(ch => '₀₁₂₃₄₅₆₇₈₉'.indexOf(ch)).join('') + '}')
    .replace(/(\d+)\/(\d+)/g, '\\frac{$1}{$2}').replace(/−/g, '-').replace(/×/g, '\\times ').replace(/÷/g, '\\div ').replace(/↔/g, '\\leftrightarrow ');
  const qk = x => (typeof x === 'string' ? esc(x) : kx(uniTex(qStr(x))));          // a matrix entry, typeset
  function size(c) {
    const d = window.devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight;
    if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
    const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
    return [W, H];
  }
  const tickStep = span => (span <= 9 ? 1 : span <= 18 ? 2 : span <= 45 ? 5 : span <= 90 ? 10 : Math.pow(10, Math.floor(Math.log10(span / 4))));
  const ticksIn = (lo, hi, st) => { const out = []; for (let t = Math.ceil(lo / st - 1e-9) * st; t <= hi + 1e-9; t += st) out.push(+t.toFixed(9)); return out; };
  const tnum = t => fmtq(t);
  // a flat convex polygon in space cut into small tiles, so that the painter can put each one in front of or behind a line
  function tiles(pts, cell) {
    const o = pts[0];
    let n = [0, 0, 0];
    for (let k = 1; k + 1 < pts.length; k++) n = add(n, cross(sub(pts[k], o), sub(pts[k + 1], o)));
    const ln = norm(n), d1 = sub(pts[1], o), l1 = norm(d1);
    if (ln < 1e-12 || l1 < 1e-12) return [pts];
    n = scale(n, 1 / ln);
    const e1 = scale(d1, 1 / l1), e2 = cross(n, e1), uv = pts.map(p => [dot(sub(p, o), e1), dot(sub(p, o), e2)]);
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    uv.forEach(q => { u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[0]); v0 = Math.min(v0, q[1]); v1 = Math.max(v1, q[1]); });
    const nu = Math.max(1, Math.ceil((u1 - u0) / cell)), nv = Math.max(1, Math.ceil((v1 - v0) / cell)), out = [];
    const cut = (poly, A, B) => {        // keep the side of A→B on its left
      const res = [], g = P => (B[0] - A[0]) * (P[1] - A[1]) - (B[1] - A[1]) * (P[0] - A[0]);
      for (let k = 0; k < poly.length; k++) {
        const P = poly[k], Qp = poly[(k + 1) % poly.length], gp = g(P), gq = g(Qp);
        if (gp >= -1e-12) res.push(P);
        if ((gp >= -1e-12) !== (gq >= -1e-12)) { const s = gp / (gp - gq); res.push([P[0] + s * (Qp[0] - P[0]), P[1] + s * (Qp[1] - P[1])]); }
      }
      return res;
    };
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const a = u0 + (u1 - u0) * i / nu, b = u0 + (u1 - u0) * (i + 1) / nu, c = v0 + (v1 - v0) * j / nv, d = v0 + (v1 - v0) * (j + 1) / nv;
      let poly = [[a, c], [b, c], [b, d], [a, d]];
      for (let k = 0; k < uv.length && poly.length >= 3; k++) poly = cut(poly, uv[k], uv[(k + 1) % uv.length]);
      if (poly.length >= 3) out.push(poly.map(q => add(o, add(scale(e1, q[0]), scale(e2, q[1])))));
    }
    return out.length ? out : [pts];
  }

  REV.geoMount = function (fig) {
    if (fig.jdOn) return;
    fig.jdOn = true;
    if (fig.hasAttribute('data-rows')) return rowsMount(fig);
    let C;
    try { C = geoPrep(geoParse(fig.getAttribute('data-geo') || '')); } catch (e) { fig.prepend(h('p', 'small', 'This figure could not be drawn: ' + e.message)); return; }
    const vals = {}; C.params.forEach(p => { vals[p.name] = p.v; });
    const S = { k: 0, yaw: -0.55, pitch: 0.38, top: false, st: null, sig: '', seen: -1 };
    const cap = fig.querySelector('figcaption');
    const cases = C.cases.length > 1 ? h('div', 'jd-cases') : null;
    const pans = h('div', 'geo-pans'), key = h('ul', 'jd-key'), read = h('div', 'jd-read'), ctrl = h('div', 'jd-ctrl');
    read.setAttribute('aria-live', 'polite');
    [cases, pans, key, read, ctrl].filter(Boolean).forEach(k => fig.insertBefore(k, cap || null));
    if (cases) C.cases.forEach((c, i) => {
      const b = h('button'); b.type = 'button'; b.innerHTML = mathHtml(c.name);
      b.addEventListener('click', () => { S.k = i; update(); });
      cases.append(b);
    });
    const show = (p, x) => (p.int ? String(Math.round(x)) : fmtq(+x.toFixed(4)));
    C.params.forEach(p => {
      const l = h('label'), t = h('span'), r = h('input'), o = h('output', null, show(p, p.v));
      t.innerHTML = mathHtml(p.label);
      Object.assign(r, { type: 'range', min: p.lo, max: p.hi, step: p.int ? 1 : p.step || (p.hi - p.lo) / 200, value: p.v });
      r.addEventListener('input', () => { vals[p.name] = p.int ? Math.round(+r.value) : +r.value; o.textContent = show(p, vals[p.name]); update(); });
      l.append(t, r, o); l.dataset.p = p.name; ctrl.append(l);
    });
    const any3 = C.cases.some(c => c.panels.some(p => p.view && p.view.length === 6));
    const btns = h('div', 'jd-btns'), tv = h('button', 'jd-top', 'Top view');
    if (any3) {
      tv.type = 'button';
      tv.addEventListener('click', () => { S.top = !S.top; draw(); });
      btns.append(tv, h('span', 'jd-hint', 'Drag the picture to turn it'));
      ctrl.append(btns);
    }
    let canv = [];

    function update() {
      let st;
      try { st = S.st = geoState(C, S.k, vals); } catch (e) { read.textContent = 'This figure could not be drawn: ' + e.message; return; }
      const c = st.c, v = st.v;
      if (cases) [...cases.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === S.k)));
      ctrl.querySelectorAll('label[data-p]').forEach(l => { l.hidden = !c.uses.includes(l.dataset.p); });
      // the panels' canvases: made again only when their number or shape changes
      const sig = st.panels.map(p => p.dim + ':' + p.p.title + ':' + ((p.view[1] - p.view[0]) / (p.view[3] - p.view[2])).toFixed(3)).join('|');
      if (sig !== S.sig) {
        S.sig = sig; pans.textContent = ''; canv = [];
        st.panels.forEach(p => {
          const box = h('div', 'geo-pan'), cv = h('canvas', p.dim === 3 ? 'geo-3d' : 'geo-2d');
          if (p.p.title) { const tt = h('p', 'geo-t'); tt.innerHTML = mathHtml(p.p.title); box.append(tt); }
          cv.style.aspectRatio = p.dim === 3 ? '1 / 0.92' : String(Math.max(0.6, Math.min(2.4, (p.view[1] - p.view[0]) / (p.view[3] - p.view[2]))));
          cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', (p.p.title ? p.p.title + ': ' : '') + (fig.getAttribute('aria-label') || 'A figure'));
          if (p.dim === 3) { cv.tabIndex = 0; turn(cv); }
          box.append(cv); pans.append(box); canv.push(cv);
          cv.place = KIT.texLayer(cv);       // its words (tags, the axes' names), typeset over it
        });
        pans.classList.toggle('two', st.panels.length > 1);
      }
      if (any3) btns.hidden = !st.panels.some(p => p.dim === 3);
      // a case may say from where its space is first seen: view: … | yaw=40 pitch=25 (degrees)
      if (S.seen !== S.k) { S.seen = S.k; const q = st.panels.find(p => p.dim === 3); if (q) { if (q.p.o.yaw != null) S.yaw = +q.p.o.yaw * Math.PI / 180; if (q.p.o.pitch != null) S.pitch = +q.p.o.pitch * Math.PI / 180; S.top = false; } }
      const items = [], seen = new Set();
      for (const p of c.panels) for (const m of p.marks) {
        if (!m.label) continue;
        const t = textOf(m.label, v), id = m.color + '|' + t;
        if (seen.has(id)) continue;
        seen.add(id);
        const shape = ['vec', 'seg', 'path', 'line', 'arc', 'curve', 'level'].includes(m.k) || (m.k === 'span' && m.pts.length === 1) ? ' k-line' + (m.dashed ? ' k-dash' : '') : m.k === 'point' ? ' k-dot' : '';
        items.push('<li><i class="k-c' + m.color + shape + '"></i><span>' + mathHtml(t) + '</span></li>');
      }
      key.innerHTML = items.join(''); key.hidden = !items.length;
      // "text = value": a matrix as a matrix (typeset), a number or a vector in bold
      read.innerHTML = c.reads.map(r => {
        const t = textOf(r.text, v), val = r.f ? r.f(v) : null;
        return '<p>' + mathHtml(t) + (r.f ? (/:$/.test(t) ? ' ' : ' = ') + (isM(val) && fmtq(val).indexOf('—') < 0 ? kx(texq(val)) : '<b>' + (r.pct ? fmtq(100 * val) + '%' : r.maybe && fmtq(val) === '—' ? 'no value' : esc(fmtq(val))) + '</b>') : '') + '</p>';
      }).join('');
      draw();
    }

    function draw() {
      if (!S.st) return;
      const col = COL.map((name, i) => rgb(fig, name, FB[i])), font = getComputedStyle(fig).fontFamily, bg = getComputedStyle(fig).backgroundColor || '#fff';
      // a plane beside a space: one above the other where the figure is narrow (a space needs room to be read)
      pans.classList.toggle('one', S.st.panels.length > 1 && S.st.panels.some(P => P.dim === 3 || P.p.o.stack) && pans.clientWidth < 500);
      S.st.panels.forEach((P, i) => { const cv = canv[i]; if (cv && cv.isConnected && cv.clientWidth) (P.dim === 3 ? draw3 : draw2)(cv, P, col, font, bg); });
      if (any3) { tv.textContent = S.top ? '3D view' : 'Top view'; tv.setAttribute('aria-pressed', String(S.top)); }
    }
    const lw = q => (q.thick ? 3.2 : q.thin ? 1.2 : 2.2);
    // words at a place, with a halo of the background so that they stay readable over lines
    // (they go on the canvas's layer of HTML, typeset: TL is the list for the canvas being drawn, placed at its end)
    let TL = [];
    function words(g, s, x, y, colour, bg, font, W, H, align) {
      TL.push({ s, x, y, c: colour, ax: align === 'left' ? 0 : align === 'right' ? 1 : 0.5 });
    }
    // an axis's name: as written ($x_1$), a single letter in italics as maths
    const axName = s => (/\$/.test(s) || !/^[A-Za-z]$/.test(s) ? s : '$' + s + '$');
    function head(g, ax, ay, bx, by, sizePx) {       // an arrow head at (bx, by), pointing away from (ax, ay)
      const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy);
      if (l < 1e-6) return;
      const ux = dx / l, uy = dy / l;
      g.beginPath(); g.moveTo(bx, by);
      g.lineTo(bx - ux * sizePx - uy * sizePx * 0.5, by - uy * sizePx + ux * sizePx * 0.5);
      g.lineTo(bx - ux * sizePx + uy * sizePx * 0.5, by - uy * sizePx - ux * sizePx * 0.5);
      g.closePath(); g.fill();
    }

    /* ---- a plane */
    function draw2(cv, P, col, font, bg) {
      const [W, H] = size(cv), g = cv.getContext('2d'), [x0, x1, y0, y1] = P.view, mg = 16, ink = col[0], o = P.p.o;
      TL = [];
      const s = Math.min((W - 2 * mg) / (x1 - x0), (H - 2 * mg) / (y1 - y0));
      const ox = (W - s * (x1 - x0)) / 2, oy = (H - s * (y1 - y0)) / 2;
      const X = x => ox + (x - x0) * s, Y = y => H - oy - (y - y0) * s;
      const stp = tickStep(Math.max(x1 - x0, y1 - y0)), xt = ticksIn(x0, x1, stp), yt = ticksIn(y0, y1, stp);
      const axy = y0 <= 0 && y1 >= 0 ? 0 : y0, axx = x0 <= 0 && x1 >= 0 ? 0 : x0;       // where the two axes are drawn
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.save(); g.beginPath(); g.rect(X(x0) - 1, Y(y1) - 1, s * (x1 - x0) + 2, s * (y1 - y0) + 2); g.clip();
      if (!o.nogrid) {
        g.strokeStyle = rgba(ink, 0.14); g.lineWidth = 1; g.beginPath();
        xt.forEach(t => { g.moveTo(X(t), Y(y0)); g.lineTo(X(t), Y(y1)); });
        yt.forEach(t => { g.moveTo(X(x0), Y(t)); g.lineTo(X(x1), Y(t)); });
        g.stroke();
      }
      if (!o.noaxes) { g.strokeStyle = rgba(ink, 0.75); g.lineWidth = 1.2; g.beginPath(); g.moveTo(X(x0), Y(axy)); g.lineTo(X(x1), Y(axy)); g.moveTo(X(axx), Y(y0)); g.lineTo(X(axx), Y(y1)); g.stroke(); }
      const path = pts => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1])))); };
      const pr = P.prims;
      for (const q of pr) if (q.t === 'poly') {
        const c = col[q.color] || col[1];
        path(q.pts); g.closePath();
        if (!q.nofill) { g.fillStyle = rgba(c, q.alpha == null ? 0.22 : q.alpha); g.fill(); }
        g.setLineDash(q.dashed ? [5, 4] : []); g.strokeStyle = rgba(c, 0.95); g.lineWidth = q.thin ? 1.2 : 1.8; g.stroke(); g.setLineDash([]);
      }
      for (const q of pr) if (q.t === 'seg' && q.grid) { g.strokeStyle = rgba(col[q.color] || ink, q.alpha == null ? 0.38 : q.alpha); g.lineWidth = 1; g.beginPath(); g.moveTo(X(q.a[0]), Y(q.a[1])); g.lineTo(X(q.b[0]), Y(q.b[1])); g.stroke(); }
      for (const q of pr) if ((q.t === 'seg' && !q.grid) || q.t === 'path') {
        g.strokeStyle = rgba(col[q.color] || col[1], q.alpha == null ? 1 : q.alpha); g.lineWidth = lw(q); g.setLineDash(q.dashed ? [6, 5] : []);
        if (q.t === 'seg') { g.beginPath(); g.moveTo(X(q.a[0]), Y(q.a[1])); g.lineTo(X(q.b[0]), Y(q.b[1])); } else { path(q.pts); if (q.closed) g.closePath(); }
        g.stroke(); g.setLineDash([]);
      }
      for (const q of pr) if (q.t === 'arrow') {
        const c = 'rgb(' + (col[q.color] || col[1]) + ')', ax = X(q.a[0]), ay = Y(q.a[1]), bx = X(q.b[0]), by = Y(q.b[1]), l = Math.hypot(bx - ax, by - ay), hs = q.thick ? 11 : 9;
        g.strokeStyle = c; g.fillStyle = c; g.lineWidth = lw(q);
        if (l < 2.5) { g.beginPath(); g.arc(ax, ay, 3.2, 0, 7); g.fill(); continue; }        // the zero vector: a dot
        const cutBack = q.nohead ? 0 : Math.min(hs * 0.8, l * 0.6);
        g.setLineDash(q.dashed ? [6, 5] : []); g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx - (bx - ax) / l * cutBack, by - (by - ay) / l * cutBack); g.stroke(); g.setLineDash([]);
        if (!q.nohead) head(g, ax, ay, bx, by, Math.min(hs, l * 0.7));
      }
      for (const q of pr) if (q.t === 'dot') { g.fillStyle = 'rgb(' + (col[q.color] || col[1]) + ')'; g.beginPath(); g.arc(X(q.p[0]), Y(q.p[1]), q.small ? 2.5 : 4.6, 0, 7); g.fill(); g.strokeStyle = bg; g.lineWidth = 1.2; g.stroke(); }
      g.restore();
      // the numbers on the axes, where there is room for them, and the axes' names
      if (!o.noaxes) {
        g.fillStyle = 'rgb(' + ink + ')'; g.font = '11px ' + font;
        const every = s * stp >= 26 ? 1 : s * stp >= 13 ? 2 : 4, cross = axy === 0 && axx === 0;
        g.textAlign = 'center'; g.textBaseline = 'top';
        xt.forEach(t => { if ((cross && Math.abs(t) < 1e-9) || Math.round(t / stp) % every) return; g.fillText(tnum(t), X(t), Math.min(H - 12, Y(axy) + 4)); });
        g.textAlign = 'right'; g.textBaseline = 'middle';
        yt.forEach(t => { if ((cross && Math.abs(t) < 1e-9) || Math.round(t / stp) % every) return; g.fillText(tnum(t), Math.max(14, X(axx) - 5), Y(t)); });
        const nm = P.p.axes || ['x', 'y'];
        TL.push({ s: axName(nm[0]), x: X(x1) + 12, y: Y(axy) - 4, ax: 1, ay: 1, c: 'rgb(' + ink + ')', cls: 'tl' },
          { s: axName(nm[1] || 'y'), x: X(axx) + 6, y: Y(y1) - 12, ax: 0, ay: 0, c: 'rgb(' + ink + ')', cls: 'tl' });
      }
      for (const q of pr) {
        if (!q.tag) continue;
        const c = 'rgb(' + (col[q.color] || col[1]) + ')';
        if (q.t === 'arrow') { const ax = X(q.a[0]), ay = Y(q.a[1]), bx = X(q.b[0]), by = Y(q.b[1]), l = Math.hypot(bx - ax, by - ay) || 1; words(g, q.tag, bx + (bx - ax) / l * 13, by + (by - ay) / l * 11, c, bg, font, W, H); }
        else if (q.t === 'dot') words(g, q.tag, X(q.p[0]) + 8, Y(q.p[1]) - 10, c, bg, font, W, H, 'left');
        else if (q.t === 'text') words(g, q.tag, X(q.p[0]), Y(q.p[1]), c, bg, font, W, H);
        else if (q.t === 'seg') words(g, q.tag, X((q.a[0] + q.b[0]) / 2), Y((q.a[1] + q.b[1]) / 2) - 10, c, bg, font, W, H);
        else if (q.t === 'poly') { const m = q.pts.reduce((a, p) => [a[0] + p[0] / q.pts.length, a[1] + p[1] / q.pts.length], [0, 0]); words(g, q.tag, X(m[0]), Y(m[1]), c, bg, font, W, H); }
      }
      cv.place(TL, W, H, bg);
    }

    /* ---- a space: everything is cut into small pieces, sorted from far to near, and painted in that order */
    function draw3(cv, P, col, font, bg) {
      const [W, H] = size(cv), g = cv.getContext('2d'), B = P.view, ink = col[0], o = P.p.o;
      TL = [];
      const ext = [B[1] - B[0], B[3] - B[2], B[5] - B[4]], mid = [(B[0] + B[1]) / 2, (B[2] + B[3]) / 2, (B[4] + B[5]) / 2], L = Math.max(ext[0], ext[1], ext[2]);
      const nrm = o.free ? [ext[0], ext[1], ext[2] / 0.72] : [L, L, L];          // free: every axis fills the box, the height a little less
      const R = Math.hypot(ext[0] / nrm[0], ext[1] / nrm[1], ext[2] / nrm[2]) / 2;
      const pitch = S.top ? Math.PI / 2 : S.pitch, yaw = S.top ? 0 : S.yaw, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const sc = Math.min(W / 2 / 0.75, H / 2 / 0.8);       // the floor's corners and the axes' ends stay inside at every turn
      // x to the right, y away from the viewer, z up; the third number says how near the point is
      const pj = p => { const x = (p[0] - mid[0]) / nrm[0], y = (p[1] - mid[1]) / nrm[1], z = (p[2] - mid[2]) / nrm[2], f = x * sy - y * cy; return [W / 2 + (x * cy + y * sy) * sc, H / 2 + (f * sp - z * cp) * sc, f * cp + z * sp]; };
      const nlen = (a, b) => Math.hypot((a[0] - b[0]) / nrm[0], (a[1] - b[1]) / nrm[1], (a[2] - b[2]) / nrm[2]);
      const items = [], labels = [];
      const line3 = (A, Bq, style, width, dashed, bias) => {
        const n = Math.max(1, Math.ceil(nlen(A, Bq) / (dashed ? 0.03 : 0.07)));
        let prev = pj(A);
        for (let i = 1; i <= n; i++) {
          const q = pj(lerp(A, Bq, i / n)), a = prev;
          if (!dashed || i % 2) items.push({ d: (a[2] + q[2]) / 2 + (bias || 0), f: () => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(q[0], q[1]); g.strokeStyle = style; g.lineWidth = width; g.stroke(); } });
          prev = q;
        }
      };
      const face = (pts, fill, edge) => { const q = pts.map(pj); items.push({ d: q.reduce((a, p) => a + p[2], 0) / q.length, f: () => { g.beginPath(); q.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = fill; g.fill(); g.strokeStyle = edge || fill; g.lineWidth = edge ? 0.7 : 0.6; g.stroke(); } }); };
      // the floor's grid and the three axes
      const stp = tickStep(L), fz = B[4] <= 0 && B[5] >= 0 ? 0 : B[4], O3 = [B[0] <= 0 && B[1] >= 0 ? 0 : B[0], B[2] <= 0 && B[3] >= 0 ? 0 : B[2], fz];
      if (!o.nogrid) {
        ticksIn(B[0], B[1], stp).forEach(t => line3([t, B[2], fz], [t, B[3], fz], rgba(ink, 0.16), 1, false, -0.002));
        ticksIn(B[2], B[3], stp).forEach(t => line3([B[0], t, fz], [B[1], t, fz], rgba(ink, 0.16), 1, false, -0.002));
      }
      if (!o.noaxes) {
        const ax = rgba(ink, 0.8), nm = P.p.axes || ['x', 'y', 'z'];
        line3([B[0], O3[1], O3[2]], [B[1], O3[1], O3[2]], ax, 1.3); line3([O3[0], B[2], O3[2]], [O3[0], B[3], O3[2]], ax, 1.3); line3([O3[0], O3[1], B[4]], [O3[0], O3[1], B[5]], ax, 1.3);
        labels.push({ p: pj([B[1] + 0.07 * nrm[0], O3[1], O3[2]]), s: nm[0], c: 'rgb(' + ink + ')', it: true }, { p: pj([O3[0], B[3] + 0.07 * nrm[1], O3[2]]), s: nm[1] || 'y', c: 'rgb(' + ink + ')', it: true }, { p: pj([O3[0], O3[1], B[5] + 0.07 * nrm[2]]), s: nm[2] || 'z', c: 'rgb(' + ink + ')', it: true });
        const few = t => t.filter(q => Math.abs(q) > 1e-9), tk = 0.012 * L;
        if (W >= 250) [[0, few(ticksIn(B[0], B[1], stp))], [1, few(ticksIn(B[2], B[3], stp))], [2, few(ticksIn(B[4], B[5], stp))]].forEach(([a, ts]) => {
          const skip = ts.length > 5 ? 2 : 1;      // fewer numbers: a space on a phone is small
          ts.forEach(t => {
            const p = O3.slice(); p[a] = t;
            const u = p.slice(), w = p.slice(), b = a === 2 ? 0 : 2; u[b] -= tk * nrm[b] / L * 1.2; w[b] += tk * nrm[b] / L * 1.2;
            line3(u, w, ax, 1.1);
            if (Math.round(t / stp) % skip === 0) labels.push({ p: pj(p), s: tnum(t), c: rgba(ink, 0.95), small: true, dy: a === 2 ? 0 : 11, dx: a === 2 ? -9 : 0 });
          });
        });
      }
      for (const q of P.prims) {
        const c = col[q.color] || col[1];
        if (q.t === 'poly') {
          if (q.surf) {
            const zm = q.pts.reduce((a, p) => a + p[2], 0) / q.pts.length, tz = (zm - B[4]) / (B[5] - B[4]);
            face(q.pts, rgba(c, (q.alpha == null ? 0.2 : q.alpha) + 0.4 * tz), rgba(c, 0.6));
          } else {
            if (!q.nofill) tiles(q.pts, L / 11).forEach(t => face(t, rgba(c, q.alpha == null ? 0.2 : q.alpha)));
            q.pts.forEach((p, i) => line3(p, q.pts[(i + 1) % q.pts.length], rgba(c, q.flat ? 0.55 : 0.95), q.flat ? 1 : 1.6, q.dashed, 0.003));
          }
          if (q.tag) { const m = q.pts.reduce((a, p) => a.map((x, i) => x + p[i] / q.pts.length), [0, 0, 0]); labels.push({ p: pj(m), s: q.tag, c: 'rgb(' + c + ')' }); }
        } else if (q.t === 'seg') {
          line3(q.a, q.b, rgba(c, q.grid ? 0.35 : q.alpha == null ? 1 : q.alpha), q.grid ? 1 : lw(q), q.dashed, 0.004);
          if (q.tag) labels.push({ p: pj(lerp(q.a, q.b, 0.5)), s: q.tag, c: 'rgb(' + c + ')', dy: -10 });
        } else if (q.t === 'path') {
          for (let i = 0; i + 1 < q.pts.length; i++) line3(q.pts[i], q.pts[i + 1], rgba(c, 1), lw(q), false, 0.004);
          if (q.closed) line3(q.pts[q.pts.length - 1], q.pts[0], rgba(c, 1), lw(q), false, 0.004);
        } else if (q.t === 'arrow') {
          const a = pj(q.a), b = pj(q.b), l = Math.hypot(b[0] - a[0], b[1] - a[1]), full = 'rgb(' + c + ')';
          if (nlen(q.a, q.b) < 1e-9) { items.push({ d: a[2] + 0.01, f: () => { g.fillStyle = full; g.beginPath(); g.arc(a[0], a[1], 3.2, 0, 7); g.fill(); } }); }
          else {
            const hs = Math.min(q.thick ? 11 : 9, l * 0.7), back = q.nohead || l < 1 ? 1 : Math.max(0, 1 - hs * 0.8 / l);
            line3(q.a, lerp(q.a, q.b, back), full, lw(q), q.dashed, 0.006);
            if (!q.nohead) { const pb = pj(lerp(q.a, q.b, 0.9)); items.push({ d: b[2] + 0.008, f: () => { g.fillStyle = full; head(g, pb[0], pb[1], b[0], b[1], hs); } }); }
          }
          if (q.tag) labels.push({ p: [b[0] + (l ? (b[0] - a[0]) / l * 13 : 0), b[1] + (l ? (b[1] - a[1]) / l * 11 : -11)], s: q.tag, c: full });
        } else if (q.t === 'dot') {
          const p = pj(q.p), full = 'rgb(' + c + ')';
          items.push({ d: p[2] + 0.012, f: () => { g.fillStyle = full; g.beginPath(); g.arc(p[0], p[1], q.small ? 2.4 : 4.6, 0, 7); g.fill(); g.strokeStyle = bg; g.lineWidth = 1.1; g.stroke(); } });
          if (q.tag) labels.push({ p, s: q.tag, c: full, dx: 8, dy: -10, left: true });
        } else if (q.t === 'text') labels.push({ p: pj(q.p), s: q.tag, c: 'rgb(' + c + ')' });
      }
      g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash([]);
      items.sort((a, b) => a.d - b.d).forEach(it => it.f());
      for (const t of labels) {
        if (t.small) { g.font = '10.5px ' + font; g.fillStyle = t.c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t.s, t.p[0] + (t.dx || 0), t.p[1] + (t.dy || 0)); }
        else if (t.it) TL.push({ s: axName(t.s), x: t.p[0] + (t.dx || 0), y: t.p[1] + (t.dy || 0), c: t.c, cls: 'tl' });
        else words(g, t.s, t.p[0] + (t.dx || 0), t.p[1] + (t.dy || 0), t.c, bg, font, W, H, t.left ? 'left' : null);
      }
      cv.place(TL, W, H, bg);
    }

    /* ---- turning a space */
    function turn(cv) {
      let drag = null;
      cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch' }; if (!drag.touch) cv.setPointerCapture(e.pointerId); cv.classList.add('on'); });
      cv.addEventListener('pointermove', e => {
        if (!drag) return;
        S.yaw -= (e.clientX - drag.x) * 0.01;
        if (!drag.touch) S.pitch = Math.max(0.05, Math.min(1.5, S.pitch + (e.clientY - drag.y) * 0.01));
        drag.x = e.clientX; drag.y = e.clientY; S.top = false; draw();
      });
      const stop = () => { drag = null; cv.classList.remove('on'); };
      cv.addEventListener('pointerup', stop); cv.addEventListener('pointercancel', stop); cv.addEventListener('pointerleave', () => { if (drag && !drag.touch) return; stop(); });
      cv.addEventListener('keydown', e => {
        const k = { ArrowLeft: [0.12, 0], ArrowRight: [-0.12, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[e.key];
        if (!k) return;
        e.preventDefault(); S.yaw += k[0]; S.pitch = Math.max(0.05, Math.min(1.5, S.pitch + k[1])); S.top = false; draw();
      });
    }
    watch(fig, draw, update);
  };
  // draw again when the size or the theme changes; work the figure out when it comes near the screen
  function watch(fig, draw, update) {
    if (window.ResizeObserver) new ResizeObserver(() => draw()).observe(fig);
    new MutationObserver(() => draw()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
    if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => draw());
    if (window.IntersectionObserver) {
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); update(); } }, { rootMargin: '600px 0px' });
      io.observe(fig);
    } else update();
  }

  /* ---------------------------------------------------------------- a ```rows figure on the page */
  // [P | I]: a square left part with the identity matrix after the bar
  const startsI = c => c.aug === c.m && c.m === c.nc && c.steps[0].M.every((r, i) => r.slice(c.nc).every((x, j) => qEq(x, i === j ? Q1 : Q0)));
  function rowsMount(fig) {
    let C;
    try { C = rowsPrep(rowsParse(fig.getAttribute('data-rows') || '')); } catch (e) { fig.prepend(h('p', 'small', 'This figure could not be drawn: ' + e.message)); return; }
    const S = { k: 0, i: 0 };
    const cap = fig.querySelector('figcaption');
    const cases = C.cases.length > 1 ? h('div', 'jd-cases') : null;
    const say = h('div', 'rw-op'), wrap = h('div', 'rw-wrap'), key = h('ul', 'jd-key'), read = h('div', 'jd-read rw-read'), btns = h('div', 'jd-btns');
    say.setAttribute('aria-live', 'polite');
    wrap.setAttribute('role', 'img');
    [cases, wrap, say, key, read, btns].filter(Boolean).forEach(k => fig.insertBefore(k, cap || null));
    if (cases) C.cases.forEach((c, i) => {
      const b = h('button'); b.type = 'button'; b.innerHTML = mathHtml(c.name);
      b.addEventListener('click', () => { S.k = i; S.i = 0; update(); });
      cases.append(b);
    });
    const back = h('button', null, '◀ Back'), next = h('button', 'rw-next', 'Next ▶'), all = h('button', null, 'Last step'), count = h('span', 'jd-hint');
    [back, next, all].forEach(b => { b.type = 'button'; });
    const last = () => { const c = C.cases[S.k]; return c.kind === 'product' ? c.P.length * c.P[0].length + 1 : c.steps.length - 1; };
    back.addEventListener('click', () => { S.i = Math.max(0, S.i - 1); update(); });
    next.addEventListener('click', () => { S.i = Math.min(last(), S.i + 1); update(); });
    all.addEventListener('click', () => { S.i = S.i === last() ? 0 : last(); update(); });
    btns.append(back, next, all, count);
    const grid = (M, cls, title) => {
      const box = h('div', 'rw-box'), g = h('div', 'rw-mat');
      g.style.gridTemplateColumns = 'repeat(' + M[0].length + ', auto)';
      M.forEach((r, i) => r.forEach((x, j) => { const cell = h('span', cls(i, j) || null); cell.innerHTML = qk(x); g.append(cell); }));
      if (title != null) { const tt = h('p', 'geo-t'); tt.innerHTML = title ? mathHtml(title) : '\u00a0'; box.append(tt); }
      box.append(g);
      return box;
    };

    function update() {
      const c = C.cases[S.k], n = last();
      if (cases) [...cases.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === S.k)));
      back.disabled = S.i === 0; next.disabled = S.i === n;
      all.textContent = S.i === n ? 'Start again' : 'Last step';
      count.textContent = 'Step ' + S.i + ' of ' + n;
      btns.hidden = n === 0;
      wrap.textContent = ''; key.innerHTML = ''; read.innerHTML = '';
      if (c.kind === 'product') return product(c, n);
      const st = c.steps[S.i], done = S.i === n, M = st.M;
      const leadOf = M.map(r => lead(r, c.nc));
      const plain = c.hasCol || c.aug > 1;
      wrap.append(grid(M, (i, j) => [st.rows.includes(i) || st.cols.includes(j) ? 'chg' : '', j >= c.nc ? 'aug' + (j === c.nc ? ' bar' : '') : done && c.form && !plain ? (c.piv.includes(j) ? 'piv' : 'free') : '', done && c.form && !plain && leadOf[i] === j ? 'lead' : ''].filter(Boolean).join(' ')));
      wrap.setAttribute('aria-label', 'The matrix after step ' + S.i + ': ' + mStr(M));
      if (!n) say.innerHTML = '<p>The matrix is already in ' + (c.form === 2 ? 'reduced row echelon form' : 'row echelon form') + '.</p>';
      else if (!S.i) say.innerHTML = '<p>The matrix' + (c.aug > 1 && startsI(c) ? ', with the identity matrix after the bar: reduce the left part to the identity, and the right part becomes the inverse' : c.aug > 1 ? ', with ' + c.aug + ' right-hand sides after the bar: one reduction solves for all of them' : c.aug ? ', with the right-hand side after the bar' : '') + '. Press <b>Next</b> for the first ' + (c.steps[1] && c.steps[1].ops[0].col ? 'column' : 'row') + ' operation.</p>';
      else say.innerHTML = st.ops.map((op, k) => { const t = opText(op); return '<p><b>' + kx(uniTex(t[0])) + '</b>: ' + esc(t[1]) + '.' + (st.detail[k] ? ' New ' + (op.col ? 'column ' : 'row ') + (op.i + 1) + ': ' + kx(uniTex(st.detail[k] + ' = (' + (op.col ? M.map(r => r[op.i]) : M[op.i]).map(qStr).join(', ') + ')')) : '') + '</p>'; }).join('');
      key.hidden = !(done && c.form) || plain;
      if (done && plain) {
        const isI = M.every((r, i) => r.slice(0, c.nc).every((x, j) => qEq(x, i === j ? Q1 : Q0)));
        read.innerHTML = c.aug > 1 && isI && c.m === c.nc ? (startsI(c) ? '<p>The left part is now the identity matrix, so the right part is the <b>inverse</b> of the matrix we started with.</p>'
          : '<p>The left part is now the identity matrix, so each column on the right is the <b>solution</b> for the column that stood there at the start.</p>')
          : c.hasCol ? '<p>Row and column operations do not change the rank. ' + (M.every((r, i) => r.every((x, j) => qEq(x, i === j && i < c.rank ? Q1 : Q0))) ? 'This is the block form with ' + c.rank + ' ones on the diagonal: the <b>rank is ' + c.rank + '</b>.' : 'The rank is still <b>' + c.rank + '</b>.') + '</p>' : '<p>The steps stop here.</p>';
      } else if (done && c.form) {
        const vn = js => js.map(j => c.vars[j]).join(', ');      // (mathHtml'd below: the names may be $x_1$)
        key.innerHTML = '<li><i class="k-c1"></i><span><b>Blue column</b>: it holds the leading entry of a row, so its variable is <b>dependent</b>' + (c.piv.length ? ' (' + mathHtml(vn(c.piv)) + ')' : '') + '.</span></li>' +
          (c.free.length ? '<li><i class="k-c3"></i><span><b>Green column</b>: no leading entry, so its variable is <b>independent</b> (free): ' + mathHtml(vn(c.free)) + '.</span></li>' : '') +
          '<li><i class="k-ring"></i><span><b>Ringed</b>: the leading entry of each non-zero row.</span></li>';
        const out = ['Non-zero rows: ' + c.rank + ', so the <b>rank is ' + c.rank + '</b>.',
          'Columns without a leading entry: ' + c.free.length + ', so the <b>nullity is ' + c.free.length + '</b>. Check: ' + c.rank + ' + ' + c.free.length + ' = ' + c.nc + ', the number of ' + (c.aug ? 'unknowns' : 'columns') + '.'];
        if (c.aug === 1 && !c.homog) out.push(!c.consistent ? 'A row reads 0 = a non-zero number: the system has <b>no solution</b>.'
          : (c.free.length ? 'One solution (free variables 0): ' : 'The only solution: ') + kx(uniTex('(' + c.solution.map(qStr).join(', ') + ')')) + '.');
        if (!c.aug || c.consistent) out.push(c.free.length ? (c.aug && !c.homog ? 'Add any combination of the null space basis: ' : 'Basis of the null space: ') + c.shown.map(u => kx(uniTex('(' + u.map(qStr).join(', ') + ')'))).join(', ') + '.'
          : c.aug && !c.homog ? '' : 'Every column has a leading entry: only ' + kx('x = 0') + ' solves ' + kx('Ax = 0') + ', so the null space is ' + kx('\\{0\\}') + '.');
        read.innerHTML = out.filter(Boolean).map(t => '<p>' + t + '</p>').join('');
      } else if (done) read.innerHTML = '<p>The steps stop here.</p>';
    }
    function product(c, n) {
      const m = c.P.length, p = c.P[0].length, e = S.i - 1, ri = e >= 0 && e < m * p ? Math.floor(e / p) : -1, cj = ri >= 0 ? e % p : -1;
      const shown = c.P.map((r, i) => r.map((x, j) => (i * p + j < S.i ? x : '?')));
      const nm = c.names.length ? c.names : null, sym = t => { const b = h('div', 'rw-box'); if (nm) b.append(h('p', 'geo-t', '\u00a0')); b.append(h('span', 'rw-sym', t)); return b; };
      wrap.append(grid(c.A, i => (i === ri ? 'on' : ''), nm ? nm[0] || '' : null), sym('×'), grid(c.B, (i, j) => (j === cj ? 'on' : ''), nm ? nm[1] || '' : null), sym('='),
        grid(shown, (i, j) => (i === ri && j === cj ? 'on lead' : i * p + j >= S.i ? 'todo' : ''), nm ? nm[2] || '' : null));
      wrap.setAttribute('aria-label', 'A matrix product, entry by entry');
      key.hidden = ri < 0;
      if (ri >= 0) {
        key.innerHTML = '<li><i class="k-c2"></i><span><b>Orange</b>: row ' + (ri + 1) + ' of the first matrix and column ' + (cj + 1) + ' of the second. Multiply them pair by pair and add: that is the ringed entry.</span></li>';
        say.innerHTML = '<p><b>Entry in row ' + (ri + 1) + (p > 1 ? ', column ' + (cj + 1) : '') + '</b>: ' + kx(uniTex(c.A[ri].map((x, k) => qPar(x) + ' × ' + qPar(c.B[k][cj])).join(' + ') + ' = ' + c.A[ri].map((x, k) => qPar(qMul(x, c.B[k][cj]))).join(' + ') + ' = ' + qStr(c.P[ri][cj]))) + '</p>';
      } else if (!S.i) say.innerHTML = '<p>Each entry of the answer is one row of the first matrix times one column of the second. Press <b>Next</b>.</p>';
      else say.innerHTML = '<p>The whole product: ' + m + ' row' + (m > 1 ? 's' : '') + ' and ' + p + ' column' + (p > 1 ? 's' : '') + '.</p>';
    }
    update();
  }
})(typeof window !== 'undefined' ? window : this);
