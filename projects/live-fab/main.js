(() => {
  const chapters = [...document.querySelectorAll('.chapter')];
  const navList = document.querySelector('.chapter-nav ol');
  const progress = document.querySelector('.reading-progress i');
  const hero = document.querySelector('.hero');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const links = chapters.map((chapter, index) => {
    const title = chapter.dataset.label || chapter.querySelector('h2')?.textContent.trim().replace(/\s+/g, ' ') || `Chapter ${index + 1}`;
    if (!chapter.id) chapter.id = `chapter-${String(index + 1).padStart(2, '0')}`;
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = `#${chapter.id}`;
    link.textContent = title;
    link.setAttribute('aria-label', `${String(index + 1).padStart(2, '0')} ${title}`);
    item.append(link);
    navList.append(item);
    return { chapter, item, link };
  });

  function markActive(chapter) {
    for (const entry of links) {
      const active = entry.chapter === chapter;
      entry.item.classList.toggle('active', active);
      if (active) entry.link.setAttribute('aria-current', 'location');
      else entry.link.removeAttribute('aria-current');
    }
  }

  let current;
  const clamp = value => Math.min(1, Math.max(0, value));
  let framePending = false;
  function updateScroll() {
    framePending = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    const active = scrollY >= max - 1 ? chapters.at(-1)
      : chapters.findLast(chapter => chapter.getBoundingClientRect().top <= innerHeight * .35);
    if (active !== current) {
      markActive(active);
      current = active;
    }
    if (reducedMotion.matches) return;

    const heroRect = hero.getBoundingClientRect();
    const fraction = clamp(-heroRect.top / heroRect.height);
    hero.style.setProperty('--hero-shift', `${fraction * 7}vh`);
    hero.style.setProperty('--hero-copy-opacity', String(clamp(1 - fraction * 1.45)));
  }
  function requestScrollUpdate() {
    if (!framePending) {
      framePending = true;
      requestAnimationFrame(updateScroll);
    }
  }
  addEventListener('scroll', requestScrollUpdate, { passive: true });
  addEventListener('resize', requestScrollUpdate, { passive: true });
  updateScroll();

  const panels = [...document.querySelectorAll('.frame-panel')];
  if ('IntersectionObserver' in window && panels.length) {
    try {
      const panelObserver = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          entry.target.classList.add('is-visible');
          panelObserver.unobserve(entry.target);
        }
      }), { rootMargin: '250px 0px' });
      panels.forEach(panel => {
        if (panel.getBoundingClientRect().top <= innerHeight) panel.classList.add('is-visible');
        else panelObserver.observe(panel);
      });
      document.documentElement.classList.add('js-ready');
    } catch {
      document.documentElement.classList.remove('js-ready');
      panels.forEach(panel => panel.classList.add('is-visible'));
    }
  }

  const charts = [...document.querySelectorAll('.chart')];
  const animateCharts = () => charts.forEach(chart => chart.classList.add('chart-live'));
  if ('IntersectionObserver' in window) {
    const chartObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('chart-live');
        chartObserver.unobserve(entry.target);
      }
    }), { threshold: .25 });
    charts.forEach(chart => chartObserver.observe(chart));
  } else animateCharts();

  const heroVideo = hero.querySelector('video');
  if (!reducedMotion.matches) heroVideo.play().catch(() => {});
  reducedMotion.addEventListener?.('change', event => {
    requestScrollUpdate();
    if (event.matches) heroVideo.pause();
    else heroVideo.play().catch(() => {});
  });

  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = event.target;
    if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
    if (event.key.toLowerCase() === 'h') window.location.href = '../';
  });
})();
