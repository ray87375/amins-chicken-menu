/* Smooth change between pages. Newer browsers blend the two pages (see "Page change" in style.css).
   Anywhere that can't happen, the old page fades out and the new one fades in. */
(() => {
  const root = document.documentElement;
  const blend = "CSSViewTransitionRule" in window && "onpagereveal" in window;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (blend) addEventListener("pagereveal", e => { if (!e.viewTransition) root.classList.add("fade-in"); });
  else root.classList.add("fade-in");

  if (!blend) document.addEventListener("click", e => {
    const a = e.target.closest('a[href$=".html"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    root.classList.add("fade-out");
    setTimeout(() => { location.href = a.href; }, 200);
  });
  addEventListener("pageshow", e => { if (e.persisted) root.classList.remove("fade-out"); });  // back button
})();
