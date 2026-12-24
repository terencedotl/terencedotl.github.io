const block = document.querySelector('.cg-code');
const button = block?.querySelector('.cg-copy');
const code = block?.querySelector('code');
const label = block?.querySelector('.cg-copy-label');
const status = block?.querySelector('.cg-copy-status');

if (button && code) {
  let timer;

  async function copyText(text) {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fall back to the selection-based command below.
      }
    }
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.append(field);
    field.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch {
      // Manual selection stays available.
    }
    field.remove();
    return copied;
  }

  button.addEventListener('click', async () => {
    const copied = await copyText(code.textContent);
    clearTimeout(timer);
    button.dataset.state = copied ? 'copied' : 'failed';
    button.setAttribute('aria-label', copied ? 'Install command copied' : 'Copy npm install command');
    if (label) label.textContent = copied ? 'Copied' : 'Copy';
    if (status) status.textContent = copied ? 'Install command copied.' : 'Copy failed. Select the command to copy it.';
    if (!copied) {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
    timer = setTimeout(() => {
      button.dataset.state = '';
      button.setAttribute('aria-label', 'Copy npm install command');
      if (label) label.textContent = 'Copy';
      if (status) status.textContent = '';
    }, 1800);
  });
}
