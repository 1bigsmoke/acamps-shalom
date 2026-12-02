/* ════════════════════════════════════════════════════════════
   JS 1/3 — ✏️ EDITE AQUI: LINKS DOS 3 BOTÕES DO FINAL
   ────────────────────────────────────────────────────────────
   instagramAcamps → perfil do Instagram do Acamps
   instagramShalom → perfil do Instagram da Comunidade
   whatsapp        → 55 + DDD + número (só dígitos)
                     ex.: https://wa.me/5585987654321
                     com mensagem pronta:
                     https://wa.me/5585987654321?text=Oi!%20Quero%20saber%20mais%20sobre%20o%20Acamps%202027
   ════════════════════════════════════════════════════════════ */
const LINKS = {
  instagramAcamps: "https://www.instagram.com/",
  instagramShalom: "https://www.instagram.com/comunidadeshalom",
  whatsapp:        "https://wa.me/"
};

// aplica os links acima nos botões marcados com data-link
document.querySelectorAll('[data-link]').forEach(function (anchor) {
  const chave = anchor.getAttribute('data-link');
  if (LINKS[chave]) anchor.href = LINKS[chave];
});

/* ════════════════════════════════════════════════════════════
   JS 2/3 — MOTOR DE ROLAGEM
   (rolagem suave + troca de fotos + barra de progresso)
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  // ---------- helpers ----------
  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }
  function smooth(t)        { return t * t * (3 - 2 * t); }  // suavização (smoothstep)

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- elementos da página ----------
  const track   = document.getElementById('scrollyTrack');
  const bar     = document.getElementById('progressBar');
  const topbar  = document.getElementById('topbar');
  const heroIn  = document.getElementById('heroInner');
  const poster  = document.getElementById('posterWrap');
  const year    = document.getElementById('yearTitle');
  const counter = document.getElementById('counter');
  const hint    = document.getElementById('stageHint');
  const dotsBox = document.getElementById('dots');

  const slides = Array.prototype.map.call(document.querySelectorAll('.slide'), function (el) {
    return {
      el:   el,
      img:  el.querySelector('.slide-imgwrap'),
      copy: el.querySelector('.slide-copy')
    };
  });
  const N = slides.length;

  // ---------- pontinhos de navegação (criados via JS) ----------
  const dots = [];
  slides.forEach(function (_, i) {
    const b = document.createElement('button');
    b.className = 'dot';
    b.setAttribute('aria-label', 'Ir para a foto ' + (i + 1));
    b.addEventListener('click', function () {
      window.scrollTo({
        top: T + (i / (N - 1)) * D,
        behavior: reduce ? 'auto' : 'smooth'
      });
    });
    dotsBox.appendChild(b);
    dots.push(b);
  });

  // ---------- medidas da página ----------
  let vh = window.innerHeight;  // altura real da tela
  let T = 0;                    // onde começa o trilho das fotos
  let D = 1;                    // distância rolável dentro do trilho
  let docH = 1;                 // altura total rolável do site

  function setVh() {
    document.documentElement.style.setProperty('--vh', window.innerHeight + 'px');
  }

  function measure() {
    vh = window.innerHeight;
    setVh();
    T = track.getBoundingClientRect().top + window.scrollY;
    D = Math.max(1, track.offsetHeight - vh);
    docH = Math.max(1, document.documentElement.scrollHeight - vh);
  }

  measure();
  window.addEventListener('resize', measure);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', measure);
  window.addEventListener('orientationchange', function () { setTimeout(measure, 250); });
  window.addEventListener('load', measure);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

  // ---------- rolagem suave ----------
  let target = window.scrollY;
  let cur = target;
  let lastAct = -1;

  window.addEventListener('scroll', function () {
    target = window.scrollY;
  }, { passive: true });

  // ---------- desenho de cada quadro ----------
  function render(y) {
    // barra de progresso do topo
    bar.style.transform = 'scaleX(' + clamp(y / docH, 0, 1).toFixed(4) + ')';

    // mostra a barra fixa depois de sair do hero
    topbar.classList.toggle('show', y > vh * 0.62);

    // parallax do hero
    const hs = clamp(y, 0, vh);
    if (!reduce) {
      poster.style.transform = 'translate3d(0,' + (hs * 0.16).toFixed(1) + 'px,0)';
      year.style.transform   = 'translate3d(0,' + (hs * 0.28).toFixed(1) + 'px,0)';
    }
    heroIn.style.opacity = (1 - clamp((y - vh * 0.12) / (vh * 0.6), 0, 1)).toFixed(3);

    // troca de fotos: f = posição fracionária entre 0 e N-1
    const p = clamp((y - T) / D, 0, 1);
    const f = p * (N - 1);

    for (let i = 0; i < N; i++) {
      const d   = f - i;
      const vis = clamp(1 - Math.abs(d), 0, 1);
      const e   = smooth(vis);
      const s   = slides[i];

      s.el.style.opacity = e.toFixed(3);
      s.el.style.visibility = vis > 0.002 ? 'visible' : 'hidden';

      // zoom cinematográfico + leve deslocamento vertical
      if (!reduce) {
        s.img.style.transform =
          'scale(' + (1.14 - 0.12 * e).toFixed(4) + ') ' +
          'translate3d(0,' + (d * -2.2).toFixed(2) + '%,0)';
      } else {
        s.img.style.transform = 'none';
      }

      // texto entra um pouco depois da foto
      const cop = clamp((vis - 0.45) / 0.4, 0, 1);
      s.copy.style.opacity = cop.toFixed(3);
      s.copy.style.transform = 'translate3d(0,' + ((1 - cop) * 34).toFixed(1) + 'px,0)';
    }

    // contador "01 / 05" e pontinho ativo
    const act = Math.round(f);
    if (act !== lastAct) {
      lastAct = act;
      counter.textContent = ('0' + (act + 1)).slice(-2) + ' / ' + ('0' + N).slice(-2);
      dots.forEach(function (dt, i) { dt.classList.toggle('on', i === act); });
    }

    // dica "continue rolando" só aparece na primeira foto
    hint.style.opacity = p < 0.06 ? '1' : '0';
  }

  // ---------- loop de animação ----------
  function tick() {
    const k = reduce ? 1 : 0.13;
    cur += (target - cur) * k;
    if (Math.abs(target - cur) < 0.05) cur = target;
    render(cur);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  /* ══════════════════════════════════════════════════════════
     JS 3/3 — ANIMAÇÕES DE ENTRADA (reveals)
     ══════════════════════════════════════════════════════════ */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16 });

    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }
})();

