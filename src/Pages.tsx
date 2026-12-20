import { useSearchParams } from "react-router-dom";
import { categories, services } from "./data";
import { Book, Photo, Cta, ServiceImage, Filters } from "./ui";
import { Gallery, People } from "./Collections";
export function Services() {
  const [params, set] = useSearchParams();
  const selected = Number(params.get("category"));
  const group = categories[selected] ? selected : 0;
  return (
    <>
      <section className="wrap inner">
        <small>Меню процедур</small>
        <h1>
          Услуги <em>и цены</em>
        </h1>
        <Filters
          options={categories}
          value={group}
          select={(i) => set({ category: String(i) })}
        />
        <div className="catalog">
          <ServiceImage active={group} catalog />
          <div className="catalog-list" key={group}>
            {services.map(
              (x, i) =>
                x.group === group && (
                  <article key={i}>
                    <h3>{x.name}</h3>
                    <p>{x.detail}</p>
                    <div className="row">
                      <span>
                        {x.time} мин · от {x.price} BYN
                      </span>
                      <Book service={i} />
                    </div>
                  </article>
                ),
            )}
            <p>
              Цены и время указаны для примера.{" "}
              {group === 1
                ? "Стоимость окрашивания зависит от длины волос и сложности перехода цвета."
                : "При выборе времени учитывается продолжительность процедуры."}
            </p>
          </div>
        </div>
      </section>
      <Cta />
    </>
  );
}

const philosophy = [
  [
    "Чувствовать.",
    "Слушаем, что вам нравится в привычном образе и что хочется изменить.",
  ],
  [
    "Раскрывать.",
    "Смотрим, как волосы ложатся без укладки. В этом движении находим будущую форму.",
  ],
  [
    "Подчёркивать.",
    "Выбираем один акцент, от мягкой линии бровей до лёгкого блика у лица.",
  ],
] as const;
const details = [
  [8, "Травертин и мягкий свет"],
  [3, "Уход за волосами"],
  [5, "На столе стилиста"],
] as const;
export function About() {
  return (
    <>
      <section className="aboutHero">
        <Photo id={6} large eager alt="Интерьер студии" />
        <h1>Красота начинается с ощущения.</h1>
      </section>
      <section className="wrap philosophy">
        <small>Философия ÉLAN</small>
        {philosophy.map(([word, body], i) => (
          <article className="principle" key={word}>
            <span aria-hidden="true">0{i + 1}</span>
            <h2>{word}</h2>
            <p>{body}</p>
          </article>
        ))}
      </section>
      <section className="character">
        <div className="crop">
          <Photo
            id={247200}
            large
            alt="Асимметричная укладка с мягкой волной"
          />
        </div>
        <div>
          <h2>
            Сохранить <em>ваш характер.</em>
          </h2>
          <p>
            Если вы сушите волосы без фена, мы предложим стрижку, которая держит
            форму сама. Если любите менять пробор, проверим, как пряди ложатся
            на обе стороны.
          </p>
        </div>
      </section>
      <section className="wrap space">
        <small>Пространство студии</small>
        <h2>
          От первого кофе <em>до последнего взгляда в зеркало.</em>
        </h2>
        <div className="aperture">
          <Photo id={1} large alt="Зал с арочными зеркалами" />
        </div>
      </section>
      <section className="materials">
        <div className="wrap">
          <h2>
            Детали, которые <em>создают атмосферу.</em>
          </h2>
          <div>
            {details.map(([id, text]) => (
              <figure key={id}>
                <Photo id={id} alt={text} />
                <figcaption>{text}</figcaption>
              </figure>
            ))}
          </div>
          <Book long />
        </div>
      </section>
    </>
  );
}
export function Masters() {
  return (
    <section className="wrap inner">
      <small>Демонстрационные профили</small>
      <h1>
        Мастера <em>ÉLAN</em>
      </h1>
      <People />
    </section>
  );
}
export function Portfolio() {
  return (
    <section className="wrap inner">
      <small>Галерея образов и интерьеров</small>
      <h1>Эстетика ÉLAN</h1>
      <Gallery full />
    </section>
  );
}

export function Contacts() {
  return (
    <>
      <section className="aboutHero greeting">
        <Photo id={7} large eager alt="Вход в студию через стеклянные двери" />
        <div>
          <small>Минск, Беларусь</small>
          <h1>
            Будем рады <em>знакомству.</em>
          </h1>
        </div>
      </section>
      <section className="wrap address">
        <h2>Контакты</h2>
        <div>
          <h3>Где нас найти</h3>
          <p>
            Минск, Беларусь
            <br />
            Демонстрационный адрес
          </p>
          <p>
            Контактный номер будет добавлен
            <br />
            Контактная почта будет добавлена
          </p>
        </div>
        <div>
          <h3>Часы работы</h3>
          <p>
            Ежедневно с 09:00 до 20:00
            <br />
            Демонстрационный график
          </p>
        </div>
      </section>
      <section className="invitation">
        <Photo id={4} large alt="Место для отдыха в студии" />
        <div>
          <small>Демонстрационная запись</small>
          <h2>
            Выберите время <em>для себя.</em>
          </h2>
          <Book long />
        </div>
      </section>
    </>
  );
}
