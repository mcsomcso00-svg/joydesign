/* =========================================================
   JOY Interior Design — Shared JS (Draft)
   ========================================================= */

/* ---------- WhatsApp number (PLACEHOLDER — replace later) ---------- */
const WHATSAPP_NUMBER = '85290159333'; // +852 9015 9333
/* Make.com webhook -> WhatsApp Cloud API (full auto-send). Empty = skip. */
const MAKE_WEBHOOK = 'https://hook.eu1.make.com/tu7fgq7apmd9981nsriqv7ztc4usaxcv';

/* ---------- Mobile menu ---------- */
function initMenu(){
  const burger = document.querySelector('.hamburger');
  const links = document.querySelector('.nav-links');
  if(burger && links){
    burger.addEventListener('click', ()=> links.classList.toggle('open'));
  }
}

/* ---------- Hero slider ---------- */
function initSlider(){
  const slides = document.querySelectorAll('.hero .slide');
  const dots = document.querySelectorAll('.hero-dots button');
  if(!slides.length) return;
  let i = 0;
  const show = n =>{
    slides.forEach((s,k)=> s.classList.toggle('active', k===n));
    dots.forEach((d,k)=> d.classList.toggle('active', k===n));
    i = n;
  };
  dots.forEach((d,k)=> d.addEventListener('click', ()=> show(k)));
  show(0);
  setInterval(()=> show((i+1) % slides.length), 5000);
}

/* ---------- Fade-in on scroll ---------- */
function initReveal(){
  const els = document.querySelectorAll('.reveal');
  // Fallback: if IntersectionObserver is unavailable, just show everything.
  if(!('IntersectionObserver' in window)){
    els.forEach(el=> el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} });
  },{threshold:.12});
  els.forEach(el=> io.observe(el));
  // Safety net: reveal anything still hidden after 2.5s (e.g. preview panels
  // that never fire scroll/intersection events) so content is never stuck.
  setTimeout(()=> document.querySelectorAll('.reveal:not(.in)').forEach(el=>{
    const r = el.getBoundingClientRect();
    if(r.top < window.innerHeight + 200) el.classList.add('in');
  }), 2500);
}

/* ---------- Lightbox with prev/next arrows ---------- */
function initLightbox(){
  const allBoxes = Array.from(document.querySelectorAll('[data-lightbox]'));
  if(!allBoxes.length) return;
  // only the photos currently visible (an article keeps a hidden copy for the other language)
  let boxes = allBoxes;
  const refresh = ()=>{ boxes = allBoxes.filter(b=> b.offsetParent !== null); };
  let lb = document.querySelector('.lightbox');
  if(!lb){
    lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.innerHTML = '<button class="close" aria-label="close">&times;</button>'
      + '<button class="lb-nav lb-prev" aria-label="previous">&#8249;</button>'
      + '<div class="lb-content"></div>'
      + '<button class="lb-nav lb-next" aria-label="next">&#8250;</button>';
    document.body.appendChild(lb);
  }
  const content = lb.querySelector('.lb-content');
  let current = 0;
  const render = ()=>{
    content.innerHTML = '';
    const clone = boxes[current].cloneNode(true);
    clone.style.cursor = 'default';
    clone.removeAttribute('data-lightbox');
    content.appendChild(clone);
  };
  const open = b =>{ refresh(); current = Math.max(0, boxes.indexOf(b)); render(); lb.classList.add('open'); };
  const close = ()=> lb.classList.remove('open');
  const step  = d =>{ current = (current + d + boxes.length) % boxes.length; render(); };

  allBoxes.forEach(b=> b.addEventListener('click', ()=> open(b)));
  lb.querySelector('.lb-prev').addEventListener('click', e=>{ e.stopPropagation(); step(-1); });
  lb.querySelector('.lb-next').addEventListener('click', e=>{ e.stopPropagation(); step(1); });
  lb.addEventListener('click', e=>{ if(e.target===lb || e.target.classList.contains('close')) close(); });
  document.addEventListener('keydown', e=>{
    if(!lb.classList.contains('open')) return;
    if(e.key==='Escape') close();
    else if(e.key==='ArrowLeft') step(-1);
    else if(e.key==='ArrowRight') step(1);
  });
}

/* ---------- Contact form -> WhatsApp ---------- */
function initContactForm(){
  const form = document.querySelector('#contactForm');
  if(!form) return;
  form.addEventListener('submit', e=>{
    e.preventDefault();
    const name = form.name.value.trim();
    const phone = form.phone.value.trim();
    const email = form.email.value.trim();
    const detail = form.detail.value.trim();

    // 1) Full auto-send: POST to Make webhook (form-encoded = no CORS preflight)
    if(MAKE_WEBHOOK){
      try{
        fetch(MAKE_WEBHOOK, { method:'POST', body:new URLSearchParams({name, phone, email, detail}) }).catch(()=>{});
      }catch(_){}
    }

    // 2) Fallback: open WhatsApp prefilled for the visitor to tap send
    const lang = document.documentElement.lang === 'zh' ? 'zh' : 'en';
    const msg = lang==='zh'
      ? `JOY 網站查詢%0A姓名：${name}%0A電話：${phone}%0AEmail：${email}%0A內容：${detail}`
      : `JOY website enquiry%0AName: ${name}%0APhone: ${phone}%0AEmail: ${email}%0AMessage: ${detail}`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank');
  });
}

/* ---------- Language toggle (簡 / 繁 / EN) ----------
   Content is written in English + Traditional Chinese. 簡 = the Traditional text converted
   to Simplified in the browser (OpenCC, js/vendor/opencc-t2cn.js); nothing extra to type. */
let scConv = null, scNodes = [];
function getScConverter(){
  if(scConv) return scConv;
  if(window.OpenCC && window.OpenCC.Converter){ scConv = window.OpenCC.Converter({from:'hk', to:'cn'}); }
  return scConv;
}
const hasCJK = t => /[㐀-鿿]/.test(t);
function scRestore(){
  scNodes.forEach(r=>{ if(r.node.isConnected) r.node.nodeValue = r.orig; });
  scNodes = [];
}
function scConvertDOM(){
  const conv = getScConverter(); if(!conv) return;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode(n){
      const p = n.parentElement;
      if(!p || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(p.tagName)) return NodeFilter.FILTER_REJECT;
      if(p.closest('.lang, .l-en, [data-sc], .l-sc')) return NodeFilter.FILTER_REJECT;   // skip staff-written Simplified text
      return hasCJK(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
    }
  });
  const nodes = []; while(walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n=>{ const o = n.nodeValue, c = conv(o); if(c !== o){ scNodes.push({node:n, orig:o}); n.nodeValue = c; } });
  document.querySelectorAll('[data-ph-zh]').forEach(el=>{ el.setAttribute('placeholder', conv(el.getAttribute('data-ph-zh'))); });
}
function applyLang(lang){
  if(lang !== 'zh' && lang !== 'sc') lang = 'en';
  const base = lang==='en' ? 'en' : 'zh';
  scRestore();
  document.documentElement.lang = base;
  document.documentElement.setAttribute('data-script', lang==='sc' ? 'sc' : (lang==='zh' ? 'tc' : ''));
  document.querySelectorAll('[data-en]').forEach(el=>{
    let val = base==='zh' ? el.getAttribute('data-zh') : el.getAttribute('data-en');
    if(lang==='sc' && el.getAttribute('data-sc')) val = el.getAttribute('data-sc');   // staff-written Simplified wins
    if(val!==null) el.textContent = val;
  });
  document.querySelectorAll('[data-ph-en]').forEach(el=>{
    el.setAttribute('placeholder', base==='zh' ? el.getAttribute('data-ph-zh') : el.getAttribute('data-ph-en'));
  });
  if(lang==='sc') scConvertDOM();
  document.querySelectorAll('.lang button').forEach(b=>{
    b.classList.toggle('active', b.dataset.lang===lang);
  });
  localStorage.setItem('joy-lang', lang);
}
function initLang(){
  document.querySelectorAll('.lang button').forEach(b=>{
    b.addEventListener('click', ()=> applyLang(b.dataset.lang));
  });
  applyLang(localStorage.getItem('joy-lang') || 'en');
}

/* ---------- WhatsApp float link ---------- */
function initWaFloat(){
  document.querySelectorAll('.wa-float').forEach(a=>{
    a.href = `https://wa.me/${WHATSAPP_NUMBER}`;
    a.target = '_blank';
  });
}

document.addEventListener('DOMContentLoaded', ()=>{
  initMenu(); initSlider(); initReveal(); initLightbox();
  initContactForm(); initLang(); initWaFloat();
});
