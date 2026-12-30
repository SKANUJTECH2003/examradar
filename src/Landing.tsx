import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Files,
  Layers,
  ChartColumn,
  CalendarDays,
  Bookmark,
  Search,
  ChartPie,
  Printer,
  BookOpen,
} from "lucide-react";
import { Logo } from "./Layout";
import { Feedback } from "./Feedback";
const tools = [
  [
    Files,
    "Past papers",
    "Upload PDFs, photos or text and check each extracted question.",
    "/papers",
  ],
  [
    Layers,
    "Syllabus manager",
    "Organize topics by unit and match them to your papers.",
    "/syllabus",
  ],
  [
    ChartColumn,
    "Run analysis",
    "Compare marks, frequency and repeated questions.",
    "/analyze",
  ],
  [
    ChartPie,
    "Exam intelligence",
    "See which topics carry the most weight.",
    "/analytics",
  ],
  [
    Search,
    "Question explorer",
    "Find questions by year, unit or phrase.",
    "/questions",
  ],
  [
    CalendarDays,
    "Sprint planner",
    "Turn your available time into daily study sessions.",
    "/planner",
  ],
  [
    Bookmark,
    "Revision studio",
    "Keep key questions and your own notes together.",
    "/cheatsheet",
  ],
  [Printer, "Reports", "Print your analysis or save it as a PDF.", "/reports"],
] as const;
export default function Landing({
  signedIn,
  cloud,
}: {
  signedIn: boolean;
  cloud: boolean;
}) {
  return (
    <main className="studio">
      <nav aria-label="Main navigation">
        <Link to="/">
          <Logo />
        </Link>
        <a href="#features">Features</a>
        <a href="#how">How it works</a>
        <Link className="signin" to={signedIn ? "/dashboard" : "/login"}>
          {signedIn ? "Dashboard" : "Sign in"}
        </Link>
      </nav>
      <section
        className="desk"
        onPointerMove={(e) => {
          if (e.pointerType !== "mouse") return;
          const el = e.currentTarget,
            r = el.getBoundingClientRect();
          el.style.setProperty(
            "--mx",
            String((e.clientX - r.left) / r.width - 0.5),
          );
          el.style.setProperty(
            "--my",
            String((e.clientY - r.top) / r.height - 0.5),
          );
        }}
        onPointerLeave={(e) => {
          e.currentTarget.style.removeProperty("--mx");
          e.currentTarget.style.removeProperty("--my");
        }}
      >
        <div className="art">
          <img
            src="/paper-studio.jpg"
            fetchPriority="high"
            alt="A revision notebook with a magnifying glass over past paper trends"
          />
        </div>
        <div className="copy">
          <h1>
            Know what
            <br />
            to <em>study.</em>
          </h1>
          <p>Find recurring topics in past papers and plan your revision.</p>
          <Link className="action" to="/dashboard">
            {signedIn ? "Open dashboard" : "Get started"} <ArrowRight />
          </Link>
          {!cloud && (
            <Link className="demo-access" role="button" to="/demo">
              Explore live demo
            </Link>
          )}
        </div>
      </section>
      <section id="features">
        <div className="feature-heading">
          <h2>Your study tools</h2>
          <span>
            {signedIn
              ? "Choose a tool to continue."
              : "Sign in to use any tool."}
          </span>
        </div>
        <div className="tools">
          {tools.map(([Icon, title, desc, path]) => (
            <Link key={path} to={path}>
              <Icon size={30} strokeWidth={1.5} />
              <ArrowUpRight />
              <h3>{title}</h3>
              <p>{desc}</p>
            </Link>
          ))}
        </div>
      </section>
      <section id="how">
        <div className="book-stage" aria-hidden="true">
          <div className="book">
            <i />
            <i />
            <i />
            <i />
            <i />
            <strong>
              <BookOpen size={42} />
              ExamRadar
            </strong>
          </div>
        </div>
        <div>
          <h2>How it works</h2>
          <ol>
            <li>Add a syllabus and past papers for your subject.</li>
            <li>Review the extracted questions, topics and marks.</li>
            <li>Compare patterns across years and plan your revision.</li>
          </ol>
          <Link className="action" to="/papers">
            Add a paper <ArrowRight />
          </Link>
        </div>
      </section>
      <footer>
        <Logo />
        <Link to="/privacy">Privacy & terms</Link>
        <Feedback />
      </footer>
    </main>
  );
}
