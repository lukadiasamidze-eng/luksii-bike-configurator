export const money = n => `${n.toLocaleString('en-US')} ₾`;
export const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

let uid = 0;
export function drawBike(c, DATA) {
  const m = DATA.models.find(x => x.id === c.model) || DATA.models[0];
  const tier = DATA.tiers.find(x => x.id === c.tier) || DATA.tiers[0];
  const col = tier.colors[c.color] || tier.colors[0];
  const sizeObj = DATA.sizes.find(x => x.id === c.size) || DATA.sizes[0];
  const t = m.type, id = 'p' + (++uid), d = sizeObj.d, mtb = t === 'mtb';

  const R = [230, 420], F = [775, 420], B = [450, 438];
  const S = [398, 215 + d], H = [668, 208 + d * 0.8], L = [690, 285 + d * 0.3];
  const logo = DATA.logos[c.logo][1], paint = `url(#${id})`;

  const line = (a, b, w, s = paint, extra = '') => `<path d="M${a} L${b}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" fill="none" ${extra}/>`;
  const path = (p, s, w, f = 'none') => `<path d="${p}" stroke="${s}" stroke-width="${w}" fill="${f}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const circ = (p, r, s, w, f = 'none', extra = '') => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" stroke="${s}" stroke-width="${w}" fill="${f}" ${extra}/>`;
  const metal = 'style="stroke:var(--metal)"';
  const on = a => c.acc.includes(a);

  const stops = col[2] ? `<stop offset="0" stop-color="${col[1]}"/><stop offset="1" stop-color="${col[2]}"/>` : `<stop stop-color="${col[1]}"/>`;
  let s = `<svg class="bike" viewBox="0 0 1000 620" role="img" aria-label="${esc(m.name)}, ${esc(col[0])}">
  <defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="260" y1="180" x2="720" y2="450">${stops}</linearGradient></defs>
  <ellipse cx="500" cy="594" rx="430" ry="11" fill="#000" opacity=".18"/>`;

  const rim = c.wheels === 'deep' ? 34 : c.wheels === 'carbon' ? 20 : 9;
  const rimColor = c.wheels === 'alloy' ? '#9aa1ab' : '#23262c';
  [R, F].forEach(w => {
    const outer = 170, inner = outer - m.tire;
    s += circ(w, outer - m.tire / 2, 'var(--rubber)', m.tire);
    if (mtb) s += circ(w, outer + 2, 'var(--rubber)', 6, 'none', 'stroke-dasharray="7 8"');
    s += circ(w, inner - rim / 2, rimColor, rim);
    const n = c.wheels === 'alloy' ? 14 : 9;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      s += line(w, [w[0] + Math.cos(a) * (inner - rim), w[1] + Math.sin(a) * (inner - rim)], 1.6, '#000', metal);
    }
    s += circ(w, 14, '#555', 4, '#222');
  });

  if (on('fenders')) [R, F].forEach(w => s += path(`M${w[0] - 166},${w[1] - 86} A187 187 0 0 1 ${w[0] + (w === R ? 100 : 150)},${w[1] - (w === R ? 158 : 112)}`, '#2a2d33', 10));
  if (on('rack')) s += path(`M230,420 L215,228 M165,228 L350,228 L${S[0] + 6},${S[1] + 50} M230,420 L300,228`, '#3a3e45', 8);

  const aero = t === 'tri', e = t === 'eroad';
  s += line(B, R, 15) + line([S[0] + 8, S[1] + (mtb ? 70 : 30)], R, 12);
  s += line(B, S, aero ? 38 : mtb ? 27 : 22);
  s += line(mtb ? [S[0] + 16, S[1] + 56] : S, H, aero ? 26 : mtb ? 25 : 19);
  s += line(B, L, e ? 52 : aero ? 44 : mtb ? 36 : 30);
  s += line(H, L, aero ? 40 : 34);

  if (mtb) s += line(L, [733, 345], 26, '#2a2d33') + line([730, 338], F, 14, '#000', metal);
  else s += path(`M${L} Q740,375 ${F}`, paint, aero ? 24 : 16);

  const ang = Math.atan2(L[1] - B[1], L[0] - B[0]) * 180 / Math.PI;
  const mid = [(B[0] + L[0]) / 2, (B[1] + L[1]) / 2];
  s += `<text transform="translate(${mid}) rotate(${ang})" y="7" text-anchor="middle" font-family="Unbounded, sans-serif" font-weight="700" font-size="${e ? 25 : 21}" letter-spacing="5" fill="${logo}" stroke="${logo === '#ffffff' ? '#00000055' : 'none'}" stroke-width=".8">Luksii</text>`;

  s += path(`M230,398 L452,392 M230,441 L450,484`, '#4b5058', 4);
  s += circ(R, c.group === 'base' ? 25 : 30, '#6b717b', 7);
  if (e) s += `<rect x="418" y="405" width="84" height="66" rx="26" fill="#22252b"/>`;
  s += circ(B, 46, c.group === 'pro' ? '#c8a24a' : '#3a3f47', 9) + circ(B, 9, '#888', 5, '#222');
  s += line(B, [487, 505], 11, '#2a2d33');
  s += on('pedals') ? `<rect x="468" y="500" width="40" height="15" rx="5" fill="#c22a2a"/>` : `<rect x="470" y="502" width="36" height="10" rx="2" fill="#2a2d33"/>`;

  const saddle = { black: '#17191d', brown: '#8a5430', white: '#e9e9e6' }[c.saddle];
  const sy = S[1] - 48;
  s += line(S, [383, sy + 6], 11, '#000', metal);
  s += path(`M335,${sy - 4} Q370,${sy - 12} 390,${sy - 3} L432,${sy} Q436,${sy + 7} 420,${sy + 8} L372,${sy + 10} Q338,${sy + 10} 335,${sy - 4}Z`, '#0006', 1.5, saddle);

  const stem = [H[0] - 9, H[1] - 28];
  s += line(H, stem, 15, '#23262c');
  const [x, y] = stem;
  if (t === 'mtb') s += line(stem, [x + 38, y - 4], 13, '#23262c') + line([x + 38, y - 4], [x - 4, y - 22], 11, '#23262c') + line([x - 4, y - 22], [x - 28, y - 24], 16, '#111');
  else if (aero) s += path(`M${x},${y} L${x + 60},${y + 4} M${x},${y - 10} L${x + 70},${y - 14} q40,-2 48,-28`, '#23262c', 11);
  else s += path(`M${x},${y} L${x + 44},${y} C${x + 88},${y + 2} ${x + 80},${y + 68} ${x + 28},${y + 60}`, '#23262c', 12) + line([x + 45, y], [x + 62, y + 18], 15, '#111');

  if (on('bottle')) {
    const u = [L[0] - B[0], L[1] - B[1]];
    s += `<g transform="translate(${B[0] + u[0] * 0.42},${B[1] + u[1] * 0.42}) rotate(${ang})"><rect x="-34" y="-62" width="72" height="31" rx="10" fill="#e8ebef" stroke="#555" stroke-width="3"/><rect x="38" y="-53" width="12" height="13" fill="#333"/></g>`;
  }
  if (on('computer')) s += `<rect x="${x + 22}" y="${y - 26}" width="34" height="19" rx="4" fill="#111" stroke="#7ee0c0" stroke-width="3"/>`;
  if (on('bag')) s += `<path d="M336,${sy + 8} h44 l-6,34 q-26,6 -38,-8z" fill="#30343b"/>`;
  if (on('lights')) {
    s += `<rect x="${L[0] + 18}" y="${L[1] - 30}" width="30" height="20" rx="6" fill="#222"/><path d="M${L[0] + 48},${L[1] - 28} l90,-24 v66 l-90,-26z" fill="#ffe27a" opacity=".3"/>`;
    s += `<rect x="364" y="${S[1] + 14}" width="17" height="28" rx="5" fill="#e0312d"/>`;
  }
  return s + '</svg>';
}
