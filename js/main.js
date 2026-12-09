(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const smooth = reduce ? 'auto' : 'smooth';

  /* Fecha del día, como en la cabecera de un periódico */
  const fecha = $('#fecha');
  if (fecha) {
    fecha.textContent = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Madrid' }).format(new Date());
  }
  const y = $('#y');
  if (y) y.textContent = new Date().getFullYear();

  /* Barra de secciones: al quedarse fija aparece el nombre */
  const nav = $('#nav');
  const mast = $('.mast');
  new IntersectionObserver(([en]) => nav.classList.toggle('stuck', !en.isIntersecting), { threshold: 0 }).observe(mast);

  /* Sección activa */
  const links = $$('.sections__links a');
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => {
        const on = a.getAttribute('href') === '#' + en.target.id;
        a.classList.toggle('is-on', on);
        if (on) {
          const box = a.parentElement;
          const l = a.offsetLeft - box.clientWidth / 2 + a.offsetWidth / 2;
          box.scrollTo({ left: l, behavior: smooth });
        }
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  links.forEach((a) => { const s = $(a.getAttribute('href')); if (s) spy.observe(s); });
  ['#contacto'].forEach((id) => { const s = $(id); if (s) spy.observe(s); });

  /* Teletipo: duplica los titulares para el bucle */
  const track = $('.ticker__track');
  if (track) $$('li', track).forEach((li) => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c); });

  /* Aparición al entrar */
  const rev = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); rev.unobserve(en.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
  $$('.reveal').forEach((el) => {
    const sib = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
    el.style.transitionDelay = Math.min(sib.indexOf(el) * 70, 280) + 'ms';
    rev.observe(el);
  });

  /* Contadores */
  const count = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      count.unobserve(en.target);
      const el = en.target;
      if (reduce || el.hasAttribute('data-plain')) return;
      const to = +el.dataset.count;
      const t0 = performance.now();
      const step = (t) => {
        const p = Math.min((t - t0) / 1300, 1);
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach((el) => count.observe(el));

  /* Secciones «en directo»: radio (ON AIR) y televisión (rótulo) */
  const live = new IntersectionObserver((entries) => {
    entries.forEach((en) => en.target.classList.toggle('is-live', en.isIntersecting));
  }, { threshold: 0.35 });
  $$('.radio, .tv').forEach((s) => live.observe(s));

  /* Dial de radio */
  const dial = $('.dial');
  if (dial) {
    const tabs = $$('[role="tab"]', dial);
    const img = $('#radio-img');
    const cap = $('#radio-cap');
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;
        $('#' + t.getAttribute('aria-controls')).classList.toggle('is-on', on);
      });
      dial.style.setProperty('--pos', tab.style.getPropertyValue('--x'));
      $('.dial__needle', dial).style.left = tab.style.getPropertyValue('--x');
      const panel = $('#' + tab.getAttribute('aria-controls'));
      if (img.getAttribute('src') !== panel.dataset.img) {
        img.classList.add('is-swap');
        setTimeout(() => { img.src = panel.dataset.img; cap.textContent = panel.dataset.cap; img.classList.remove('is-swap'); }, reduce ? 0 : 300);
      }
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (k) { e.preventDefault(); select(tabs[(i + k + tabs.length) % tabs.length], true); }
      });
    });
    select(tabs[1]);
  }

  /* Monitor de televisión: código de tiempo y cambio de programa */
  const tc = $('#tc');
  const tv = $('.tv');
  if (tc && tv) {
    let running = false;
    let t0 = performance.now();
    const pad = (n) => String(n).padStart(2, '0');
    const frame = (t) => {
      if (!running) return;
      const s = (t - t0) / 1000;
      tc.textContent = `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(Math.floor(s) % 60)}:${pad(Math.floor((s % 1) * 25))}`;
      requestAnimationFrame(frame);
    };
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !running && !reduce) { running = true; requestAnimationFrame(frame); }
      if (!en.isIntersecting) running = false;
    }).observe(tv);

    const screen = $('.monitor__screen');
    const timg = $('#tv-img');
    const progs = $$('.prog');
    progs.forEach((b) => b.addEventListener('click', () => {
      if (b.classList.contains('is-on')) return;
      progs.forEach((p) => { p.classList.toggle('is-on', p === b); p.setAttribute('aria-pressed', p === b); });
      screen.classList.remove('is-zap'); void screen.offsetWidth; screen.classList.add('is-zap');
      setTimeout(() => {
        timg.src = b.dataset.img; timg.alt = b.dataset.alt;
        $('#tv-low').textContent = b.dataset.low;
        $('#tv-credit').textContent = b.dataset.credit;
      }, reduce ? 0 : 150);
    }));
  }

  /* Hemeroteca: la línea roja avanza con el scroll; paralaje suave en «Mi tierra» */
  const eds = $('.editions');
  const land = $('.land');
  const landImg = land && $('img', land);
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const vh = innerHeight;
    if (eds) {
      const r = eds.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height));
      eds.style.setProperty('--p', p.toFixed(3));
    }
    if (landImg && !reduce) {
      const r = land.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) {
        const p = (r.top + r.height) / (vh + r.height);
        landImg.style.setProperty('--py', (-p * 16).toFixed(2) + '%');
      }
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* Formulario: prepara el correo */
  const form = $('#form');
  if (form) {
    const err = $('.form__err', form);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      const bad = [];
      $$('.field', form).forEach((f) => f.classList.remove('is-bad'));
      if (!d.nombre.trim()) bad.push(['nombre', 'tu nombre']);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) bad.push(['email', 'un correo válido']);
      if (!d.mensaje.trim()) bad.push(['mensaje', 'tu mensaje']);
      if (bad.length) {
        bad.forEach(([n]) => form.elements[n].closest('.field').classList.add('is-bad'));
        err.textContent = 'Falta ' + bad.map((b) => b[1]).join(', ').replace(/, ([^,]*)$/, ' y $1') + '.';
        err.hidden = false;
        form.elements[bad[0][0]].focus();
        return;
      }
      err.hidden = true;
      const subject = `${d.tema} · ${d.nombre.trim()}`;
      const body = `${d.mensaje.trim()}\n\n—\n${d.nombre.trim()}\n${d.email.trim()}`;
      location.href = `mailto:hola@timoncomunicacion.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }
})();
