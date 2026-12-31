(() => {
  const chapters = [...document.querySelectorAll('.chapter')];
  const navList = document.querySelector('.chapter-nav ol');
  const progress = document.querySelector('.reading-progress i');
  const hero = document.querySelector('.hero');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const links = chapters.map((chapter, index) => {
    const title = chapter.dataset.label || chapter.querySelector('h2')?.textContent.trim().replace(/\s+/g, ' ') || `Chapter ${index + 1}`;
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
    if (reducedMotion.matches) {
      hero.style.removeProperty('--hero-shift');
      hero.style.removeProperty('--hero-copy-opacity');
      return;
    }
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

  document.addEventListener('toggle', requestScrollUpdate, true);

  const guide = document.querySelector('.guide');
  if (guide) {
    const image = guide.querySelector('.guide-stage img');
    const caption = guide.querySelector('.guide-caption');
    const number = caption.querySelector('.guide-number');
    const title = caption.querySelector('strong');
    const copy = caption.querySelector('p');
    const steps = [...guide.querySelectorAll('.guide-select button')];
    const play = guide.querySelector('.guide-play');
    const pause = guide.querySelector('.guide-pause');
    const pin = guide.querySelector('.guide-pin');
    let timer;
    let activeStep = 0;
    let playRequested = !reducedMotion.matches;
    function showStep(index) {
      activeStep = index % steps.length;
      const data = steps[activeStep].dataset;
      image.src = data.image;
      image.alt = data.title;
      number.textContent = String(activeStep + 1).padStart(2, '0');
      title.textContent = data.title;
      copy.textContent = data.copy;
      guide.dataset.step = String(activeStep + 1);
      pin.textContent = number.textContent;
      steps.forEach((button, i) => button.setAttribute('aria-pressed', String(i === activeStep)));
    }
    let guideIsVisible = !('IntersectionObserver' in window);
    function syncPlayback() {
      const playing = playRequested && guideIsVisible && !document.hidden;
      clearInterval(timer);
      if (playing) timer = setInterval(() => showStep(activeStep + 1), 5000);
      play.setAttribute('aria-pressed', String(playing));
      pause.setAttribute('aria-pressed', String(!playing));
      caption.setAttribute('aria-live', playing ? 'off' : 'polite');
    }
    function setPlaying(requested) {
      playRequested = requested;
      syncPlayback();
    }
    steps.forEach((button, index) => button.addEventListener('click', () => {
      setPlaying(false);
      showStep(index);
    }));
    image.addEventListener('click', () => setPlaying(false));
    play.addEventListener('click', () => setPlaying(true));
    pause.addEventListener('click', () => setPlaying(false));
    showStep(0);
    if ('IntersectionObserver' in window) {
      const guideObserver = new IntersectionObserver(([entry]) => {
        guideIsVisible = entry.isIntersecting && entry.intersectionRatio >= .15;
        syncPlayback();
      }, { threshold: .15 });
      guideObserver.observe(guide);
    } else syncPlayback();
    document.addEventListener('visibilitychange', syncPlayback);
    reducedMotion.addEventListener?.('change', event => {
      if (event.matches) setPlaying(false);
    });
  }

  const volume = document.querySelector('#lot-volume');
  if (volume) {
    const lotSteps = [250, 300, 350, 500, 1000, 2000];
    const output = document.querySelector('#lot-output');
    const result = document.querySelector('#calc-value');
    const gridCalculatedValue = document.querySelector('#grid-calculated-value');
    const grid = document.querySelector('.equipment-grid');
    const cells = Array.from({ length: 624 }, () => {
      const cell = document.createElement('i');
      cell.setAttribute('aria-hidden', 'true');
      grid.append(cell);
      return cell;
    });
    const update = () => {
      const lots = lotSteps[Number(volume.value)];
      const equipment = lots * 4666.25 / 86400;
      output.value = `${lots.toLocaleString('ko-KR')} Lot/가상일`;
      result.textContent = `${equipment.toFixed(2)}대`;
      gridCalculatedValue.textContent = equipment.toFixed(2);
      volume.setAttribute('aria-valuetext', `${lots.toLocaleString('ko-KR')} Lot/가상일, 계산상 평균 장비 ${equipment.toFixed(2)}대`);
      const whole = Math.floor(equipment);
      grid.style.setProperty('--fill', `${(equipment - whole) * 100}%`);
      cells.forEach((cell, index) => {
        cell.classList.toggle('calculated', index < whole);
        cell.classList.toggle('partial', index === whole);
        cell.classList.toggle('observed', index < 12);
        cell.classList.toggle('observed-partial', index === 12);
      });
      grid.setAttribute('aria-label', `624대 격자. 투입량 ${lots.toLocaleString('ko-KR')} Lot/가상일의 정적 작업량은 ${equipment.toFixed(2)}대, 관측 기준은 12.45대`);
    };
    volume.addEventListener('input', update);
    volume.closest('details').addEventListener('toggle', event => {
      if (!event.target.open) {
        volume.value = '0';
        update();
      }
    });
    update();
  }

  const lotTrace = document.querySelector('.lot-trace');
  if (lotTrace) {
    const events = [...lotTrace.querySelectorAll('.lot-event')];
    const detail = lotTrace.querySelector('.lot-event-detail');
    const descriptions = [
      '웨이퍼 25장 모두 폐기 판정을 받았다.',
      'Lot 113의 최종 반송 요청이 기록됐다.',
      '빈 운반차가 Lot 113으로 접근 중이었다.',
      '실험 종료 시점까지 인계 실적에 집계되지 않았다.'
    ];
    events.forEach((button, index) => button.addEventListener('click', () => {
      events.forEach((item, i) => item.setAttribute('aria-pressed', String(i === index)));
      detail.textContent = descriptions[index];
    }));
  }

  const revealTargets = [...document.querySelectorAll('.chapter-heading, .note, .frame-panel, .context-figure, .table-wrap, .calculator, .metric-pair, .experiment-grid, .timeline, .lot-trace, .occupancy')];
  if ('IntersectionObserver' in window && revealTargets.length) {
    try {
      const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      }), { rootMargin: '160px 0px', threshold: 0 });
      revealTargets.forEach(target => {
        target.classList.add('reveal-item');
        if (target.getBoundingClientRect().top <= innerHeight) target.classList.add('is-visible');
        else revealObserver.observe(target);
      });
      document.documentElement.classList.add('js-ready');
    } catch {
      document.documentElement.classList.remove('js-ready');
      revealTargets.forEach(target => target.classList.add('is-visible'));
    }
  } else revealTargets.forEach(target => target.classList.add('is-visible'));

  const film = document.querySelector('.closing-film');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) film.pause();
      else if (!reducedMotion.matches) film.play().catch(() => {});
    }, { threshold: .25 }).observe(film);
  }

  const heroVideo = hero.querySelector('video');
  if (!reducedMotion.matches) heroVideo.play().catch(() => {});
  reducedMotion.addEventListener?.('change', event => {
    requestScrollUpdate();
    if (event.matches) { heroVideo.pause(); film.pause(); }
    else heroVideo.play().catch(() => {});
  });

  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const target = event.target;
    if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return;
    if (event.key.toLowerCase() === 'h') window.location.href = '../';
  });
})();
