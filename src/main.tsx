import { useState, useRef, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  House,
  Sun,
  Moon,
  BookOpen,
  Route,
  Settings2,
  ChevronRight,
  Sparkles,
  Menu,
  CloudCheck,
} from "lucide-react";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/jetbrains-mono/index.css";
import "./style.css";
import { Instructor, Settings, download } from "./Workspace.tsx";
import { jump } from "./Lessons.tsx";
import { Lessons } from "./LessonPage.tsx";
import { Home, Modules } from "./Home.tsx";
import { covered, moduleOf, order } from "./curriculum.ts";
import { parse, sameWork, type State, type Update } from "./state.ts";
const routes = [
  ["Home", House, Home],
  ["Learn", BookOpen, Lessons],
  ["Course map", Route, Modules],
  ["Workspace", Settings2, Settings],
] as const;
// The open page lives in the address (#learn), so a refresh reopens it. The
// lesson itself is already saved in the workspace.
const slug = (page: string) => page.toLowerCase().replace(/ /g, "-");
const fromHash = () =>
  routes.find((r) => slug(r[0]) === location.hash.slice(1))?.[0] ?? "Home";
function App({ initial, rev }: { initial: State; rev: number }) {
  const [s, S] = useState(initial),
    [page, P] = useState<string>(fromHash),
    [look, setLook] = useState(() => theme()),
    [chat, C] = useState<{ text: string; key: number } | null>(null),
    [menu, M] = useState(false),
    [status, D] = useState("Saved");
  const current = useRef(s),
    version = useRef(rev),
    writing = useRef(false),
    saved = useRef(initial);
  async function save() {
    if (writing.current) return;
    writing.current = true;
    D("Saving…");
    try {
      let retried = false;
      while (saved.current !== current.current) {
        const state = current.current;
        const response = await fetch("/api/state", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ state, rev: version.current }),
        });
        if (response.status === 409 && !retried) {
          const latest = await fetch("/api/state", { cache: "no-store" });
          if (latest.ok) {
            const other = await latest.json();
            if (
              other.rev > version.current &&
              sameWork(saved.current, parse(other.state))
            ) {
              version.current = other.rev;
              retried = true;
              continue;
            }
          }
        }
        if (!response.ok)
          throw Error(
            response.status === 409
              ? "Another tab changed the workspace. Export your edits before reloading."
              : "Save failed. Check available space and backup size.",
          );
        version.current = (await response.json()).rev;
        saved.current = state;
        retried = false;
      }
      D("Saved");
    } catch (e) {
      D(String(e));
    } finally {
      writing.current = false;
    }
  }
  const update: Update = (fn) => {
    const next = structuredClone(current.current);
    fn(next);
    current.current = next;
    S(next);
    void save();
  };
  useEffect(() => {
    const guard = (e: BeforeUnloadEvent) => {
      if (saved.current !== current.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, []);
  // A refresh puts you back where you were scrolled, once the page has drawn.
  useEffect(() => {
    const key = "lab-scroll";
    const saved = JSON.parse(sessionStorage.getItem(key) ?? "null");
    if (saved && saved.page === page && saved.lesson === current.current.lesson)
      setTimeout(() => window.scrollTo(0, saved.y), 150);
    const keep = () =>
      sessionStorage.setItem(
        key,
        JSON.stringify({ page: fromHash(), lesson: current.current.lesson, y: window.scrollY }),
      );
    window.addEventListener("pagehide", keep);
    return () => window.removeEventListener("pagehide", keep);
    // Runs once, on load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  function go(page: string, n?: number, section?: string) {
    if (n && n !== current.current.lesson)
      update((x) => {
        x.lesson = n;
      });
    // A tool that is not built yet falls back to Home rather than failing.
    const next = routes.some((r) => r[0] === page) ? page : "Home";
    P(next);
    history.replaceState(null, "", next === "Home" ? location.pathname : "#" + slug(next));
    M(false);
    setTimeout(() => (section ? jump(section) : window.scrollTo(0, 0)), 60);
  }
  const [, Icon, View] = routes.find((r) => r[0] === page)!;
  const props = {
    s,
    update,
    go,
    ask: (prompt: string) => C({ text: prompt, key: Date.now() }),
  };
  const total = order.filter((n) => covered(s, n)).length;
  return (
    <>
      {menu && (
        <button
          className="shade"
          aria-label="Close menu"
          onClick={() => M(false)}
        />
      )}
      <aside className={menu ? "show" : ""}>
        <div className="brand">
          <img src="/mark.svg" alt="" />
          Electronics Lab
        </div>
        <nav>
          {routes
            .slice(0, -1)
            .map(([name, Glyph]) => (
              <button
                key={name}
                className={page === name ? "current" : ""}
                onClick={() => go(name)}
              >
                <Glyph />
                {name}
              </button>
            ))}
        </nav>
        <div className="bottom">
          <button className="progress" onClick={() => go("Course map")}>
            <div className="row">
              <b>Lesson progress</b>
              <span>
                {total} / {order.length}
              </span>
            </div>
            <div className="track">
              <div style={{ width: (100 * total) / order.length + "%" }} />
            </div>
            <small>Course progress</small>
          </button>
          <button
            className="profile"
            onClick={() => go("Workspace")}
            title="Workspace settings"
          >
            <span>O</span>
            <div>
              Ozan<small>Personal workspace</small>
            </div>
            <Settings2 />
          </button>
        </div>
      </aside>
      <main>
        <header>
          <div className="row">
            <button
              className="icon mobile"
              onClick={() => M(true)}
              aria-label="Menu"
            >
              <Menu />
            </button>
            <Icon />
            {page}
            {page === "Learn" && (
              <>
                <ChevronRight />
                <button className="crumb" onClick={() => go("Course map")}>
                  {moduleOf(s.lesson)?.title ?? "Start here"}
                </button>
              </>
            )}
          </div>
          <div className="row">
            <small className="save" title={status}>
              <CloudCheck />
              {status.startsWith("Error") ? "Unsaved" : status}
            </small>
            <button
              className="secondary icon"
              aria-label={look === "dark" ? "Use light mode" : "Use dark mode"}
              title={look === "dark" ? "Light mode" : "Dark mode"}
              onClick={() => setLook(theme(look === "dark" ? "light" : "dark"))}
            >
              {look === "dark" ? <Sun /> : <Moon />}
            </button>
            <button className="secondary ask" onClick={() => C({ text: "", key: Date.now() })}>
              <Sparkles />
              Ask tutor
            </button>
          </div>
        </header>
        {status.startsWith("Error") && (
          <div className="notice">
            {status}
            <button onClick={() => download("unsaved.json", JSON.stringify(s))}>
              Export
            </button>
            <button onClick={save}>Retry</button>
          </div>
        )}
        <div className="content">
          <View {...props} />
        </div>
      </main>
      {chat !== null && (
        <Instructor {...props} prompt={chat.text} promptKey={chat.key} close={() => C(null)} />
      )}
    </>
  );
}
// The theme is a device choice, so it lives in this browser, not the workspace.
export function theme(next?: "dark" | "light") {
  const value =
    next ?? (localStorage.getItem("lab-theme") === "light" ? "light" : "dark");
  if (next) localStorage.setItem("lab-theme", next);
  document.documentElement.dataset.theme = value;
  return value;
}
theme();
const root = createRoot(document.getElementById("root")!);
fetch("/api/state")
  .then((r) => r.json())
  .then(({ state, rev }) => {
    const data = parse(state);
    root.render(<App initial={data} rev={rev} />);
  })
  .catch(() =>
    root.render(
      <p>
        Could not load your workspace. Check your connection and reload. No
        data was reset.
      </p>,
    ),
  );
