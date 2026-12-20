import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { categories, covers, services } from "./data";
import { Arrow, Book, Photo, ServiceImage, Cta } from "./ui";
import { Gallery, People } from "./Collections";
import { go } from "./scroll";

function Hero() {
  return (
    <section className="opening">
      <picture className="panorama">
        <source
          media="(max-width:767px)"
          srcSet={import.meta.env.BASE_URL + "entry.webp"}
        />
        <Photo
          id={1}
          large
          eager
          alt="Главный зал ÉLAN с арочными зеркалами в вечернем свете"
        />
      </picture>
      <div className="opening-copy">
        <small>
          ÉLAN BEAUTY STUDIO <span>Минск</span>
        </small>
        <h1>
          Красота <em>начинается здесь.</em>
        </h1>
        <p>Стрижки, окрашивание и уход в спокойном ритме нашей студии.</p>
        <Book long magnetic />
      </div>
      <Link
        className="scroll-cue"
        to="/#intro"
        onClick={() => {
          const el = document.getElementById("intro");
          if (location.hash === "#intro" && el) go(el);
        }}
      >
        О студии <i />
      </Link>
    </section>
  );
}
function Intro() {
  return (
    <section className="wrap essay" id="intro">
      <small>О студии</small>
      <h2>
        <span>Больше, чем </span>
        <em>пространство красоты.</em>
      </h2>
      <div className="aperture">
        <Photo id={4} large alt="Гостиная с льняными шторами и мягким светом" />
      </div>
      <div className="afterword">
        <div>
          <p>
            До первого взмаха ножниц мы разговариваем. О том, как вы носите
            волосы, что любите в своём образе и сколько времени готовы уделять
            укладке утром.
          </p>
          <Link className="textlink" to="/about">
            Познакомиться со студией <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
}
const descriptions = [
  "Форма стрижки и укладка с учётом того, как ложатся ваши волосы.",
  "От ровного оттенка до мягких переходов цвета и светлых прядей у лица.",
  "Маникюр и педикюр с тонким покрытием в выбранном оттенке.",
  "Очищение, массаж и увлажнение с учётом состояния кожи.",
  "Вечерний образ с акцентом на глаза или губы.",
  "Коррекция формы бровей, подбор оттенка и ламинирование ресниц.",
];
function Menu() {
  const hover = useRef<number>(undefined);
  function clearHover() {
    window.clearTimeout(hover.current);
  }
  useEffect(() => clearHover, []);

  const [active, set] = useState(0);
  return (
    <section id="services" className="wrap choices">
      <h2>
        Услуги <em>и цены</em>
      </h2>
      <div className="service-index">
        {categories.map((name, i) => {
          const price = Math.min(
            ...services.filter((s) => s.group === i).map((s) => s.price),
          );
          return (
            <div key={name}>
              <button
                className="choice"
                aria-pressed={i === active}
                onPointerMove={(e) => {
                  clearHover();
                  if (
                    i !== active &&
                    e.pointerType === "mouse" &&
                    (e.movementX !== 0 || e.movementY !== 0) &&
                    matchMedia("(min-width:900px)").matches
                  )
                    hover.current = window.setTimeout(() => set(i), 120);
                }}
                onPointerLeave={clearHover}
                onFocus={(e) => {
                  if (e.currentTarget.matches(":focus-visible")) set(i);
                }}
                onClick={(e) => {
                  clearHover();
                  set(i);
                  const target = e.currentTarget;
                  if (matchMedia("(max-width:899px)").matches)
                    requestAnimationFrame(() => {
                      if (target.isConnected) go(target);
                    });
                }}
              >
                <span>0{i + 1}</span>
                {name}
                <Arrow />
              </button>
              {active === i && (
                <div className="mobile-detail">
                  <Photo id={covers[i]} alt={name} />
                </div>
              )}
              <div className="selection" hidden={i !== active}>
                <p>{descriptions[i]}</p>
                <Link className="textlink" to={"/services?category=" + i}>
                  от {price} BYN · Подробнее <Arrow />
                </Link>
              </div>
            </div>
          );
        })}
        <Link className="textlink" to="/services">
          Все услуги и цены <Arrow />
        </Link>
      </div>
      <ServiceImage active={active} />
    </section>
  );
}
const steps: [number, string, string][] = [
  [
    6,
    "Знакомство",
    "За чашкой кофе обсуждаем ваши пожелания. Вместе с мастером выбираем форму и оттенок.",
  ],
  [
    2,
    "Ваш ритуал",
    "Тёплая вода, мягкий массаж и уход по типу волос. Затем мастер приступает к стрижке и укладке.",
  ],
  [
    15,
    "Результат",
    "Рассматриваем образ при дневном свете. Мастер показывает, как повторить укладку дома.",
  ],
];
function Visit() {
  const ref = useRef<HTMLElement>(null);
  const [active, set] = useState(0);
  useEffect(() => {
    const media = matchMedia(
      "(min-width: 900px) and (pointer: fine) and (min-height:570px) and (prefers-reduced-motion:no-preference)",
    );
    const el = ref.current!;
    function update() {
      if (!media.matches) return;
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) return;
      set(
        Math.max(
          0,
          Math.min(
            2,
            Math.floor(
              (-rect.top / Math.max(1, rect.height - innerHeight)) * 3,
            ),
          ),
        ),
      );
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <section ref={ref} className="visit">
      <div className="visit-stage">
        <h2>
          Как проходит <em>визит</em>
        </h2>
        {steps.map(([pic, title, text], i) => (
          <article className={i === active ? "current" : ""} key={pic}>
            <Photo id={pic} large alt={title} />
            <div>
              <small>Этап 0{i + 1}</small>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </article>
        ))}
        <div className="stage-nav">
          {steps.map(([, title], i) => (
            <button
              key={title}
              aria-label={title}
              aria-pressed={active === i}
              onClick={() => {
                const el = ref.current!;
                go(
                  el.offsetTop +
                    ((el.offsetHeight - innerHeight) * (i + 0.5)) / 3,
                );
              }}
            >
              0{i + 1}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
export default function Home() {
  return (
    <>
      <Hero />
      <Intro />
      <Menu />
      <Visit />
      <section className="wrap artists">
        <div className="row">
          <h2>
            Наши <em>мастера</em>
          </h2>
          <Link className="textlink" to="/masters">
            Вся команда <Arrow />
          </Link>
        </div>
        <People compact />
        <small>Демонстрационные профили</small>
      </section>
      <section className="wrap selected">
        <div className="row">
          <h2>
            Избранные <em>работы</em>
          </h2>
          <Link to="/gallery" className="textlink">
            Вся галерея <Arrow />
          </Link>
        </div>
        <Gallery />
      </section>
      <Cta />
    </>
  );
}
