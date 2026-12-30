import { fault } from "./services/monitor";
import { Feedback } from "./Feedback";
import { useState, useMemo, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Shell } from "./Layout";
import { analyze, course, type Data, type Course } from "./services/workspace";
import {
  client,
  load,
  save,
  personal,
  original,
  dbKey,
} from "./services/storage";
import { del } from "idb-keyval";
import { Library, Syllabus } from "./Library";
import { Insights } from "./Insights";
import { Planner } from "./Planner";
export type Props = {
  id: string;
  c: Course;
  stats: ReturnType<typeof analyze>;
  update: (changes: Partial<Course>) => Promise<boolean>;
};
export default function Workspace({
  id,
  leave,
}: {
  id: string;
  leave: () => Promise<void>;
}) {
  const { pathname: path } = useLocation();
  const go = useNavigate();
  const [record, setRecord] = useState<{ data: Data; version: number }>();
  const [error, setError] = useState("");
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let active = true;
    load(id)
      .then((r) => {
        if (active) setRecord(r);
      })
      .catch((e) => {
        fault("Load error");
        setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [id]);
  const d = record?.data;
  const c = d?.courses.find((x) => x.id === d.active);
  const stats = useMemo(() => c && analyze(c), [c]);
  if (!record || !d || !c || !stats)
    return (
      <div className="er access">
        <div>
          {error || "Loading your papers…"}
          {error && (
            <>
              <button onClick={() => location.reload()}>Retry</button>
              <button onClick={leave}>Exit</button>
            </>
          )}
        </div>
      </div>
    );
  async function commit(changes: Partial<Data>) {
    if (lock.current || !record) {
      toast.info("A save is in progress. Please retry in a moment.");
      return false;
    }
    lock.current = true;
    setBusy(true);
    try {
      const data = { ...record.data, ...changes };
      await save(id, data, record.version);
      setRecord({ data, version: record.version + 1 });
      return true;
    } catch (e) {
      fault("Save error");
      toast.error((e as Error).message);
      return false;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const update = (changes: Partial<Course>) =>
    commit({
      courses: d.courses.map((x) => (x === c ? { ...x, ...changes } : x)),
    });
  const props = { id, c, stats, update };
  const mode = personal(id) ? "Cloud" : id === "local" ? "Device" : "Demo";
  async function clear() {
    if (
      !d ||
      prompt(
        "Permanently delete all papers, progress and " +
          (personal(id) ? "your account" : "this workspace") +
          "? Type DELETE to confirm.",
      ) !== "DELETE"
    )
      return;
    try {
      for (const subject of d.courses)
        for (const paper of subject.papers)
          if (paper.file) await original(id, paper.file, "remove");
      if (personal(id)) {
        const { error } = await client!.rpc("delete_my_account");
        if (error) throw error;
      } else await del(dbKey(id));
      await leave();
    } catch (e) {
      toast.error((e as Error).message);
    }
  }
  return (
    <Shell name={d.name} mode={mode}>
      <main className="er stack" key={c.id} aria-busy={busy} inert={busy}>
        <div className="row no-print">
          <select
            aria-label="Current subject"
            value={d.active}
            onChange={(e) => commit({ active: e.target.value })}
          >
            {d.courses.map((x) => (
              <option value={x.id} key={x.id}>
                {x.title}
              </option>
            ))}
          </select>
          <button
            onClick={async () => {
              const title = prompt("New subject name")?.trim();
              if (!title) return;
              const next = course(title);
              if (
                await commit({ active: next.id, courses: [...d.courses, next] })
              )
                go("/syllabus");
            }}
          >
            + Subject
          </button>
          <small>
            {busy
              ? "Saving…"
              : mode === "Demo"
                ? "Sample workspace · separate from your papers"
                : mode === "Cloud"
                  ? "Cloud workspace"
                  : "Saved in this browser"}
          </small>
          <Feedback />
          <button onClick={leave}>{personal(id) ? "Sign out" : "Exit"}</button>
        </div>
        {path === "/settings" ? (
          <section className="box stack">
            <h1>Profile & subject</h1>
            <form
              className="stack"
              onSubmit={async (e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                const val = (s: string) => String(f.get(s)).trim();
                if (
                  val("name") &&
                  val("title") &&
                  (await commit({
                    name: val("name"),
                    college: val("college"),
                    semester: val("semester"),
                    courses: d.courses.map((x) =>
                      x === c ? { ...x, title: val("title") } : x,
                    ),
                  }))
                )
                  toast.success("Profile saved");
              }}
            >
              {Object.entries({
                name: d.name,
                college: d.college,
                semester: d.semester,
                title: c.title,
              }).map(([k, v]) => (
                <label key={k}>
                  {k === "title" ? "Current subject" : k}
                  <input
                    name={k}
                    required={["name", "title"].includes(k)}
                    maxLength={100}
                    defaultValue={v}
                  />
                </label>
              ))}
              <button className="primary-btn">Save changes</button>
            </form>
            {personal(id) && (
              <div className="stack">
                <h2>Other workspaces</h2>
                <small>
                  These stay on this browser and are shared on this device. Exit
                  to return to your cloud papers.
                </small>
                <div className="row">
                  <Link to="/device">Continue on this device</Link>
                  <Link to="/demo">Explore sample papers</Link>
                </div>
              </div>
            )}
            <Link to="/privacy">Privacy & terms</Link>
            <a
              href="https://github.com/SKANUJTECH2003/examradar/issues"
              target="_blank"
              rel="noreferrer"
            >
              Report a bug · omit personal data
            </a>
            <button className="danger" onClick={clear}>
              Delete {personal(id) ? "account" : "workspace"} and data
            </button>
          </section>
        ) : path === "/papers" ? (
          <Library {...props} />
        ) : path === "/syllabus" ? (
          <Syllabus {...props} />
        ) : path === "/planner" ? (
          <Planner {...props} />
        ) : (
          <Insights key={path} {...props} path={path} profile={d} />
        )}
      </main>
    </Shell>
  );
}
