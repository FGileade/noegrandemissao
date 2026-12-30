// Abertura Gileade Games: vídeo sem som, 4 s, uma vez por sessão, sem pular. Se não começar em 6 s, sai sozinha.
(() => {
  try {
    if (location.pathname.startsWith('/sso/') || sessionStorage.getItem('gg-abertura') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    sessionStorage.setItem('gg-abertura', '1');
  } catch { return; }
  const no = document.createElement('div');
  no.className = 'abertura';
  no.setAttribute('role', 'img');
  no.setAttribute('aria-label', 'Abertura Gileade Games');
  const video = document.createElement('video');
  Object.assign(video, { src: '/abertura/gileade-games-v3.mp4', muted: true, autoplay: true, playsInline: true, disablePictureInPicture: true });
  video.setAttribute('playsinline', '');
  no.append(video);
  const segurar = (e) => { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); };
  const tipos = ['keydown', 'keyup', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'contextmenu'];
  const sair = () => { tipos.forEach((t) => window.removeEventListener(t, segurar, true)); no.remove(); window.NoeAbertura = false; };
  window.NoeAbertura = true;
  tipos.forEach((t) => window.addEventListener(t, segurar, { capture: true, passive: false }));
  const limite = setTimeout(sair, 6000);
  video.addEventListener('playing', () => { clearTimeout(limite); setTimeout(sair, 4000); }, { once: true });
  video.addEventListener('error', sair, { once: true });
  document.body.append(no);
  video.play?.().catch(() => undefined);
})();
