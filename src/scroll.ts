import Lenis from "lenis";
import "lenis/dist/lenis.css";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const touch = matchMedia("(pointer: coarse)");
let viewportWidth = 0;

// In-app browsers can resize even svh as their toolbars slide in and out.
// Update the layout on rotation or split-screen changes, not on vertical pans.
function measureViewport() {
  if (!touch.matches || viewportWidth === innerWidth) return;
  viewportWidth = innerWidth;
  document.documentElement.style.setProperty(
    "--screen-unit",
    innerHeight / 100 + "px",
  );
}
let scroll: Lenis | undefined;
function setup() {
  scroll?.destroy();
  viewportWidth = 0;
  document.documentElement.style.removeProperty("--screen-unit");
  measureViewport();
  scroll =
    reduced.matches || touch.matches
      ? undefined
      : new Lenis({
          autoRaf: true,
          smoothWheel: true,
          virtualScroll: ({ deltaY, event }) => {
            // Reverse at the current position, without finishing a queued wheel movement.
            if (
              event.type === "wheel" &&
              scroll?.isScrolling === "smooth" &&
              deltaY * (scroll.targetScroll - scroll.animatedScroll) < 0
            )
              scroll.reset();
            return true;
          },
          duration: 1.05,
          prevent: (el) => el.tagName === "DIALOG",
        });
}
setup();
window.addEventListener("resize", measureViewport);
touch.addEventListener("change", setup);
reduced.addEventListener("change", setup);
if (import.meta.hot)
  import.meta.hot.dispose(() => {
    scroll?.destroy();
    window.removeEventListener("resize", measureViewport);
    touch.removeEventListener("change", setup);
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
  } else {
    const behavior = immediate || reduced.matches ? "instant" : "smooth";
    if (typeof target === "number") window.scrollTo({ top: target, behavior });
    else target.scrollIntoView({ behavior });
  }
}
