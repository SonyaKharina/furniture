// Scroll progress for the four product chapters. CSS handles the visual effect.
const chapters = Array.from(document.querySelectorAll('.chapter'), chapter => ({
  chapter,
  stage: chapter.querySelector('.chapter-stage'),
  content: chapter.querySelector('.chapter-content')
}));
const animated = matchMedia('(min-width: 901px) and (min-height: 660px) and (prefers-reduced-motion: no-preference), (max-width: 900px) and (min-height: 500px) and (prefers-reduced-motion: no-preference)');
let framePending = false;
const clamp = (value) => Math.max(0, Math.min(1, value));

function updateChapters() {
  framePending = false;
  for (const { chapter, stage } of chapters) {
    if (!chapter.classList.contains('is-scroll')) continue;
    const distance = chapter.offsetHeight - stage.offsetHeight;
    const progress = clamp(-chapter.getBoundingClientRect().top / Math.max(distance, 1));
    chapter.style.setProperty('--progress', progress);
    chapter.style.setProperty('--reveal', clamp((progress - 0.18) / 0.53));
  }
}

function requestUpdate() {
  if (framePending) return;
  framePending = true;
  requestAnimationFrame(updateChapters);
}

function setMode() {
  for (const { chapter, stage, content } of chapters) {
    chapter.classList.toggle('is-scroll', animated.matches);
    // Keep the static layout when the text cannot fit (e.g. at high zoom).
    if (animated.matches && content.offsetTop + content.offsetHeight > stage.clientHeight - 12) {
      chapter.classList.remove('is-scroll');
    }
  }
  requestUpdate();
}

animated.addEventListener('change', setMode);
window.addEventListener('scroll', requestUpdate, { passive: true });
window.addEventListener('resize', setMode);
document.fonts.ready.then(setMode);
setMode();
