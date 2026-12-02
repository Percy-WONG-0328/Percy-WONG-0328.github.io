(() => {
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');
  menu?.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  });

  const photos = [...document.querySelectorAll('[data-lightbox]')];
  if (photos.length) {
    const dialog = document.createElement('dialog');
    dialog.className = 'lightbox';
    dialog.setAttribute('aria-label', '照片预览');
    dialog.innerHTML = '<button class="lightbox-close" aria-label="关闭图片预览">关闭 ×</button><button class="lightbox-prev" aria-label="上一张图片">‹</button><div class="lightbox-stage"><img alt=""></div><button class="lightbox-next" aria-label="下一张图片">›</button><p class="lightbox-caption" aria-live="polite"></p>';
    document.body.append(dialog);
    const image = dialog.querySelector('img');
    const caption = dialog.querySelector('.lightbox-caption');
    let current = 0, origin, touchX = 0, scrollY = 0;
    function show(index) {
      current = (index + photos.length) % photos.length;
      image.src = photos[current].href;
      image.alt = photos[current].querySelector('img')?.alt || '';
      caption.textContent = `${current + 1} / ${photos.length} · ${photos[current].dataset.caption || image.alt}`;
    }
    photos.forEach((link, i) => link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || !dialog.showModal) return;
      event.preventDefault(); origin = link; scrollY = window.scrollY; show(i);
      dialog.showModal(); document.body.style.overflow = 'hidden';
      dialog.querySelector('.lightbox-close').focus();
    }));
    dialog.querySelector('.lightbox-close').addEventListener('click', () => dialog.close());
    dialog.querySelector('.lightbox-prev').addEventListener('click', () => show(current - 1));
    dialog.querySelector('.lightbox-next').addEventListener('click', () => show(current + 1));
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); }
    });
    dialog.addEventListener('click', event => { if (event.target === dialog || event.target.className === 'lightbox-stage') dialog.close(); });
    dialog.addEventListener('close', () => { document.body.style.overflow = ''; window.scrollTo(0, scrollY); origin?.focus({preventScroll:true}); });
    dialog.addEventListener('touchstart', event => { touchX = event.changedTouches[0].clientX; }, {passive:true});
    dialog.addEventListener('touchend', event => {
      const delta = event.changedTouches[0].clientX - touchX;
      if (Math.abs(delta) > 60) show(current + (delta < 0 ? 1 : -1));
    }, {passive:true});
  }

  const input = document.querySelector('#search-input');
  if (!input) return;
  const results = document.querySelector('#search-results');
  const status = document.querySelector('#search-status');
  const retry = document.querySelector('#search-retry');
  let index = null, pending = null, timer;
  const normalize = value => String(value).normalize('NFKC').toLocaleLowerCase().trim();
  async function load() {
    if (index) return index;
    if (!pending) {
      pending = fetch(input.dataset.index).then(response => {
        if (!response.ok) throw new Error('index');
        return response.json();
      }).then(data => { index = data.pages; return index; }).finally(() => { pending = null; });
    }
    return pending;
  }
  async function search() {
    const query = normalize(input.value);
    results.replaceChildren(); retry.hidden = true;
    if (!query) { status.textContent = '输入关键词，开始查找。'; return; }
    status.textContent = '正在查找…'; results.setAttribute('aria-busy','true');
    try {
      const pages = await load();
      if (normalize(input.value) !== query) return;
      const terms = query.split(/\s+/).filter(Boolean);
      const matches = pages.map(page => {
        const fields = [page.title, [...page.destinations, ...page.tags].join(' '), page.summary, page.content].map(normalize);
        const weights = [12,8,4,1];
        if (!terms.every(term => fields.some(field => field.includes(term)))) return null;
        return {page, score:terms.reduce((total,term) => total + fields.reduce((sum,field,i) => sum + (field.includes(term) ? weights[i] : 0),0),0)};
      }).filter(Boolean).sort((a,b) => b.score - a.score || b.page.date.localeCompare(a.page.date));
      status.textContent = matches.length ? `找到 ${matches.length} 篇游记` : `没有找到“${input.value.trim()}”，试试其他关键词。`;
      for (const {page} of matches) {
        const link = document.createElement('a'); link.className='search-result'; link.href=page.url;
        const title = document.createElement('h2'); title.textContent=page.title;
        const summary = document.createElement('p');
        const position = normalize(page.content).indexOf(terms[0]);
        const excerpt = page.content.slice(Math.max(0,position-25), Math.max(0,position-25)+120);
        summary.textContent = excerpt || page.summary;
        const meta = document.createElement('small'); meta.textContent=[page.date,...page.destinations].join(' · ');
        link.append(title,summary,meta); results.append(link);
      }
    } catch {
      if (normalize(input.value) !== query) return;
      status.textContent = '搜索索引加载失败，请重试。'; retry.hidden=false;
    } finally { results.setAttribute('aria-busy','false'); }
  }
  input.addEventListener('input', () => { clearTimeout(timer); timer=setTimeout(search,180); });
  retry.addEventListener('click', search);
})();
