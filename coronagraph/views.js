for (const picker of document.querySelectorAll('.cg-picker')) {
  const section = picker.closest('section');
  const image = section.querySelector('.cg-shot img');
  const fullSize = section.querySelector('.cg-zoom');
  const totals = section.querySelectorAll('.cg-totals dd');

  for (const option of picker.querySelectorAll('a')) {
    option.addEventListener('click', event => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      picker.querySelector('[aria-current]').removeAttribute('aria-current');
      option.setAttribute('aria-current', 'true');
      image.src = option.href;
      image.alt = option.dataset.alt;
      fullSize.href = option.href;
      if (option.dataset.totals) {
        const values = option.dataset.totals.split(' ');
        totals.forEach((total, index) => { total.textContent = values[index]; });
      }
    });
  }
}
