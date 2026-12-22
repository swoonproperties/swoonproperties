// ---------- Mobile nav ----------
document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('nav.links');
  if (toggle && nav) {
    toggle.addEventListener('click', () => {
      nav.classList.toggle('open');
      toggle.textContent = nav.classList.contains('open') ? '✕' : '☰';
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.textContent = '☰';
    }));
  }

  renderListingGrids();
  renderProjectDetail();
  initCalculator();
  initListingFilters();
  initContactForm();
  initProjectGate();
  initHeroPhotoScroll();
});

// Escape text before putting it into the page.
function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

// Turn any normal YouTube link into an embeddable video address.
function youtubeEmbed(url) {
  if (!url) return '';
  const m = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/))([A-Za-z0-9_-]{11})/);
  return m ? 'https://www.youtube-nocookie.com/embed/' + m[1] : '';
}

// Builds the picture + video slider for a project page. Photos come first,
// then the YouTube video (or a "coming soon" slide if there's no video yet).
function galleryHtml(item, video) {
  // Order: video first (uploaded MP4, then YouTube), then photos.
  // Videos start playing muted when the page opens (browsers only allow
  // muted autoplay); visitors tap the speaker icon for sound.
  const photos = (item.photos || []).filter(Boolean);
  const slides = [], thumbs = [];
  const vthumb = (bg, label) =>
    `<button type="button" class="gallery-dot gallery-thumb is-video-thumb" aria-label="Video"${bg ? ` style="background-image:url('${esc(bg)}')"` : ''}><span class="thumb-play" aria-hidden="true">▶</span><span class="thumb-label">${label}</span></button>`;
  const file = item.videoFile || '';
  const poster = item.videoPoster || '';
  if (file) {
    slides.push(`<div class="gallery-slide is-video is-file">${poster ? `<img class="gallery-bg" src="${esc(poster)}" alt="" aria-hidden="true">` : ''}<video class="gallery-video" src="${esc(file)}"${poster ? ` poster="${esc(poster)}"` : ''} controls playsinline muted ${slides.length ? 'preload="none"' : 'autoplay preload="auto"'} title="Video — ${esc(item.name)}"></video></div>`);
    thumbs.push(vthumb(poster, 'Video'));
  }
  const ytId = video ? video.split('/embed/')[1] : '';
  if (video) {
    const first = !slides.length;
    const src = video + '?enablejsapi=1&playsinline=1&rel=0' + (first ? '&autoplay=1&mute=1' : '');
    slides.push(`<div class="gallery-slide is-video"><iframe class="gallery-yt" src="${src}" title="YouTube video — ${esc(item.name)}"${first ? '' : ' loading="lazy"'} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`);
    thumbs.push(vthumb(`https://i.ytimg.com/vi/${ytId}/mqdefault.jpg`, file ? 'YouTube' : 'Video'));
  }
  photos.forEach((src, i) => {
    const lazy = (i || slides.length) ? 'loading="lazy"' : '';
    slides.push(`<div class="gallery-slide"><img class="gallery-bg" src="${esc(src)}" alt="" aria-hidden="true" ${lazy}><img class="gallery-img" src="${esc(src)}" alt="${esc(item.name)} — photo ${i + 1}" ${lazy}></div>`);
    thumbs.push(`<button type="button" class="gallery-dot gallery-thumb" aria-label="Photo ${i + 1}"><img src="${esc(src)}" alt="" loading="lazy"></button>`);
  });
  if (!file && !video) {
    slides.push(`<div class="gallery-slide is-video project-video-soon"><div><svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" stroke-width="2"/><path d="M19 15l14 9-14 9z" fill="currentColor"/></svg><p class="soon-title">YouTube video coming soon</p><p class="soon-sub">Stay tuned — or get the full details now on WhatsApp.</p></div></div>`);
    thumbs.push(vthumb('', 'Soon'));
  }
  if (thumbs[0]) thumbs[0] = thumbs[0].replace('gallery-thumb', 'gallery-thumb is-active');
  const many = slides.length > 1;
  return `
    <div class="gallery" aria-roledescription="carousel" aria-label="${esc(item.name)} photos and video">
      <div class="gallery-viewport">
        <div class="gallery-track">${slides.join('')}</div>
        ${many ? `
          <button type="button" class="gallery-arrow prev" aria-label="Previous">‹</button>
          <button type="button" class="gallery-arrow next" aria-label="Next">›</button>` : ''}
      </div>
      ${many ? `<div class="gallery-thumbs">${thumbs.join('')}</div>` : ''}
    </div>`;
}

// Makes the project gallery slide: arrows, dots, swipe, and auto-play
// through the photos every 5 seconds. Auto-play stops on the video slide.
function initGallery() {
  const g = document.querySelector('.gallery');
  if (!g) return;
  const track = g.querySelector('.gallery-track');
  const slides = g.querySelectorAll('.gallery-slide');
  const dots = g.querySelectorAll('.gallery-dot');
  if (slides.length < 2) return;
  let i = 0, timer = null, userStopped = false;
  const last = slides.length - 1;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function go(n) {
    i = (n + slides.length) % slides.length;
    track.style.transform = `translateX(-${i * 100}%)`;
    dots.forEach((d, j) => d.classList.toggle('is-active', j === i));
    const strip = g.querySelector('.gallery-thumbs');
    if (strip && dots[i]) strip.scrollTo({ left: dots[i].offsetLeft - strip.clientWidth / 2 + dots[i].clientWidth / 2, behavior: 'smooth' });
    slides.forEach((s, j) => s.setAttribute('aria-hidden', j !== i));
    g.querySelectorAll('video').forEach(v => { if (!slides[i].contains(v)) v.pause(); });
    g.querySelectorAll('.gallery-yt').forEach(f => {
      if (!slides[i].contains(f) && f.contentWindow) f.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
    });
    if (isVideo(i)) stop();
  }
  // Never auto-slide away from a video slide
  function isVideo(n) { return slides[n] && slides[n].classList.contains('is-video') && !slides[n].classList.contains('project-video-soon'); }
  function start() {
    stop();
    if (userStopped || reduce || isVideo(i) || (i === last && !isVideo(0))) return;
    timer = setInterval(() => go(i + 1), 5000);
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function manual(n) { go(n); userStopped = true; stop(); }

  g.querySelector('.prev').addEventListener('click', () => manual(i - 1));
  g.querySelector('.next').addEventListener('click', () => manual(i + 1));
  dots.forEach((d, j) => d.addEventListener('click', () => manual(j)));
  g.addEventListener('mouseenter', stop);
  g.addEventListener('mouseleave', start);

  let x0 = null;
  track.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) manual(i + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  g.setAttribute('tabindex', '0');
  g.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') manual(i - 1);
    if (e.key === 'ArrowRight') manual(i + 1);
  });

  // When the uploaded video finishes, move on to the photos and auto-slide them
  g.querySelectorAll('video').forEach(v => {
    v.addEventListener('play', stop);
    v.addEventListener('ended', () => { if (!userStopped && isVideo(i)) { go(i + 1); start(); } });
  });
  go(0);
  start();
}

// ---------- Single project page (project.html?id=...) ----------
function renderProjectDetail() {
  const box = document.getElementById('project-detail');
  if (!box || typeof PROJECT_LISTINGS === 'undefined') return;
  const id = new URLSearchParams(location.search).get('id');
  const item = PROJECT_LISTINGS.find(p => p.id === id);
  if (!item) {
    box.innerHTML = '<p class="lede">Sorry, this project could not be found.</p><a href="listings-project.html" class="btn btn-primary" style="margin-top:20px;">See All Projects</a>';
    return;
  }
  document.title = item.name + ' — Swoon Properties';
  const typeLabel = item.propertyType || (item.type === 'landed' ? 'Landed' : 'Condo / Apartment');
  document.getElementById('project-eyebrow').textContent = item.tag + ' · ' + typeLabel;
  document.getElementById('project-name').textContent = item.name;
  document.getElementById('project-loc').textContent = item.location;

  const facts = [
    ['Price range', item.priceRange],
    ['Tenure', item.tenure],
    ['Build-up', item.buildUp],
    ['Expected completion', item.completion],
    ['Land area', item.landArea]
  ].filter(f => f[1] !== '' && f[1] != null);
  const layouts = (item.layouts || []).filter(Boolean);

  const video = youtubeEmbed(item.youtube);
  const adv = (item.advantages || []).filter(Boolean);
  const vr = /^https?:\/\//i.test(item.vrTour || '') ? item.vrTour : '';
  // Rule: show the VR tour if the project has one; only if there is no VR
  // tour, show the Google Map instead. Never both.
  const map = vr ? '' : (item.mapLocation || '').trim();

  box.innerHTML = `
    <div class="project-layout">
      <div class="pl-gallery">${galleryHtml(item, video)}</div>
      <aside class="pl-side">
        <h2 class="project-h">Key details</h2>
        <dl class="project-facts">
          ${facts.map(f => `<div><dt>${f[0]}</dt><dd>${esc(f[1])}</dd></div>`).join('')}
          ${layouts.length ? `<div><dt>Bedrooms &amp; bathrooms</dt><dd>${layouts.map(l => `<span class="layout-line">${esc(l)}</span>`).join('')}</dd></div>` : ''}
        </dl>
        <div class="project-cta-box">
          <h3>Want the full details?</h3>
          <p>Unit layouts, latest prices, promotions and booking details — I'll send them to you on WhatsApp.</p>
          <button type="button" class="btn btn-primary gate-open-btn" data-project="${esc(item.name)} (${esc(item.location)})">Get Full Details</button>
        </div>
      </aside>
      ${adv.length ? `<div class="pl-why"><h2 class="project-h">Property highlights</h2><ul class="project-adv">${adv.map(a => `<li>${esc(a)}</li>`).join('')}</ul></div>` : ''}
      ${vr || map ? `
      <div class="pl-vr${vr && map ? ' has-two' : ''}">
        ${vr ? `<div>
          <h2 class="project-h">360° virtual tour</h2>
          <div class="vr-frame"><iframe src="${esc(vr)}" title="360° virtual tour — ${esc(item.name)}" loading="lazy" sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-presentation" allow="fullscreen; accelerometer; gyroscope; xr-spatial-tracking" allowfullscreen referrerpolicy="no-referrer"></iframe></div>
          <p class="vr-note">Drag to look around. <button type="button" class="vr-link vr-fullscreen">View full screen <span aria-hidden="true">⤢</span></button></p>
        </div>` : ''}
        ${map ? `<div>
          <h2 class="project-h">Location</h2>
          <div class="vr-frame"><iframe src="https://www.google.com/maps?q=${encodeURIComponent(map)}&output=embed" title="Map — ${esc(item.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div>
          <p class="vr-note">Drag and zoom to explore the area. <a class="vr-link" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(map)}" target="_blank" rel="noopener">Open in Google Maps <span aria-hidden="true">↗</span></a></p>
        </div>` : ''}
      </div>` : ''}
    </div>`;
  initGallery();
  // Full screen keeps visitors on this site (no link to the developer's page).
  const fsBtn = box.querySelector('.vr-fullscreen');
  if (fsBtn) {
    const frame = box.querySelector('.pl-vr .vr-frame');
    const canFs = frame.requestFullscreen || frame.webkitRequestFullscreen;
    if (!canFs) fsBtn.hidden = true;
    fsBtn.addEventListener('click', () => {
      (frame.requestFullscreen || frame.webkitRequestFullscreen).call(frame);
    });
  }
}

// ---------- New Project listing grids (homepage preview + full page) ----------
// Both grids render from the shared PROJECT_LISTINGS array in
// js/projects-data.js, so editing a listing there updates both places.
function renderListingGrids() {
  if (typeof PROJECT_LISTINGS === 'undefined') return;

  function cardHtml(item) {
    const typeLabel = esc(item.propertyType || (item.type === 'landed' ? 'Landed' : 'Condo / Apartment'));
    const yt = youtubeEmbed(item.youtube).split('/embed/')[1];
    const cover = (item.photos || [])[0] || (yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : '');
    return `
      <a class="listing-card" data-type="${esc(item.type)}" href="project.html?id=${encodeURIComponent(item.id)}">
        <div class="listing-photo"${cover ? ` style="background-image:url('${esc(cover)}'),linear-gradient(135deg,var(--parchment-dim),var(--line))"` : ''}><span class="listing-tag">${esc(item.tag)}</span></div>
        <div class="listing-body">
          <div class="listing-type">${typeLabel}</div>
          <div class="listing-name">${esc(item.name)}</div>
          <div class="listing-loc">${esc(item.location)}</div>
          ${item.priceRange || item.completion ? `<dl class="listing-facts">
            ${item.priceRange ? `<div><dt>Price range</dt><dd>${esc(item.priceRange)}</dd></div>` : ''}
            ${item.completion ? `<div><dt>Expected completion</dt><dd>${esc(item.completion)}</dd></div>` : ''}
          </dl>` : ''}
          <span class="btn btn-primary listing-cta">View Project</span>
        </div>
      </a>`;
  }

  // Homepage: compact "Featured Projects" cards
  function homeCardHtml(item) {
    const yt = youtubeEmbed(item.youtube).split('/embed/')[1];
    const cover = (item.photos || [])[0] || item.videoPoster || (yt ? `https://i.ytimg.com/vi/${yt}/hqdefault.jpg` : '');
    return `
      <a class="home-card" href="project.html?id=${encodeURIComponent(item.id)}">
        <div class="home-card-img"${cover ? ` style="background-image:url('${esc(cover)}')"` : ''}><span class="listing-tag">${esc(item.tag)}</span></div>
        <div class="home-card-body">
          <div>
            <h3>${esc(item.name)}</h3>
            <p>${esc(item.location)}</p>
          </div>
          <span class="home-card-go" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
        </div>
      </a>`;
  }
  const homeGrid = document.getElementById('home-listings-grid');
  if (homeGrid) {
    const featured = PROJECT_LISTINGS.filter(item => item.featured).slice(0, 4);
    homeGrid.innerHTML = featured.map(homeCardHtml).join('');
  }
  const statProjects = document.getElementById('stat-projects');
  if (statProjects) statProjects.textContent = PROJECT_LISTINGS.length;

  const projectGrid = document.getElementById('project-listings-grid');
  if (projectGrid) {
    projectGrid.innerHTML = PROJECT_LISTINGS.map(cardHtml).join('');
  }
}

// ---------- Hero photo scroll effect ----------
// Fades and slides the hero photo out as the user scrolls past the hero.
// Tied directly to scroll position (not a one-shot animation), so scrolling
// back up naturally brings the photo back in — no extra logic needed.
function initHeroPhotoScroll() {
  const photo = document.getElementById('hero-photo');
  const hero = document.querySelector('.hero');
  if (!photo || !hero) return;

  let ticking = false;

  function update() {
    const heroHeight = hero.offsetHeight;
    const progress = Math.min(Math.max(window.scrollY / heroHeight, 0), 1);
    photo.style.opacity = String(1 - progress);
    photo.style.transform = `translateY(${progress * -60}px) scale(${1 - progress * 0.08})`;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });

  update();
}

// ---------- Loan / mortgage calculator ----------
function initCalculator() {
  const priceEl = document.getElementById('calc-price');
  const downEl = document.getElementById('calc-down');
  const rateEl = document.getElementById('calc-rate');
  const yearsEl = document.getElementById('calc-years');
  if (!priceEl) return; // calculator not on this page

  const priceOut = document.getElementById('calc-price-out');
  const downOut = document.getElementById('calc-down-out');
  const rateOut = document.getElementById('calc-rate-out');
  const yearsOut = document.getElementById('calc-years-out');

  const monthlyOut = document.getElementById('calc-monthly');
  const loanOut = document.getElementById('calc-loan-amount');
  const totalInterestOut = document.getElementById('calc-total-interest');
  const totalPaidOut = document.getElementById('calc-total-paid');

  function fmt(n) {
    return 'RM ' + Math.round(n).toLocaleString('en-MY');
  }

  function recalc() {
    const price = Number(priceEl.value);
    const downPct = Number(downEl.value);
    const rate = Number(rateEl.value);
    const years = Number(yearsEl.value);

    priceOut.textContent = fmt(price);
    downOut.textContent = downPct + '%';
    rateOut.textContent = rate.toFixed(2) + '%';
    yearsOut.textContent = years + ' yrs';

    const downAmount = price * (downPct / 100);
    const loanAmount = price - downAmount;
    const monthlyRate = (rate / 100) / 12;
    const n = years * 12;

    let monthly;
    if (monthlyRate === 0) {
      monthly = loanAmount / n;
    } else {
      monthly = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, n)) / (Math.pow(1 + monthlyRate, n) - 1);
    }
    const totalPaid = monthly * n;
    const totalInterest = totalPaid - loanAmount;

    monthlyOut.textContent = fmt(monthly);
    loanOut.textContent = fmt(loanAmount);
    totalInterestOut.textContent = fmt(totalInterest);
    totalPaidOut.textContent = fmt(totalPaid);
  }

  [priceEl, downEl, rateEl, yearsEl].forEach(el => el.addEventListener('input', recalc));
  recalc();
}

// ---------- Listing filters (project pages) ----------
function initListingFilters() {
  const buttons = document.querySelectorAll('.filter-row button');
  const cards = document.querySelectorAll('[data-type]');
  if (!buttons.length || !cards.length) return;

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      cards.forEach(card => {
        card.style.display = (filter === 'all' || card.dataset.type === filter) ? '' : 'none';
      });
    });
  });
}

// ---------- Contact form (placeholder submit handling) ----------
function initContactForm() {
  const form = document.querySelector('form.contact-form');
  if (!form) return;
  const status = document.getElementById('form-status');
  const submitBtn = form.querySelector('button[type=submit]');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (submitBtn) submitBtn.disabled = true;
    if (status) {
      status.textContent = 'Sending…';
      status.style.color = 'var(--text-soft)';
    }

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      });
      if (response.ok) {
        if (status) {
          status.textContent = "Thanks — your message is on its way. I'll get back to you within 24 hours.";
          status.style.color = 'var(--forest)';
        }
        form.reset();
      } else {
        throw new Error('Form submission failed');
      }
    } catch (err) {
      if (status) {
        status.textContent = "Something went wrong sending that — please try again, or reach out via WhatsApp/email instead.";
        status.style.color = '#A9793C';
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

// Hero auto-sliding text
(function(){
  var slides=document.querySelectorAll('.hero-slide');
  var dots=document.querySelectorAll('.hero-dot');
  if(slides.length<2) return;
  var current=0, timer=null, DELAY=5000;
  function show(i){
    if(i===current) return;
    var prev=slides[current];
    prev.classList.remove('is-active');
    prev.classList.add('is-leaving');
    prev.setAttribute('aria-hidden','true');
    setTimeout(function(){prev.classList.remove('is-leaving');},650);
    slides[i].classList.add('is-active');
    slides[i].removeAttribute('aria-hidden');
    dots.forEach(function(d,j){d.classList.toggle('is-active',j===i);d.setAttribute('aria-selected',j===i);});
    current=i;
  }
  function start(){stop();timer=setInterval(function(){show((current+1)%slides.length);},DELAY);}
  function stop(){if(timer){clearInterval(timer);timer=null;}}
  dots.forEach(function(d,j){d.addEventListener('click',function(){show(j);start();});});
  var box=document.querySelector('.hero-slides');
  box.addEventListener('mouseenter',stop);
  box.addEventListener('mouseleave',start);
  box.addEventListener('focusin',stop);
  box.addEventListener('focusout',start);
  start();
})();

// ---------- Project page: "Get Full Details" pop-up ----------
// On each project page, the "Get Full Details" button opens this pop-up,
// which collects the client's contact so the full details can be sent to
// them on WhatsApp. Their answers are remembered in their own browser so
// the form is pre-filled if they ask about another project.
function initProjectGate() {
  const gate = document.getElementById('project-gate');
  if (!gate) return;
  const KEY = 'swoonLeadAnswers';
  const form = gate.querySelector('form');
  const status = gate.querySelector('.gate-status');
  const btn = form.querySelector('.gate-submit');
  const thanks = gate.querySelector('.gate-thanks');
  const projectInput = form.querySelector('input[name=project]');
  const projectLabel = gate.querySelector('.gate-project');
  let lastFocus = null;

  function prefill() {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
    if (!saved) return;
    Object.keys(saved).forEach(name => {
      const els = form.querySelectorAll(`[name="${name}"]`);
      els.forEach(el => {
        if (el.type === 'radio') el.checked = el.value === saved[name];
        else el.value = saved[name];
      });
    });
  }

  function open(project) {
    lastFocus = document.activeElement;
    projectInput.value = project;
    projectLabel.textContent = project;
    gate.classList.remove('is-done');
    form.hidden = false;
    thanks.hidden = true;
    status.textContent = '';
    btn.disabled = false;
    prefill();
    gate.hidden = false;
    document.body.classList.add('gate-open');
    setTimeout(() => { const f = form.querySelector('input:not([type=hidden])'); if (f) f.focus(); }, 50);
  }

  function close() {
    gate.hidden = true;
    document.body.classList.remove('gate-open');
    if (lastFocus) lastFocus.focus();
  }

  document.addEventListener('click', (e) => {
    const cta = e.target.closest('.gate-open-btn');
    if (cta) open(cta.dataset.project);
  });
  gate.querySelectorAll('.gate-close').forEach(b => b.addEventListener('click', close));
  gate.addEventListener('click', (e) => { if (e.target === gate) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !gate.hidden) close(); });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    btn.disabled = true;
    status.textContent = 'Sending…';
    status.style.color = 'var(--text-soft)';
    try {
      const data = new FormData(form);
      const res = await fetch(form.action, { method: 'POST', body: data, headers: { 'Accept': 'application/json' } });
      if (!res.ok) throw new Error('failed');
      try {
        const keep = {};
        ['name', 'phone', 'bought_home_before', 'knows_loan_eligibility', 'preferred_contact_time'].forEach(k => { if (data.get(k)) keep[k] = data.get(k); });
        localStorage.setItem(KEY, JSON.stringify(keep));
      } catch (e) {}
      gate.classList.add('is-done');
      form.hidden = true;
      thanks.hidden = false;
      thanks.querySelector('button').focus();
    } catch (err) {
      status.textContent = 'Something went wrong — please try again, or WhatsApp me at +6012 925 1368.';
      status.style.color = '#A9793C';
      btn.disabled = false;
    }
  });
}
