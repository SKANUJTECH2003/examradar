import { fault } from "./services/monitor";
import { useState, useRef } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import type { Props } from "./Workspace";
import {
  match,
  topics,
  parse,
  uid,
  type Paper,
  type Entry,
} from "./services/workspace";
import { original } from "./services/storage";
function Upload({
  receive,
  multiple = false,
}: {
  receive: (text: string, file: File) => void;
  multiple?: boolean;
}) {
  const [status, set] = useState("");
  const [scan, force] = useState(false);
  return (
    <div className="drop stack">
      <label>
        PDF, JPG, PNG or TXT · 20 MB each
        <input
          type="file"
          multiple={multiple}
          accept=".txt,.pdf,.png,.jpg,.jpeg"
          disabled={!!status}
          onChange={async (e) => {
            const files = Array.from(e.target.files || []);
            e.target.value = "";
            for (const file of files) {
              try {
                set("Opening " + file.name);
                const { extract } =
                  await import("./services/documentProcessing");
                const text = await extract(
                  file,
                  (s) => set(file.name + " · " + s),
                  scan,
                );
                if (!text.trim() || text.length > 250000)
                  throw Error(
                    "No readable text or too long. Split the file or paste questions manually.",
                  );
                receive(text, file);
              } catch (e) {
                fault("Import error");
                toast.error(file.name + " · " + (e as Error).message);
              } finally {
                set("");
              }
            }
          }}
        />
      </label>
      <label>
        <input
          type="checkbox"
          checked={scan}
          onChange={(e) => force(e.target.checked)}
        />{" "}
        Force OCR on every PDF page
      </label>
      {status && <p role="status">{status}</p>}
    </div>
  );
}
export function Syllabus({ c, update }: Props) {
  const [text, set] = useState(c.syllabus);
  const list = topics(text);
  return (
    <section className="box stack">
      <h1>Syllabus</h1>
      <p>
        Use one line per unit. Separate topics with commas. Review imported text
        before saving. Matching uses exact phrases and fills blank topics only.
      </p>
      <Upload receive={(s) => set(s)} />
      <textarea
        aria-label="Syllabus"
        rows={8}
        placeholder={
          "Unit I: Binary search, Sorting\nUnit II: Graph traversal, Trees"
        }
        value={text}
        onChange={(e) => set(e.target.value)}
      />
      <div className="row">
        {list.map((t, i) => (
          <small key={i}>
            {t.unit} · {t.topic}
          </small>
        ))}
      </div>
      <button
        className="primary-btn"
        disabled={!!text.trim() && !list.length}
        onClick={async () => {
          if (
            await update({
              syllabus: text,
              papers: c.papers.map((p) => ({
                ...p,
                rows: p.rows.map((r) =>
                  r.topic ? r : { ...r, ...match(r.text, text) },
                ),
              })),
            })
          )
            toast.success("Saved " + list.length + " topics");
        }}
      >
        Save syllabus & match questions
      </button>
      <Link to="/papers">Continue to papers →</Link>
    </section>
  );
}
type Draft = Paper & { source?: File };
export function Library({ id, c, update }: Props) {
  const [queue, set] = useState<Draft[]>([]);
  const d = queue[0];
  const [raw, input] = useState("");
  const [busy, working] = useState(false);
  const preview = useRef<HTMLDialogElement>(null);
  const [url, show] = useState("");
  const [image, isImage] = useState(false);
  const change = (patch: Partial<Draft>) =>
    set((q) => [{ ...q[0], ...patch }, ...q.slice(1)]);
  function add(text: string, file?: File) {
    if (text.length > 250000)
      return toast.error("Split the input into smaller papers.");
    const rows = parse(text, c.syllabus);
    if (rows.length > 2000)
      return toast.error("Split this paper into fewer than 2,000 questions.");
    if (!rows.length) return toast.error("No questions found");
    const year = Number(
      file?.name.match(/(?:19|20)\d\d/)?.[0] || new Date().getFullYear(),
    );
    set((q) => [
      ...q,
      {
        name: file?.name || "Manual paper",
        source: file,
        year,
        id: uid(),
        rows,
      },
    ]);
    input("");
  }
  function edit(i: number, patch: Partial<Entry>) {
    change({ rows: d.rows.map((r, j) => (i === j ? { ...r, ...patch } : r)) });
  }
  const next = () => set((q) => q.slice(1));
  async function store() {
    if (!d.rows.length || d.rows.some((r) => !r.text.trim()))
      return toast.error("Check empty questions");
    if (
      c.papers.some(
        (p) =>
          p.id !== d.id &&
          p.year === d.year &&
          p.name.toLowerCase() === d.name.trim().toLowerCase(),
      )
    )
      return toast.error(
        "Paper already exists for this year. Rename it or edit the existing paper.",
      );
    if (
      c.papers
        .filter((p) => p.id !== d.id)
        .reduce((n, p) => n + p.rows.length, d.rows.length) > 2000
    )
      return toast.error("Limit 2,000 questions per subject");
    working(true);
    const { source, ...paper } = d;
    try {
      if (source) {
        paper.file = id + "/" + paper.id;
        await original(id, paper.file, source);
      }
      paper.name = paper.name.trim();
      paper.rows = paper.rows.map((row) => ({
        ...row,
        topic: row.topic.trim(),
        unit: row.unit.trim(),
        text: row.text.trim(),
      }));
      const papers = c.papers.some((p) => p.id === d.id)
        ? c.papers.map((p) => (p.id === d.id ? paper : p))
        : [...c.papers, paper];
      if (await update({ papers })) {
        next();
        toast.success("Paper saved");
      } else if (source && paper.file) await original(id, paper.file, "remove");
    } catch (e) {
      fault("Save error");
      toast.error((e as Error).message);
    } finally {
      working(false);
    }
  }
  return (
    <>
      <h1>Question papers</h1>
      <section className="box stack" hidden={!!d}>
        <Upload multiple receive={add} />
        <textarea
          rows={4}
          aria-label="Paste questions"
          placeholder={
            "Or paste a paper here\nQ1. Explain binary search [5]\nQ2. Compare sorting methods [10]"
          }
          value={raw}
          onChange={(e) => input(e.target.value)}
        />
        <button disabled={!raw.trim()} onClick={() => add(raw)}>
          Review pasted questions
        </button>
      </section>
      {d && (
        <form
          className="stack box"
          onSubmit={(e) => {
            e.preventDefault();
            void store();
          }}
        >
          <h2>Review extraction · {queue.length} pending</h2>
          <p>
            Check every row before saving. Blank marks are excluded from totals.
            Unsaved drafts are lost on navigation.
          </p>
          <div className="row">
            <label>
              Paper
              <input
                required
                pattern=".*\S.*"
                value={d.name}
                onChange={(e) => change({ name: e.target.value })}
              />
            </label>
            <label>
              Year
              <input
                type="number"
                required
                min={1900}
                max={2100}
                value={d.year || ""}
                onChange={(e) => change({ year: +e.target.value })}
              />
            </label>
          </div>
          <datalist id="topics">
            {topics(c.syllabus).map((t, i) => (
              <option key={i} value={t.topic} />
            ))}
          </datalist>
          {d.rows.map((r, i) => (
            <article className="entry stack" key={r.id}>
              <label>
                Question {i + 1}
                <textarea
                  required
                  value={r.text}
                  onChange={(e) => edit(i, { text: e.target.value })}
                />
              </label>
              <div className="row">
                <label>
                  Marks
                  <input
                    type="number"
                    min="1"
                    max="999"
                    value={r.marks || ""}
                    onChange={(e) => edit(i, { marks: +e.target.value })}
                  />
                </label>
                <label>
                  Topic
                  <input
                    list="topics"
                    value={r.topic}
                    onChange={(e) =>
                      edit(i, {
                        topic: e.target.value,
                        unit:
                          topics(c.syllabus).find(
                            (t) => t.topic === e.target.value,
                          )?.unit || r.unit,
                      })
                    }
                  />
                </label>
                <label>
                  Unit
                  <input
                    value={r.unit}
                    onChange={(e) => edit(i, { unit: e.target.value })}
                  />
                </label>
                <button
                  type="button"
                  onClick={() =>
                    change({ rows: d.rows.filter((x) => x !== r) })
                  }
                >
                  Remove
                </button>
              </div>
            </article>
          ))}
          <div className="row">
            <button
              type="button"
              onClick={() =>
                change({
                  rows: [
                    ...d.rows,
                    { id: uid(), text: "", topic: "", unit: "", marks: 0 },
                  ],
                })
              }
            >
              + Question
            </button>
            <button disabled={busy} className="primary-btn">
              Save paper
            </button>
            <button disabled={busy} type="button" onClick={next}>
              Discard draft
            </button>
          </div>
        </form>
      )}
      {!d &&
        c.papers.map((p) => (
          <article className="box row" key={p.id}>
            <strong>{p.name}</strong>
            <small>
              {p.year} · {p.rows.length} questions
            </small>
            {p.file && (
              <button
                onClick={async () => {
                  try {
                    const blob = await original(id, p.file!, "read");
                    if (!blob) throw Error("Original unavailable");
                    if (
                      ![
                        "application/pdf",
                        "image/jpeg",
                        "image/png",
                        "text/plain",
                      ].includes(blob.type)
                    )
                      throw Error("Unsupported preview");
                    isImage(blob.type.startsWith("image/"));
                    show(URL.createObjectURL(blob));
                    preview.current?.showModal();
                  } catch (e) {
                    toast.error((e as Error).message);
                  }
                }}
              >
                Preview
              </button>
            )}
            <button onClick={() => set([p])}>View & edit</button>
            <button
              className="danger"
              onClick={async () => {
                if (!confirm("Delete " + p.name + " and all its questions?"))
                  return;
                if (
                  (await update({ papers: c.papers.filter((x) => x !== p) })) &&
                  p.file
                )
                  try {
                    await original(id, p.file, "remove");
                  } catch {
                    toast.error("Original could not be removed from storage");
                  }
              }}
            >
              Delete
            </button>
          </article>
        ))}
      <dialog
        ref={preview}
        onClose={() => {
          URL.revokeObjectURL(url);
          show("");
        }}
      >
        <button onClick={() => preview.current?.close()}>Close preview</button>
        {url &&
          (image ? (
            <img alt="Paper" src={url} />
          ) : (
            <iframe title="Paper" src={url} />
          ))}
      </dialog>
      {!d && c.papers.length > 0 && (
        <Link to="/analyze">Analyze saved papers →</Link>
      )}
    </>
  );
}
