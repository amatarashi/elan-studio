import {
  ViewTransition,
  lazy,
  Suspense,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter,
  Link,
  NavLink,
  Route,
  Routes,
  Navigate,
  useLocation,
  useNavigate,
  useNavigationType,
} from "react-router-dom";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/cyrillic-500.css";
import "@fontsource/cormorant-garamond/cyrillic-500-italic.css";
import "@fontsource-variable/manrope";
import { go } from "./scroll";
import "./style.css";
import "./dialog.css";
import "./scenes.css";
import { pages } from "./data";
import { Book, Modal } from "./ui";
import Home from "./Home";
import { Services, About, Masters, Portfolio, Contacts } from "./Pages";
const Booking = lazy(() => import("./Booking"));
const routes = [Home, Services, About, Masters, Portfolio, Contacts];
function Logo() {
  const { pathname } = useLocation();
  return (
    <Link
      className="logo"
      to="/"
      onClick={() => {
        if (pathname === "/" && !location.hash) go(0);
      }}
    >
      ÉLAN <span>BEAUTY STUDIO</span>
    </Link>
  );
}
function Links() {
  const { pathname } = useLocation();
  return (
    <nav>
      {pages.map(([url, label]) => (
        <NavLink
          key={url}
          to={url}
          onClick={() => {
            if (pathname === url && !location.hash) go(0);
          }}
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
function Header() {
  const { pathname } = useLocation();
  const [menu, set] = useState(false);
  useLayoutEffect(() => {
    const header = document.querySelector("header")!;
    const update = () => header.classList.toggle("compact", scrollY > 35);
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, []);
  return (
    <header
      className={
        pathname === "/" || pathname === "/about" || pathname === "/contacts"
          ? "over"
          : ""
      }
    >
      <Logo />
      <Links />
      <Book />
      <button className="hamburger" aria-label="Меню" onClick={() => set(true)}>
        <span />
        <span />
      </button>
      {menu && (
        <Modal kind="menu" label="Меню" close={() => set(false)}>
          <div
            onClick={(e) => {
              if ((e.target as Element).closest("a")) set(false);
            }}
          >
            <Logo />
            <Links />
            <Book />
          </div>
        </Modal>
      )}
    </header>
  );
}
// Static hosts add a trailing slash when serving a route directory.
if (
  location.pathname !== import.meta.env.BASE_URL &&
  location.pathname.endsWith("/")
) {
  history.replaceState(
    history.state,
    "",
    location.pathname.slice(0, -1) + location.search + location.hash,
  );
}
history.scrollRestoration = "manual";
const positions = new Map<string, number>();
function Content({ Page }: { Page: React.ComponentType }) {
  const previousHash = useRef<string | undefined>(undefined);
  const { pathname, hash, key } = useLocation(),
    action = useNavigationType();
  useLayoutEffect(() => {
    const [, label, desc] = pages.find(([url]) => url === pathname)!;
    document.title = label + " | ÉLAN BEAUTY STUDIO · Минск";
    for (const [key, value] of Object.entries({
      'name="description"': desc,
      'property="og:description"': desc,
      'property="og:title"': document.title,
      'property="og:image"':
        location.origin + import.meta.env.BASE_URL + "1.webp",
    }))
      document
        .querySelector("meta[" + key + "]")
        ?.setAttribute("content", value);
  }, [pathname]);
  useLayoutEffect(() => {
    if (action === "POP" && positions.has(key)) go(positions.get(key)!, true);
    else if (
      previousHash.current !== hash ||
      previousHash.current === undefined
    ) {
      const el = hash && document.getElementById(hash.slice(1));
      if (el) go(el);
      else {
        go(0, previousHash.current === undefined);
        document.querySelector("main")?.focus({ preventScroll: true });
      }
    }
    previousHash.current = hash;
    const remember = () => positions.set(key, window.scrollY);
    window.addEventListener("scroll", remember, { passive: true });
    remember();
    return () => window.removeEventListener("scroll", remember);
  }, [key]);
  useLayoutEffect(() => {
    const main = document.querySelector("main")!;
    // Only the first visible frame should wait for its media, never the whole page.
    const images = Array.from(main.querySelectorAll("img")).filter((img) => {
      const rect = img.getBoundingClientRect();
      return (
        rect.top < innerHeight &&
        rect.bottom > 0 &&
        rect.width > 0 &&
        !img.closest('[aria-hidden="true"]')
      );
    });
    if (
      images.every((img) => img.complete) &&
      document.fonts.status === "loaded"
    )
      return;
    main.setAttribute("aria-busy", "true");
    const reveal = () => {
      clearTimeout(limit);
      main.removeAttribute("aria-busy");
    };
    // A stalled request must not keep the text or controls hidden.
    const limit = window.setTimeout(reveal, 1800);
    Promise.allSettled([
      document.fonts.ready,
      ...images.map((img) => {
        img.loading = "eager";
        return img.decode();
      }),
    ]).then(reveal);
    return reveal;
  }, [pathname]);
  return <Page />;
}
function App() {
  const { pathname, search, state } = useLocation(),
    navigate = useNavigate();
  const params = new URLSearchParams(search);
  function close() {
    if (state?.modal) navigate(-1);
    else {
      for (const key of ["booking", "service", "master"]) params.delete(key);
      navigate({ search: params.toString() }, { replace: true });
    }
  }
  return (
    <>
      <Header />
      <Suspense fallback={<div className="skeleton" />}>
        <ViewTransition key={pathname} enter="page" exit="page" update="none">
          <main tabIndex={-1}>
            <Routes>
              {routes.map((Page, i) => (
                <Route
                  key={i}
                  path={pages[i][0]}
                  element={<Content Page={Page} />}
                />
              ))}
              <Route
                path="/booking"
                element={<Navigate to="/?booking=1" replace />}
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </ViewTransition>
      </Suspense>
      <footer>
        <div>
          <Logo />
          <p>Индивидуальный уход и естественная красота.</p>
        </div>
        <Links />
        <div>
          <small>Минск, Беларусь</small>
          <p>
            Ежедневно с 09:00 до 20:00
            <br />
            Демонстрационный график
          </p>
          <Link to="/contacts">Контакты</Link>
        </div>
        <div>
          © {new Date().getFullYear()} Демонстрационный проект. ÉLAN BEAUTY
          STUDIO.
          <button
            onClick={() => {
              go(0);
              document
                .querySelector<HTMLElement>("header a")
                ?.focus({ preventScroll: true });
            }}
          >
            Наверх ↑
          </button>
        </div>
      </footer>
      {params.has("booking") && (
        <Suspense fallback={null}>
          <Booking close={close} />
        </Suspense>
      )}
    </>
  );
}
createRoot(document.getElementById("root")!).render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <App />
  </BrowserRouter>,
);
