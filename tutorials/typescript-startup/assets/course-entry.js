(() => {
  const script = document.currentScript;
  if (new URLSearchParams(location.search).get('source') === '1') return;
  const target = new URL('../index.html', script.src);
  const aliases = { '#start': '#unit-getting-started', '#references': '#references' };
  target.hash = aliases[location.hash] ?? '#overview';
  location.replace(target.href);
})();
