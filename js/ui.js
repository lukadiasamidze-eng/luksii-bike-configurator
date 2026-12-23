import { BikeConfig } from './models.js';
import { drawBike, money, esc } from './bikeSvg.js';

// jQuery-ს გამოყენებით ტოსტის ანიმაცია
export function showToast(msg) {
  const $t = $('#toast');
  $t.text(msg).stop(true, true).fadeIn(200).addClass('on');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => $t.fadeOut(300, () => $t.removeClass('on')), 2600);
}

export function renderCatalog(DATA, filter, searchQuery) {
  const cats = ['ყველა', ...new Set(DATA.models.map(m => m.cat))];
  $('#filters').html(cats.map(c => `<button class="chip" data-filter="${c}" aria-pressed="${c === filter}">${c}</button>`).join(''));

  const q = searchQuery.toLowerCase();
  const list = DATA.models.filter(m =>
    (filter === 'ყველა' || m.cat === filter) &&
    (m.name.toLowerCase().includes(q) || m.use.toLowerCase().includes(q))
  );

  $('#cards').html(list.length ? list.map((m, i) => {
    const preview = new BikeConfig(m.id);
    preview.tier = i % 2 ? 'chroma' : 'signature';
    preview.color = i % 2 ? 1 : [3, 2, 4][i % 3];
    preview.wheels = 'carbon';
    const desc = m.isElectric ? m.getSummary() : `${m.use}. ${m.weight} კგ, ${m.gears} გადაცემა.`;
    return `
      <article class="card">
        <div class="art">${drawBike(preview, DATA)}</div>
        <div class="body">
          <h3 class="name">${m.name}</h3>
          <p class="muted">${desc}</p>
          <div class="foot"><strong>${m.getFormattedPrice()}-დან</strong><button class="btn" data-build="${m.id}">აწყობა</button></div>
        </div>
      </article>`;
  }).join('') : '<p class="muted">მოდელი ვერ მოიძებნა.</p>');
}

const opt = (key, val, title, desc, price, active, disabled = false) => `
  <button class="opt" data-set="${key}" data-val="${val}" aria-pressed="${active}" ${disabled ? 'disabled' : ''}>
    <span>${title}<small>${desc}</small></span><em>${price}</em></button>`;
const plus = n => n ? '+' + money(n) : 'შედის';
const swatches = (key, list, active) => `<div class="swatches">${list.map((c, i) =>
  `<button class="sw" data-set="${key}" data-val="${i}" aria-pressed="${i === active}" aria-label="${c[0]}" title="${c[0]}" style="--c:${c[2] ? `linear-gradient(135deg,${c[1]},${c[2]})` : c[1]}"></button>`).join('')}</div>`;

export function renderBuilder(cfg, step, DATA) {
  const m = DATA.models.find(x => x.id === cfg.model) || DATA.models[0];
  const tier = DATA.tiers.find(x => x.id === cfg.tier) || DATA.tiers[0];

  $('#steps').html(DATA.steps.map(s => `<button role="tab" data-step="${s[0]}" aria-selected="${s[0] === step}">${s[1]}</button>`).join(''));

  let h = '';
  if (step === 'model') h = `<div class="group">${DATA.models.map(x => opt('model', x.id, x.name, x.use, money(x.price), x.id === cfg.model)).join('')}</div>`;
  if (step === 'size') h = `<div class="group">${DATA.sizes.map(x => opt('size', x.id, x.label, 'სიმაღლე: ' + x.height, 'შედის', x.id === cfg.size)).join('')}</div>`;
  if (step === 'paint') h = `
    <div class="group"><h3>საღებავის კოლექცია</h3>${DATA.tiers.map(x => opt('tier', x.id, x.name, x.desc, plus(x.price), x.id === cfg.tier)).join('')}</div>
    <div class="group"><h3>ჩარჩოს ფერი: ${tier.colors[cfg.color][0]}</h3>${swatches('color', tier.colors, cfg.color)}</div>
    <div class="group"><h3>ლოგოს ფერი: ${DATA.logos[cfg.logo][0]}</h3>${swatches('logo', DATA.logos, cfg.logo)}</div>
    <div class="group"><h3>ზედაპირი</h3>${DATA.finish.map(f => opt('finish', f[0], f[1], 'ლაქის ტიპი', plus(f[2]), f[0] === cfg.finish)).join('')}</div>`;
  if (step === 'parts') h = Object.entries(DATA.parts).map(([k, p]) =>
    `<div class="group"><h3>${p.title}</h3>${p.items.map(i => opt(k, i[0], i[1], i[2], plus(i[3]), cfg[k] === i[0])).join('')}</div>`).join('');
  if (step === 'acc') h = `<div class="group">${DATA.accessories.map(a => {
    const no = a.not && a.not.includes(m.type);
    return opt('acc', a.id, a.name, no ? 'ამ მოდელს არ ერგება' : (cfg.acc.includes(a.id) ? 'დამატებულია' : 'დასამატებლად დააჭირე'), '+' + money(a.price), cfg.acc.includes(a.id), no);
  }).join('')}</div>`;

  $('#options').html(h);
  $('#bTitle').html(`<span class="name">${m.name}</span>`);
  $('#bSub').text(`${m.use}, ზომა ${cfg.size}`);
  $('#bike').html(drawBike(cfg, DATA)).css('filter', cfg.finish === 'matte' ? 'saturate(.75) contrast(.92)' : 'saturate(1.15)');
  $('#total').text(money(cfg.getTotal(DATA)));
  $('#summary').html(cfg.getPriceLines(DATA).map(([k, v]) => `<div><dt>${k}</dt><dd>${v ? money(v) : 'შედის'}</dd></div>`).join(''));
}

export function renderCompare(DATA) {
  const a = DATA.models.find(x => x.id === $('#cmpA').val()) || DATA.models[0];
  const b = DATA.models.find(x => x.id === $('#cmpB').val()) || DATA.models[1];
  const rows = [['კატეგორია', 'cat'], ['დანიშნულება', 'use'], ['საწყისი ფასი', 'price', money, 'min'], ['წონა', 'weight', v => v + ' კგ', 'min'], ['გადაცემები', 'gears'], ['საბურავის მაქს. სიგანე', 'clearance'], ['ამორტიზატორის სვლა', 'travel'], ['გარბენი დატენვაზე', 'range']];
  const cell = (m, o, [, key, fmt, best]) => `<td class="${best && m[key] < o[key] ? 'best' : ''}">${m[key] === undefined ? '—' : fmt ? fmt(m[key]) : m[key]}</td>`;
  const head = m => `<td>${drawBike(new BikeConfig(m.id), DATA)}<h3 class="name">${m.name}</h3></td>`;

  $('#cmpTable').html(`<thead><tr><th></th>${head(a)}${head(b)}</tr></thead><tbody>
    ${rows.map(r => `<tr><th>${r[0]}</th>${cell(a, b, r)}${cell(b, a, r)}</tr>`).join('')}
    <tr><th></th>${[a, b].map(m => `<td><button class="btn" data-build="${m.id}">აწყობა</button></td>`).join('')}</tr></tbody>`);
}

export function renderSaved(saved, orders, DATA) {
  $('#savedCount').text(saved.length);
  $('#savedList').html(saved.length ? saved.map((s, i) => {
    const tmp = Object.assign(new BikeConfig(), s.cfg);
    const m = DATA.models.find(x => x.id === tmp.model) || DATA.models[0];
    return `
      <article class="card">
        <div class="art">${drawBike(tmp, DATA)}</div>
        <div class="body">
          <h3 class="name">${m.name}</h3>
          <p class="muted">ზომა ${esc(tmp.size)}, შენახულია ${esc(s.date)}</p>
          <div class="foot"><strong>${money(tmp.getTotal(DATA))}</strong>
            <span class="btns"><button class="btn ghost" data-del="${i}">წაშლა</button><button class="btn" data-open="${i}">გახსნა</button></span></div>
        </div>
      </article>`;
  }).join('') : '<p class="muted">ჯერ არაფერი გაქვს შენახული.</p>');

  $('#ordersBox').prop('hidden', !orders.length);
  $('#orders').html(orders.map(o => `<li>№${esc(o.no)}: ${esc(o.model)}, ${money(Number(o.total) || 0)}, ${esc(o.date)}</li>`).join(''));
}

export function validateOrderForm(name, phone, emailInput) {
  if (name.length < 3) return 'ჩაწერე სახელი და გვარი.';
  if (!/^(\+995)?5\d{8}$/.test(phone)) return 'ტელეფონი უნდა იწყებოდეს 5-ით და შედგებოდეს 9 ციფრისგან.';
  if (!emailInput.value || !emailInput.checkValidity()) return 'ჩაწერე სწორი ელფოსტა.';
  return '';
}
