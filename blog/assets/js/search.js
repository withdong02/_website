(() => {
  const query = document.querySelector('#paper-search-query');
  const status = document.querySelector('.paper-search-status');
  const results = document.querySelector('.paper-search-results');
  const retry = document.querySelector('.paper-search-retry');
  const normalize = text => text.normalize('NFKC').toLowerCase();
  let posts = [];

  function showResults() {
    const terms = normalize(query.value).trim().split(/\s+/).filter(Boolean);
    const matches = terms.length ? posts.filter(post => terms.every(term => post.text.includes(term))) : [];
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
      query.disabled = false;
      showResults();
    } catch {
      status.textContent = 'Search could not load.';
      retry.hidden = false;
    }
  }

  query.addEventListener('input', showResults);
  retry.addEventListener('click', loadIndex);
  loadIndex();
})();
