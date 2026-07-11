(function () {
  'use strict';

  const sb = (typeof window.supabase !== 'undefined' &&
              CONFIG.SUPABASE_URL !== 'YOUR_SUPABASE_URL')
    ? window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY)
    : null;

  const USE_DEMO = !sb;

  const ORDER = ['Pizza','Burger','Tacos','Wrap','Salade','Tajine','Pizza Frite','Suppléments'];
  function catSort(nameFr) { const i = ORDER.indexOf(nameFr); return i === -1 ? 999 : i; }

  const S = {
    lang: CONFIG.DEFAULT_LANG || 'fr',
    cat: 'all',
    view: 'menu',
    cats: [],
    meals: [],
    dashMeals: [],
  };

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  const D = {
    splash:     $('#splash'),
    header:     $('#mainHeader'),
    langToggle: $('#langToggle'),
    langThumb:  $('#langThumb'),
    catBar:     $('#categoryBar'),
    catScroll:  $('#catScroll'),
    menuView:   $('#menuView'),
    menuBody:   $('#menuBody'),
    menuLoader: $('#menuLoader'),
    menuEmpty:  $('#menuEmpty'),
    ltView:     $('#linktreeView'),
    ltLinks:    $('#ltLinks'),
    navMenu:    $('#navMenu'),
    navContact: $('#navContact'),
    logoRing:   $('.bnav-logo-ring'),
    admTrig:    $('#adminTrigger'),
    authOv:     $('#authOverlay'),
    authForm:   $('#authForm'),
    authPin:    $('#authPin'),
    authErr:    $('#authErr'),
    authClose:  $('#authClose'),
    dashOv:     $('#dashOverlay'),
    dashClose:  $('#dashClose'),
    mealsList:  $('#mealsList'),
    catsList:   $('#catsList'),
    addMealBtn: $('#addMealBtn'),
    addCatBtn:  $('#addCatBtn'),
    mealOv:     $('#mealOverlay'),
    mealForm:   $('#mealForm'),
    mealId:     $('#mealId'),
    mealHead:   $('#mealHeading'),
    mealNF:     $('#mealNameFr'),
    mealNA:     $('#mealNameAr'),
    mealDF:     $('#mealDescFr'),
    mealDA:     $('#mealDescAr'),
    mealImgFile:$('#mealImageFile'),
    imgPreview: $('#imagePreview'),
    imgPreviewWrap:$('#imagePreviewWrap'),
    mealAvail:  $('#mealAvail'),
    mealCats:   $('#mealCats'),
    priceRows:  $('#priceRows'),
    addPR:      $('#addPriceRow'),
    mealClose:  $('#mealClose'),
    mealCancel: $('#mealCancel'),
    catOv:      $('#catOverlay'),
    catForm:    $('#catForm'),
    catId:      $('#catId'),
    catHead:    $('#catHeading'),
    catNF:      $('#catNameFr'),
    catNA:      $('#catNameAr'),
    catOrd:     $('#catOrder'),
    catClose:   $('#catClose'),
    catCancel:  $('#catCancel'),
    toast:      $('#toast'),
  };

  const I = {
    fr: {
      loading:'Chargement…',no_meals:'Aucun plat disponible.',
      nav_menu:'Menu',nav_contact:'Contact',
      admin_title:'Administration',admin_login:'Connexion',admin_wrong:'PIN incorrect',
      dashboard_title:'Panneau d\'administration',tab_meals:'Plats',tab_categories:'Catégories',
      add_meal:'+ Ajouter un plat',add_category:'+ Ajouter une catégorie',
      edit_meal:'Modifier le plat',new_meal:'Nouveau plat',
      edit_category:'Modifier la catégorie',new_category:'Nouvelle catégorie',
      save:'Enregistrer',cancel:'Annuler',delete_confirm:'Supprimer ?',saved:'Enregistré !',deleted:'Supprimé !',error:'Erreur',duplicate_cat:'Ce nom existe déjà!',
      field_name_fr:'Nom (FR)',field_name_ar:'Nom (AR)',
      field_desc_fr:'Description (FR)',field_desc_ar:'Description (AR)',
      field_image_file:'Image de l\'appareil',field_categories:'Catégories',
      field_price_options:'Options de prix',field_available:'Disponible',
      uploading:'Téléchargement…',
      field_cat_fr:'Nom (FR)',field_cat_ar:'Nom (AR)',field_sort_order:'Ordre',
      ph_label:'Label (XL…)',ph_price:'Prix',
    },
    ar: {
      loading:'جاري التحميل…',no_meals:'لا توجد أطباق.',
      nav_menu:'القائمة',nav_contact:'تواصل',
      admin_title:'الإدارة',admin_login:'دخول',admin_wrong:'PIN غير صحيح',
      dashboard_title:'لوحة التحكم',tab_meals:'الأطباق',tab_categories:'الفئات',
      add_meal:'+ إضافة طبق',add_category:'+ إضافة فئة',
      edit_meal:'تعديل الطبق',new_meal:'طبق جديد',
      edit_category:'تعديل الفئة',new_category:'فئة جديدة',
      save:'حفظ',cancel:'إلغاء',delete_confirm:'هل تريد الحذف ؟',saved:'تم الحفظ !',deleted:'تم الحذف !',error:'خطأ',duplicate_cat:'الاسم مكرر!',
      field_name_fr:'الاسم (FR)',field_name_ar:'الاسم (AR)',
      field_desc_fr:'الوصف (FR)',field_desc_ar:'الوصف (AR)',
      field_image_file:'صورة من الجهاز',field_categories:'الفئات',
      field_price_options:'خيارات السعر',field_available:'متاح',
      uploading:'جاري الرفع…',
      field_cat_fr:'الاسم (FR)',field_cat_ar:'الاسم (AR)',field_sort_order:'الترتيب',
      ph_label:'مسمى',ph_price:'السعر',
    },
  };
  const t = (k) => (I[S.lang] && I[S.lang][k]) || I.fr[k] || k;

  function applyI18n() {
    $$('[data-i18n]').forEach((el) => {
      const k = el.dataset.i18n;
      const v = t(k);
      if (el.tagName === 'INPUT' && el.type !== 'checkbox') el.placeholder = v;
      else el.textContent = v;
    });
    document.documentElement.lang = S.lang;
    document.documentElement.dir  = S.lang === 'ar' ? 'rtl' : 'ltr';
    D.langToggle.classList.toggle('arabic-active', S.lang === 'ar');
    D.langThumb.textContent = S.lang === 'ar' ? 'AR' : 'FR';
  }

  function esc(s) {
    if (!s) return '';
    const d = document.createElement('div'); d.textContent = String(s); return d.innerHTML;
  }

  function safeImgSrc(url) {
    if (!url) return '';
    const s = String(url).trim();
    if (/^(https?:\/\/|data:image\/|blob:|images\/)/i.test(s)) return esc(s);
    return '';
  }

  async function uploadImageToImgBB(file) {
    if (!CONFIG.IMGBB_API_KEY || CONFIG.IMGBB_API_KEY === 'YOUR_IMGBB_API_KEY_HERE') {
      throw new Error('ImgBB API Key is not configured in config.js');
    }
    const fd = new FormData();
    fd.append('image', file);
    const res = await fetch('https://api.imgbb.com/1/upload?key=' + CONFIG.IMGBB_API_KEY, {
      method: 'POST',
      body: fd,
    });
    if (!res.ok) throw new Error('Failed to upload image to ImgBB');
    const json = await res.json();
    return json.data.url;
  }

  let _tt;
  function toast(m) { D.toast.textContent = m; D.toast.classList.add('show'); clearTimeout(_tt); _tt = setTimeout(() => D.toast.classList.remove('show'), 2200); }

  function open(o) { o.classList.add('open'); document.body.classList.add('no-scroll'); }
  function close(o) { o.classList.remove('open'); if (!$$('.overlay.open').length) document.body.classList.remove('no-scroll'); }
  function closeAll() { [D.authOv, D.dashOv, D.mealOv, D.catOv].forEach(close); }

  function hideSplash() { D.splash.classList.add('hide'); setTimeout(() => D.splash.style.display = 'none', 600); }
  setTimeout(() => { if (D.splash) { D.splash.classList.add('hide'); D.splash.style.display = 'none'; } }, 3000);

  let _ticking = false;
  function onScroll() {
    if (!_ticking) {
      requestAnimationFrame(() => {
        const y = window.scrollY;
        D.header.classList.toggle('hide', y > 70);
        if (S.view === 'menu') {
          D.catBar.classList.toggle('stuck', y > 70);
          D.catBar.classList.remove('hidden');
        } else {
          D.catBar.classList.add('hidden');
        }
        _ticking = false;
      });
      _ticking = true;
    }
  }

  async function loadCats() {
    if (sb) {
      const { data } = await sb.from('categories').select('*').order('sort_order');
      S.cats = data || [];
    } else {
      S.cats = CONFIG.DEMO_CATEGORIES || [];
    }
  }

  async function loadMeals() {
    if (sb) {
      const { data } = await sb.from('meals').select('*, meal_categories(category_id)').order('sort_order');
      S.meals = (data || []).filter((m) => m.is_available);
    } else {
      S.meals = (CONFIG.DEMO_MEALS || []).filter((m) => m.is_available);
    }
  }

  async function loadDashMeals() {
    if (sb) {
      const { data } = await sb.from('meals').select('*, meal_categories(category_id)').order('sort_order');
      S.dashMeals = data || [];
    } else {
      S.dashMeals = CONFIG.DEMO_MEALS ? [...CONFIG.DEMO_MEALS] : [];
    }
  }

  function renderCats() {
    const allLabel = S.lang === 'ar' ? 'الكل' : 'Tous';
    let h = `<button class="chip active" data-cat="all">${allLabel}</button>`;
    const sorted = [...S.cats].sort((a, b) => catSort(a.name_fr) - catSort(b.name_fr));
    sorted.forEach((c) => {
      const lbl = S.lang === 'ar' ? (c.name_ar || c.name_fr) : c.name_fr;
      h += `<button class="chip" data-cat="${c.id}">${esc(lbl)}</button>`;
    });
    D.catScroll.innerHTML = h;
  }

  let _cardObs;
  function observeCards() {
    if (_cardObs) _cardObs.disconnect();
    _cardObs = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('card-visible'); _cardObs.unobserve(e.target); } });
    }, { threshold: 0.08 });
    $$('.mgrid .mcard:not(.card-visible)').forEach((c) => _cardObs.observe(c));
  }

  function buildMenuHTML() {
    const groupMeta = new Map();
    S.meals.forEach((m) => {
      const cid = m.meal_categories && m.meal_categories.length ? m.meal_categories[0].category_id : null;
      const c = S.cats.find((x) => x.id === cid);
      const key = c ? (S.lang === 'ar' ? (c.name_ar || c.name_fr) : c.name_fr) : (S.lang === 'ar' ? 'أخرى' : 'Autres');
      const nameFr = c ? c.name_fr : 'ZZZZZ';
      if (!groupMeta.has(key)) groupMeta.set(key, { nameFr, meals: [] });
      groupMeta.get(key).meals.push(m);
    });

    const sorted = [...groupMeta.entries()].sort((a, b) => catSort(a[1].nameFr) - catSort(b[1].nameFr));

    let h = '';
    sorted.forEach(([sec, { meals }]) => {
      h += '<div class="msec">';
      if (sec) h += `<div class="msec-title">${esc(sec)}</div>`;
      h += '<div class="mgrid">';
      meals.forEach((m) => {
        const name = S.lang === 'ar' ? (m.name_ar || m.name_fr) : m.name_fr;
        const desc = S.lang === 'ar' ? (m.description_ar || m.description_fr) : m.description_fr;
        const imgInner = m.image_url
          ? `<img class="mcard-img" src="${safeImgSrc(m.image_url)}" alt="${esc(name)}" loading="lazy">`
          : '<div class="mcard-ph">🍽</div>';
        const prices = fmtPrice(m.price_data);
        const catIds = (m.meal_categories || []).map((mc) => mc.category_id).join(',');

        h += `<div class="mcard" data-meal-id="${m.id}" data-cats="${catIds}">`;
        h += `<div class="mcard-img-wrap">${imgInner}${prices}</div>`;
        h += '<div class="mcard-body">';
        h += `<div class="mname">${esc(name)}</div>`;
        if (desc) h += `<div class="mdesc">${esc(desc)}</div>`;
        h += '</div>';
        h += '</div>';
      });
      h += '</div></div>';
    });
    return h;
  }

  function applyFilter() {
    const cards = $$('.mgrid .mcard');
    if (S.cat === 'all') {
      cards.forEach((c) => { c.style.display = ''; });
      $$('.msec').forEach((s) => { s.style.display = ''; });
    } else {
      cards.forEach((c) => {
        const cats = (c.dataset.cats || '').split(',');
        c.style.display = cats.includes(S.cat) ? '' : 'none';
      });
      $$('.msec').forEach((sec) => {
        const visibleCards = sec.querySelectorAll('.mcard:not([style*="display: none"])');
        sec.style.display = visibleCards.length ? '' : 'none';
      });
    }
    const anyVisible = $$('.mgrid .mcard:not([style*="display: none"])').length > 0;
    D.menuEmpty.style.display = anyVisible ? 'none' : '';
    D.menuLoader.style.display = 'none';
  }

  function renderMenu() {
    if (!S.meals.length) {
      D.menuBody.innerHTML = '';
      D.menuEmpty.style.display = '';
      D.menuLoader.style.display = 'none';
      return;
    }
    D.menuEmpty.style.display = 'none';
    D.menuLoader.style.display = 'none';
    D.menuBody.innerHTML = buildMenuHTML();
    applyFilter();
    observeCards();
  }

  function filterMenu(cat) {
    S.cat = cat;
    $$('.chip').forEach((c) => c.classList.remove('active'));
    const activeChip = $(`.chip[data-cat="${cat}"]`);
    if (activeChip) activeChip.classList.add('active');
    applyFilter();
  }

  function fmtPrice(pd) {
    if (!pd || !Array.isArray(pd) || !pd.length) return `<div class="mprice">—</div>`;
    if (pd.length === 1) return `<div class="mprice">${CONFIG.CURRENCY} ${pd[0].price}</div>`;
    let h = '<div class="mprice mprice-multi">';
    pd.forEach((p) => h += `<div class="mprice-opt"><span class="sz">${esc(p.label)}</span> ${CONFIG.CURRENCY} ${p.price}</div>`);
    h += '</div>';
    return h;
  }

  function renderLT() {
    const ls = CONFIG.SOCIAL_LINKS;
    let h = '';
    const items = [
      { url: ls.instagram, label: 'Instagram', svg: '<svg viewBox="0 0 24 24" fill="none"><defs><linearGradient id="ig" x1="2" y1="22" x2="22" y2="2"><stop offset="0%" stop-color="#feda75"/><stop offset="25%" stop-color="#fa7e1e"/><stop offset="50%" stop-color="#d62976"/><stop offset="75%" stop-color="#962fbf"/><stop offset="100%" stop-color="#4f5bd5"/></linearGradient></defs><rect x="2" y="2" width="20" height="20" rx="5" stroke="url(#ig)" stroke-width="1.8"/><circle cx="12" cy="12" r="5" stroke="url(#ig)" stroke-width="1.8"/><circle cx="17.5" cy="6.5" r="1.2" fill="url(#ig)"/></svg>' },
      { url: ls.tiktok,    label: 'TikTok',    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" style="width:28px;height:28px;fill:#fff"><path d="M544.5 273.9C500.5 274 457.5 260.3 421.7 234.7L421.7 413.4C421.7 446.5 411.6 478.8 392.7 506C373.8 533.2 347.1 554 316.1 565.6C285.1 577.2 251.3 579.1 219.2 570.9C187.1 562.7 158.3 545 136.5 520.1C114.7 495.2 101.2 464.1 97.5 431.2C93.8 398.3 100.4 365.1 116.1 336C131.8 306.9 156.1 283.3 185.7 268.3C215.3 253.3 248.6 247.8 281.4 252.3L281.4 342.2C266.4 337.5 250.3 337.6 235.4 342.6C220.5 347.6 207.5 357.2 198.4 369.9C189.3 382.6 184.4 398 184.5 413.8C184.6 429.6 189.7 444.8 199 457.5C208.3 470.2 221.4 479.6 236.4 484.4C251.4 489.2 267.5 489.2 282.4 484.3C297.3 479.4 310.4 469.9 319.6 457.2C328.8 444.5 333.8 429.1 333.8 413.4L333.8 64L421.8 64C421.7 71.4 422.4 78.9 423.7 86.2C426.8 102.5 433.1 118.1 442.4 131.9C451.7 145.7 463.7 157.5 477.6 166.5C497.5 179.6 520.8 186.6 544.6 186.6L544.6 274z"/></svg>' },
      { url: ls.facebook,  label: 'Facebook',  svg: '<svg viewBox="0 0 24 24" fill="#1877F2"><path d="M24 12c0-6.627-5.373-12-12-12S0 5.373 0 12c0 5.99 4.388 10.954 10.125 11.854V15.47H7.078V12h3.047V9.356c0-3.007 1.792-4.668 4.533-4.668 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.875V12h3.328l-.532 3.469h-2.796v8.385C19.612 22.954 24 17.99 24 12z"/></svg>' },
    ];
    items.forEach((it) => {
      if (!it.url) return;
      h += `<a class="lt-link" href="${esc(it.url)}" target="_blank" rel="noopener">${it.svg}${it.label}</a>`;
    });
    D.ltLinks.innerHTML = h;
    D.ltLinks.insertAdjacentHTML('beforeend',
      '<div class="mits-footer-text"><span class="powered-text">Powered by</span> <a href="https://t3lb-riyad.netlify.app/" target="_blank" rel="noopener" class="mits-brand-link">MITS</a></div>'
    );
  }

  function switchView(v) {
    S.view = v;
    D.menuView.classList.toggle('view--active', v === 'menu');
    D.ltView.classList.toggle('view--active', v === 'linktree');
    D.navMenu.classList.toggle('active', v === 'menu');
    D.navContact.classList.toggle('active', v === 'linktree');
    D.logoRing.classList.toggle('pos-menu', v === 'menu');
    D.logoRing.classList.toggle('pos-contact', v === 'linktree');
    if (v === 'menu') {
      D.catBar.classList.remove('hidden');
      D.catBar.classList.toggle('stuck', window.scrollY > 70);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      D.catBar.classList.add('hidden');
    }
  }

  async function toggleLang() {
    S.lang = S.lang === 'fr' ? 'ar' : 'fr';
    applyI18n();
    renderCats();
    renderMenu();
    if (D.dashOv.classList.contains('open')) { renderDashMeals(); renderDashCats(); }
  }

  function openAuth() {
    D.authPin.value = '';
    D.authErr.style.display = 'none';
    open(D.authOv);
    setTimeout(() => D.authPin.focus(), 350);
  }

  function handleAuth(e) {
    e.preventDefault();
    if (D.authPin.value.trim() === CONFIG.ADMIN_PIN) {
      close(D.authOv);
      openDash();
    } else {
      D.authErr.textContent = t('admin_wrong');
      D.authErr.style.display = '';
      D.authPin.value = '';
      D.authPin.focus();
    }
  }

  async function openDash() {
    await loadDashMeals();
    await loadCats();
    renderDashMeals();
    renderDashCats();
    open(D.dashOv);
  }

  function renderDashMeals() {
    let h = '';
    S.dashMeals.forEach((m) => {
      const nm = S.lang === 'ar' ? (m.name_ar || m.name_fr) : m.name_fr;
      const cn = (m.meal_categories || []).map((mc) => {
        const c = S.cats.find((x) => x.id === mc.category_id);
        return c ? (S.lang === 'ar' ? (c.name_ar || c.name_fr) : c.name_fr) : '?';
      }).join(', ');
      const av = m.is_available ? '✓' : '✗';
      h += `<div class="ali"><div class="ali-info"><div class="ali-name">${esc(nm)}</div><div class="ali-sub">${esc(cn)} · ${av}</div></div><div class="ali-actions"><button class="ali-btn ali-btn--edit" data-em="${m.id}">✎</button><button class="ali-btn ali-btn--del" data-dm="${m.id}">✕</button></div></div>`;
    });
    D.mealsList.innerHTML = h || '<p style="text-align:center;color:var(--txt3);padding:20px">—</p>';
  }

  function renderDashCats() {
    let h = '';
    const sorted = [...S.cats].sort((a, b) => catSort(a.name_fr) - catSort(b.name_fr));
    sorted.forEach((c) => {
      const nm = S.lang === 'ar' ? (c.name_ar || c.name_fr) : c.name_fr;
      h += `<div class="ali"><div class="ali-info"><div class="ali-name">${esc(nm)}</div><div class="ali-sub">Order: ${c.sort_order}</div></div><div class="ali-actions"><button class="ali-btn ali-btn--edit" data-ec="${c.id}">✎</button><button class="ali-btn ali-btn--del" data-dc="${c.id}">✕</button></div></div>`;
    });
    D.catsList.innerHTML = h || '<p style="text-align:center;color:var(--txt3);padding:20px">—</p>';
  }

  function mkPriceRow(label, price) {
    return `<div class="prow"><input type="text" class="plabel" placeholder="${t('ph_label')}" value="${esc(String(label || ''))}"><input type="number" class="pprice" placeholder="${t('ph_price')}" min="0" value="${esc(String(price || ''))}"><button type="button" class="prow-x">&times;</button></div>`;
  }

  function bindPriceX() {
    D.priceRows.querySelectorAll('.prow-x').forEach((b) => {
      b.onclick = () => { if (D.priceRows.querySelectorAll('.prow').length > 1) b.closest('.prow').remove(); };
    });
  }

  function openMealEdit(id) {
    const isNew = !id;
    D.mealHead.textContent = isNew ? t('new_meal') : t('edit_meal');
    D.mealId.value = id || '';

    if (isNew) {
      D.mealNF.value = ''; D.mealNA.value = '';
      D.mealDF.value = ''; D.mealDA.value = '';
      D.mealImgFile.value = ''; D.mealAvail.checked = true;
      D.imgPreview.src = ''; D.imgPreviewWrap.style.display = 'none';
      D.priceRows.innerHTML = mkPriceRow('', '');
    } else {
      const m = S.dashMeals.find((x) => x.id === id);
      if (!m) return;
      D.mealNF.value = m.name_fr || '';
      D.mealNA.value = m.name_ar || '';
      D.mealDF.value = m.description_fr || '';
      D.mealDA.value = m.description_ar || '';
      D.mealImgFile.value = '';
      if (m.image_url) { D.imgPreview.src = m.image_url; D.imgPreviewWrap.style.display = ''; }
      else { D.imgPreview.src = ''; D.imgPreviewWrap.style.display = 'none'; }
      D.mealAvail.checked = m.is_available;
      const pd = m.price_data || [];
      D.priceRows.innerHTML = pd.length ? pd.map((p) => mkPriceRow(p.label, p.price)).join('') : mkPriceRow('', '');
    }
    renderMealCats(id);
    bindPriceX();
    close(D.dashOv);
    open(D.mealOv);
  }

  function renderMealCats(id) {
    const m = id ? S.dashMeals.find((x) => x.id === id) : null;
    const sel = m ? (m.meal_categories || []).map((mc) => mc.category_id) : [];
    let h = '';
    S.cats.forEach((c) => {
      const on = sel.includes(c.id);
      const lbl = S.lang === 'ar' ? (c.name_ar || c.name_fr) : c.name_fr;
      h += `<label class="ck${on ? ' on' : ''}"><input type="checkbox" value="${c.id}"${on ? ' checked' : ''}> ${esc(lbl)}</label>`;
    });
    D.mealCats.innerHTML = h;
    $$('.ck input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener('change', () => cb.closest('.ck').classList.toggle('on', cb.checked));
    });
  }

  async function saveMeal(e) {
    e.preventDefault();
    const id = D.mealId.value;
    const prices = [];
    D.priceRows.querySelectorAll('.prow').forEach((r) => {
      const l = r.querySelector('.plabel').value.trim() || 'standard';
      const p = parseFloat(r.querySelector('.pprice').value) || 0;
      prices.push({ label: l, price: p });
    });
    const cats = [];
    D.mealCats.querySelectorAll('input:checked').forEach((cb) => cats.push(cb.value));

    const payload = {
      name_fr: D.mealNF.value.trim(),
      name_ar: D.mealNA.value.trim(),
      description_fr: D.mealDF.value.trim(),
      description_ar: D.mealDA.value.trim(),
      image_url: '',
      price_data: prices,
      is_available: D.mealAvail.checked,
    };
    if (!payload.name_fr) return;

    const file = D.mealImgFile.files[0];
    if (file) {
      const submitBtn = D.mealForm.querySelector('[type="submit"]');
      const origText = submitBtn.textContent;
      submitBtn.textContent = t('uploading');
      submitBtn.disabled = true;
      try {
        payload.image_url = await uploadImageToImgBB(file);
      } catch (err) {
        toast(err.message);
        submitBtn.textContent = origText;
        submitBtn.disabled = false;
        return;
      }
      submitBtn.textContent = origText;
      submitBtn.disabled = false;
    } else if (id) {
      const existing = S.dashMeals.find((x) => x.id === id);
      payload.image_url = existing ? (existing.image_url || '') : '';
    }

    if (sb) {
      try {
        if (id) {
          const { error } = await sb.from('meals').update(payload).eq('id', id);
          if (error) { toast(t('error')); return; }
          await sb.from('meal_categories').delete().eq('meal_id', id);
          if (cats.length) {
            const { error: mcErr } = await sb.from('meal_categories').insert(cats.map((cid) => ({ meal_id: id, category_id: cid })));
            if (mcErr) {
            }
          }
        } else {
          const { data, error } = await sb.from('meals').insert(payload).select().single();
          if (error) { toast(t('error')); return; }
          if (data && cats.length) {
            const { error: mcErr } = await sb.from('meal_categories').insert(cats.map((cid) => ({ meal_id: data.id, category_id: cid })));
            if (mcErr) {
            }
          }
        }
      } catch (err) {
        toast(t('error'));
        return;
      }
    } else {
      if (id) {
        const idx = CONFIG.DEMO_MEALS.findIndex((x) => x.id === id);
        if (idx >= 0) Object.assign(CONFIG.DEMO_MEALS[idx], payload, { meal_categories: cats.map((cid) => ({ category_id: cid })) });
      } else {
        const nid = crypto.randomUUID();
        CONFIG.DEMO_MEALS.push({ id: nid, sort_order: 999, ...payload, meal_categories: cats.map((cid) => ({ category_id: cid })) });
      }
    }

    close(D.mealOv);
    open(D.dashOv);
    await loadMeals();
    await loadDashMeals();
    renderDashMeals();
    renderMenu();
    toast(t('saved'));
  }

  async function delMeal(id) {
    if (!confirm(t('delete_confirm'))) return;
    if (sb) {
      const { error } = await sb.from('meals').delete().eq('id', id);
      if (error) {
        toast(t('error'));
        return;
      }
    } else {
      CONFIG.DEMO_MEALS = CONFIG.DEMO_MEALS.filter((m) => m.id !== id);
    }
    await loadMeals();
    await loadDashMeals();
    renderDashMeals();
    renderMenu();
    toast(t('deleted'));
  }

  function openCatEdit(id) {
    const isNew = !id;
    D.catHead.textContent = isNew ? t('new_category') : t('edit_category');
    D.catId.value = id || '';
    if (isNew) {
      D.catNF.value = ''; D.catNA.value = ''; D.catOrd.value = S.cats.length;
    } else {
      const c = S.cats.find((x) => x.id === id);
      if (!c) return;
      D.catNF.value = c.name_fr || '';
      D.catNA.value = c.name_ar || '';
      D.catOrd.value = c.sort_order || 0;
    }
    close(D.dashOv);
    open(D.catOv);
  }

  async function saveCat(e) {
    e.preventDefault();
    const id = D.catId.value;
    const payload = { name_fr: D.catNF.value.trim(), name_ar: D.catNA.value.trim(), sort_order: parseInt(D.catOrd.value, 10) || 0 };
    if (!payload.name_fr) return;

    if (sb) {
      try {
        let res;
        if (id) res = await sb.from('categories').update(payload).eq('id', id);
        else res = await sb.from('categories').insert(payload);
        if (res.error) {
          toast(res.error.message.includes('duplicate') || res.error.code === '23505'
            ? t('duplicate_cat')
            : t('error'));
          return;
        }
      } catch (err) {
        toast(t('error'));
        return;
      }
    } else {
      if (id) {
        const c = CONFIG.DEMO_CATEGORIES.find((x) => x.id === id);
        if (c) Object.assign(c, payload);
      } else {
        CONFIG.DEMO_CATEGORIES.push({ id: crypto.randomUUID(), ...payload });
      }
      await loadCats();
    }
    close(D.catOv);
    open(D.dashOv);
    renderDashCats();
    renderCats();
    renderMenu();
    toast(t('saved'));
  }

  async function delCat(id) {
    if (!confirm(t('delete_confirm'))) return;
    if (sb) {
      const { error } = await sb.from('categories').delete().eq('id', id);
      if (error) {
        toast(error.code === '23503'
          ? (S.lang === 'ar' ? 'لا يمكن الحذف: تحتوي على أطباق' : 'Impossible: contient des plats')
          : t('error'));
        return;
      }
    } else {
      CONFIG.DEMO_CATEGORIES = CONFIG.DEMO_CATEGORIES.filter((c) => c.id !== id);
    }
    await loadCats();
    renderDashCats();
    renderCats();
    renderMenu();
    toast(t('deleted'));
  }

  function bindEvents() {
    D.langToggle.addEventListener('click', toggleLang);
    D.navMenu.addEventListener('click', () => switchView('menu'));
    D.navContact.addEventListener('click', () => switchView('linktree'));
    window.addEventListener('scroll', onScroll, { passive: true });

    D.admTrig.addEventListener('click', openAuth);
    D.authForm.addEventListener('submit', handleAuth);
    D.authClose.addEventListener('click', () => close(D.authOv));
    D.authOv.addEventListener('click', (e) => { if (e.target === D.authOv) close(D.authOv); });

    D.dashClose.addEventListener('click', () => close(D.dashOv));
    D.dashOv.addEventListener('click', (e) => { if (e.target === D.dashOv) close(D.dashOv); });
    D.addMealBtn.addEventListener('click', () => openMealEdit(null));
    D.addCatBtn.addEventListener('click', () => openCatEdit(null));

    D.mealForm.addEventListener('submit', saveMeal);
    D.mealClose.addEventListener('click', () => { close(D.mealOv); open(D.dashOv); });
    D.mealCancel.addEventListener('click', () => { close(D.mealOv); open(D.dashOv); });

    D.catForm.addEventListener('submit', saveCat);
    D.catClose.addEventListener('click', () => { close(D.catOv); open(D.dashOv); });
    D.catCancel.addEventListener('click', () => { close(D.catOv); open(D.dashOv); });

    D.addPR.addEventListener('click', () => { D.priceRows.insertAdjacentHTML('beforeend', mkPriceRow('', '')); bindPriceX(); });

    D.mealImgFile.addEventListener('change', () => {
      const f = D.mealImgFile.files[0];
      if (f) {
        D.imgPreview.src = URL.createObjectURL(f);
        D.imgPreviewWrap.style.display = '';
      } else {
        D.imgPreview.src = '';
        D.imgPreviewWrap.style.display = 'none';
      }
    });

    D.catScroll.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      filterMenu(chip.dataset.cat);
    });

    D.mealsList.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-em]');
      if (editBtn) { openMealEdit(editBtn.dataset.em); return; }
      const delBtn = e.target.closest('[data-dm]');
      if (delBtn) { delMeal(delBtn.dataset.dm); }
    });

    D.catsList.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-ec]');
      if (editBtn) { openCatEdit(editBtn.dataset.ec); return; }
      const delBtn = e.target.closest('[data-dc]');
      if (delBtn) { delCat(delBtn.dataset.dc); }
    });

    D.mealCats.addEventListener('change', (e) => {
      const cb = e.target.closest('input[type="checkbox"]');
      if (cb) cb.closest('.ck').classList.toggle('on', cb.checked);
    });

    D.dashOv.querySelector('.tabs').addEventListener('click', (e) => {
      const tab = e.target.closest('.tab');
      if (!tab) return;
      $$('.tab').forEach((t) => t.classList.remove('tab--active'));
      $$('.tabpanel').forEach((p) => p.classList.remove('tabpanel--active'));
      tab.classList.add('tab--active');
      const id = tab.dataset.tab === 'meals' ? '#tabMeals' : '#tabCats';
      $(id).classList.add('tabpanel--active');
    });
  }

  async function init() {
    bindEvents();
    applyI18n();
    await Promise.all([loadCats(), loadMeals()]);
    renderCats();
    renderMenu();
    renderLT();
    hideSplash();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

})();
