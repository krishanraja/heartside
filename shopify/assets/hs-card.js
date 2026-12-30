/* The card from the dog (sections/hs-card.liquid): draws the card from d, base64url JSON
   {img, note, dog, to}. Only Teeinblue's or Shopify's CDN may supply the picture. With ?panel= it draws
   that one print panel and sets data-hsc-ready once the picture and fonts are in, for the renderer. */
(function () {
  'use strict';
  var root = document.documentElement, body = document.body;
  var q = new URLSearchParams(location.search);
  var data = null;
  try {
    var raw = (q.get('d') || '').replace(/-/g, '+').replace(/_/g, '/');
    data = JSON.parse(decodeURIComponent(escape(atob(raw))));
  } catch (e) { data = null; }
  var okImg = data && /^https:\/\/(cdn\.teeinblue\.com|cdn\.shopify\.com)\//.test(String(data.img || ''));
  var note = data && String(data.note || '').slice(0, 500).trim();
  if (!okImg || !note) {
    document.querySelector('[data-hsc]').hidden = true;
    document.querySelector('[data-hsc-missing]').hidden = false;
    return;
  }
  var dog = String(data.dog || '').slice(0, 40).trim();
  var to = String(data.to || '').slice(0, 40).trim();
  var img = document.querySelector('[data-hsc-img]');
  img.alt = dog ? 'A painting of ' + dog : 'A painting of the dog';
  // a wide painting (the mug's wrap) sits in a wider mount, so the dog is not cropped to a sliver
  var fit = function () { if (img.naturalWidth && img.naturalWidth > img.naturalHeight * 1.25) root.classList.add('hsc--wide'); };
  img.addEventListener('load', fit);
  img.src = data.img;
  // the note opens with a gold initial when its first word starts with two letters ("I'm" keeps no initial)
  var drop = /^\p{L}\p{L}/u.test(note) ? note.charAt(0) : '';
  document.querySelector('[data-hsc-drop]').textContent = drop;
  document.querySelector('[data-hsc-note]').textContent = note.slice(drop.length);
  document.querySelector('[data-hsc-to]').textContent = to ? 'For ' + to : '';
  // the page says whether it is the Christmas season (sections/hs-card.liquid); the rest of the year only the year shows
  var cap = document.querySelector('[data-hsc-cap]');
  cap.textContent = (dog ? dog + ' \u00b7 ' : '') + (cap.hasAttribute('data-hsc-christmas') ? 'Christmas ' : '') + new Date().getFullYear();
  document.querySelector('[data-hsc-sign]').textContent = dog ? 'Love, ' + dog : 'Love';
  document.querySelector('[data-hsc-from]').textContent = dog ? 'From ' + dog : '';
  var panel = q.get('panel');
  if (panel) {
    root.classList.add('hsc--print'); body.classList.add('hsc--print');
    // the renderer prints each panel on a page 2.5 times the card's size, which its 120 dpi image step
    // turns into Printful's 300 dpi file (1245 x 1845); the panel fills whatever page it is given
    var page = document.createElement('style');
    page.textContent = '@page { size: 10.375in 15.375in; margin: 0; }';
    document.head.appendChild(page);
    var el = document.querySelector('[data-panel="' + panel + '"]');
    if (el) el.classList.add('is-on');
    var fonts = document.fonts ? document.fonts.ready : Promise.resolve();
    var pic = panel === 'front' ? (img.complete ? Promise.resolve(fit()) : new Promise(function (r) { img.addEventListener('load', r); img.addEventListener('error', r); })) : Promise.resolve();
    Promise.all([fonts, pic]).then(function () { root.setAttribute('data-hsc-ready', '1'); });
    return;
  }
  body.classList.add('is-front');
  var actions = document.querySelector('[data-hsc-actions]');
  actions.hidden = false;
  var open = document.querySelector('[data-hsc-open]');
  open.addEventListener('click', function () {
    var isOpen = body.classList.toggle('is-open');
    body.classList.toggle('is-front', !isOpen);
    open.textContent = isOpen ? 'See the front' : 'Open the card';
  });
  document.querySelector('[data-hsc-print]').addEventListener('click', function () {
    body.classList.add('is-front', 'is-open');
    // the buyer's print is one card-sized page per panel
    if (!document.querySelector('style[data-hsc-page]')) {
      var page = document.createElement('style');
      page.setAttribute('data-hsc-page', '');
      page.textContent = '@page { size: 4.15in 6.15in; margin: 0; }';
      document.head.appendChild(page);
    }
    window.print();
  });
})();
