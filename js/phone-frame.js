/* Keep a real phone's aspect ratio at all desktop window heights.
   Zoom scales the whole interface, not just the bezel, retaining its touch layout. */
(() => {
  const desktop = matchMedia('(min-width: 768px) and (pointer: fine), (min-width: 1025px)');
  function fitPhone() {
    const scale = desktop.matches ? Math.min(1, Math.max(0.1, (innerHeight - 32) / 856), Math.max(0.1, (innerWidth - 32) / 402)) : 1;
    document.documentElement.style.setProperty('--phone-scale', String(scale));
  }
  fitPhone();
  addEventListener('resize', fitPhone, {passive:true});
  desktop.addEventListener('change',fitPhone);
})();
