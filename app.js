const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const appEl = document.getElementById('app');
const navLinks = $$('nav a[data-route]');
// Ensure app has base styles manipulated by CSS (we added earlier snippet)
function showContent(html) {
  // remove active to trigger "hide" transition then replace content
  appEl.classList.remove('active');
  // small delay to allow CSS transition out, then inject new content
  setTimeout(() => {
    appEl.innerHTML = html;
    // re-focus main region for accessibility
    appEl.setAttribute('tabindex', '-1');
    appEl.focus();
    // allow next tick for DOM to render, then add active for transition in
    requestAnimationFrame(() => {
      appEl.classList.add('active');
    });
  }, 120);
}
// Normalize route from location.hash or pathname
function getCurrentRoute() {
  // Prefer hash routes (#/about). If none, use pathname (for history API)
  if (location.hash && location.hash.startsWith('#/')) {
    return location.hash.slice(2) || '/';
  }
  // handle root ("/") or "/about"
  const path = location.pathname || '/';
  return path === '/' ? '/' : path.replace(/^\//, '');
}
function setActiveNav(route) {
  navLinks.forEach(a => {
    const r = (a.dataset.route || '').replace(/^\//, '') || '/';
    if ((r === '/' && route === '/') || (r !== '/' && r === route)) {
      a.classList.add('active');
      a.setAttribute('aria-current', 'page');
    } else {
      a.classList.remove('active');
      a.removeAttribute('aria-current');
    }
  });
}
// navigate: route string like '/', 'about', 'services', 'contact'
function navigate(route, { replace = false, updateHash = true } = {}) {
  // update URL: prefer hash because current links use #/
  if (updateHash) {
    const desiredHash = '#/' + (route === '/' ? '' : route);
    if (replace) history.replaceState({}, '', desiredHash);
    else history.pushState({}, '', desiredHash);
  } else {
    // fallback to history pushState with pathname (if you want clean urls)
    const path = '/' + (route === '/' ? '' : route);
    if (replace) history.replaceState({}, '', path);
    else history.pushState({}, '', path);
  }

  renderRoute(route);
}
// Templates (Home, About, Services, Contact)
function homeTemplate() {
  return `
    <section class="hero container" aria-labelledby="hero-heading">
      <div class="hero-text">
        <h1 id="hero-heading" class="page-title" aria-live="polite">Loading...</h1>
        <p class="page-text">We build beautiful, performant experiences that scale. Nexura combines design, engineering and growth strategy to move your brand forward.</p>
        <div style="margin-top:22px;">
          <button class="btn-primary" id="cta-get-started" aria-label="Get Started">Get Started</button>
        </div>
      </div>
      <div class="hero-visual" aria-hidden="true" style="min-width:280px;max-width:380px;">
        <!-- Modern visual / placeholder — you can replace with SVG/image -->
        <div style="padding:28px;border-radius:14px;background:linear-gradient(180deg, rgba(255,255,255,0.02), rgba(255,255,255,0.01));box-shadow:0 8px 40px rgba(0,0,0,0.5);">
          <h3 style="margin:0;color:#bff6ff;">Nexura — Modern Digital Craft</h3>
          <p style="color:#9feaf0;font-size:0.95rem;">Design systems • Web & Mobile • Growth</p>
        </div>
      </div>
    </section>
  `;
}
function aboutTemplate() {
  return `
    <section class="about container" aria-labelledby="about-heading">
      <h2 id="about-heading" class="page-title">About Nexura</h2>
      <p class="page-text">
        Nexura is a compact team of designers, engineers and product thinkers. We focus on practical innovation — delivering measurable outcomes through elegant interfaces and robust code.
      </p>
      <p class="page-text" style="margin-top:12px;">
        Our approach blends research-driven design and modern engineering: rapid prototyping, iterative testing, and production-ready solutions that scale.
      </p>
    </section>
  `;
}
function servicesTemplate() {
  return `
    <section class="services container" aria-labelledby="services-heading">
      <h2 id="services-heading" class="page-title">Our Services</h2>
      <p class="page-text">Choose services tailored to your business phase — design for product-market fit, development for scale, and growth for measurable traction.</p>

      <div class="service-boxes" style="margin-top:22px;">
        <article class="service-card" tabindex="0" role="article" aria-labelledby="s1-title" data-service="design">
          <span id="s1-title" class="title">Design</span>
          <span class="description">Human-centered interfaces, design systems, and prototypes that convert users into customers.</span>
        </article>

        <article class="service-card" tabindex="0" role="article" aria-labelledby="s2-title" data-service="development">
          <span id="s2-title" class="title">Development</span>
          <span class="description">Modern front-end and back-end engineering: fast, scalable, and maintainable products.</span>
        </article>

        <article class="service-card" tabindex="0" role="article" aria-labelledby="s3-title" data-service="marketing">
          <span id="s3-title" class="title">Marketing</span>
          <span class="description">Growth strategies, paid acquisition, and content that drives reliable traffic.</span>
        </article>

        <article class="service-card" tabindex="0" role="article" aria-labelledby="s4-title" data-service="support">
          <span id="s4-title" class="title">Support</span>
          <span class="description">DevOps, monitoring, and responsive support to keep your product healthy.</span>
        </article>
      </div>
    </section>
  `;
}
function contactTemplate() {
  return `
    <section class="contact container" aria-labelledby="contact-heading">
      <h2 id="contact-heading" class="page-title">Get in touch</h2>
      <p class="page-text">Ready to start a project? Use our quick form or email us and we'll get back within one business day.</p>

      <div style="margin-top:18px;">
        <a href="https://docs.google.com/forms/d/e/1FAIpQLSfdv3jMF4a5lVE_8y8N0hrNCnZGNUeLawHncWiYchQQwai8lg/viewform?usp=header" target="_blank" rel="noopener noreferrer">
          <button class="btn-secondary">Open Contact Form</button>
        </a>
      </div>
    </section>
  `;
}
// Page-specific enhancement functions
function runHomeEnhancements() {
  // Typing animation on #hero-heading (improved and robust)
  const heading = document.getElementById('hero-heading');
  if (!heading) return;
  const texts = [
    "Transform Your Business",
    "Empower Your Digital Presence",
    "Innovate with Nexura",
    "Build. Design. Succeed."
  ];
  let ti = 0, ci = 0, deleting = false;
  let typingTimer = null;
  function tick() {
    const txt = texts[ti];
    if (!deleting) {
      ci++;
      heading.textContent = txt.substring(0, ci);
      if (ci === txt.length) {
        // pause before deleting
        deleting = true;
        clearTimeout(typingTimer);
        typingTimer = setTimeout(tick, 900);
        return;
      }
    } else {
      ci--;
      heading.textContent = txt.substring(0, ci);
      if (ci === 0) {
        deleting = false;
        ti = (ti + 1) % texts.length;
      }
    }
    // vary speed slightly for natural effect
    const speed = deleting ? 50 : 90;
    typingTimer = setTimeout(tick, speed);
  }
  // Kick off
  clearTimeout(typingTimer);
  ci = 0;
  deleting = false;
  tick();
  // CTA button: link to contact
  const cta = document.getElementById('cta-get-started');
  if (cta) {
    cta.addEventListener('click', () => navigate('contact'));
  }
}
function runServicesEnhancements() {
  const cards = $$('.service-card', appEl);
  if (!cards.length) return;
  // Initialize: hide descriptions, show title
  cards.forEach(card => {
    const title = card.querySelector('.title');
    const desc = card.querySelector('.description');
    if (desc) desc.style.display = 'none';
    if (title) title.style.display = 'block';
    // Hover & keyboard accessibility
    card.addEventListener('mouseenter', () => {
      if (title) title.style.display = 'none';
      if (desc) desc.style.display = 'block';
    });
    card.addEventListener('mouseleave', () => {
      if (desc) desc.style.display = 'none';
      if (title) title.style.display = 'block';
    });
    // Keyboard focus for accessibility
    card.addEventListener('focus', () => {
      if (title) title.style.display = 'none';
      if (desc) desc.style.display = 'block';
    });
    card.addEventListener('blur', () => {
      if (desc) desc.style.display = 'none';
      if (title) title.style.display = 'block';
    });
    // Optional: clicking a card navigates to contact with prefill (example)
    card.addEventListener('click', () => {
      // you could attach data-service to prefill form; for now just open contact
      navigate('contact');
    });
  });
}
// Router: render route into #app
function renderRoute(route) {
  setActiveNav(route === '' ? '/' : route);
  // Choose template
  let html = `<div class="page"> <h2 class="page-title">Not Found</h2><p class="page-text">Page doesn't exist.</p></div>`;
  switch (route) {
    case '/':
    case '':
    case undefined:
      html = homeTemplate();
      break;
    case 'about':
      html = aboutTemplate();
      break;
    case 'services':
      html = servicesTemplate();
      break;
    case 'contact':
      html = contactTemplate();
      break;
    default:
      html = `<section class="container"><h2 class="page-title">404 — Not Found</h2><p class="page-text">We couldn't find that page.</p></section>`;
  }
  // Inject content with transitions
  showContent(html);
  // After content inserted, run any page-specific JS (slightly delayed to ensure DOM exists)
  setTimeout(() => {
    // small accessibility live region update
    appEl.setAttribute('aria-live', 'polite');

    if (route === '/' || route === '' || route === undefined) {
      runHomeEnhancements();
    } else if (route === 'services') {
      runServicesEnhancements();
    }
    // remove aria-live attribute after a short while to avoid verbosity for screen readers
    setTimeout(() => appEl.removeAttribute('aria-live'), 1200);
  }, 180);
}
// Init & Event Binding
function bindNavLinks() {
  // handle clicks on nav items (data-route) — use event delegation
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest('a[data-route]');
    if (!a) return;
    ev.preventDefault();
    // derive route from data-route or href
    let route = (a.dataset.route || '').replace(/^#\//, '') || '/';
    // if route contains leading slash remove it for consistency
    if (route.startsWith('/')) route = route.slice(1);
    // normalize root
    route = route === '' ? '/' : route;
    navigate(route, { updateHash: true });
  });
}
function handlePopStateOrHash() {
  // If using history API (popstate) or user changes hash manually
  const currentRoute = getCurrentRoute();
  renderRoute(currentRoute);
}
// initialize router on load
function initRouter() {
  bindNavLinks();
  // handle both hash changes and popstate (back/forward)
  window.addEventListener('hashchange', handlePopStateOrHash);
  window.addEventListener('popstate', handlePopStateOrHash);
  // initial render based on current URL
  const startRoute = getCurrentRoute();
  // ensure #/ route present for consistency when opening index.html
  if (!location.hash || !location.hash.startsWith('#/')) {
    // replace to keep history clean
    if (startRoute === '/' || startRoute === '') {
      history.replaceState({}, '', '#/');
    } else {
      history.replaceState({}, '', '#/' + startRoute);
    }
  }
  renderRoute(startRoute === '' ? '/' : startRoute);
  // re-apply active class once content loaded
  setTimeout(() => appEl.classList.add('active'), 250);
}
// Kickoff on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initRouter);
} else {
  initRouter();
}
document.addEventListener("DOMContentLoaded", () => {
  const heading = document.getElementById("hero-heading");

  const texts = [
    "Transform Your Business",
    "Empower Your Digital Presence",
    "Innovate with Nexura",
    "Build. Design. Succeed."
  ];

  let textIndex = 0;
  let charIndex = 0;
  let isDeleting = false;

  let lastTime = 0;
  let delay = 120; // base speed

  function smoothType(timestamp) {
    if (timestamp - lastTime < delay) {
      requestAnimationFrame(smoothType);
      return;
    }
    lastTime = timestamp;

    const current = texts[textIndex];

    if (!isDeleting) {
      // Typing phase
      heading.textContent = current.substring(0, charIndex + 1);
      charIndex++;

      delay = 90 + Math.random() * 80; // realistic typing

      if (charIndex === current.length) {
        delay = 1200; // pause at end
        isDeleting = true;
      }
    } else {
      // Deleting phase
      heading.textContent = current.substring(0, charIndex - 1);
      charIndex--;
      delay = 40 + Math.random() * 60; // faster delete

      if (charIndex === 0) {
        isDeleting = false;
        textIndex = (textIndex + 1) % texts.length;
        delay = 600; // pause before next word
      }
    }

    requestAnimationFrame(smoothType);
  }

  requestAnimationFrame(smoothType);
});
document.querySelectorAll('.service-card').forEach(card => {
  const title = card.querySelector('.title');
  const desc = card.querySelector('.description');
  // Hide description initially
  desc.style.display = "none";
  function showDescription() {
    title.style.display = "none";
    desc.style.display = "block";
  }
  function hideDescription() {
    desc.style.display = "none";
    title.style.display = "block";
  }
  // Mouse hover
  card.addEventListener("mouseenter", showDescription);
  card.addEventListener("mouseleave", hideDescription);
  // Keyboard accessibility
  card.addEventListener("focus", showDescription);
  card.addEventListener("blur", hideDescription);
});