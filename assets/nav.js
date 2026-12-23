// Close the product menu after a pointer click so it does not cover the page while scrolling.
for (const link of document.querySelectorAll('.nav-products > a')) {
  link.addEventListener('click', event => {
    if (event.detail) link.blur();
  });
}
