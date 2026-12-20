import { useState, useLayoutEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { services, team } from "./data";
import { Modal } from "./ui";
function today() {
  const d = new Date();
  return new Date(+d - d.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);
}
function format(value: string) {
  const digits = value.replace(/[\s()+-]/g, "").replace(/^375(?=\d{9}$)/, "");
  return digits.replace(/^(\d{2})(\d{3})(\d{2})(\d{2})$/, "+375 ($1) $2-$3-$4");
}
export default function Booking({ close }: { close: () => void }) {
  const [params] = useSearchParams();
  const [s, setS] = useState(
    services[Number(params.get("service") ?? -1)] ? params.get("service")! : "",
  );
  const [m, setM] = useState(
    team[Number(params.get("master") ?? -1)] ? params.get("master")! : "",
  );
  const [date, setDate] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const title = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    if (done) title.current?.focus();
  }, [done]);
  const service = services[+s];
  const times = Array.from({ length: 11 }, (_, i) => i + 9)
    .filter((h) => h * 60 + (s ? service.time : 30) <= 1200)
    .map((h) => String(h).padStart(2, "0") + ":00")
    .filter((t) => !date || new Date(date + "T" + t) > new Date());
  return (
    <Modal label="Запись на процедуру" close={close}>
      <small>ÉLAN / Минск</small>
      <h2 ref={title} tabIndex={-1}>
        {done ? "Демонстрационная запись оформлена." : "Запись на процедуру"}
      </h2>
      <p>
        Это демонстрационный сайт. Данные не отправляются, реальная запись не
        создаётся.
      </p>
      {done ? (
        <button
          className="btn"
          onClick={(e) => e.currentTarget.closest("dialog")?.requestClose()}
        >
          Готово
        </button>
      ) : (
        <form
          autoComplete="off"
          noValidate
          onChange={() => setError("")}
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            const fail = (key: string, msg: string) => {
              setError(msg);
              (form.elements.namedItem(key) as HTMLElement).focus();
            };
            const data = new FormData(form);
            if (!s) return fail("service", "Выберите услугу");
            if (!m) return fail("master", "Выберите мастера");
            if (
              !date ||
              date < today() ||
              !(form.elements.namedItem("date") as HTMLInputElement).validity
                .valid
            )
              return fail("date", "Выберите сегодняшнюю или будущую дату");
            if (
              !data.get("time") ||
              new Date(date + "T" + data.get("time")) <= new Date()
            )
              return fail("time", "Выберите доступное время");
            if (!String(data.get("name")).trim())
              return fail("name", "Введите имя");
            if (
              !/^\+375 \(\d{2}\) \d{3}-\d{2}-\d{2}$/.test(
                format(String(data.get("tel"))),
              )
            )
              return fail("tel", "Введите номер в формате +375 (XX) XXX-XX-XX");
            setDone(true);
          }}
        >
          <label>
            Услуга
            <select
              name="service"
              required
              value={s}
              onChange={(e) => {
                setS(e.target.value);
                if (
                  m &&
                  e.target.value &&
                  !team[+m].groups.includes(services[+e.target.value].group)
                )
                  setM("");
              }}
            >
              <option value="">Выберите услугу</option>
              {services.map((x, i) => (
                <option
                  key={i}
                  value={i}
                  disabled={
                    params.has("master") &&
                    !!m &&
                    !team[+m].groups.includes(x.group)
                  }
                >
                  {x.name} · от {x.price} BYN
                </option>
              ))}
            </select>
          </label>
          <label>
            Мастер
            <select
              required
              name="master"
              value={m}
              onChange={(e) => setM(e.target.value)}
            >
              <option value="">Выберите мастера</option>
              {team.map((x, i) => (
                <option
                  key={i}
                  value={i}
                  disabled={!!s && !x.groups.includes(service.group)}
                >
                  {x.name}
                </option>
              ))}
            </select>
          </label>
          <div className="pair">
            <label>
              Дата
              <input
                type="date"
                name="date"
                required
                min={today()}
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <label>
              Время
              <select key={date + s} name="time" required>
                <option value="">
                  {times.length ? "Выберите" : "Нет мест"}
                </option>
                {times.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          </div>
          <label>
            Имя
            <input name="name" required maxLength={70} placeholder="Ваше имя" />
          </label>
          <label>
            Телефон
            <input
              name="tel"
              type="tel"
              required
              placeholder="+375 (XX) XXX-XX-XX"
              onBlur={(e) => {
                const f = format(e.target.value);
                if (f.startsWith("+375")) e.target.value = f;
              }}
            />
          </label>
          <label>
            Комментарий (необязательно)
            <textarea name="comment" rows={2} maxLength={500} />
          </label>
          <span role="alert">{error}</span>
          <button className="btn">Подтвердить запись</button>
        </form>
      )}
    </Modal>
  );
}
