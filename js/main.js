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

  // Inquiry form (WhatsApp handoff)
  var form = document.getElementById('inquiryForm');
  var waInquiryLink = document.getElementById('waInquiryLink');
  var mailInquiryLink = document.getElementById('mailInquiryLink');
  if (C.whatsapp) {
    if (waInquiryLink) waInquiryLink.href = 'https://wa.me/' + C.whatsapp;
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

  /* ---------- Inquiry form (WhatsApp handoff, no third-party relay) ---------- */
  if (form) {
    function fieldVal(id) {
      var el = document.getElementById(id);
      return el ? String(el.value || '').trim() : '';
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = fieldVal('name');
      var email = fieldVal('email');
      var product = fieldVal('product');
      var qty = fieldVal('qty');
      var message = fieldVal('message');

      var lines = [
        'Hello CHANGZHOU LIFT TECHNOLOGY,',
        '',
        'I would like to send an inquiry from your website:',
        'Name: ' + (name || '-'),
        'Email: ' + (email || '-'),
        'Interested Product: ' + (product || '-'),
        'Estimated Quantity: ' + (qty || '-'),
        '',
        'Message:',
        message || '-'
      ];
      var text = lines.join('\n');
      var waNum = C.whatsapp || '';
      var mail = C.email || C.inquiryEmail || '';

      var waUrl = waNum ? 'https://wa.me/' + waNum + '?text=' + encodeURIComponent(text) : '';
      var mailUrl = mail ? 'mailto:' + mail + '?subject=' + encodeURIComponent('Website Inquiry - ' + (name || 'Customer')) + '&body=' + encodeURIComponent(text) : '';

      if (waInquiryLink) {
        if (waUrl) { waInquiryLink.href = waUrl; waInquiryLink.hidden = false; }
        else waInquiryLink.hidden = true;
      }
      if (mailInquiryLink) {
        if (mailUrl) { mailInquiryLink.href = mailUrl; mailInquiryLink.hidden = false; }
        else mailInquiryLink.hidden = true;
      }
      var success = document.getElementById('formSuccess');
      if (success) success.hidden = false;
      if (waUrl) window.open(waUrl, '_blank', 'noopener');
      else if (mailUrl) window.location.href = mailUrl;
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
