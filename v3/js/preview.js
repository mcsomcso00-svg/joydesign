/* =========================================================
   PREVIEW ONLY — interactions for the new pages:
   Insight & Guide (v1 stacked / v2 tab flip), article page,
   Harbour Green row-layout gallery.
   In WordPress the same behaviour is done by the joy theme
   (PHP template + this JS + REST API). No paid plugin needed.
   Load BEFORE main.js so galleries exist when the lightbox starts.
   ========================================================= */
const PER_PAGE = 2;                            // articles per page, per section
const PFX = window.PV_PREFIX || 'preview-';    // 'review-' = clean version (no notes)
const curLang = () => (document.documentElement.lang === 'zh' ? 'zh' : (localStorage.getItem('joy-lang') || 'en'));
const L = o => o[curLang()] || o.en;
const bi = o => `data-en="${o.en}" data-zh="${o.zh}"`;
const pad = n => String(n).padStart(2, '0');
const BOOK = '<svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true"><path d="M3 5.5C5.5 4 8.5 4 12 6c3.5-2 6.5-2 9-.5V19c-2.5-1.5-5.5-1.5-9 .5-3.5-2-6.5-2-9-.5z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 6v13.5" stroke="currentColor" stroke-width="1.6"/></svg>';

/* ---------- shared: one article row (design 002) ---------- */
function cardHTML(a, activeTag){
  const sec = SECTIONS[a.section];
  const label = { en: `${sec.en} ${pad(a.num)}`, zh: `${sec.zh}${pad(a.num)}` };
  const tags = a.tags.map(t => `<button type="button" class="ig-tag${t === activeTag ? ' on' : ''}" data-tag="${t}">#${TAGS[t].en}</button>`).join('');
  const url = `${PFX}article.html?id=${a.id}`;
  return `
  <article class="ig-item">
    <div class="ig-label"><span ${bi(label)}>${L(label)}</span></div>
    <div class="ig-row">
      <a class="ig-img zoom" href="${url}"><img src="${a.img}" class="cover" alt="" loading="lazy"></a>
      <div class="ig-body">
        <h3><a href="${url}" ${bi(a.title)}>${L(a.title)}</a></h3>
        <div class="ig-tags">${tags}</div>
        <p class="ig-ex" ${bi(a.excerpt)}>${L(a.excerpt)}</p>
        <a class="ig-more" href="${url}">${BOOK}<span data-en="Read more" data-zh="閱讀全文">${curLang()==='zh'?'閱讀全文':'Read more'}</span></a>
      </div>
    </div>
  </article>`;
}

/* ---------- shared: pager « ‹ 1 2 3 › » ---------- */
function pagerHTML(pages, cur){
  if(pages <= 1) return '';
  const b = (p, html, cls = '', aria = '') =>
    `<button type="button" class="pg ${cls}" data-page="${p}" ${aria ? `aria-label="${aria}"` : ''} ${cls.includes('off') ? 'disabled' : ''}>${html}</button>`;
  let h = b(1, '&laquo;', cur === 1 ? 'arr off' : 'arr', 'first') + b(cur - 1, '&#8249;', cur === 1 ? 'arr off' : 'arr', 'previous');
  for(let p = 1; p <= pages; p++) h += b(p, p, p === cur ? 'num on' : 'num');
  h += b(cur + 1, '&#8250;', cur === pages ? 'arr off' : 'arr', 'next') + b(pages, '&raquo;', cur === pages ? 'arr off' : 'arr', 'last');
  return `<nav class="ig-pager" aria-label="pages">${h}</nav>`;
}

function listFor(section, tag){
  return ARTICLES.filter(a => a.section === section && (!tag || a.tags.includes(tag)));
}

/* ---------- shared: filter bar "篩選中：#Bathroom ✕ 顯示全部" ---------- */
function renderFilterBar(bar, tag, section){
  if(!tag){ bar.classList.remove('show'); bar.innerHTML = ''; return; }
  const n = ARTICLES.filter(a => a.tags.includes(tag) && (!section || a.section === section)).length;
  const t = TAGS[tag].en;
  bar.innerHTML = `
    <span class="fb-text" data-en="Showing articles tagged #${t} (${n})" data-zh="正在顯示 #${t} 的文章（共 ${n} 篇）">${curLang()==='zh' ? `正在顯示 #${t} 的文章（共 ${n} 篇）` : `Showing articles tagged #${t} (${n})`}</span>
    <button type="button" class="fb-clear"><span aria-hidden="true">&times;</span> <span data-en="Clear filter · show all" data-zh="取消篩選・顯示全部">${curLang()==='zh' ? '取消篩選・顯示全部' : 'Clear filter · show all'}</span></button>`;
  bar.classList.add('show');
}

function readURL(){
  const q = new URLSearchParams(location.search);
  return { tab: q.get('tab'), page: parseInt(q.get('page') || '1', 10), tag: q.get('tag'),
           dc: parseInt(q.get('dc') || '1', 10), og: parseInt(q.get('og') || '1', 10) };
}
function rememberBack(){ try{ sessionStorage.setItem('joy-insight-back', location.href); }catch(_){} }

/* draw one section's list + pager, with a short fade animation */
function drawSection(box, section, page, tag, animate){
  const list = listFor(section, tag);
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  page = Math.min(Math.max(1, page), pages);
  const items = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const html = items.length
    ? items.map(a => cardHTML(a, tag)).join('') + pagerHTML(pages, page)
    : `<p class="ig-empty" data-en="No articles with this tag in this section." data-zh="這個分類暫時沒有此標籤的文章。">${curLang()==='zh' ? '這個分類暫時沒有此標籤的文章。' : 'No articles with this tag in this section.'}</p>`;
  if(animate){
    box.classList.add('fading');
    setTimeout(() => { box.innerHTML = html; box.classList.remove('fading'); }, 220);
  } else box.innerHTML = html;
  return page;
}

/* =========================================================
   INSIGHT v1 — both sections stacked (as design 002).
   Tab click = smooth scroll to that section.
   ========================================================= */
function initInsightV1(){
  const root = document.querySelector('[data-insight="v1"]');
  if(!root) return;
  /* each section has its OWN tag filter + page:
     ?dc=2&dc_tag=bathroom  /  ?og=3&og_tag=kitchen */
  const q0 = new URLSearchParams(location.search);
  const KEY = { 'design-concept': 'dc', 'owner-guide': 'og' };
  const okTag = t => (t && TAGS[t] ? t : null);
  const state = {
    'design-concept': { page: parseInt(q0.get('dc') || '1', 10), tag: okTag(q0.get('dc_tag')) },
    'owner-guide':    { page: parseInt(q0.get('og') || '1', 10), tag: okTag(q0.get('og_tag')) }
  };
  const tabs = root.querySelectorAll('.ig-tabs button');

  const sync = () => {
    const q = new URLSearchParams();
    Object.keys(KEY).forEach(id => {
      if(state[id].page > 1) q.set(KEY[id], state[id].page);
      if(state[id].tag) q.set(KEY[id] + '_tag', state[id].tag);
    });
    history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '') + location.hash);
    rememberBack();
  };
  const drawOne = (sec, animate) => {
    const id = sec.dataset.section;
    renderFilterBar(sec.querySelector('.ig-filter'), state[id].tag, id);
    state[id].page = drawSection(sec.querySelector('.ig-list'), id, state[id].page, state[id].tag, animate);
  };

  root.addEventListener('click', e => {
    const sec = e.target.closest('.ig-section');
    if(!sec) return;
    const st = state[sec.dataset.section];
    const tagBtn = e.target.closest('.ig-tag');
    const pg = e.target.closest('.pg');
    if(tagBtn){
      const t = tagBtn.dataset.tag;
      st.tag = st.tag === t ? null : t;                  // click again = cancel
      st.page = 1;
    } else if(e.target.closest('.fb-clear')){
      st.tag = null; st.page = 1;
    } else if(pg && !pg.disabled){
      st.page = parseInt(pg.dataset.page, 10);
    } else return;
    drawOne(sec, true);                                  // only THIS section changes
    sync();
    sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* tabs: smooth scroll + highlight the section in view */
  tabs.forEach(b => b.addEventListener('click', () => {
    const target = root.querySelector(`.ig-section[data-section="${b.dataset.tab}"]`);
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    history.replaceState(null, '', location.pathname + location.search + '#' + b.dataset.tab);
  }));
  /* highlight = last section whose top has passed the tab bar (default: first) */
  const secs = [...root.querySelectorAll('.ig-section')];
  const spy = () => {
    let cur = secs[0].dataset.section;
    secs.forEach(sec => { if(sec.getBoundingClientRect().top < window.innerHeight * 0.4) cur = sec.dataset.section; });
    tabs.forEach(b => b.classList.toggle('on', b.dataset.tab === cur));
  };
  window.addEventListener('scroll', spy, { passive: true });
  spy();
  root.querySelectorAll('.ig-section').forEach(sec => drawOne(sec, false));
  sync();
  if(location.hash){
    const t = root.querySelector(`.ig-section[data-section="${location.hash.slice(1)}"]`);
    if(t) setTimeout(() => t.scrollIntoView({ block: 'start' }), 50);
  }
}

/* =========================================================
   INSIGHT v2 — tab flip: one section at a time, slide motion,
   sliding underline, own pager, real URL (?tab=&page=&tag=)
   with Back-button support.
   In WordPress the URL becomes /insights/owner-guide/page/2/
   ========================================================= */
function initInsightV2(){
  const root = document.querySelector('[data-insight="v2"]');
  if(!root) return;
  const order = ['design-concept', 'owner-guide'];
  const bar = root.querySelector('.ig-filter');
  const tabs = root.querySelectorAll('.ig-tabs button');
  const ink = root.querySelector('.ig-ink');
  const stage = root.querySelector('.ig-stage');
  const head = root.querySelector('.ig-head span');
  let state = {};

  const fromURL = () => {
    const s = readURL();
    return { tab: order.includes(s.tab) ? s.tab : order[0], page: s.page || 1, tag: s.tag && TAGS[s.tag] ? s.tag : null };
  };
  const toURL = st => {
    const q = new URLSearchParams();
    if(st.tab !== order[0]) q.set('tab', st.tab);
    if(st.page > 1) q.set('page', st.page);
    if(st.tag) q.set('tag', st.tag);
    return location.pathname + (q.toString() ? '?' + q : '');
  };
  const moveInk = () => {
    const i = order.indexOf(state.tab);
    tabs.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-selected', k === i); });
    ink.style.transform = `translateX(${i * 100}%)`;
  };
  const setHead = () => {
    const sec = SECTIONS[state.tab];
    head.setAttribute('data-en', sec.en); head.setAttribute('data-zh', sec.zh); head.textContent = L(sec);
  };

  /* slide the old panel out, new panel in (direction follows tab order) */
  const flip = (dir) => {
    const old = stage.querySelector('.ig-panel');
    const panel = document.createElement('div');
    panel.className = 'ig-panel ig-list';
    state.page = drawSection(panel, state.tab, state.page, state.tag, false);
    if(!old || !dir){ stage.innerHTML = ''; stage.appendChild(panel); return; }
    stage.style.height = old.offsetHeight + 'px';
    panel.classList.add(dir > 0 ? 'from-right' : 'from-left');
    stage.appendChild(panel);
    requestAnimationFrame(() => {
      stage.style.height = panel.offsetHeight + 'px';
      old.classList.add(dir > 0 ? 'to-left' : 'to-right');
      panel.classList.remove('from-right', 'from-left');
    });
    setTimeout(() => { old.remove(); stage.style.height = ''; }, 560);
  };

  const go = (next, opts = {}) => {
    const prev = state;
    state = Object.assign({}, state, next);
    const dir = prev.tab && prev.tab !== state.tab ? (order.indexOf(state.tab) > order.indexOf(prev.tab) ? 1 : -1) : 0;
    moveInk(); setHead(); renderFilterBar(bar, state.tag, state.tab);
    if(dir) flip(dir);
    else {
      const p = stage.querySelector('.ig-panel');
      if(p) state.page = drawSection(p, state.tab, state.page, state.tag, !opts.instant); else flip(0);
    }
    if(opts.push !== false) history.pushState(state, '', toURL(state));
    rememberBack();
    if(opts.scroll) root.querySelector('.ig-tabs').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  tabs.forEach(b => b.addEventListener('click', () => {
    if(b.dataset.tab !== state.tab) go({ tab: b.dataset.tab, page: 1 });
  }));
  root.addEventListener('click', e => {
    const tagBtn = e.target.closest('.ig-tag');
    const pg = e.target.closest('.pg');
    if(tagBtn){ const t = tagBtn.dataset.tag; go({ tag: state.tag === t ? null : t, page: 1 }, { scroll: true }); }
    else if(e.target.closest('.fb-clear')) go({ tag: null, page: 1 });
    else if(pg && !pg.disabled) go({ page: parseInt(pg.dataset.page, 10) }, { scroll: true });
  });
  /* swipe left / right on phones to change tab */
  let x0 = null;
  stage.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if(x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if(Math.abs(dx) < 60) return;
    const i = order.indexOf(state.tab) + (dx < 0 ? 1 : -1);
    if(order[i]) go({ tab: order[i], page: 1 });
  });
  window.addEventListener('popstate', () => go(fromURL(), { push: false }));

  state = fromURL();
  go(state, { push: false, instant: true });
  history.replaceState(state, '', toURL(state));
}

/* =========================================================
   ARTICLE page (design 003) — fills title/date/tags from ?id=
   ========================================================= */
function initArticle(){
  const root = document.querySelector('[data-article]');
  if(!root) return;
  const id = parseInt(new URLSearchParams(location.search).get('id') || '1', 10);
  const a = ARTICLES.find(x => x.id === id) || ARTICLES[0];
  const sec = SECTIONS[a.section];
  const set = (sel, o) => root.querySelectorAll(sel).forEach(el => { el.setAttribute('data-en', o.en); el.setAttribute('data-zh', o.zh); el.textContent = L(o); });
  set('[data-a="title"]', a.title);
  set('[data-a="section"]', { en: `${sec.en} ${pad(a.num)}`, zh: `${sec.zh} ${pad(a.num)}` });
  root.querySelectorAll('[data-a="date"]').forEach(el => el.textContent = a.date);
  root.querySelectorAll('[data-a="tags"]').forEach(el => {
    el.innerHTML = a.tags.map(t => `<a class="ig-tag" href="${PFX}insight-v2.html?tag=${t}">#${TAGS[t].en}</a>`).join('');
  });
  document.title = `${a.title.en} – JOY Interior Design`;

  /* 返回目錄: back to the exact list page/tab the visitor came from */
  let back = null; try{ back = sessionStorage.getItem('joy-insight-back'); }catch(_){}
  root.querySelectorAll('[data-a="back"]').forEach(el => el.href = back || `${PFX}insight-v2.html${a.section === 'owner-guide' ? '?tab=owner-guide' : ''}`);

  /* previous / next inside the same section */
  const same = ARTICLES.filter(x => x.section === a.section);
  const i = same.indexOf(a);
  const pn = (el, x, lbl) => {
    if(!x){ el.classList.add('off'); el.removeAttribute('href'); return; }
    el.href = `${PFX}article.html?id=${x.id}`;
    el.innerHTML = `<small ${bi(lbl)}>${L(lbl)}</small><span ${bi(x.title)}>${L(x.title)}</span>`;
  };
  pn(root.querySelector('[data-a="prev"]'), same[i - 1], { en: '‹ Previous', zh: '‹ 上一篇' });
  pn(root.querySelector('[data-a="next"]'), same[i + 1], { en: 'Next ›', zh: '下一篇 ›' });

}

/* =========================================================
   HARBOUR GREEN — row-layout gallery.
   GALLERY_ROWS mimics what the WordPress meta box saves:
   [{layout:'3', images:[id,id,id]}, …]
   ========================================================= */
const ROW_LABEL = {
  '1':  { zh: '1 張（全寬）',      cols: 1 },
  '2':  { zh: '2 張（平均）',      cols: 2 },
  '3':  { zh: '3 張（平均）',      cols: 3 },
  '2L': { zh: '2 張（左大右細）',  cols: 2 },
  '2R': { zh: '2 張（左細右大）',  cols: 2 }
};
function initRows(){
  const box = document.querySelector('[data-rows]');
  if(!box || typeof GALLERY_ROWS === 'undefined') return;
  box.innerHTML = GALLERY_ROWS.map(r => {
    const imgs = r.images.map((src, k) => {
      const d = ['', 'd1', 'd2'][k % 3];
      /* big file only where the photo is shown wide; WordPress picks sizes via srcset */
      const wide = r.layout === '1' || (r.layout === '2L' && k === 0) || (r.layout === '2R' && k === 1);
      return `<div class="zoom reveal ${d}"><img src="${wide ? src.big : src.small}" onerror="this.onerror=null;this.src='${src.small}'" class="cover" data-lightbox alt="" loading="lazy" decoding="async"></div>`;
    }).join('');
    return `<div class="g-row g-${r.layout}">${imgs}</div>`;
  }).join('');

  /* backend mock: what staff would see in 項目相片 / Project Gallery */
  const admin = document.querySelector('[data-admin]');
  if(admin){
    admin.innerHTML = GALLERY_ROWS.map((r, i) => `
      <div class="adm-row">
        <span class="adm-handle" title="拖拉排序">&#8942;&#8942;</span>
        <span class="adm-no">第 ${i + 1} 行</span>
        <select disabled>${Object.keys(ROW_LABEL).map(k => `<option ${k === r.layout ? 'selected' : ''}>${ROW_LABEL[k].zh}</option>`).join('')}</select>
        <div class="adm-thumbs">${r.images.map(s => `<img src="${s.small}" alt="">`).join('')}</div>
        <span class="adm-x" title="刪除此行">&times;</span>
      </div>`).join('') + '<div class="adm-add">＋ 新增一行</div>';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initRows(); initInsightV1(); initInsightV2(); initArticle();
});
