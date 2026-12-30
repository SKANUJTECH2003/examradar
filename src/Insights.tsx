import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowUpRight, Bookmark, Printer, Radar } from "lucide-react";
import type { Props } from "./Workspace";
import type { Data, Entry } from "./services/workspace";
import { normalize } from "./services/workspace";
import { toast } from "sonner";
export function Print() {
  return (
    <button className="no-print" onClick={() => window.print()}>
      <Printer size={16} /> Print / Save PDF
    </button>
  );
}
export function Insights({
  c,
  stats,
  update,
  path,
  profile,
}: Props & { path: string; profile: Data }) {
  const [params, setParams] = useSearchParams();
  const [year, Y] = useState(""),
    [unit, U] = useState(""),
    [repeat, R] = useState(false);
  const query = params.get("q") || "";
  const { rows, ranked, units, years, marks } = stats;
  const repeated = rows.filter((r) => r.repeated > 1);
  const unknown = rows.filter(
    (r) => !r.marks || r.unit === "Unmapped" || r.topic === "Unmapped",
  ).length;
  const report = path === "/reports";
  const revision = path === "/cheatsheet";
  const explorer = path === "/questions";
  const home = path === "/dashboard";
  const completed = ranked.filter((t) => c.done.includes(t.topic)).length;
  const percent = ranked.length
    ? Math.round((completed / ranked.length) * 100)
    : 0;
  const title = home
    ? "Study overview"
    : report
      ? "Exam report"
      : revision
        ? "Revision studio"
        : explorer
          ? "Question explorer"
          : path === "/analyze"
            ? "Analysis summary"
            : "Exam intelligence";
  const patch = (id: string, changes: Partial<Entry>) =>
    update({
      papers: c.papers.map((p) => ({
        ...p,
        rows: p.rows.map((r) => (r.id === id ? { ...r, ...changes } : r)),
      })),
    });
  const filtered = rows.filter(
    (r) =>
      (!revision || r.star) &&
      (!year || String(r.year) === year) &&
      (!unit || unit === r.unit) &&
      (!repeat || r.repeated > 1) &&
      normalize(r.text + " " + r.topic).includes(normalize(query)),
  );
  return (
    <>
      <header className="row">
        <div>
          <small>
            {c.title} · {profile.name} {profile.college} {profile.semester}
          </small>
          <h1>{title}</h1>
        </div>
        {home && (
          <Link className="primary-btn no-print" to="/papers">
            Upload paper <ArrowUpRight size={16} />
          </Link>
        )}
        {!!rows.length && <Print />}
      </header>
      {!rows.length ? (
        <section className="spot stack">
          <Radar size={45} />
          <h2>Build your first analysis</h2>
          <p>
            Name this subject in Settings, add your unit topics, then upload a
            paper or paste questions. Review the extraction to unlock your
            report.
          </p>
          <div className="row">
            <Link to="/settings">1 · Name subject</Link>
            <Link to="/syllabus">2 · Add syllabus</Link>
            <Link className="primary-btn" to="/papers">
              3 · Add papers <ArrowUpRight size={16} />
            </Link>
          </div>
        </section>
      ) : (
        <>
          {!revision && !explorer && (
            <>
              <div className="tiles">
                {[
                  ["Papers", c.papers.length],
                  ["Questions", rows.length],
                  ["Topics", ranked.length],
                  ["Repeated records", repeated.length],
                  ["Known marks", marks],
                ].map(([label, value]) => (
                  <div className="box" key={label}>
                    <small>{label}</small>
                    <h2>{value}</h2>
                  </div>
                ))}
              </div>
              {home && !!ranked.length && (
                <div className="duo overview-charts">
                  <section className="box stack">
                    <h2>Topic weightage</h2>
                    {[...ranked]
                      .sort((a, b) => b.marks - a.marks)
                      .slice(0, 4)
                      .map((t) => {
                        const share = marks
                          ? Math.round((t.marks / marks) * 100)
                          : 0;
                        return (
                          <div className="paper-bar" key={t.topic}>
                            <span>{t.topic}</span>
                            <i>
                              <b style={{ width: share + "%" }} />
                            </i>
                            <span>{share}%</span>
                          </div>
                        );
                      })}
                    <small>Share of recorded marks</small>
                  </section>
                  <section className="box stack">
                    <h2>Revision progress</h2>
                    <div className="progress-wrap">
                      <div
                        className="progress-ring"
                        style={{
                          background:
                            "conic-gradient(var(--green) " +
                            percent +
                            "%,var(--border) 0)",
                        }}
                      >
                        <b>{percent}%</b>
                      </div>
                      <div>
                        <p>{completed} revised</p>
                        <p>{ranked.length - completed} to revise</p>
                      </div>
                    </div>
                  </section>
                </div>
              )}
              {home && (
                <section className="spot stack">
                  <small>START HERE · HIGHEST PRIORITY</small>
                  <h2>{ranked[0]?.topic || "Organize your topics"}</h2>
                  <p>
                    {ranked.length
                      ? ranked[0].frequency +
                        " appearances across " +
                        ranked[0].years +
                        " exam years · " +
                        ranked[0].marks +
                        " recorded marks"
                      : "Add syllabus phrases or edit extracted questions to assign topics."}
                  </p>
                  <div className="row">
                    <Link
                      className="primary-btn"
                      to={ranked.length ? "/planner" : "/syllabus"}
                    >
                      {ranked.length ? "Open study plan" : "Map topics"}{" "}
                      <ArrowUpRight size={16} />
                    </Link>
                    <Link to="/papers">Manage papers</Link>
                  </div>
                </section>
              )}
              {unknown > 0 && (
                <Link to="/papers">
                  {unknown} questions have missing marks, unit or topic. Review
                  papers →
                </Link>
              )}
              <div className="duo">
                <section className="box stack">
                  <h2>Topic priority</h2>
                  {!ranked.length && (
                    <Link to="/syllabus">Add syllabus topics →</Link>
                  )}
                  {ranked.map((t) => (
                    <div key={t.topic}>
                      <div className="row">
                        <Link
                          to={"/questions?q=" + encodeURIComponent(t.topic)}
                        >
                          {t.topic}
                        </Link>
                        <strong>{t.priority}/100</strong>
                      </div>
                      <meter min={0} max={100} value={t.priority} />
                      <small>
                        {t.frequency} questions · {t.marks} marks · {t.years}{" "}
                        years
                      </small>
                    </div>
                  ))}
                  <p>
                    Frequency 40% · marks 35% · recency 15% · repetition 10%.
                    Historical patterns only.
                  </p>
                </section>
                <section className="box stack">
                  <h2>Unit weightage</h2>
                  {units.map((u) => (
                    <div key={u.unit}>
                      <div className="row">
                        <strong>{u.unit}</strong>
                        <span>
                          {u.marks} marks · {u.percentage}%
                        </span>
                      </div>
                      <meter min={0} max={100} value={u.percentage} />
                    </div>
                  ))}
                  <h2>Year by year</h2>
                  {years.map((y) => (
                    <div className="row" key={y}>
                      <strong>{y}</strong>
                      <span>
                        {rows.filter((r) => r.year === y).length} questions
                      </span>
                    </div>
                  ))}
                </section>
              </div>
              {!report && (
                <div className="row">
                  <Link to="/questions">Explore questions →</Link>
                  <Link to="/reports">Full report →</Link>
                </div>
              )}
            </>
          )}
          {(report || revision || explorer) && (
            <>
              {!report && (
                <section className="box row no-print">
                  <input
                    type="search"
                    aria-label="Search"
                    placeholder="Search questions or topics"
                    value={query}
                    onChange={(e) =>
                      setParams({ q: e.target.value }, { replace: true })
                    }
                  />
                  <select
                    aria-label="Year"
                    value={year}
                    onChange={(e) => Y(e.target.value)}
                  >
                    <option value="">All years</option>
                    {years.map((y) => (
                      <option key={y}>{y}</option>
                    ))}
                  </select>
                  <select
                    aria-label="Unit"
                    value={unit}
                    onChange={(e) => U(e.target.value)}
                  >
                    <option value="">All units</option>
                    {units.map((u) => (
                      <option key={u.unit}>{u.unit}</option>
                    ))}
                  </select>
                  <label>
                    <input
                      type="checkbox"
                      checked={repeat}
                      onChange={(e) => R(e.target.checked)}
                    />{" "}
                    Repeated only
                  </label>
                </section>
              )}
              <p>
                {filtered.length} questions · Similar wording across distinct
                years counts as a possible repeat. Check the source.
              </p>
              {revision && !filtered.length && (
                <Link to="/questions">
                  Bookmark questions in Explorer to build your sheet →
                </Link>
              )}
              {filtered.map((q) => (
                <article key={q.id} className="box stack">
                  <small>
                    {q.sourcePaper} · {q.year} / {q.unit} / {q.topic} ·{" "}
                    {q.marks || "Unknown"} marks · {q.repeated} years
                  </small>
                  <strong>{q.text}</strong>
                  {!report && (
                    <div className="row no-print">
                      <button
                        aria-pressed={!!q.star}
                        onClick={() => patch(q.id, { star: !q.star })}
                      >
                        <Bookmark
                          size={15}
                          fill={q.star ? "currentColor" : "none"}
                        />
                        {q.star ? "Remove from revision" : "Save for revision"}
                      </button>
                      {revision && (
                        <button
                          onClick={async () => {
                            const note = prompt("Revision note", q.note);
                            if (note !== null && (await patch(q.id, { note })))
                              toast.success("Note saved");
                          }}
                        >
                          Edit note
                        </button>
                      )}
                    </div>
                  )}
                  {q.note && <p>{q.note}</p>}
                </article>
              ))}
            </>
          )}
        </>
      )}
    </>
  );
}
