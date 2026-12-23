import { fetchBikeData } from './api.js';
import { BikeConfig } from './models.js';
import { savedStorage, ordersStorage } from './storage.js';
import { renderCatalog, renderBuilder, renderCompare, renderSaved, showToast, validateOrderForm } from './ui.js';
import { money } from './bikeSvg.js';

let DATA = null;
let cfg = new BikeConfig('mtkvari');
let step = 'model';
let filter = 'ყველა';
let searchQuery = '';
let saved = savedStorage.load().filter(s => s && s.cfg && Array.isArray(s.cfg.acc));
let orders = ordersStorage.load();

function route() {
  const view = ['catalog', 'build', 'compare', 'saved'].find(v => '#' + v === location.hash) || 'catalog';
  $('.view').prop('hidden', true);
  $(`#${view}`).prop('hidden', false).hide().fadeIn(200);
  $('nav a').each(function () {
    this.hash === '#' + view ? $(this).attr('aria-current', 'page') : $(this).removeAttr('aria-current');
  });
  window.scrollTo(0, 0);
}
const go = view => location.hash === '#' + view ? route() : (location.hash = view);

function setOption(key, val) {
  if (key === 'acc') cfg.acc = cfg.acc.includes(val) ? cfg.acc.filter(a => a !== val) : [...cfg.acc, val];
  else if (key === 'color' || key === 'logo') cfg[key] = Number(val);
  else cfg[key] = val;

  if (key === 'tier') cfg.color = 0;
  if (key === 'model') {
    const type = DATA.models.find(x => x.id === val).type;
    cfg.acc = cfg.acc.filter(a => !(DATA.accessories.find(x => x.id === a).not || []).includes(type));
  }
  renderBuilder(cfg, step, DATA);
}

async function init() {
  try {
    DATA = await fetchBikeData();

    // Select2 jQuery Plugin ინიციალიზაცია შედარების ველებზე
    const options = DATA.models.map(m => `<option value="${m.id}">${m.name}</option>`).join('');
    $('#cmpA, #cmpB').html(options).select2({ width: '100%' });
    $('#cmpA').val('mtkvari').trigger('change.select2');
    $('#cmpB').val('vardzia').trigger('change.select2');

    // Events
    $(document).on('click', 'button', function () {
      const d = this.dataset;
      if (d.filter) { filter = d.filter; renderCatalog(DATA, filter, searchQuery); }
      else if (d.build) { cfg = new BikeConfig(d.build); step = 'size'; renderBuilder(cfg, step, DATA); go('build'); }
      else if (d.step) { step = d.step; renderBuilder(cfg, step, DATA); }
      else if (d.set) { setOption(d.set, d.val); }
      else if (d.open) { cfg = Object.assign(new BikeConfig(), structuredClone(saved[d.open].cfg)); step = 'model'; renderBuilder(cfg, step, DATA); go('build'); }
      else if (d.del) { saved.splice(Number(d.del), 1); savedStorage.save(saved); renderSaved(saved, orders, DATA); }
    });

    $('#searchInput').on('input', function () {
      searchQuery = $(this).val();
      renderCatalog(DATA, filter, searchQuery);
    });

    $('#cmpA, #cmpB').on('change', () => renderCompare(DATA));

    $('#saveBtn').on('click', () => {
      saved.unshift({ cfg: structuredClone(cfg), date: new Date().toLocaleDateString('ka-GE') });
      const ok = savedStorage.save(saved);
      renderSaved(saved, orders, DATA);
      showToast(ok ? 'კონფიგურაცია შენახულია' : 'ბრაუზერი შენახვას ბლოკავს');
    });

    $('#orderBtn').on('click', () => {
      const m = DATA.models.find(x => x.id === cfg.model);
      $('#orderInfo').text(`${m.name}, ზომა ${cfg.size}: ${money(cfg.getTotal(DATA))}`);
      $('#formError').text('');
      document.getElementById('orderDialog').showModal();
    });

    $('#cancelOrder').on('click', () => document.getElementById('orderDialog').close());

    $('#orderForm').on('submit', function (ev) {
      ev.preventDefault();
      const name = $('#fName').val().trim();
      const phone = $('#fPhone').val().replace(/[\s()-]/g, '');
      const emailEl = document.getElementById('fEmail');
      const err = validateOrderForm(name, phone, emailEl);

      $('#formError').text(err);
      if (err) return;

      const no = String(Date.now()).slice(-6);
      const m = DATA.models.find(x => x.id === cfg.model);
      orders.unshift({ no, model: m.name, total: cfg.getTotal(DATA), date: new Date().toLocaleDateString('ka-GE') });
      ordersStorage.save(orders);
      document.getElementById('orderDialog').close();
      this.reset();
      renderSaved(saved, orders, DATA);
      showToast(`შეკვეთა №${no} მიღებულია`);
    });

    $(window).on('hashchange', route);

    renderCatalog(DATA, filter, searchQuery);
    renderBuilder(cfg, step, DATA);
    renderCompare(DATA);
    renderSaved(saved, orders, DATA);
    route();
  } catch (err) {
    $('#globalError').text('ვერ მოხერხდა მონაცემების ჩატვირთვა. გთხოვთ გაუშვათ საიტი ლოკალური სერვერით (მაგ. Live Server).').prop('hidden', false);
  }
}

$(init);
