const storageKey = 'ymhzone.blog.read-later.v1';
const pageSize = 7;

class BlogReadingList extends HTMLElement {
  connectedCallback() {
    this.events = new AbortController();
    const { signal } = this.events;
    const filterBar = this.querySelector('[data-filters]');
    const filters = [...filterBar.querySelectorAll('[data-filter]')];
    const savedCount = this.querySelector('[data-saved-count]');
    const savedHelp = this.querySelector('[data-saved-help]');
    const empty = this.querySelector('[data-empty]');
    const status = this.querySelector('[data-status]');
    const more = this.querySelector('[data-more]');
    const rows = [...this.querySelectorAll('[data-post]')];
    let saved = new Set();
    let filter = 'all';
    let limit = pageSize;

    function readSaved() {
      try {
        const stored = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
        if (Array.isArray(stored)) saved = new Set(stored.filter(value => typeof value === 'string'));
      } catch {
        // A malformed or unavailable store leaves the current session usable.
      }
    }

    function render() {
      let matching = 0;
      let count = 0;
      for (const row of rows) {
        const isSaved = saved.has(row.dataset.post);
        count += Number(isSaved);
        const bookmark = row.querySelector('[data-bookmark]');
        bookmark.setAttribute('aria-pressed', String(isSaved));
        bookmark.title = isSaved ? '移出稍后读' : '加入稍后读';
        const matches = filter === 'saved' ? isSaved : filter === 'all' || row.dataset.category === filter;
        if (matches) matching += 1;
        row.hidden = !matches || matching > limit;
      }
      savedCount.textContent = String(count);
      for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
      savedHelp.hidden = filter !== 'saved';
      empty.hidden = filter !== 'saved' || matching > 0;
      more.hidden = matching <= limit;
    }

    for (const button of filters) {
      button.addEventListener('click', () => {
        filter = button.dataset.filter;
        limit = pageSize;
        status.textContent = '';
        render();
      }, { signal });
    }

    for (const row of rows) {
      const bookmark = row.querySelector('[data-bookmark]');
      bookmark.hidden = false;
      bookmark.addEventListener('click', () => {
        const slug = row.dataset.post;
        const removed = saved.delete(slug);
        if (!removed) saved.add(slug);
        try {
          localStorage.setItem(storageKey, JSON.stringify([...saved]));
          status.textContent = '';
        } catch {
          status.textContent = '浏览器无法保存这次更改，离开页面后更改会丢失。';
        }
        render();
        if (row.hidden) {
          const visible = rows.filter(candidate => !candidate.hidden);
          const next = visible.find(candidate => rows.indexOf(candidate) > rows.indexOf(row)) ?? visible.at(-1);
          (next?.querySelector('[data-bookmark]') ?? filters.find(button => button.dataset.filter === filter))?.focus();
        }
      }, { signal });
    }

    more.addEventListener('click', () => {
      const hiddenBefore = rows.filter(row => row.hidden);
      limit += pageSize;
      render();
      hiddenBefore.find(row => !row.hidden)?.querySelector('a')?.focus();
    }, { signal });

    window.addEventListener('storage', event => {
      if (event.key !== storageKey && event.key !== null) return;
      readSaved();
      render();
    }, { signal });

    readSaved();
    render();
    filterBar.hidden = false;
  }

  disconnectedCallback() {
    this.events.abort();
  }
}

if (!customElements.get('blog-reading-list')) customElements.define('blog-reading-list', BlogReadingList);
