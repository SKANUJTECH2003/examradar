import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MessageSquarePlus } from "lucide-react";
import { report, safePage } from "./services/monitor";
import { client } from "./services/storage";
import "./feedback.css";
export function Feedback() {
  const modal = useRef<HTMLDialogElement>(null);
  const [state, set] = useState<"ready" | "busy" | "sent" | "failed">("ready");
  const page = safePage(location.pathname);
  if (!client) return null;
  return (
    <>
      <button
        type="button"
        className="feedback-open no-print"
        onClick={() => {
          if (state === "sent") set("ready");
          modal.current?.showModal();
        }}
      >
        <MessageSquarePlus size={16} />
        Feedback
      </button>
      {createPortal(
        <dialog
          ref={modal}
          className="feedback-panel"
          aria-labelledby="feedback-title"
          onCancel={(e) => {
            if (state === "busy") e.preventDefault();
          }}
        >
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const data = new FormData(form);
              const note = String(data.get("note")).trim();
              if (note.length < 5 || state === "busy") return;
              set("busy");
              try {
                if (await report(String(data.get("category")), note, page)) {
                  form.reset();
                  set("sent");
                } else set("failed");
              } catch {
                set("failed");
              }
            }}
          >
            <header>
              <h2 id="feedback-title">Share feedback</h2>
              <button
                type="button"
                disabled={state === "busy"}
                onClick={() => modal.current?.close()}
              >
                Close
              </button>
            </header>
            {state === "sent" ? (
              <p role="status">Thank you! Your feedback was saved.</p>
            ) : (
              <>
                <small>Page · {page}</small>
                <label>
                  Category
                  <select name="category">
                    <option value="Bug">Report a problem</option>
                    <option value="Idea">Suggest an improvement</option>
                    <option value="Other">Other feedback</option>
                  </select>
                </label>
                <label>
                  Message
                  <textarea
                    required
                    minLength={5}
                    maxLength={800}
                    rows={5}
                    name="note"
                    placeholder="What happened? What did you expect?"
                    onChange={(e) =>
                      e.target.setCustomValidity(
                        e.target.value.trim().length < 5
                          ? "Enter at least 5 characters."
                          : "",
                      )
                    }
                  />
                </label>
                <small>
                  Only the ExamRadar team can read this. Please leave out names,
                  passwords, contact details and paper content.
                </small>
                {state === "failed" && (
                  <p role="alert">
                    Could not save feedback. Please try again later.
                  </p>
                )}
                <button className="primary-btn" disabled={state === "busy"}>
                  {state === "busy" ? "Sending…" : "Send feedback"}
                </button>
              </>
            )}
          </form>
        </dialog>,
        document.body,
      )}
    </>
  );
}
