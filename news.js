function setupNewsDemo(container) {
  const categories = container.querySelectorAll('.categories button');
  const cards = Array.from(container.querySelectorAll('.news-cards a'));
  const [prevButton, nextButton] = container.querySelectorAll('.pager button');
  const status = container.querySelector('.pager [role="status"]');
  const pageSize = 2;
  let page = 0;

  function renderPage(index) {
    const category = container.querySelector('[aria-pressed="true"]').textContent;
    const matches = cards.filter(card => card.dataset.category === category);
    const count = Math.ceil(matches.length / pageSize);
    page = Math.max(0, Math.min(index, count - 1));
    const start = page * pageSize;
    const visible = matches.slice(start, start + pageSize);
    cards.forEach(card => {
      card.hidden = !visible.includes(card);
    });
    status.textContent = category + ' · ' + (page + 1) + ' / ' + count;
    prevButton.disabled = page === 0;
    nextButton.disabled = page >= count - 1;
  }

  categories.forEach(button => {
    button.addEventListener('click', () => {
      categories.forEach(item => item.setAttribute('aria-pressed', item === button));
      renderPage(0);
    });
  });
  prevButton.addEventListener('click', () => renderPage(page - 1));
  nextButton.addEventListener('click', () => renderPage(page + 1));
  renderPage(0);
}

document.querySelectorAll('.news-demo').forEach(setupNewsDemo);
