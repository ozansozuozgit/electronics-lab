// One scrolling lesson: Understand → Try it → Bench → (Find the fault) →
// Check. On wide screens the live bench stays pinned beside the hands-on
// sections only.
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check as Tick,
  ChevronLeft,
  ChevronRight,
  Clock3,
  ExternalLink,
  MonitorPlay,
  BookOpen,
  ChevronDown,
  Play,
  Search,
  Brain,
  FlaskConical,
  Hammer,
  TriangleAlert,
  CircleCheck,
  Copy,
} from "lucide-react";
import { course, type Lesson, type Video } from "./course.ts";
import {
  cards,
  moduleOf,
  order,
  withHiddenFault,
  type Card,
} from "./curriculum.ts";
import { LiveBench, type BenchState } from "./LiveBench.tsx";
import { Scene } from "./Scenes.tsx";
import { meaning } from "./sim/meaning.ts";
import { complete, type State } from "./state.ts";
import { Check, Experiment, jump, type Props } from "./Lessons.tsx";
import { BenchGuide } from "./BenchGuide.tsx";
import { guides } from "./basics/guides.ts";
import "./lesson.css";

const allSections = [
  ["learn", "Understand", BookOpen],
  ["try", "Try it", Hammer],
  ["fault", "Find the fault", Search],
  ["bench", "Bench", FlaskConical],
  ["recall", "Check", Brain],
] as const;
type Section = (typeof allSections)[number][0];
type View = "play" | "fault";

function useWide() {
  const query = "(min-width: 1000px)";
  const [wide, set] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const m = matchMedia(query);
    const on = () => set(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return wide;
}

// "Check your part": only parts whose exact type is still unconfirmed, since
// the lesson's facts depend on it.
export function PartChecks({ s, ids }: { s: State; ids: string[] }) {
  const items = ids
    .map((id) => s.inventory.find((i) => i.id === id))
    .filter((i) => !!i && i.confidence !== "Confirmed");
  if (!items.length) return null;
  return (
    <p className="partchecks">
      <span className="pill warn">Check your part</span>
      {items.map((i) => i!.name).join(", ")}: confirm its label or datasheet
      before you rely on the numbers here.
    </p>
  );
}

function Goals({ card, done }: { card: Card; done: Set<number> }) {
  if (!card.play?.goals.length) return null;
  return (
    <ul className="goals">
      {card.play.goals.map((g, i) => (
        <li key={g.text} className={done.has(i) ? "done" : ""}>
          {done.has(i) ? <CircleCheck /> : <span className="box" />}
          {g.text}
        </li>
      ))}
    </ul>
  );
}

// Pick the broken part. Wrong picks are free; the why shows on a right pick.
export function FaultHunt({
  card,
  picked,
  setPicked,
}: {
  card: Card;
  picked: string | null;
  setPicked: (id: string | null) => void;
}) {
  const fault = card.fault!;
  const circuit = useMemo(() => fault.build(), [fault]);
  const [tries, setTries] = useState<string[]>([]);
  const found = tries.includes(fault.part);
  const parts = circuit.parts.filter((p) => !p.id.startsWith("metal-"));
  const name = (id: string) => {
    const p = parts.find((x) => x.id === id);
    return p ? (p.label ?? meaning[p.kind]?.name ?? p.kind) : id;
  };
  return (
    <>
      <p>
        One part in this circuit is broken, but it looks fine. Measure with the
        meter, switch things on and off, then pick the part you think failed.
      </p>
      <div className="faultparts">
        {parts.map((p) => (
          <button
            key={p.id}
            className={
              "chip" +
              (tries.includes(p.id)
                ? p.id === fault.part
                  ? " right"
                  : " wrong"
                : "") +
              (picked === p.id ? " picked" : "")
            }
            aria-pressed={picked === p.id}
            onClick={() => setPicked(p.id)}
          >
            {name(p.id)}
          </button>
        ))}
      </div>
      <button
        className="primary"
        disabled={!picked || found}
        onClick={() => picked && setTries((t) => [...t, picked])}
      >
        {picked
          ? "This is the broken part: " + name(picked)
          : "Pick a part first"}
      </button>
      {tries.length > 0 && !found && (
        <p className="prior" role="status">
          Not {name(tries.at(-1)!)}. Measure on both sides of the next suspect.
        </p>
      )}
      {found && (
        <p className="prior good" role="status">
          <Tick /> Found it. {fault.why}
        </p>
      )}
    </>
  );
}

// A video loads only when you press play: nothing is fetched from YouTube
// until then, and an idle page stays quiet.
function VideoCard({ v }: { v: Video }) {
  const [on, setOn] = useState(false);
  // A clip with an end has no outside link: the full video runs past the
  // part the lesson picked (lesson 54 continues into a wall-outlet segment).
  const watch = v.end ? "" : "https://www.youtube.com/watch?v=" + v.id + (v.start ? "&t=" + v.start : "");
  return (
    <figure className="video">
      {on ? (
        <iframe
          src={
            "https://www.youtube-nocookie.com/embed/" +
            v.id +
            "?autoplay=1&rel=0" +
            (v.start ? "&start=" + v.start : "") +
            (v.end ? "&end=" + v.end : "")
          }
          title={v.title}
          // YouTube refuses embeds that send no referrer.
          referrerPolicy="strict-origin-when-cross-origin"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <button
          className="videostart"
          onClick={() => setOn(true)}
          aria-label={"Play video: " + v.title}
        >
          <Play />
          <span>
            Play video{v.start ? " from " + clock(v.start) : ""}
            {v.end ? " to " + clock(v.end) : ""}
          </span>
        </button>
      )}
      <figcaption>
        <span>
          <b>{v.title}</b>
          <small>{v.channel}</small>
        </span>
        {watch && (
          <a className="link" href={watch} target="_blank" rel="noreferrer">
            YouTube <ExternalLink />
          </a>
        )}
      </figcaption>
    </figure>
  );
}
const clock = (t: number) =>
  Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");

// Short paragraphs read easier than one block: keep the writer's breaks, or
// else start a new paragraph every two sentences and at "Example:".
function paras(text: string): string[] {
  if (/\n/.test(text)) return text.split(/\n+/).filter(Boolean);
  const out: string[] = [];
  let cur: string[] = [];
  for (const sen of text.split(/(?<=[.!?])\s+(?=[A-Z0-9"“])/)) {
    if (cur.length && (cur.length >= 2 || /^(Example|For example)\b/.test(sen))) {
      out.push(cur.join(" "));
      cur = [];
    }
    cur.push(sen);
  }
  if (cur.length) out.push(cur.join(" "));
  return out;
}

const FAULTS = false;

// Videos are optional: a closed row until you want a second explanation.
// Hands-on lessons mark theirs recommended and open it. Players exist only
// while the row is open, so closing it or leaving the lesson stops playback.
function Demos({ c }: { c: Lesson }) {
  const [main, ...more] = c.video ?? [];
  const [open, setOpen] = useState(!!c.watch);
  if (!main) return null;
  return (
    <details
      className="demo"
      open={open}
      onToggle={(e) => setOpen((e.target as HTMLDetailsElement).open)}
    >
      <summary>
        <MonitorPlay />
        <span>
          <b>{c.watch ? "Watch this demo" : "Watch a demo"}</b>
          <small>
            {c.watch ? "Recommended" : "Optional"} · {main.title} ·{" "}
            {main.channel}
            {main.start ? " · from " + clock(main.start) : ""}
          </small>
        </span>
        <ChevronDown className="chev" />
      </summary>
      {open && (
        <>
          {!!c.notice?.length && (
            <>
              <h4>Notice</h4>
              <ul className="watchfor">
                {c.notice.map((t) => (
                  <li key={t}>{t}</li>
                ))}
              </ul>
            </>
          )}
          <VideoCard v={main} />
          {more.length > 0 && (
            <details className="moredemo">
              <summary>Another take</summary>
              {more.map((v) => (
                <VideoCard key={v.id} v={v} />
              ))}
            </details>
          )}
        </>
      )}
    </details>
  );
}

function SimLink({ c }: { c: Lesson }) {
  if (!c.sim) return null;
  if (c.sim.circuit) return <FalstadSim sim={c.sim} />;
  return (
    <div className="extsim">
      <div className="row">
        <b>{c.sim.tool}</b>
        <a
          className="secondary"
          href={c.sim.url}
          target="_blank"
          rel="noreferrer"
        >
          Open {c.sim.tool} <ExternalLink />
        </a>
      </div>
      {c.sim.files && <WokwiFiles files={c.sim.files} />}
      <p>{c.sim.task}</p>
    </div>
  );
}

// The circuit loads on request: the simulator is a large page.
function FalstadSim({ sim }: { sim: NonNullable<Lesson["sim"]> }) {
  const [src, setSrc] = useState("");
  useEffect(() => setSrc(""), [sim]);
  const light = () => document.documentElement.dataset.theme === "light";
  return (
    <div className="extsim">
      <div className="row">
        <b>Falstad circuit</b>
        <a className="secondary" href={sim.url} target="_blank" rel="noreferrer">
          Open full size <ExternalLink />
        </a>
      </div>
      <p>{sim.task}</p>
      {src ? (
        <iframe
          className="falstad"
          title="Falstad circuit simulation"
          src={src}
          sandbox="allow-scripts allow-same-origin"
        />
      ) : (
        <button
          className="falstad load"
          onClick={() => setSrc(sim.url + (light() ? "&whiteBackground=true" : ""))}
        >
          <Play /> Start the simulation
        </button>
      )}
    </div>
  );
}

function WokwiFiles({
  files,
}: {
  files: NonNullable<NonNullable<Lesson["sim"]>["files"]>;
}) {
  const [copied, setCopied] = useState("");
  async function copy(name: string, text: string) {
    await navigator.clipboard.writeText(text);
    setCopied(name);
    setTimeout(() => setCopied((x) => (x === name ? "" : x)), 2000);
  }
  const libs = files.libraries.trim().split(/\s+/).filter(Boolean);
  return (
    <>
      <ol className="wokwisteps">
        <li>Open Wokwi. A new ESP32 project opens; no account needed.</li>
        <li>Copy sketch.ino and paste it over everything in the sketch.ino tab.</li>
        <li>Copy diagram.json and paste it over everything in the diagram.json tab.</li>
        {libs.length > 0 && (
          <li>
            Open the Library Manager tab, press +, search for{" "}
            {libs.join(", ")} and pick it.
          </li>
        )}
        <li>Press the green play button.</li>
      </ol>
      <div className="row wokwicopy">
        {(
          [
            ["sketch.ino", files.sketch],
            ["diagram.json", files.diagram],
          ] as const
        ).map(([name, text]) => (
          <button key={name} className="secondary" onClick={() => copy(name, text)}>
            {copied === name ? <Tick /> : <Copy />}
            {copied === name ? "Copied" : "Copy " + name}
          </button>
        ))}
      </div>
    </>
  );
}

export function Lessons(props: Props) {
  const { s, go } = props;
  const n = s.lesson;
  const c = course[n - 1];
  const card = cards[n];
  const guide = guides[n];
  const mod = moduleOf(n);
  const p = s.progress[n - 1];
  const wide = useWide();
  const [active, setActive] = useState<Section>("learn");
  const [manual, setManual] = useState<View | null>(null);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [picked, setPicked] = useState<string | null>(null);
  const bench = useRef<BenchState | null>(null);
  const play = useMemo(() => card?.play?.build(), [card]);
  const broken = useMemo(
    () => (FAULTS && card?.fault ? withHiddenFault(card.fault) : undefined),
    [card],
  );
  // Fault hunts are off: the owner debugs with the tutor instead (2026-12-13).
  // The fault data stays; flip FAULTS to bring the section back.
  const sections = allSections.filter(
    ([id]) => id !== "fault" || (FAULTS && !!card?.fault),
  );

  // Which section is on screen decides what the pinned bench shows.
  useEffect(() => {
    const els = sections
      .map(([id]) => document.getElementById(id))
      .filter((e) => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting);
        if (seen.length) setActive(seen[0].target.id as Section);
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);
  useEffect(() => {
    setDone(new Set());
    setManual(null);
    setPicked(null);
  }, [n]);
  useEffect(() => {
    setManual(null);
    // Keep the current section's button in view when the nav scrolls sideways.
    document
      .querySelector(".steps .current")
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);

  if (!card || !order.includes(n))
    return (
      <section className="panel pad">
        <h2>This lesson is from the first course</h2>
        <p>
          The first course is retired. Your results from it stay in your
          backups.
        </p>
        <button className="primary" onClick={() => go("Home")}>
          Go to Home
        </button>
      </section>
    );
  const view: View =
    manual ?? (active === "fault" && broken ? "fault" : "play");

  const onPlay = (b: BenchState) => {
    bench.current = b;
    card.play?.goals.forEach((g, i) => {
      if (!done.has(i) && g.test(b))
        setDone((d) => (d.has(i) ? d : new Set(d).add(i)));
    });
  };
  const playBench = play && (
    <LiveBench
      key={"play-" + n}
      circuit={play}
      title="Try it"
      onState={onPlay}
    />
  );
  const faultBench = broken && (
    <LiveBench
      key={"fault-" + n}
      circuit={broken}
      title="Find the fault"
      inspect
      selected={picked}
      onSelect={setPicked}
    />
  );
  const at = order.indexOf(n);
  const status = complete(s, n)
      ? "Completed"
      : p.step || p.attempts
        ? "In progress"
        : "Ready";
  const pinnedBench = view === "fault" || !play ? faultBench : playBench;
  const hasBench = !!play || !!broken;

  const num = (id: Section) => sections.findIndex(([x]) => x === id) + 1;
  // Hands-on lessons with a guide get the bench full width, below the
  // simulator; live-bench capture lessons keep it beside the bench.
  const guided = !!guide && !c.capture;
  const fullBench = guided;
  const benchSection = (
          <section id="bench" className="panel pad lsec">
            <h3>
              <FlaskConical /> {num("bench")} · Bench
            </h3>
            {c.capture && (
              <p className="hint">
                You do not own this part yet. Take the reading from the live
                bench{wide ? " on the right" : " above"}.
              </p>
            )}
            {c.source === "wokwi" && (
              <p className="hint">
                Take these readings off the {c.sim?.tool ?? "Wokwi"} simulation.
              </p>
            )}
            {guided ? (
              <BenchGuide key={"guide-" + n} {...props} tools={<SimLink c={c} />} />
            ) : (
              <Experiment key={"experiment-" + n} {...props} bench={bench} />
            )}
            <details className="trouble" open={!!p.feedback}>
              <summary>Troubleshooting</summary>
              <p>{c.fix}</p>
            </details>
          </section>
  );
  const showPinned = wide && hasBench;

  return (
    <div className="lessonpage">
      <div className="lessonhead">
        <div className="row meta">
          <button className="link" onClick={() => go("Course map")}>
            {mod ? mod.title : "Start here"}
          </button>
          <span className={"pill " + (!complete(s, n) ? "active" : "")}>
            {status}
          </span>
          {c.required && <span className="pill">Required</span>}
          <small>
            <Clock3 />
            {c.minutes} min
          </small>
        </div>
        <div className="row">
          <h1>{c.title}</h1>
          <div className="row nav">
            <button
              className="secondary icon"
              title="Previous lesson"
              aria-label="Previous lesson"
              disabled={at <= 0}
              onClick={() => go("Learn", order[at - 1])}
            >
              <ChevronLeft />
            </button>
            <button
              className="secondary icon"
              title="Next lesson"
              aria-label="Next lesson"
              disabled={at >= order.length - 1}
              onClick={() => go("Learn", order[at + 1])}
            >
              <ChevronRight />
            </button>
          </div>
        </div>
        <p className="aim">{c.aim}</p>
        <nav className="steps" aria-label="Lesson sections">
          {sections.map(([id, label, Icon], i) => (
            <button
              key={id}
              className={active === id ? "current" : ""}
              onClick={() => jump(id)}
            >
              <Icon />
              <span>
                {i + 1} {label}
              </span>
            </button>
          ))}
        </nav>
      </div>

      <section id="learn" className="panel pad lsec understand">
        <h3>
          <BookOpen /> 1 · Understand
        </h3>
        <div className="seerow">
          <Scene name={card.scene} />
          <div className="explain">
            {guide ? (
              <>
                <p className="bigidea">{guide.big}</p>
                {paras(guide.idea).map((t, i) => (
                  <p className="see" key={i}>
                    {t}
                  </p>
                ))}
                {c.later && (
                  <p className="later">
                    <b>Building with AI.</b> {c.later}
                  </p>
                )}
                <details className="more">
                  <summary>More detail</summary>
                  <p>{c.idea}</p>
                  <p>
                    <b>Example.</b> {c.example}
                  </p>
                </details>
              </>
            ) : (
              <>
                <p className="see">{c.idea}</p>
                <p className="example">
                  <b>Example.</b> {c.example}
                </p>
                {c.later && (
                  <p className="later">
                    <b>Building with AI.</b> {c.later}
                  </p>
                )}
              </>
            )}
          </div>
        </div>
        {c.checklist && (
          <div className="checklist">
            {c.checklist?.map(([group, items]) => (
              <div key={group} className="checkgroup">
                <h4>{group}</h4>
                <ul>
                  {items.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
        {card.safety && (
          <div className="safety" role="note">
            <TriangleAlert />
            {card.safety}
          </div>
        )}
        {card.check && <PartChecks s={s} ids={card.check} />}
        <Demos key={n} c={c} />
      </section>

      <div className={"lessonwork" + (showPinned ? " wide" : "")}>
        <div className="lessonflow">
          <section id="try" className="panel pad lsec">
            <h3>
              <Hammer /> {num("try")} · Try it
            </h3>
            {card.play && (
              <>
                <p>{card.play.text}</p>
                <Goals card={card} done={done} />
                <p className="hint">
                  Tap a part to change it. Reset puts everything back.
                </p>
                {!wide && playBench}
              </>
            )}
            <SimLink c={c} />
          </section>

          {FAULTS && card.fault && (
            <section id="fault" className="panel pad lsec">
              <h3>
                <Search /> {num("fault")} · Find the fault
              </h3>
              <FaultHunt
                key={n}
                card={card}
                picked={picked}
                setPicked={setPicked}
              />
              {!wide && faultBench}
            </section>
          )}
          {!fullBench && benchSection}
        </div>

        {showPinned && (
          <div className="pinned" role="complementary" aria-label="Live bench">
            {broken && play && (
              <div className="switch pinnedtabs">
                {(
                  [
                    ["play", "Try it"],
                    ["fault", "Find the fault"],
                  ] as [View, string][]
                ).map(([v, label]) => (
                  <button
                    key={v}
                    aria-pressed={view === v}
                    onClick={() => setManual(v)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
            {pinnedBench}
          </div>
        )}
      </div>

      {fullBench && benchSection}

      <section id="recall" className="lsec">
        <Check key={"check-" + n} {...props} />
      </section>
    </div>
  );
}
