import { cancelScroll } from "./scroll";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { categories, covers } from "./data";
import { Link, useLocation } from "react-router-dom";
const photoWidths: Record<number, number> = {
  1: 1672,
  2: 1672,
  3: 766,
  4: 1672,
  5: 766,
  6: 1672,
  7: 766,
  8: 766,
  9: 764,
  10: 764,
  11: 764,
  12: 764,
  13: 1254,
  14: 1254,
  15: 1672,
  16: 1672,
  17: 1254,
};
export function Photo({
  id,
  alt = "",
  large = false,
  eager = false,
}: {
  id: number;
  alt?: string;
  large?: boolean;
  eager?: boolean;
}) {
  const width = photoWidths[id] ?? 1920;
  const base = import.meta.env.BASE_URL;
  const sources = [base + id + "-sm.webp 560w"];
  if (width > 1040) sources.push(base + id + "-md.webp 1040w");
  sources.push(base + id + ".webp " + width + "w");
  return (
    <img
      src={base + id + ".webp"}
      srcSet={sources.join(", ")}
      sizes={large ? "max(100vw, 165svh)" : "(max-width:767px) 100vw, 48vw"}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
    />
  );
}
export function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="26"
      height="16"
      viewBox="0 0 26 16"
      style={{ rotate: back ? "180deg" : "" }}
    >
      <path d="M1 8H24M17 1l7 7-7 7" stroke="currentColor" fill="none" />
    </svg>
  );
}
export function Book({
  service,
  master,
  long = false,
  magnetic = false,
}: {
  service?: number;
  master?: number;
  long?: boolean;
  magnetic?: boolean;
}) {
  const button = useRef<HTMLAnchorElement>(null);
  useLayoutEffect(() => {
    const el = button.current;
    if (!el || !magnetic) return;
    const enabled = matchMedia(
      "(hover:hover) and (pointer:fine) and (min-width:900px) and (prefers-reduced-motion:no-preference)",
    );
    const reset = () => el.style.removeProperty("translate");
    const move = (e: PointerEvent) => {
      if (!enabled.matches || e.pointerType !== "mouse") return;
      const box = el.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5;
      const y = (e.clientY - box.top) / box.height - 0.5;
      el.style.translate = x * 9 + "px " + y * 6 + "px";
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", reset);
    enabled.addEventListener("change", reset);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", reset);
      enabled.removeEventListener("change", reset);
    };
  }, [magnetic]);
  const { search, hash } = useLocation();
  const params = new URLSearchParams(search);
  params.set("booking", "1");
  if (service !== undefined) params.set("service", String(service));
  if (master !== undefined) params.set("master", String(master));
  return (
    <Link
      ref={button}
      className={magnetic ? "btn magnetic" : "btn"}
      state={{ modal: true }}
      to={"?" + params + hash}
    >
      {long ? "Записаться на процедуру" : "Записаться"}
      <Arrow />
    </Link>
  );
}
export function Modal({
  children,
  close,
  label,
  kind = "",
  move,
}: {
  children: ReactNode;
  close: () => void;
  label: string;
  kind?: string;
  move?: (d: number) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  function dismiss() {
    const el = ref.current;
    if (!el || el.classList.contains("closing")) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      close();
      return;
    }
    el.classList.add("closing");
    const exit = el.animate(
      [
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(8px)" },
      ],
      { duration: 190, easing: "ease-in", fill: "forwards" },
    );
    exit.onfinish = () => {
      if (el.open) close();
    };
  }
  useLayoutEffect(() => {
    const el = ref.current!;
    cancelScroll();
    el.showModal();
    return () => {
      el.getAnimations().forEach((animation) => animation.cancel());
      el.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      className={kind}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move?.(1);
        if (e.key === "ArrowLeft") move?.(-1);
      }}
    >
      <div className="inside">
        <button className="close" aria-label="Закрыть" onClick={dismiss}>
          ×
        </button>
        {children}
      </div>
    </dialog>
  );
}
export function Filters({
  options,
  value,
  select,
}: {
  options: string[];
  value: number;
  select: (i: number) => void;
}) {
  return (
    <div className="filters">
      {options.map((x, i) => (
        <button key={x} aria-pressed={i === value} onClick={() => select(i)}>
          {x}
        </button>
      ))}
    </div>
  );
}

export function ServiceImage({
  active,
  catalog = false,
}: {
  active: number;
  catalog?: boolean;
}) {
  return (
    <div className={catalog ? "catalog-image" : "service-image"}>
      {covers.map((id, i) =>
        catalog && i !== active ? null : (
          <div
            className={active === i ? "show" : ""}
            aria-hidden={active !== i}
            key={id}
          >
            <Photo
              id={id}
              alt={categories[i]}
              eager={catalog && active === i}
            />
          </div>
        ),
      )}
    </div>
  );
}
const moments = [
  [
    "Атмосфера",
    "Ваш момент.",
    "Предпочитаете тишину? Скажите об этом в начале визита. Можно просто закрыть глаза и отдохнуть.",
  ],
  [
    "Индивидуальность",
    "Ваш стиль.",
    "Покажите любимую укладку и расскажите, сколько времени у вас есть утром. Подберём форму под ваш ритм.",
  ],
  [
    "Забота",
    "Ваш ÉLAN.",
    "Попросите мастера показать одно движение, которое поможет повторить результат дома. Попробуем вместе у зеркала.",
  ],
] as const;
export function Cta() {
  const [active, set] = useState(0);
  return (
    <section className="moments" data-moment={active}>
      <div className="moment-glow" aria-hidden="true" />
      <div
        className="moment-options"
        role="group"
        aria-label="Что важно для вас в студии"
      >
        {moments.map(([title], i) => (
          <button
            key={title}
            aria-pressed={i === active}
            onClick={() => set(i)}
          >
            {title}
          </button>
        ))}
      </div>
      <h2>
        {moments.map(([, word], i) => (
          <span className={active === i ? "chosen" : ""} key={word}>
            {word}{" "}
          </span>
        ))}
      </h2>
      <div className="moment-detail" aria-live="polite">
        <p key={active}>{moments[active][2]}</p>
      </div>
      <Book long magnetic />
    </section>
  );
}
