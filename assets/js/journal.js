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

})();
