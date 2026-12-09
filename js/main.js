(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Cabecera: fondo al bajar */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Menú móvil */
  const burger = $('.nav__burger');
  const menu = $('#menu');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    menu.hidden = !open;
    menu.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    nav.classList.toggle('scrolled', open || scrollY > 30);
  };
  burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); burger.focus(); } });
  matchMedia('(min-width: 1081px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

  /* Enlace activo según la sección */
  const links = $$('.nav__links a');
  const secs = links.map((a) => $(a.getAttribute('href'))).filter(Boolean);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('is-on', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  secs.forEach((s) => spy.observe(s));

  /* Aparición al entrar */
  const rev = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      rev.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  $$('.reveal').forEach((el) => {
    const sib = [...el.parentElement.children].filter((c) => c.classList.contains('reveal'));
    el.style.transitionDelay = Math.min(sib.indexOf(el) * 70, 350) + 'ms';
    rev.observe(el);
  });

  /* Contadores */
  const count = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      count.unobserve(en.target);
      const el = en.target;
      const to = +el.dataset.count;
      if (reduce || el.hasAttribute('data-plain')) return;
      const t0 = performance.now();
      const dur = 1400;
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach((el) => count.observe(el));

  /* Carrusel de medios: duplica la lista para el bucle y botón de pausa */
  const track = $('.marquee__track');
  if (track) {
    $$('li', track).forEach((li) => {
      const c = li.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      $('img', c).alt = '';
      track.appendChild(c);
    });
    const pause = $('.brands__pause');
    const mq = $('.marquee');
    if (reduce) pause.hidden = true;
    pause.addEventListener('click', () => {
      const p = mq.classList.toggle('is-paused');
      pause.setAttribute('aria-pressed', p);
      pause.textContent = p ? 'Reanudar' : 'Pausar';
    });
  }

  /* Trayectoria: flechas, contador y barra */
  const rail = $('.timeline__rail');
  if (rail) {
    const items = $$('.stage', rail);
    const num = $('.timeline__count b');
    const bar = $('.timeline__bar i');
    const [prev, next] = $$('.timeline__ctrl .arrow');
    const step = () => items[1].offsetLeft - items[0].offsetLeft;
    const update = () => {
      const max = rail.scrollWidth - rail.clientWidth;
      const p = max > 0 ? rail.scrollLeft / max : 1;
      const idx = Math.min(items.length - 1, Math.round(rail.scrollLeft / step()));
      num.textContent = String(idx + 1).padStart(2, '0');
      bar.style.transform = `scaleX(${0.1 + p * 0.9})`;
      prev.disabled = rail.scrollLeft < 4;
      next.disabled = rail.scrollLeft > max - 4;
    };
    $$('.timeline__ctrl .arrow').forEach((b) => b.addEventListener('click', () => {
      rail.scrollBy({ left: step() * +b.dataset.dir, behavior: reduce ? 'auto' : 'smooth' });
    }));
    rail.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        rail.scrollBy({ left: step() * (e.key === 'ArrowRight' ? 1 : -1), behavior: reduce ? 'auto' : 'smooth' });
      }
    });
    rail.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    addEventListener('resize', update);
    update();
  }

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

  const y = $('#y');
  if (y) y.textContent = new Date().getFullYear();
})();
