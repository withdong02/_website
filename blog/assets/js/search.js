(() => {
  const query = document.querySelector('#paper-search-query');
  const status = document.querySelector('.paper-search-status');
  const results = document.querySelector('.paper-search-results');
  const empty = document.querySelector('.paper-search-empty');
  const retry = document.querySelector('.paper-search-retry');
  const normalize = text => text.normalize('NFKC').toLowerCase();
  let posts;

  function showResults() {
    if (!posts) return;
    const terms = normalize(query.value).trim().split(/\s+/).filter(Boolean);
    const matches = terms.length ? posts.filter(post => terms.every(term => post.text.includes(term))) : [];
    empty.hidden = !terms.length || matches.length > 0;
    status.textContent = terms.length ? (matches.length ? `${matches.length} found` : 'No articles found.') : '';
    results.replaceChildren(...matches.map(post => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = post.url;
      link.textContent = post.title;
      item.append(link);
      if (post.summary) {
        const summary = document.createElement('p');
        summary.textContent = post.summary;
        item.append(summary);
      }
      return item;
    }));
  }

  async function loadIndex() {
    retry.hidden = true;
    status.textContent = 'Loading articles…';
    try {
      const response = await fetch('/posts/index.json');
      if (!response.ok) throw new Error('Search index unavailable');
      posts = (await response.json()).map(post => ({ ...post, text: normalize(post.text) }));
      showResults();
    } catch {
      status.textContent = 'Search could not load.';
      retry.hidden = false;
    }
  }

  document.querySelector('.paper-search-link').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    query.focus();
  });
  query.addEventListener('input', showResults);
  retry.addEventListener('click', loadIndex);
  loadIndex();
})();
