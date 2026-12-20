import { useState } from "react";

import { Link } from "react-router-dom";
import { categories, team, works } from "./data";
import { Book, Arrow, Photo, Modal, Filters } from "./ui";

export function People({ compact = false } = {}) {
  if (compact)
    return (
      <div className="portraits">
        {team.map((p, i) => (
          <article key={p.name}>
            <Link to={"/masters#profile" + i}>
              <Photo id={p.pic} alt={p.name} />
              <div>
                <h3>{p.name}</h3>
                <span>{p.role}</span>
              </div>
            </Link>
            <Book master={i} />
          </article>
        ))}
      </div>
    );
  return (
    <div className="profiles">
      {team.map((p, i) => (
        <article id={"profile" + i} key={p.name}>
          <div className="frame">
            <Photo id={p.pic} alt={p.name} eager={i === 0} />
          </div>
          <div>
            <small>
              0{i + 1} / {p.role}
            </small>
            <h2>{p.name}</h2>
            <p>{p.bio}</p>
            <p>{p.groups.map((g) => categories[g]).join(" · ")}</p>
            <Book master={i} />
          </div>
        </article>
      ))}
    </div>
  );
}
export function Gallery({ full = false }) {
  const [filter, set] = useState(0),
    [index, open] = useState<number | null>(null);
  const options = [
    "Все работы",
    categories[0],
    categories[1],
    categories[4],
    categories[2],
    "Интерьер",
  ];
  const list = full
    ? works.filter(([, g]) => !filter || g === [-1, 0, 1, 4, 2, 6][filter])
    : works.filter(([id]) => [3065209, 286951, 247322].includes(id));
  const move = (d: number) =>
    open((i) => ((i ?? 0) + d + list.length) % list.length);
  const active = index === null ? null : list[index];
  return (
    <>
      {full && <Filters options={options} value={filter} select={set} />}
      <div key={filter} className="gallery">
        {list.map(([id, , alt], i) => (
          <button
            className="frame"
            onClick={() => open(i)}
            key={id}
            aria-label={alt}
          >
            <Photo id={id} alt={alt} eager={full && i === 0} />
            <span aria-hidden="true">{alt}</span>
          </button>
        ))}
      </div>
      {active && (
        <Modal
          kind="lightbox"
          label="Просмотр фотографии"
          close={() => open(null)}
          move={move}
        >
          <Photo key={active[0]} id={active[0]} large eager alt={active[2]} />
          <div className="controls">
            <button aria-label="Предыдущая" onClick={() => move(-1)}>
              <Arrow back />
            </button>
            <span aria-live="polite">
              {active[2]} · {index! + 1} / {list.length}
            </span>
            <button aria-label="Следующая" onClick={() => move(1)}>
              <Arrow />
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
