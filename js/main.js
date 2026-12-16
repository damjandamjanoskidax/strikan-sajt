// ALU i PVC Strikan · mobile menu and photo lightbox. No dependencies, no inline handlers (CSP-safe).
(function () {
  'use strict';

  // Mobile menu
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.nav-toggle');
  if (header && toggle) {
    var setOpen = function (open) {
      if (open) header.setAttribute('data-open', '');
      else header.removeAttribute('data-open');
      toggle.setAttribute('aria-expanded', String(open));
      document.documentElement.classList.toggle('menu-open', open);
    };
    toggle.addEventListener('click', function () {
      setOpen(!header.hasAttribute('data-open'));
    });
    // a tap anywhere outside the header (the dimmed page) closes the menu
    document.addEventListener('click', function (e) {
      if (header.hasAttribute('data-open') && !header.contains(e.target)) setOpen(false);
    });
    header.querySelectorAll('.nav a').forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.hasAttribute('data-open')) { setOpen(false); toggle.focus(); }
    });
  }

  // Lightbox (links keep working as plain image links if this does not run)
  var dlg = document.getElementById('lightbox');
  var links = Array.prototype.slice.call(document.querySelectorAll('a[data-lightbox]'));
  if (!dlg || typeof dlg.showModal !== 'function' || !links.length) return;

  var img = dlg.querySelector('.lb-img');
  var cap = dlg.querySelector('.lb-cap');
  var idx = 0;

  function show(i) {
    idx = (i + links.length) % links.length;
    var a = links[idx];
    var thumb = a.querySelector('img');
    img.src = a.getAttribute('href');
    img.alt = thumb ? thumb.alt : '';
    cap.textContent = a.getAttribute('data-caption') || '';
    // warm up the neighbours
    [idx - 1, idx + 1].forEach(function (n) {
      var pre = new Image();
      pre.src = links[(n + links.length) % links.length].getAttribute('href');
    });
  }

  links.forEach(function (a, i) {
    a.addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
      e.preventDefault();
      show(i);
      dlg.showModal();
    });
  });

  dlg.querySelector('.lb-prev').addEventListener('click', function () { show(idx - 1); });
  dlg.querySelector('.lb-next').addEventListener('click', function () { show(idx + 1); });
  dlg.querySelector('.lb-close').addEventListener('click', function () { dlg.close(); });

  dlg.addEventListener('click', function (e) {
    if (e.target === dlg || e.target.classList.contains('lb-figure')) dlg.close();
  });
  dlg.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); show(idx + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx - 1); }
  });
  dlg.addEventListener('close', function () {
    img.removeAttribute('src');
    links[idx].focus({ preventScroll: true });
  });

  // swipe on touch screens
  var x0 = null;
  dlg.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  dlg.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) show(dx < 0 ? idx + 1 : idx - 1);
    x0 = null;
  }, { passive: true });
})();
