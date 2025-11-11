/* =========================
   SCRIPT.JS — REESCRITO
   - cursor (dot + aura) com easing estável
   - typing effect (index) with language toggle
   - theme toggle
   - nav link interception (fade)
   - contact form -> whatsapp
========================= */

document.addEventListener('DOMContentLoaded', () => {
  
  // ---------- marca o link ativo no header conforme a página atual ----------
(function setActiveNavByPath(){
  const navLinks = document.querySelectorAll('#main-header .nav-links a');
  if (!navLinks.length) return;
  // extrai o filename (ex: index.html). Se root '/', considera index.html
  const path = window.location.pathname.split('/').pop() || 'index.html';
  navLinks.forEach(a => {
    // remove qualquer active anterior
    a.classList.remove('active');
    const href = a.getAttribute('href');
    // compara somente o filename padrão
    if (href && href.split('/').pop() === path) {
      a.classList.add('active');
    }
  });
})();

  /* ---------------------------
     1) TYPING (index)
     --------------------------- */
  // Animação de digitação com nome colorido
document.addEventListener("DOMContentLoaded", () => {
  const typingText = document.getElementById("typing-text");
  if (typingText) {
    const text = `Olá, eu sou o <span class="name">Leonardo</span>!`;
    let index = 0;
    function type() {
      typingText.innerHTML = text.slice(0, index++);
      if (index <= text.length) {
        setTimeout(type, 75);
      }
    }
    type();
  }
});

  /* ---------------------------
     2) THEME TOGGLE
     --------------------------- */
  const themeBtn = document.getElementById('theme-toggle');
  if (themeBtn) {
    // restore preference if saved
    try {
      const saved = localStorage.getItem('site-theme');
      if (saved === 'light') document.body.classList.add('light');
    } catch (e) {}
    themeBtn.addEventListener('click', () => {
      document.body.classList.toggle('light');
      try {
        localStorage.setItem('site-theme', document.body.classList.contains('light') ? 'light' : 'dark');
      } catch (e) {}
    });
  }

  /* ---------------------------
     3) LANGUAGE TOGGLE
     --------------------------- */
  const langBtn = document.getElementById('lang-toggle');
  const translations = {
    pt: { home:"Início", about:"Sobre Mim", projects:"Projetos", contact:"Contato" },
    en: { home:"Home", about:"About Me", projects:"Projects", contact:"Contact" }
  };
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      lang = (lang === 'pt') ? 'en' : 'pt';
      langBtn.textContent = (lang === 'pt') ? '🇧🇷' : '🇺🇸';

      // translate nav and any data-i18n elements (if present)
      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang] && translations[lang][key]) el.textContent = translations[lang][key];
      });

      // restart typing effect if present
      if (typedEl) startTyping();
    });
  }

  /* ---------------------------
     4) CURSOR (dot + aura) with stable easing
     --------------------------- */
  // create if not exist
  let dot = document.getElementById('cursor-trail');
  let aura = document.getElementById('cursor-aura');

  if (!dot) {
    dot = document.createElement('div');
    dot.id = 'cursor-trail';
    document.body.appendChild(dot);
  }
  if (!aura) {
    aura = document.createElement('div');
    aura.id = 'cursor-aura';
    document.body.appendChild(aura);
  }

  // state
  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let dotX = pointerX;
  let dotY = pointerY;
  let auraX = pointerX;
  let auraY = pointerY;
  let lastTime = performance.now();

  // pointer move updates target
  function updatePointer(e) {
    pointerX = e.clientX;
    pointerY = e.clientY;
  }
  window.addEventListener('pointermove', updatePointer, {passive:true});
  window.addEventListener('touchmove', (e)=> {
    if (e.touches && e.touches[0]) {
      pointerX = e.touches[0].clientX;
      pointerY = e.touches[0].clientY;
    }
  }, {passive:true});

  // animation loop uses delta time for stability across framerates
  function cursorLoop(now) {
    const dt = Math.min(60, now - lastTime) / 16.6667; // normalized dt (~1 at 60fps)
    lastTime = now;

    // easing factors (per-frame scaled by dt)
    const easeDot = 0.28 * dt;   // faster follow
    const easeAura = 0.08 * dt;  // slower lagging aura

    dotX += (pointerX - dotX) * easeDot;
    dotY += (pointerY - dotY) * easeDot;
    auraX += (pointerX - auraX) * easeAura;
    auraY += (pointerY - auraY) * easeAura;

    // apply transforms
    dot.style.transform = `translate(${dotX}px, ${dotY}px) translate(-50%, -50%)`;
    aura.style.transform = `translate(${auraX}px, ${auraY}px) translate(-50%, -50%)`;

    requestAnimationFrame(cursorLoop);
  }
  requestAnimationFrame(cursorLoop);

  /* Hide cursor elements when mouse leaves window (optional nicety) */
  window.addEventListener('mouseout', (e) => {
    if (!e.relatedTarget) {
      dot.style.opacity = '0';
      aura.style.opacity = '0';
    }
  });
  window.addEventListener('mouseover', () => {
    dot.style.opacity = '1';
    aura.style.opacity = (document.body.classList.contains('light') ? '0.12' : '0.14');
  });

  /* ---------------------------
     5) NAV LINK INTERCEPTION + PAGE TRANSITION
     --------------------------- */
  document.querySelectorAll('#main-header .nav-links a').forEach(a=>{
    a.addEventListener('click', (ev) => {
      ev.preventDefault();
      const href = a.getAttribute('href');
      // add fade then navigate
      document.body.classList.add('fade-out');
      setTimeout(()=> window.location.href = href, 300);
    });
  });

  /* ---------------------------
     6) CONTACT FORM -> WHATSAPP
     --------------------------- */
  const contactForm = document.getElementById('contact-form') || document.querySelector('.contact-card form');
  if (contactForm) {
    contactForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const name = (contactForm.querySelector('[name="name"]')||{value:''}).value.trim();
      const email = (contactForm.querySelector('[name="email"]')||{value:''}).value.trim();
      const message = (contactForm.querySelector('[name="message"]')||{value:''}).value.trim();
      const phone = '5531995589556'; // substitua pelo seu número (formato internacional)
      const text = encodeURIComponent(`Olá, meu nome é ${name}\nEmail: ${email}\n\n${message}`);
      const url = `https://api.whatsapp.com/send?phone=${phone}&text=${text}`;
      window.open(url, '_blank');
    });
  }

  /* ---------------------------
     7) small: set initial lang button text if present
     --------------------------- */
  if (langBtn) langBtn.textContent = (lang === 'pt' ? '🇧🇷' : '🇺🇸');

  /* End DOMContentLoaded */
});
