(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const current = document.querySelector('#current');
  const progress = document.querySelector('#progress');
  let index = 0;
  const mobile = matchMedia('(max-width: 900px)');

  function show(next) {
    index = Math.max(0, Math.min(slides.length - 1, next));
    slides.forEach((slide, i) => {
      slide.classList.toggle('active', i === index);
      slide.inert = !mobile.matches && i !== index;
      const video = slide.querySelector('video');
      if (video && slide.inert) video.pause();
      else if (video) video.play().catch(() => {});
    });
    current.textContent = String(index + 1).padStart(2, '0');
    progress.style.width = `${(index + 1) * 10}%`;
  }
  document.querySelector('.prev').addEventListener('click', () => show(index - 1));
  document.querySelector('.next').addEventListener('click', () => show(index + 1));
  document.addEventListener('keydown', event => {
    if (modal.open) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = event.target;
    if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
    if (event.key.toLowerCase() === 'h') window.location.href = '../';
    if (mobile.matches) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); show(index + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); show(index - 1); }
  });
  mobile.addEventListener('change', () => show(index));
  show(0);

  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const counters = [...document.querySelectorAll('.hero-stats strong')].map(element => ({
      node: element.firstChild,
      value: Number(element.firstChild.nodeValue),
    }));
    const start = performance.now();
    function count(now) {
      const fraction = Math.min(1, Math.max(0, (now - start) / 1250));
      for (const { node, value } of counters) {
        node.nodeValue = (value * (1 - (1 - fraction) ** 3)).toFixed(2);
      }
      if (fraction < 1) requestAnimationFrame(count);
    }
    count(start);
  }

  function select(buttons, selected) {
    for (const item of buttons) {
      item.classList.toggle('active', item === selected);
      item.setAttribute('aria-pressed', String(item === selected));
    }
  }

  const modeButtons = [...document.querySelectorAll('[data-mode]')];
  const modeNote = document.querySelector('.switch-note');
  modeButtons.forEach(button => button.addEventListener('click', () => {
    select(modeButtons, button);
    modeNote.textContent = button.dataset.mode === 'server'
      ? '서버 상태를 함께 읽고 갱신하는 실행 구조'
      : '시뮬레이션을 독립 Worker에서 실행하는 구조';
  }));

  const fleetButtons = [...document.querySelectorAll('[data-fleet]')];
  const fleetValues = {
    '144': { dispatch: ['기준', 100 / 1.099], latency: ['1,399초', 100], empty: ['210.6km', 210.6 / 317.4 * 100] },
    '192': { dispatch: ['+9.9%', 100], latency: ['1,348.5초 · −3.6%', 1348.5 / 1399 * 100], empty: ['317.4km · +50.7%', 100] }
  };
  fleetButtons.forEach(button => button.addEventListener('click', () => {
    select(fleetButtons, button);
    const values = fleetValues[button.dataset.fleet];
    Object.entries(values).forEach(([key, [label, width]]) => {
      document.querySelector(`[data-label="${key}"]`).textContent = label;
      document.querySelector(`[data-value="${key}"]`).style.setProperty('--w', `${width}%`);
    });
  }));

  fleetButtons[0].click();

  const modal = document.querySelector('.modal');
  const modalImage = modal.querySelector('img');
  const closeButton = modal.querySelector('.modal-close');

  function openModal(button) {

    modalImage.src = button.dataset.full;
    modalImage.alt = button.querySelector('img').alt;
    modal.showModal();
    closeButton.focus();
  }
  modal.addEventListener('close', () => modalImage.removeAttribute('src'));
  document.querySelectorAll('.gallery-item').forEach(button => button.addEventListener('click', () => openModal(button)));
  closeButton.addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });
})();
