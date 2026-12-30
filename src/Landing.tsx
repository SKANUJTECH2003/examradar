import { Feedback } from "./Feedback";
import {
  Activity,
  ArrowRight,
  Check,
  FileText,
  MoreHorizontal,
  Play,
  Radar,
  Target,
  UploadCloud,
  WandSparkles,
  X,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Logo, ThemeButton } from "./Layout";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";
const topicNames = [
  "Dynamic Programming",
  "Greedy Algorithms",
  "Divide & Conquer",
  "Graph Algorithms",
  "Backtracking",
  "Binary Search",
  "Minimum Spanning Tree",
  "Sorting",
];

export default function Landing() {
  const navigate = useNavigate();
  const [feature, setFeature] = useState(0);
  const features = [
    ["PYQ Scanner", "Extract questions and marks from your papers.", "paper"],
    [
      "Topic Intelligence",
      "Reveal the topics that shape repeatable exam patterns.",
      "bars",
    ],
    [
      "Repetition Heatmap",
      "Trace question groups across five academic years.",
      "heat",
    ],
    ["Marks Analyzer", "Map historical marks weightage unit by unit.", "pie"],
  ];
  return (
    <main className="landing">
      <nav className="public-nav">
        <Logo />
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#preview">Product preview</a>
        </div>
        <div className="nav-actions">
          <ThemeButton />
          <button className="text-btn" onClick={() => navigate("/login")}>
            Sign in
          </button>
          <button
            className="primary-btn small"
            onClick={() => navigate("/demo")}
          >
            Launch demo <ArrowRight size={15} />
          </button>
        </div>
      </nav>

      <section className="hero-section">
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div className="eyebrow">
            <span className="live-dot" /> Intelligent PYQ analysis
          </div>
          <h1>
            Stop Guessing.
            <br />
            <span>Start Studying</span>
            <br />
            What Matters.
          </h1>
          <p>
            Turn years of previous question papers into actionable exam
            intelligence, personalized study plans, and instant revision
            material.
          </p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={() => navigate("/login")}>
              Analyze your PYQs <ArrowRight size={17} />
            </button>
            <button className="secondary-btn" onClick={() => navigate("/demo")}>
              <Play size={16} fill="currentColor" /> Explore live demo
            </button>
          </div>
          <div className="trust-row">
            <div className="avatars">
              <span>A</span>
              <span>R</span>
              <span>K</span>
            </div>
            <span>Built for focused semester preparation</span>
          </div>
        </motion.div>
        <motion.div
          className="radar-stage"
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.15 }}
        >
          <div className="radar-grid" />
          <div className="radar-orbit orbit-one" />
          <div className="radar-orbit orbit-two" />
          <div className="radar-orbit orbit-three" />
          <div className="radar-sweep" />
          <div className="radar-core">
            <Radar size={36} />
          </div>
          <motion.div
            className="float-doc doc-one"
            animate={{ y: [0, -8, 0] }}
            transition={{ repeat: Infinity, duration: 4 }}
          >
            <div className="doc-head">
              <FileText size={14} /> 2024 PYQ
            </div>
            <i />
            <i />
            <i />
            <span>10 marks</span>
          </motion.div>
          <motion.div
            className="float-panel insight-one"
            animate={{ y: [0, 7, 0] }}
            transition={{ repeat: Infinity, duration: 5 }}
          >
            <span>High repetition</span>
            <strong>84%</strong>
            <div className="mini-bars">
              <i />
              <i />
              <i />
              <i />
              <i />
            </div>
          </motion.div>
          <motion.div
            className="float-panel insight-two"
            animate={{ y: [0, -6, 0] }}
            transition={{ repeat: Infinity, duration: 4.5 }}
          >
            <Activity size={15} />
            <div>
              <span>Dynamic Programming</span>
              <b>+32 appearances</b>
            </div>
          </motion.div>
          <div className="radar-point p1" />
          <div className="radar-point p2" />
          <div className="radar-point p3" />
        </motion.div>
      </section>

      <section className="showcase" id="preview">
        <div className="showcase-shell">
          <div className="showcase-head">
            <div>
              <span className="window-dots">
                <i />
                <i />
                <i />
              </span>
              <b>Exam Intelligence</b>
            </div>
            <div className="showcase-meta">
              <span>Sample · DAA</span>
              <span>2021—2025</span>
            </div>
          </div>
          <div className="showcase-body">
            <div className="show-kpi">
              <span>Papers analyzed</span>
              <strong>12</strong>
              <small>+4 this month</small>
            </div>
            <div className="show-kpi">
              <span>Questions found</span>
              <strong>248</strong>
              <small>91 repeated</small>
            </div>
            <div className="show-kpi">
              <span>Priority topics</span>
              <strong>8</strong>
              <small>High confidence</small>
            </div>
            <div className="show-kpi violet">
              <span>Exam readiness</span>
              <strong>72%</strong>
              <small>
                <i />
              </small>
            </div>
            <div className="show-chart">
              <div className="panel-title">
                <div>
                  <span>Topic frequency</span>
                  <small>Historical appearances</small>
                </div>
                <MoreHorizontal size={17} />
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart
                  layout="vertical"
                  data={topicNames.slice(0, 5).map((v, i) => ({
                    name: v,
                    value: [28, 24, 21, 18, 16][i],
                  }))}
                  margin={{ left: 12, right: 10 }}
                >
                  <XAxis type="number" hide />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={112}
                    tick={{ fill: "var(--text-muted)", fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Bar dataKey="value" radius={[0, 5, 5, 0]} barSize={12}>
                    {topicNames.slice(0, 5).map((_, i) => (
                      <Cell
                        key={i}
                        fill={
                          i === 0 ? "#9275ff" : i < 3 ? "#7c5cfc" : "#36385d"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="show-donut">
              <div className="panel-title">
                <div>
                  <span>Marks weightage</span>
                  <small>Unit contribution</small>
                </div>
              </div>
              <div className="donut-wrap">
                <ResponsiveContainer width="100%" height={170}>
                  <PieChart>
                    <Pie
                      data={[
                        { value: 28 },
                        { value: 22 },
                        { value: 18 },
                        { value: 16 },
                        { value: 11 },
                      ]}
                      innerRadius={48}
                      outerRadius={68}
                      dataKey="value"
                      stroke="none"
                    >
                      {[
                        "#9275ff",
                        "#735bf2",
                        "#4d73cf",
                        "#34d3cf",
                        "#30374f",
                      ].map((c, i) => (
                        <Cell key={i} fill={c} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <strong>
                  280<small> marks</small>
                </strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="problem-section">
        <div className="section-heading">
          <span>THE PROBLEM</span>
          <h2>
            Exam preparation
            <br />
            shouldn't be a guessing game.
          </h2>
        </div>
        <div className="comparison">
          <div className="compare-card old">
            <span>Traditional method</span>
            <h3>Manual. Repetitive. Unclear.</h3>
            {[
              "Searching through multiple PDFs",
              "Manually identifying repeated questions",
              "Studying without clear priorities",
              "Creating notes from scratch",
            ].map((x) => (
              <div key={x}>
                <X size={16} />
                {x}
              </div>
            ))}
          </div>
          <div className="compare-arrow">
            <ArrowRight />
          </div>
          <div className="compare-card new">
            <span>ExamRadar method</span>
            <h3>Automated. Pattern-led. Focused.</h3>
            {[
              "Automated extraction",
              "Historical pattern analysis",
              "Data-driven prioritization",
              "Instant revision material",
            ].map((x) => (
              <div key={x}>
                <Check size={16} />
                {x}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="feature-section" id="features">
        <div className="feature-tabs">
          {features.map(([title, desc], i) => (
            <button
              key={title}
              className={feature === i ? "active" : ""}
              onClick={() => setFeature(i)}
            >
              <span>0{i + 1}</span>
              <div>
                <b>{title}</b>
                <small>{desc}</small>
              </div>
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={feature}
            className="feature-preview"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
          >
            <div className="feature-preview-head">
              <span>
                <Radar size={16} />
                {features[feature][0]}
              </span>
              <small>Illustration</small>
            </div>
            {feature === 0 && (
              <div className="scanner-demo">
                <div className="paper-line">
                  <FileText />
                  <div>
                    <b>DAA_ENDSEM_2024.pdf</b>
                    <span>Extracted 34 questions</span>
                  </div>
                  <Check />
                </div>
                {[
                  "Prove Merge Sort recurrence",
                  "Apply Dynamic Programming",
                  "Minimum spanning tree proof",
                ].map((q, i) => (
                  <div className="question-line" key={q}>
                    <span>{i + 1}</span>
                    <b>{q}</b>
                    <em>{[8, 10, 5][i]} marks</em>
                  </div>
                ))}
              </div>
            )}
            {feature === 1 && (
              <div className="feature-bars">
                {topicNames.slice(0, 5).map((q, i) => (
                  <div key={q}>
                    <span>{q}</span>
                    <i>
                      <b style={{ width: `${[92, 82, 71, 64, 58][i]}%` }} />
                    </i>
                    <em>{[28, 24, 21, 18, 16][i]}</em>
                  </div>
                ))}
              </div>
            )}
            {feature === 2 && (
              <div className="heat-demo">
                <div />
                <div className="heat-years">
                  {[2021, 2022, 2023, 2024, 2025].map((y) => (
                    <b key={y}>{y}</b>
                  ))}
                </div>
                {topicNames.slice(0, 5).map((q, r) => (
                  <div className="heat-row" key={q}>
                    <span>{q}</span>
                    {[0, 1, 2, 3, 4].map((c) => (
                      <i key={c} className={`h${(r + c * 2) % 5}`} />
                    ))}
                  </div>
                ))}
              </div>
            )}
            {feature === 3 && (
              <div className="weight-demo">
                <div className="big-donut" />
                <div>
                  {["Unit IV", "Unit II", "Unit III", "Unit V", "Unit I"].map(
                    (u, i) => (
                      <p key={u}>
                        <i
                          style={{
                            background: [
                              "#9275ff",
                              "#735bf2",
                              "#4d73cf",
                              "#34d3cf",
                              "#30374f",
                            ][i],
                          }}
                        />
                        <span>{u}</span>
                        <b>{[28, 22, 18, 16, 11][i]}%</b>
                      </p>
                    ),
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </section>

      <section className="how-section" id="how">
        <div className="section-heading centered">
          <span>HOW IT WORKS</span>
          <h2>From papers to a plan.</h2>
        </div>
        <div className="process-line">
          {["Upload", "Extract", "Analyze", "Prioritize", "Revise"].map(
            (s, i) => (
              <div key={s}>
                <span>
                  {i === 0 ? (
                    <UploadCloud />
                  ) : i === 1 ? (
                    <FileText />
                  ) : i === 2 ? (
                    <Radar />
                  ) : i === 3 ? (
                    <Target />
                  ) : (
                    <WandSparkles />
                  )}
                </span>
                <b>{s}</b>
                <small>
                  {
                    [
                      "Add PYQs + syllabus",
                      "Structure question data",
                      "Find historical patterns",
                      "Rank by impact",
                      "Generate study tools",
                    ][i]
                  }
                </small>
              </div>
            ),
          )}
        </div>
      </section>

      <section className="final-cta">
        <div className="cta-radar" />
        <span>READY FOR YOUR NEXT EXAM?</span>
        <h2>
          Your next exam deserves
          <br />a smarter strategy.
        </h2>
        <div>
          <button className="primary-btn" onClick={() => navigate("/signup")}>
            Get started <ArrowRight size={16} />
          </button>
          <button className="secondary-btn" onClick={() => navigate("/demo")}>
            Launch live demo
          </button>
        </div>
      </section>

      <footer>
        <Logo />
        <div>
          <b>Product</b>
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="/demo">Demo</a>
        </div>
        <div>
          <b>Workspace</b>
          <button onClick={() => navigate("/login")}>Sign in</button>
          <button onClick={() => navigate("/demo")}>Demo workspace</button>
        </div>
        <div className="footer-note">
          <Feedback />
          <span>© 2026 ExamRadar</span>
          <small>Historical trends · Illustrative previews</small>
        </div>
      </footer>
    </main>
  );
}
