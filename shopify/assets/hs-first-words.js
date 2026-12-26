/* The homepage's first screen with the dog's words first (Krish, 26 Dec 2026). Loaded by sections/hs-journey.liquid
   only while its words_first setting is on; it does nothing unless <html> carries hsj-first.
   A line in the dog's voice is there from the first paint. Three taps (who it is for, where the dog rules the house,
   how it should feel) change it, one question at a time, and then the button opens the photo step. The lines, the
   icons and the answers belong to hs-journey.js (window.HSJFirst): no model call, no second copy of the words, and
   the steps already answered here are not asked again.
   Nothing on the page changes size while the words or the question change: the card holds the tallest line and the
   question box the tallest question, measured at this width. */
(function () {
  'use strict';
  var html = document.documentElement;
  if (window.__hsFirstWords || !html.classList.contains('hsj-first')) return;
  window.__hsFirstWords = true;

  var TO = { self: 'to you', partner: 'to your partner', mom: 'to your mom', dad: 'to your dad', kid: 'to your kid', friend: 'to your friend' };
  var TONES = [['sentimental', 'Sentimental'], ['warm', 'Warm'], ['hilarious', 'Hilarious'], ['over_the_top', 'Roast']];
  var box, card, ask, hook, step = 0, tapped = 0, width = 0;

  function api() { return window.HSJFirst; }
  function questions(who) {
    var me = !who || who === 'self';
    return [
      { k: 'who', q: 'Who is it for?', o: [['self', 'Me'], ['partner', 'My partner'], ['mom', 'Mom'], ['dad', 'Dad'], ['kid', 'Our kid'], ['friend', 'A friend']] },
      { k: 'spot', q: 'Where does your dog rule the house?', o: [['feet', me ? 'On your feet' : 'On their feet'], ['bed', me ? 'Your side of the bed' : 'Their side of the bed'], ['couch', 'The couch'], ['anywhere', me ? 'Wherever you are' : 'Wherever they are']] },
      { k: 'tone', q: 'How should it feel?', o: TONES }
    ];
  }
  function draw(at, a) {
    var g = questions(a.who)[at];
    var back = '<button type="button" class="hsj-fw__back" data-fw-back aria-label="Back to the last question"' + (at ? '' : ' hidden') + '>' + api().icons.back + '</button>';
    if (!g) return '<div class="hsj-fw__top">' + back + '<h2 class="hsj-fw__q" tabindex="-1">Now add one photo.</h2></div><p class="hsj-fw__done">See your dog painted, free, before you buy.</p><button type="button" class="hsj-link" data-fw-again>Change the words</button>';
    return '<div class="hsj-fw__top">' + back + '<h2 class="hsj-fw__q" tabindex="-1">' + g.q + '</h2><span class="hsj-fw__count">' + (at + 1) + ' of 3</span></div>' +
      '<div class="hsj-chips" role="group" aria-label="' + g.q + '">' + g.o.map(function (o) {
        var on = a[g.k] === o[0];
        return '<button type="button" class="hsj-chip' + (on ? ' is-on' : '') + (g.k === 'tone' ? ' hsj-tone--' + o[0] : '') + '" aria-pressed="' + on + '" data-fw-k="' + g.k + '" data-fw-v="' + o[0] + '">' + (g.k === 'tone' ? api().icons[o[0]] : '') + o[1] + '</button>';
      }).join('') + '</div>';
  }
  function show(focus) {
    ask.innerHTML = draw(step, api().answers());
    if (focus) { var h = ask.querySelector('.hsj-fw__q'); if (h) h.focus({ preventScroll: true }); }
  }
  function say(move) {
    var a = api().answers(), line = box.querySelector('[data-fw-line]'), t = api().line();
    box.querySelector('[data-fw-to]').textContent = 'From your dog' + (a.who ? ', ' + TO[a.who] : '');
    if (line.textContent === t) return;
    line.textContent = t;
    if (move) { line.classList.remove('is-fresh'); void line.offsetWidth; line.classList.add('is-fresh'); }
  }
  /* the sizes that never change: the tallest line, the tallest question, and on a phone the picture that fills what is
     left above the pinned button. Measured again only when the width changes, so a phone's address bar sliding away
     never moves the page. */
  function fit() {
    var probe = box.querySelector('[data-fw-size]'), best = '', max = 0;
    api().every().forEach(function (t) { probe.textContent = t; var h = probe.getBoundingClientRect().height; if (h > max) { max = h; best = t; } });
    probe.textContent = best;
    var a = api().answers(), tall = 0, held = ask.contains(document.activeElement);
    ask.style.minHeight = '0';
    ['self', 'partner'].forEach(function (who) { for (var i = 0; i < 4; i++) { ask.innerHTML = draw(i, { who: who, spot: a.spot, tone: a.tone }); tall = Math.max(tall, ask.getBoundingClientRect().height); } });
    ask.style.minHeight = Math.ceil(tall) + 'px';
    show(held); // someone on a keyboard keeps their place
    var dock = hook.querySelector('.hsj-dock--pin'), pinned = dock && window.getComputedStyle(dock).position === 'fixed';
    if (window.innerWidth < 900) {
      // the header is laid over the section's top padding, so the picture starts where the hook does
      var top = hook.getBoundingClientRect().top + window.scrollY, room = window.innerHeight - top - (pinned ? dock.offsetHeight : 0) - box.offsetHeight;
      hook.style.setProperty('--fw-pic', Math.round(Math.max(pinned ? 104 : 132, Math.min(room, 760))) + 'px');
    } else hook.style.removeProperty('--fw-pic');
  }
  function firstOpen() { var a = api().answers(); return !a.who ? 0 : !a.spot ? 1 : !a.tone ? 2 : 3; }

  function init() {
    box = document.querySelector('[data-fw]');
    if (!box || !api() || !api().line) return;
    card = box.querySelector('.hsj-fw__card'); ask = box.querySelector('[data-fw-ask]'); hook = box.closest('.hsj-hook');
    step = firstOpen(); say(false); fit(); width = window.innerWidth;
    // back from a step: the store header returns a moment later (hs-journey.js clearHeader), so the room is measured then too
    api().draw = function () { if (hook.hidden) return; step = firstOpen(); say(false); fit(); window.requestAnimationFrame(function () { window.requestAnimationFrame(function () { if (!hook.hidden) fit(); }); }); };
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-fw-back')) { step = Math.max(0, step - 1); show(true); return; }
      if (b.hasAttribute('data-fw-again')) { step = 0; show(true); return; }
      // a double tap answers one question, never the next (Krish, 5 Nov)
      if (Date.now() - tapped < 360) return;
      tapped = Date.now();
      api().tell(b.getAttribute('data-fw-k'), b.getAttribute('data-fw-v'));
      ask.querySelectorAll('.hsj-chip').forEach(function (c) { var on = c === b; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', String(on)); });
      say(true);
      var from = step;
      setTimeout(function () { if (step !== from) return; step = from + 1; show(true); }, 240);
    });
    window.addEventListener('resize', function () { if (window.innerWidth === width) return; width = window.innerWidth; fit(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    window.addEventListener('load', fit);
  }
  // hs-journey.js is deferred ahead of this file and starts at once, so its half is already there
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
