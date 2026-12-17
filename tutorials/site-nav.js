const switcher = document.querySelector('.tutorial-switcher');

// Keep header height tokens rounded up so sidebars and menus stay clear of wrapped toolbars.
const header = document.querySelector('body > header');
if (header) {
  const headerVar = header.classList.contains('app-bar') ? '--appbar-height' : '--bar';
  const syncHeaderHeight = () => {
    const height = Math.ceil(header.getBoundingClientRect().height);
    if (height > 0) document.documentElement.style.setProperty(headerVar, height + 'px');
  };
  syncHeaderHeight();
  new ResizeObserver(syncHeaderHeight).observe(header);
  window.addEventListener('resize', syncHeaderHeight);
  document.fonts?.ready?.then(syncHeaderHeight);
}

// Keep window-level scroll logic aligned with the below-header main scroll container.
const mainScroll = document.querySelector('body > .workspace, body > .shell.body');
if (mainScroll) {
  const resetRootScroll = () => {
    if (document.documentElement.scrollTop) document.documentElement.scrollTop = 0;
    if (document.body.scrollTop) document.body.scrollTop = 0;
  };
  resetRootScroll();
  window.addEventListener('pageshow', resetRootScroll);

  for (const [windowProp, elementProp] of [
    ['scrollY', 'scrollTop'],
    ['pageYOffset', 'scrollTop'],
    ['scrollX', 'scrollLeft'],
    ['pageXOffset', 'scrollLeft'],
  ]) {
    try {
      Object.defineProperty(window, windowProp, {
        configurable: true,
        enumerable: true,
        get: () => mainScroll[elementProp],
      });
    } catch { /* Keep native property if locked. */ }
  }

  const forwardScroll = (method) => (...args) => mainScroll[method](...args);
  window.scrollTo = forwardScroll('scrollTo');
  window.scroll = forwardScroll('scrollTo');
  window.scrollBy = forwardScroll('scrollBy');

  mainScroll.addEventListener('scroll', () => {
    window.dispatchEvent(new Event('scroll'));
  }, { passive: true });

  const editableSelector = 'input, textarea, select, [contenteditable], [role="listbox"], [role="menu"], [role="slider"], [role="spinbutton"], [role="tablist"], [role="tree"]';
  const spaceInteractiveSelector = 'a, button, summary, input, textarea, select, [contenteditable], [role="button"], [role="link"], [role="checkbox"], [role="radio"], [role="switch"]';
  const verticalScrollKeys = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ']);

  function findScrollTarget(node) {
    if (node && mainScroll.contains(node)) {
      for (let current = node; current && current !== mainScroll; current = current.parentElement) {
        if (!(current instanceof Element)) continue;
        const overflowY = getComputedStyle(current).overflowY;
        if ((overflowY === 'auto' || overflowY === 'scroll') && current.scrollHeight > current.clientHeight + 1) {
          return current;
        }
      }
    }
    return mainScroll;
  }

  document.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
    if (!verticalScrollKeys.has(event.key)) return;
    if (event.shiftKey && event.key !== ' ') return;
    if (document.querySelector('dialog[open]')) return;
    const target = event.target instanceof Element ? event.target : document.activeElement;
    if (target?.closest(editableSelector)) return;
    if (event.key === ' ' && target?.closest(spaceInteractiveSelector)) return;
    if (switcher?.open && target && switcher.contains(target)) return;

    const scroller = findScrollTarget(target);
    const pageStep = Math.max(40, Math.round(scroller.clientHeight * 0.875));
    switch (event.key) {
      case 'ArrowDown':
        scroller.scrollBy({ top: 40 });
        break;
      case 'ArrowUp':
        scroller.scrollBy({ top: -40 });
        break;
      case 'PageDown':
        scroller.scrollBy({ top: pageStep });
        break;
      case 'PageUp':
        scroller.scrollBy({ top: -pageStep });
        break;
      case ' ':
        scroller.scrollBy({ top: event.shiftKey ? -pageStep : pageStep });
        break;
      case 'Home':
        scroller.scrollTo({ top: 0 });
        break;
      case 'End':
        scroller.scrollTo({ top: scroller.scrollHeight });
        break;
      default:
        return;
    }
    event.preventDefault();
  });
}

const reader = document.querySelector('#reader');
const readerContent = reader?.querySelector('#content');
if (reader && readerContent) {
  reader.addEventListener('close', () => { readerContent.scrollTop = 0; });
}

function closeOutside(event) {
  if (!switcher.contains(event.target)) switcher.open = false;
}

document.addEventListener('click', closeOutside);
document.addEventListener('focusin', closeOutside);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && switcher.open) {
    switcher.open = false;
    switcher.querySelector('summary').focus();
  }
});
window.addEventListener('pageshow', () => { switcher.open = false; });
