for (const picker of document.querySelectorAll('.cg-picker')) {
  const section = picker.closest('section');
  const image = section.querySelector('.cg-shot img');
  const fullSize = section.querySelector('.cg-zoom');

  for (const option of picker.querySelectorAll('a')) {
    option.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      picker.querySelector('[aria-current]').removeAttribute('aria-current');
      option.setAttribute('aria-current', 'true');
      image.src = option.href;
      image.alt = option.dataset.alt;
      fullSize.href = option.href;
    });
  }
}
