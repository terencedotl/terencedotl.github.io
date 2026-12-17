const switcher = document.querySelector('.tutorial-switcher');

// Glossary positions its topic list using the toolbar height. The course readers already measure theirs.
const glossaryBar = document.querySelector('header .shell');
if (glossaryBar) {
  new ResizeObserver(() => {
    document.documentElement.style.setProperty('--bar', glossaryBar.parentElement.offsetHeight + 'px');
  }).observe(glossaryBar);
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
