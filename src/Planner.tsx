import { useState, useEffect } from "react";
import type { Props } from "./Workspace";
import { plan } from "./services/workspace";
import { Print } from "./Insights";
import { Link } from "react-router-dom";
import { toast } from "sonner";
export function Planner({ c, stats, update }: Props) {
  const [seconds, set] = useState(25 * 60);
  const [end, run] = useState(0);
  useEffect(() => {
    if (!end) return;
    const interval = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      set(left);
      if (!left) {
        run(0);
        toast.success("Session complete");
      }
    }, 300);
    return () => clearInterval(interval);
  }, [end]);
  const days = plan(c, stats.ranked);
  return (
    <>
      <div className="row">
        <h1>{c.title} · Study plan</h1>
        <Print />
      </div>
      <form
        className="box row no-print"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          if (
            await update({
              minutes: Number(f.get("minutes")),
              exam: String(f.get("exam")),
            })
          )
            toast.success("Plan updated");
        }}
      >
        <label>
          Exam date
          <input type="date" name="exam" defaultValue={c.exam} />
        </label>
        <label>
          Minutes per day
          <input
            type="number"
            required
            name="minutes"
            min="10"
            max="720"
            defaultValue={c.minutes}
          />
        </label>
        <button className="primary-btn">Update plan</button>
      </form>
      <section className="spot row no-print">
        <h2>
          {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
        </h2>
        <button
          disabled={!seconds}
          onClick={() => run(end ? 0 : Date.now() + seconds * 1000)}
        >
          {end ? "Pause" : "Focus"}
        </button>
        <button
          onClick={() => {
            set(1500);
            run(0);
          }}
        >
          Reset
        </button>
      </section>
      <section className="box stack">
        <h2>Completed topics</h2>
        {!stats.ranked.length && (
          <Link to="/papers">Add questions with topics to start →</Link>
        )}
        {stats.ranked.map((t) => (
          <label key={t.topic}>
            <input
              type="checkbox"
              checked={c.done.includes(t.topic)}
              onChange={(e) =>
                update({
                  done: e.target.checked
                    ? [...c.done, t.topic]
                    : c.done.filter((x) => x !== t.topic),
                })
              }
            />{" "}
            {t.topic}
          </label>
        ))}
      </section>
      <p>
        {c.minutes} min/day ·{" "}
        {c.exam ? "Exam " + c.exam + " · next 30 days at most" : "7-day plan"} ·
        Take 10 minutes between sessions. Completed topics leave the rotation.
      </p>
      {!days.length && stats.ranked.length > 0 && (
        <p>
          Check your exam date or uncheck a completed topic to schedule another
          session.
        </p>
      )}
      {days.map((day) => (
        <article className="box stack" key={day.date}>
          <h2>{day.date}</h2>
          {day.blocks.map((b, i) => (
            <div key={i} className="row">
              <strong>{b.topic}</strong>
              <span>{b.minutes} min</span>
              <button
                className="no-print"
                onClick={() => {
                  set(b.minutes * 60);
                  run(Date.now() + b.minutes * 60000);
                  window.scrollTo(0, 0);
                }}
              >
                Start
              </button>
            </div>
          ))}
        </article>
      ))}
    </>
  );
}
