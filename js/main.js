/* ============================================================
   CHANGZHOU LIFT TECHNOLOGY — Site Interactions
   ============================================================ */
(function () {
  'use strict';
  var C = window.SITE_CONFIG || {};

  /* ---------- Inject config values ---------- */
  // Brand name
  if (C.brandName) {
    document.querySelectorAll('[data-brand]').forEach(function (el) { el.textContent = C.brandName; });
    document.title = C.brandName + ' | Outdoor Camping Gear Manufacturer — Tents, Chairs & Heated Mattresses';
  }
  // Stats
  if (C.stats) {
    Object.keys(C.stats).forEach(function (k) {
      document.querySelectorAll('[data-stat="' + k + '"]').forEach(function (el) { el.textContent = C.stats[k]; });
    });
  }
  // Contact info
  var contactMap = { email: C.email, phone: C.phone, address: C.address };
  Object.keys(contactMap).forEach(function (k) {
    if (contactMap[k]) {
      document.querySelectorAll('[data-contact="' + k + '"]').forEach(function (el) {
        el.textContent = contactMap[k];
      });
    }
  });

  // Inquiry form action email
  if (C.inquiryEmail) {
    var form = document.getElementById('inquiryForm');
    if (form) form.action = 'https://formsubmit.co/' + C.inquiryEmail;
  }

  // WhatsApp links (hidden if empty)
  if (C.whatsapp !== undefined) {
    var waLinks = [document.getElementById('whatsappBtn'), document.getElementById('floatingWa')];
    if (C.whatsapp === '') {
      waLinks.forEach(function (el) { if (el) el.style.display = 'none'; });
    } else {
      waLinks.forEach(function (el) { if (el) el.href = 'https://wa.me/' + C.whatsapp; });
      // keep footer/contact phone text but make tel link use raw phone
    }
  }

  /* ---------- Header scroll state ---------- */
  var header = document.getElementById('header');
  function onScroll() {
    if (window.scrollY > 40) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById('menuToggle');
  var nav = document.getElementById('mainNav');
  toggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  nav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      nav.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  /* ---------- Video placeholder ---------- */
  // 替换为你的工厂视频：把 href 改成视频直链（如 MP4 或 YouTube 链接）
  var videoPlay = document.getElementById('videoPlay');
  if (videoPlay) {
    videoPlay.addEventListener('click', function (e) {
      if (videoPlay.getAttribute('href') === '#') {
        e.preventDefault();
        alert('Please add your factory video URL in js/config.js / index.html (videoPlay link).');
      }
    });
  }

  /* ---------- Inquiry form (FormSubmit AJAX) ---------- */
  if (form) {
    function showFormFallback() {
      var old = document.getElementById('formFallback');
      if (old) old.remove();
      var waHref = C.whatsapp ? 'https://wa.me/' + C.whatsapp : '';
      var mail = C.email || C.inquiryEmail || '';
      var box = document.createElement('div');
      box.id = 'formFallback';
      box.setAttribute('role', 'alert');
      box.style.cssText = 'margin-top:16px;padding:18px 20px;border:1px solid #e6d9c5;border-left:4px solid #e07a1f;border-radius:10px;background:#fff9f0;text-align:left;';
      box.innerHTML =
        '<strong style="display:block;font-family:var(--font-display);font-size:17px;color:#1c3b2e;margin-bottom:6px;">Unable to send right now</strong>' +
        '<p style="font-size:13px;line-height:1.6;color:#4a5b52;margin:0 0 14px;">Our online inquiry form is temporarily unavailable. Please contact us directly — we usually reply within 24 hours.</p>' +
        '<div style="display:flex;flex-wrap:wrap;gap:10px;">' +
        (waHref ? '<a href="' + waHref + '" target="_blank" rel="noopener" style="display:inline-block;padding:11px 20px;border-radius:6px;background:#25d366;color:#fff;font-size:14px;font-weight:700;text-decoration:none;">Chat on WhatsApp</a>' : '') +
        (mail ? '<a href="mailto:' + mail + '" style="display:inline-block;padding:11px 20px;border-radius:6px;border:1px solid #1c3b2e;color:#1c3b2e;font-size:14px;font-weight:700;text-decoration:none;">Email ' + mail + '</a>' : '') +
        '</div>';
      form.parentNode.insertBefore(box, form.nextSibling);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('button[type="submit"]');
      var original = btn.innerHTML;
      btn.disabled = true;
      btn.textContent = 'Sending...';
      var old = document.getElementById('formFallback');
      if (old) old.remove();

      var opts = {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      };
      var controller = null;
      var timer = null;
      if ('AbortController' in window) {
        controller = new AbortController();
        opts.signal = controller.signal;
        timer = setTimeout(function () { controller.abort(); }, 15000);
      }

      fetch(form.action, opts).then(function (res) {
        if (res.ok) {
          var prev = document.getElementById('formFallback');
          if (prev) prev.remove();
          form.style.display = 'none';
          var success = document.getElementById('formSuccess');
          if (success) success.hidden = false;
        } else {
          throw new Error('submit failed');
        }
      }).catch(function () {
        // Fallback: show in-page guidance instead of redirecting to a mail client
        showFormFallback();
      }).finally(function () {
        if (timer) clearTimeout(timer);
        btn.disabled = false;
        btn.innerHTML = original;
      });
    });
  }

  /* ---------- Inflatable model spec lightbox ---------- */
  var lightbox = document.getElementById('modelLightbox');
  if (lightbox) {
    var lbImg = document.getElementById('lightboxImg');
    var lbTitle = document.getElementById('lightboxTitle');
    document.querySelectorAll('.zone-card').forEach(function (card) {
      card.addEventListener('click', function () {
        lbTitle.textContent = card.getAttribute('data-title') || '';
        lbImg.src = card.getAttribute('data-full') || '';
        lbImg.alt = lbTitle.textContent;
        lightbox.hidden = false;
        document.body.classList.add('lightbox-open');
      });
    });
    lightbox.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', function () {
        lightbox.hidden = true;
        document.body.classList.remove('lightbox-open');
      });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !lightbox.hidden) {
        lightbox.hidden = true;
        document.body.classList.remove('lightbox-open');
      }
    });
  }

  /* ---------- Factory video (inline + sound modal) ---------- */
  var embedVideo = document.getElementById('factoryVideoEmbed');
  if (embedVideo) {
    embedVideo.muted = true;
    var ep = embedVideo.play();
    if (ep && typeof ep.catch === 'function') ep.catch(function () {});
  }
  var videoBtn = document.getElementById('videoPlay');
  var videoModal = document.getElementById('videoLightbox');
  var factoryVideo = document.getElementById('factoryVideo');
  if (videoBtn && videoModal && factoryVideo) {
    videoBtn.addEventListener('click', function () {
      if (embedVideo) embedVideo.pause();
      videoModal.hidden = false;
      document.body.classList.add('lightbox-open');
      var p = factoryVideo.play();
      if (p && typeof p.catch === 'function') p.catch(function () {});
    });
    function closeVideo() {
      factoryVideo.pause();
      videoModal.hidden = true;
      document.body.classList.remove('lightbox-open');
      if (embedVideo) {
        var rp = embedVideo.play();
        if (rp && typeof rp.catch === 'function') rp.catch(function () {});
      }
    }
    videoModal.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', closeVideo);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !videoModal.hidden) closeVideo();
    });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
