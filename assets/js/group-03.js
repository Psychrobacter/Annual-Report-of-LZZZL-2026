
(() => {
  const dock = document.getElementById('travelDock');
  const toggle = document.getElementById('dockToggle');
  if (!dock || !toggle) return;
  const mobile = matchMedia('(max-width:820px),(hover:none),(pointer:coarse)');
  const root = document.documentElement;
  let expanded = false;
  let hideTimer = 0;

  const zone = document.createElement('div');
  zone.className = 'v-dock-hotzone';
  zone.setAttribute('aria-hidden', 'true');
  document.body.appendChild(zone);

  function renderMobile() {
    const collapsed = mobile.matches && !expanded;
    // 收起的按钮不进入键盘焦点或读屏浏览顺序。
    if (collapsed && dock.contains(document.activeElement)) toggle.focus({preventScroll:true});
    dock.inert = collapsed;
    dock.classList.toggle('is-mobile-collapsed', collapsed);
    dock.setAttribute('aria-hidden', String(collapsed));
    root.classList.toggle('v-dock-expanded', mobile.matches && expanded);
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.setAttribute('aria-label', expanded ? '收起翻页导航' : '展开翻页导航');
  }
  function measureDock() {
    root.style.setProperty('--dock-height', dock.offsetHeight + 'px');
  }
  toggle.addEventListener('click', () => {
    expanded = !expanded;
    clearTimeout(hideTimer);
    renderMobile();
  });
  // 点击栏外收起，但不拦截页面本来的点击操作，弹窗内部交互也不受影响。
  document.addEventListener('click', (event) => {
    if (!mobile.matches || !expanded || event.target.closest('#travelDock,#dockToggle,dialog')) return;
    expanded = false;
    renderMobile();
  }, {capture:true});
  mobile.addEventListener('change', () => {
    expanded = false;
    clearTimeout(hideTimer);
    dock.classList.remove('is-dock-open');
    renderMobile();
    measureDock();
  });
  if ('ResizeObserver' in window) new ResizeObserver(measureDock).observe(dock);
  else window.addEventListener('resize', measureDock);

  // 桌面端继续通过底部热区和键盘焦点展开。
  const open = () => {
    if (mobile.matches) return;
    clearTimeout(hideTimer);
    dock.classList.add('is-dock-open');
  };
  const close = (delay = 260) => {
    if (mobile.matches) return;
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      if (!dock.matches(':hover') && !dock.querySelector(':focus-visible')) {
        dock.classList.remove('is-dock-open');
      }
    }, delay);
  };
  zone.addEventListener('pointerenter', open);
  zone.addEventListener('pointerdown', open);
  dock.addEventListener('pointerenter', open);
  dock.addEventListener('focusin', open);
  zone.addEventListener('pointerleave', () => close(300));
  dock.addEventListener('pointerleave', () => close(260));
  dock.addEventListener('focusout', () => close(120));
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
    clearTimeout(hideTimer);
    if (mobile.matches) { expanded = false; renderMobile(); }
    else dock.classList.remove('is-dock-open');
  });
  renderMobile();
  measureDock();
})();
