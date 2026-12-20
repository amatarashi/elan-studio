import Lenis from "lenis";
import "lenis/dist/lenis.css";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let scroll: Lenis | undefined;
function setup() {
  scroll?.destroy();
  scroll = reduced.matches
    ? undefined
    : new Lenis({
        autoRaf: true,
        smoothWheel: true,
        wheelMultiplier: 1,
        duration: 1.05,
        prevent: (el) => el.tagName === "DIALOG",
      });
}
setup();
reduced.addEventListener("change", setup);
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    scroll?.destroy();
    reduced.removeEventListener("change", setup);
  });
export function cancelScroll() {
  scroll?.reset();
}
export function go(target: HTMLElement | number, immediate = false) {
  if (scroll) {
    cancelScroll();
    scroll.resize();
    scroll.scrollTo(target, { immediate, duration: 0.92 });
  } else if (typeof target === "number") window.scrollTo(0, target);
  else target.scrollIntoView();
}
