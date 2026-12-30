const connection = navigator.connection;
const preloadViews = 'IntersectionObserver' in window && !connection?.saveData &&
  !['slow-2g', '2g'].includes(connection?.effectiveType);

const nearby = preloadViews && new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    nearby.unobserve(target);
    // The selected effect can still be showing a static poster.
    const displayed = target.closest('section').querySelector('.cg-shot img').src;
    for (const option of target.querySelectorAll('a')) {
      if (option.href === displayed) continue;
      const preview = new Image();
      preview.fetchPriority = 'low';
      preview.src = option.href;
      // The visible image can retry a failed speculative load on selection.
      preview.decode().catch(() => {});
    }
  }
}, { rootMargin: '600px 0px' });

for (const picker of document.querySelectorAll('.cg-picker')) {
  const section = picker.closest('section');
  const image = section.querySelector('.cg-shot img');
  const fullSize = section.querySelector('.cg-zoom');

  if (nearby) nearby.observe(picker);
  for (const option of picker.querySelectorAll('a')) {
    option.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      picker.querySelector('[aria-current]').removeAttribute('aria-current');
      option.setAttribute('aria-current', 'true');
      image.fetchPriority = 'high';
      image.src = option.href;
      image.loading = 'eager';
      image.alt = option.dataset.alt;
      fullSize.href = option.href;
    });
  }
}
