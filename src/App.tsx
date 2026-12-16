import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Activity, ArrowLeft, ArrowRight, BarChart3, Bell, Bookmark, CalendarDays,
  Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Clock3, Download,
  FileText, Flame, FolderOpen, Grid2X2, Layers3, LayoutDashboard,
  List, Menu, Moon, MoreHorizontal, PanelLeftClose, PanelLeftOpen,
  Play, Plus, Radar, Search, Settings, Sparkles, Sun, Target, Trash2,
  UploadCloud, UserRound, WandSparkles, X, Zap
} from 'lucide-react'
import {
  BarChart, Bar, CartesianGrid, Cell, PieChart, Pie, ResponsiveContainer,
  XAxis, YAxis, Tooltip
} from 'recharts'
import { jsPDF } from 'jspdf'
import { Toaster, toast } from 'sonner'
import type { Question } from './types/question'
import { extractPdf, extractImage, parseQuestions } from './services/documentProcessing'
import { annotateRepetition, calculateTopicAnalytics, calculateUnitMarks, calculatePriorityScore } from './services/analytics'
import { generateStudySchedule } from './services/scheduling'
import './App.css'

const subjects = [
  'Design and Analysis of Algorithms',
  'Database Management Systems',
  'Operating Systems',
  'Computer Networks',
  'Software Engineering',
]

const topicNames = [
  'Dynamic Programming', 'Greedy Algorithms', 'Divide & Conquer', 'Graph Algorithms',
  'Backtracking', 'Binary Search', 'Minimum Spanning Tree', 'Sorting',
]

const daaQuestions: Question[] = [
  { id:'DAA-001', subject:subjects[0], year:2025, unit:'Unit II', topic:'Divide & Conquer', text:'Explain the divide-and-conquer paradigm. Write an algorithm for Merge Sort and derive its time complexity.', marks:10, type:'Long', normalized:'merge sort divide conquer time complexity', repeated:5 },
  { id:'DAA-002', subject:subjects[0], year:2025, unit:'Unit III', topic:'Greedy Algorithms', text:'Apply the greedy strategy to solve the Fractional Knapsack problem.', marks:5, type:'Numerical', normalized:'fractional knapsack greedy', repeated:4 },
  { id:'DAA-003', subject:subjects[0], year:2024, unit:'Unit IV', topic:'Dynamic Programming', text:'Solve the 0/1 Knapsack problem using dynamic programming.', marks:10, type:'Long', normalized:'0 1 knapsack dynamic programming', repeated:5 },
  { id:'DAA-004', subject:subjects[0], year:2024, unit:'Unit IV', topic:'Dynamic Programming', text:'Compute the longest common subsequence for given strings using a tabular DP approach.', marks:8, type:'Long', normalized:'longest common subsequence dynamic programming', repeated:4 },
  { id:'DAA-005', subject:subjects[0], year:2023, unit:'Unit III', topic:'Greedy Algorithms', text:'State and prove the optimal substructure property of Minimum Spanning Tree algorithms.', marks:5, type:'Short', normalized:'minimum spanning tree greedy optimal substructure', repeated:3 },
  { id:'DAA-006', subject:subjects[0], year:2023, unit:'Unit V', topic:'Graph Algorithms', text:'Compare Dijkstra and Bellman-Ford algorithms with suitable examples.', marks:10, type:'Long', normalized:'dijkstra bellman ford shortest path', repeated:4 },
  { id:'DAA-007', subject:subjects[0], year:2022, unit:'Unit II', topic:'Divide & Conquer', text:'Derive the recurrence relation for Quick Sort and find its worst-case complexity.', marks:8, type:'Derivation', normalized:'quick sort recurrence worst case complexity', repeated:3 },
  { id:'DAA-008', subject:subjects[0], year:2022, unit:'Unit I', topic:'Binary Search', text:'Explain binary search and derive its recurrence relation.', marks:5, type:'Long', normalized:'binary search recurrence relation', repeated:4 },
  { id:'DAA-009', subject:subjects[0], year:2021, unit:'Unit V', topic:'Backtracking', text:'Solve the N-Queens problem using backtracking and state its complexity.', marks:10, type:'Long', normalized:'n queens backtracking complexity', repeated:3 },
  { id:'DAA-010', subject:subjects[0], year:2021, unit:'Unit IV', topic:'Dynamic Programming', text:'Explain matrix chain multiplication using dynamic programming.', marks:10, type:'Long', normalized:'matrix chain multiplication dynamic programming', repeated:3 },
]

const makeDataset = () => {
  const extras: Question[] = []
  subjects.forEach((subject, si) => {
    if (si === 0) return
    topicNames.slice(0, 5).forEach((topic, ti) => {
      for (let year = 2021; year <= 2025; year++) {
        extras.push({
          id:`${subject.slice(0,3).toUpperCase()}-${si}-${ti}-${year}`,
          subject, year, unit:`Unit ${['I','II','III','IV','V'][ti]}`, topic,
          text:`Discuss ${topic} in ${subject}, including an application and complexity analysis.`,
          marks:[5,8,10][(ti + year) % 3], type:ti % 2 ? 'Long' : 'Short',
          normalized:`${topic} ${subject}`.toLowerCase(), repeated:1 + ((ti + year) % 4),
        })
      }

    })
  })
  return [...daaQuestions, ...extras]
}

const allQuestions = makeDataset()

const getUploadedQuestions = (): Question[] => {
  try {
    const value = JSON.parse(localStorage.getItem('examradar-uploaded-questions') || '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

const getActiveQuestions = (): Question[] =>
  annotateRepetition([...getUploadedQuestions(), ...allQuestions])

function Logo({ compact=false }: { compact?: boolean }) {
  return (
    <div className="brand">
      <div className="brand-mark">
        <Radar size={compact ? 20 : 22} strokeWidth={2.2} />
        <span />
      </div>
      {!compact && <div className="brand-word">Exam<span>Radar</span></div>}
    </div>
  )
}

function ThemeButton() {
  const [dark, setDark] = useState(() => localStorage.getItem('examradar-theme') !== 'light')
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    localStorage.setItem('examradar-theme', dark ? 'dark' : 'light')
  }, [dark])
  return <button className="icon-btn" onClick={() => setDark(v => !v)} aria-label="Switch theme">
    {dark ? <Sun size={17}/> : <Moon size={17}/>}
  </button>
}

function Landing() {
  const navigate = useNavigate()
  const [feature, setFeature] = useState(0)
  const features = [
    ['PYQ Scanner', 'Extract questions and marks from every paper.', 'paper'],
    ['Topic Intelligence', 'Reveal the topics that shape repeatable exam patterns.', 'bars'],
    ['Repetition Heatmap', 'Trace question groups across five academic years.', 'heat'],
    ['Marks Analyzer', 'Map historical marks weightage unit by unit.', 'pie'],
  ]
  return (
    <main className="landing">
      <nav className="public-nav">
        <Logo />
        <div className="nav-links">
          <a href="#features">Features</a><a href="#how">How it works</a><a href="#preview">Product preview</a>
        </div>
        <div className="nav-actions"><ThemeButton/><button className="text-btn" onClick={() => navigate('/login')}>Sign in</button>
          <button className="primary-btn small" onClick={() => navigate('/dashboard')}>Launch demo <ArrowRight size={15}/></button></div>
      </nav>

      <section className="hero-section">
        <motion.div className="hero-copy" initial={{opacity:0,y:24}} animate={{opacity:1,y:0}} transition={{duration:.7}}>
          <div className="eyebrow"><span className="live-dot"/> Intelligent PYQ analysis</div>
          <h1>Stop Guessing.<br/><span>Start Studying</span><br/>What Matters.</h1>
          <p>Turn years of previous question papers into actionable exam intelligence, personalized study plans, and instant revision material.</p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={() => navigate('/login')}>Analyze your PYQs <ArrowRight size={17}/></button>
            <button className="secondary-btn" onClick={() => navigate('/dashboard')}><Play size={16} fill="currentColor"/> Explore live demo</button>
          </div>
          <div className="trust-row"><div className="avatars"><span>A</span><span>R</span><span>K</span></div><span>Built for focused semester preparation</span></div>
        </motion.div>
        <motion.div className="radar-stage" initial={{opacity:0,scale:.94}} animate={{opacity:1,scale:1}} transition={{duration:1,delay:.15}}>
          <div className="radar-grid"/>
          <div className="radar-orbit orbit-one"/><div className="radar-orbit orbit-two"/><div className="radar-orbit orbit-three"/>
          <div className="radar-sweep"/>
          <div className="radar-core"><Radar size={36}/></div>
          <motion.div className="float-doc doc-one" animate={{y:[0,-8,0]}} transition={{repeat:Infinity,duration:4}}>
            <div className="doc-head"><FileText size={14}/> 2024 PYQ</div>
            <i/><i/><i/><span>10 marks</span>
          </motion.div>
          <motion.div className="float-panel insight-one" animate={{y:[0,7,0]}} transition={{repeat:Infinity,duration:5}}>
            <span>High repetition</span><strong>84%</strong><div className="mini-bars"><i/><i/><i/><i/><i/></div>
          </motion.div>
          <motion.div className="float-panel insight-two" animate={{y:[0,-6,0]}} transition={{repeat:Infinity,duration:4.5}}>
            <Activity size={15}/><div><span>Dynamic Programming</span><b>+32 appearances</b></div>
          </motion.div>
          <div className="radar-point p1"/><div className="radar-point p2"/><div className="radar-point p3"/>
        </motion.div>
      </section>

      <section className="showcase" id="preview">
        <div className="showcase-shell">
          <div className="showcase-head">
            <div><span className="window-dots"><i/><i/><i/></span><b>Exam Intelligence</b></div>
            <div className="showcase-meta"><span>DAA · Sem 5</span><span>2021—2025</span></div>
          </div>
          <div className="showcase-body">
            <div className="show-kpi"><span>Papers analyzed</span><strong>12</strong><small>+4 this month</small></div>
            <div className="show-kpi"><span>Questions found</span><strong>248</strong><small>91 repeated</small></div>
            <div className="show-kpi"><span>Priority topics</span><strong>8</strong><small>High confidence</small></div>
            <div className="show-kpi violet"><span>Exam readiness</span><strong>72%</strong><small><i/></small></div>
            <div className="show-chart">
              <div className="panel-title"><div><span>Topic frequency</span><small>Historical appearances</small></div><MoreHorizontal size={17}/></div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart layout="vertical" data={topicNames.slice(0,5).map((v,i)=>({name:v,value:[28,24,21,18,16][i]}))} margin={{left:12,right:10}}>
                  <XAxis type="number" hide/><YAxis type="category" dataKey="name" width={112} tick={{fill:'var(--text-muted)',fontSize:10}} axisLine={false} tickLine={false}/>
                  <Bar dataKey="value" radius={[0,5,5,0]} barSize={12}>
                    {topicNames.slice(0,5).map((_,i)=><Cell key={i} fill={i===0?'#9275ff':i<3?'#7c5cfc':'#36385d'}/>)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="show-donut">
              <div className="panel-title"><div><span>Marks weightage</span><small>Unit contribution</small></div></div>
              <div className="donut-wrap"><ResponsiveContainer width="100%" height={170}><PieChart><Pie data={[{value:28},{value:22},{value:18},{value:16},{value:11}]} innerRadius={48} outerRadius={68} dataKey="value" stroke="none">{['#9275ff','#735bf2','#4d73cf','#34d3cf','#30374f'].map((c,i)=><Cell key={i} fill={c}/>)}</Pie></PieChart></ResponsiveContainer><strong>280<small> marks</small></strong></div>
            </div>
          </div>
        </div>
      </section>

      <section className="problem-section">
        <div className="section-heading"><span>THE PROBLEM</span><h2>Exam preparation<br/>shouldn't be a guessing game.</h2></div>
        <div className="comparison">
          <div className="compare-card old"><span>Traditional method</span><h3>Manual. Repetitive. Unclear.</h3>{['Searching through multiple PDFs','Manually identifying repeated questions','Studying without clear priorities','Creating notes from scratch'].map(x=><div key={x}><X size={16}/>{x}</div>)}</div>
          <div className="compare-arrow"><ArrowRight/></div>
          <div className="compare-card new"><span>ExamRadar method</span><h3>Automated. Pattern-led. Focused.</h3>{['Automated extraction','Historical pattern analysis','Data-driven prioritization','Instant revision material'].map(x=><div key={x}><Check size={16}/>{x}</div>)}</div>
        </div>
      </section>

      <section className="feature-section" id="features">
        <div className="feature-tabs">{features.map(([title,desc],i)=><button key={title} className={feature===i?'active':''} onClick={()=>setFeature(i)}><span>0{i+1}</span><div><b>{title}</b><small>{desc}</small></div></button>)}</div>
        <AnimatePresence mode="wait"><motion.div key={feature} className="feature-preview" initial={{opacity:0,x:20}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-20}}>
          <div className="feature-preview-head"><span><Radar size={16}/>{features[feature][0]}</span><small>Live sample</small></div>
          {feature===0 && <div className="scanner-demo"><div className="paper-line"><FileText/><div><b>DAA_ENDSEM_2024.pdf</b><span>Extracted 34 questions</span></div><Check/></div>{['Prove Merge Sort recurrence','Apply Dynamic Programming','Minimum spanning tree proof'].map((q,i)=><div className="question-line" key={q}><span>{i+1}</span><b>{q}</b><em>{[8,10,5][i]} marks</em></div>)}</div>}
          {feature===1 && <div className="feature-bars">{topicNames.slice(0,5).map((q,i)=><div key={q}><span>{q}</span><i><b style={{width:`${[92,82,71,64,58][i]}%`}}/></i><em>{[28,24,21,18,16][i]}</em></div>)}</div>}
          {feature===2 && <div className="heat-demo"><div/><div className="heat-years">{[2021,2022,2023,2024,2025].map(y=><b key={y}>{y}</b>)}</div>{topicNames.slice(0,5).map((q,r)=><div className="heat-row" key={q}><span>{q}</span>{[0,1,2,3,4].map(c=><i key={c} className={`h${(r+c*2)%5}`}/>)}</div>)}</div>}
          {feature===3 && <div className="weight-demo"><div className="big-donut"/><div>{['Unit IV','Unit II','Unit III','Unit V','Unit I'].map((u,i)=><p key={u}><i style={{background:['#9275ff','#735bf2','#4d73cf','#34d3cf','#30374f'][i]}}/><span>{u}</span><b>{[28,22,18,16,11][i]}%</b></p>)}</div></div>}
        </motion.div></AnimatePresence>
      </section>

      <section className="how-section" id="how">
        <div className="section-heading centered"><span>HOW IT WORKS</span><h2>From papers to a plan.</h2></div>
        <div className="process-line">{['Upload','Extract','Analyze','Prioritize','Revise'].map((s,i)=><div key={s}><span>{i===0?<UploadCloud/>:i===1?<FileText/>:i===2?<Radar/>:i===3?<Target/>:<WandSparkles/>}</span><b>{s}</b><small>{['Add PYQs + syllabus','Structure question data','Find historical patterns','Rank by impact','Generate study tools'][i]}</small></div>)}</div>
      </section>

      <section className="final-cta"><div className="cta-radar"/><span>READY FOR YOUR NEXT EXAM?</span><h2>Your next exam deserves<br/>a smarter strategy.</h2><div><button className="primary-btn" onClick={()=>navigate('/signup')}>Get started <ArrowRight size={16}/></button><button className="secondary-btn" onClick={()=>navigate('/dashboard')}>Launch live demo</button></div></section>

      <footer><Logo/><div><b>Product</b><a href="#features">Features</a><a href="#how">How it works</a><a href="/dashboard">Demo</a></div><div><b>Workspace</b><button onClick={()=>navigate('/login')}>Sign in</button><button onClick={()=>navigate('/dashboard')}>Dashboard</button></div><div className="footer-note"><span>© 2026 ExamRadar</span><small>Illustrative EdTech prototype</small></div></footer>
    </main>
  )
}

function Auth({ mode }: { mode:'login'|'signup' }) {
  const navigate=useNavigate(); const [show,setShow]=useState(false); const [email,setEmail]=useState(mode==='login'?'':''); const [password,setPassword]=useState('')
  const submit=(e:FormEvent)=>{e.preventDefault(); if(!email||password.length<6){toast.error('Enter a valid email and password of at least 6 characters');return} localStorage.setItem('examradar-auth','true'); toast.success(mode==='login'?'Welcome back, Anuj':'Account created'); navigate(mode==='signup'?'/onboarding':'/dashboard')}
  const demo=()=>{localStorage.setItem('examradar-auth','true'); navigate('/dashboard')}
  return <main className="auth-page">
    <section className="auth-art"><div className="auth-logo"><Logo/><button onClick={()=>navigate('/')} className="back-btn"><ArrowLeft size={16}/> Back to site</button></div><div className="auth-radar"><div/><div/><div/><span/><b>Pattern detected</b><small>Dynamic Programming · 2021—2025</small></div><div className="auth-copy"><span>EXAM INTELLIGENCE</span><h1>Your next exam.<br/>Decoded.</h1><p>Past papers become a clear, prioritized revision path.</p></div></section>
    <section className="auth-form-wrap"><motion.form className="auth-form" onSubmit={submit} initial={{opacity:0,x:20}} animate={{opacity:1,x:0}}>
      <div className="mobile-logo"><Logo/></div><span className="auth-kicker">{mode==='login'?'STUDENT PORTAL':'CREATE YOUR WORKSPACE'}</span><h2>{mode==='login'?'Welcome back':'Create account'}</h2><p>{mode==='login'?'Sign in to continue your preparation.':'Start building a smarter exam strategy.'}</p>
      {mode==='signup'&&<label>Full name<div className="input-box"><UserRound size={16}/><input placeholder="Anuj Kumar"/></div></label>}
      <label>Email address<div className="input-box"><UserRound size={16}/><input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@university.edu"/></div></label>
      <label>Password<div className="input-box"><CircleHelp size={16}/><input type={show?'text':'password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Minimum 6 characters"/><button type="button" onClick={()=>setShow(v=>!v)}>{show?'Hide':'Show'}</button></div></label>
      {mode==='login'&&<div className="form-row"><label className="check-label"><input type="checkbox"/> Remember me</label><button type="button" className="link-btn">Forgot password?</button></div>}
      <button className="auth-submit" type="submit">{mode==='login'?'Sign in':'Create account'} <ArrowRight size={17}/></button>
      <button type="button" className="demo-submit" onClick={demo}><Sparkles size={16}/> Continue as Demo Student</button>
      <div className="auth-switch">{mode==='login'?'New to ExamRadar?':'Already have an account?'} <button type="button" onClick={()=>navigate(mode==='login'?'/signup':'/login')}>{mode==='login'?'Create account':'Sign in'}</button></div>
    </motion.form></section>
  </main>
}

function Onboarding() {
  const navigate=useNavigate(); const [step,setStep]=useState(0); const [name,setName]=useState('Anuj Kumar')
  const steps=['Profile','Academic details','Study rhythm']
  return <main className="onboarding"><div className="onboarding-card"><div className="onboarding-head"><Logo/><button className="text-btn" onClick={()=>navigate('/dashboard')}>Skip to demo <ArrowRight size={15}/></button></div><div className="steps">{steps.map((s,i)=><div className={i<=step?'active':''} key={s}><i>{i<step?<Check size={13}/>:i+1}</i><span>{s}</span></div>)}</div>
    <AnimatePresence mode="wait"><motion.div key={step} className="onboard-fields" initial={{opacity:0,x:20}} animate={{opacity:1,x:0}} exit={{opacity:0,x:-20}}>
      {step===0&&<><span>LET'S PERSONALIZE</span><h1>Tell us about yourself</h1><label>Student name<input value={name} onChange={e=>setName(e.target.value)}/></label><label>University<input defaultValue="Guru Gobind Singh Indraprastha University"/></label></>}
      {step===1&&<><span>ACADEMIC DETAILS</span><h1>Set your current semester</h1><div className="field-grid"><label>Course<select defaultValue="B.Tech"><option>B.Tech</option><option>BCA</option><option>B.Sc.</option></select></label><label>Branch<select defaultValue="CSE"><option>CSE</option><option>IT</option><option>ECE</option></select></label><label>Semester<select defaultValue="5"><option>3</option><option>4</option><option>5</option><option>6</option></select></label><label>Primary subject<select defaultValue={subjects[0]}>{subjects.map(s=><option key={s}>{s}</option>)}</select></label></div></>}
      {step===2&&<><span>STUDY RHYTHM</span><h1>Build a realistic sprint</h1><div className="field-grid"><label>Exam date<input type="date" defaultValue="2026-12-28"/></label><label>Daily study hours<select defaultValue="4"><option>2</option><option>4</option><option>6</option><option>8</option></select></label></div><div className="hour-picker">{[2,4,6,8].map(h=><button key={h} className={h===4?'active':''}><Clock3 size={16}/><b>{h}h</b><span>per day</span></button>)}</div></>}
    </motion.div></AnimatePresence>
    <div className="onboard-actions"><button className="secondary-btn" disabled={step===0} onClick={()=>setStep(v=>v-1)}><ChevronLeft size={16}/> Back</button><button className="primary-btn" onClick={()=>step<2?setStep(v=>v+1):navigate('/dashboard')}>{step<2?'Continue':'Enter dashboard'} <ArrowRight size={16}/></button></div>
  </div></main>
}

const navGroups = [
  {title:'WORKSPACE',items:[['Overview','/dashboard',LayoutDashboard],['My Question Papers','/papers',FolderOpen],['Syllabus Manager','/syllabus',Layers3],['Run Analysis','/analyze',Radar]]},
  {title:'INTELLIGENCE',items:[['Exam Intelligence','/analytics',BarChart3],['Question Explorer','/questions',Search]]},
  {title:'PREPARATION',items:[['Sprint Planner','/planner',CalendarDays],['Revision Studio','/cheatsheet',FileText],['Reports','/reports',Activity]]},
  {title:'PREFERENCES',items:[['Settings','/settings',Settings]]},
]

function Shell({children}: {children:ReactNode}) {
  const navigate=useNavigate(); const location=useLocation(); const [collapsed,setCollapsed]=useState(false); const [mobile,setMobile]=useState(false)
  useEffect(()=>{
    const onKey=(event:KeyboardEvent)=>{
      if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==='k'){event.preventDefault();navigate('/questions')}
    }
    window.addEventListener('keydown',onKey)
    return()=>window.removeEventListener('keydown',onKey)
  },[navigate])
  const title = String(navGroups.flatMap(g=>g.items).find(i=>i[1]===location.pathname)?.[0] || 'Workspace')
  return <div className={`app-shell ${collapsed?'collapsed':''}`}>
    <aside className={`sidebar ${mobile?'open':''}`}><div className="side-brand"><Logo compact={collapsed}/><button className="collapse-btn" onClick={()=>setCollapsed(v=>!v)}>{collapsed?<PanelLeftOpen size={17}/>:<PanelLeftClose size={17}/>}</button></div>
      <nav>{navGroups.map(g=><div className="nav-group" key={g.title}><span>{g.title}</span>{g.items.map(([label,path,Icon])=>{const I=Icon as typeof LayoutDashboard; return <NavLink key={path as string} to={path as string} title={collapsed?label as string:undefined} onClick={()=>setMobile(false)}><I size={17}/><b>{label as string}</b>{path===location.pathname&&<i/>}</NavLink>})}</div>)}</nav>
      <button className="profile" onClick={()=>navigate('/settings')}><div className="avatar">AK</div><div><b>Anuj Kumar</b><span>DEMO STUDENT</span></div><MoreHorizontal size={16}/></button>
    </aside>
    {mobile&&<button className="mobile-overlay" onClick={()=>setMobile(false)} aria-label="Close menu"/>}
    <section className="workspace"><header className="topbar"><button className="mobile-menu" onClick={()=>setMobile(true)}><Menu size={20}/></button><div className="breadcrumbs"><span>Workspace</span><ChevronRight size={13}/><b>{title}</b></div><div className="top-actions"><div className="global-search"><Search size={16}/><input placeholder="Search questions..." onKeyDown={e=>{if(e.key==='Enter'){navigate('/questions')}}}/><kbd>⌘ K</kbd></div><button className="subject-select" onClick={()=>toast.success('Subject set to Design and Analysis of Algorithms')}>DAA <ChevronDown size={14}/></button><button className="icon-btn" onClick={()=>toast('No unread notifications')} aria-label="Notifications"><Bell size={17}/><i/></button><ThemeButton/><button className="demo-badge" onClick={()=>{localStorage.removeItem('examradar-uploaded-questions');localStorage.removeItem('examradar-progress');navigate('/dashboard');toast.success('Demo state reset')}} title="Reset demo state">DEMO</button></div></header><div className="workspace-content">{children}</div></section>
  </div>
}

function PageHeader({title,subtitle,children}:{title:string;subtitle?:string;children?:ReactNode}) {
  return <div className="page-header"><div><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div><div className="page-actions">{children}</div></div>
}

function Dashboard() {
  const navigate=useNavigate()
  const activeQuestions=getActiveQuestions()
  const topicStats=calculateTopicAnalytics(activeQuestions)
  const unitStats=calculateUnitMarks(activeQuestions)
  const topicData=topicStats.slice(0,8).map((item)=>({name:item.topic,questions:item.frequency,marks:item.marks}))
  const paperCount=new Set(activeQuestions.map(q=>q.sourcePaper||`${q.subject}-${q.year}`)).size
  const repeatedCount=activeQuestions.filter(q=>q.repeated>1).length
  const priorityCount=topicStats.filter(item=>calculatePriorityScore({...activeQuestions.find(q=>q.topic===item.topic)!},activeQuestions)>=75).length
  const [countReady,setCountReady]=useState(false)
  useEffect(()=>{const t=setTimeout(()=>setCountReady(true),100);return()=>clearTimeout(t)},[])
  return <><PageHeader title="Good morning, Anuj." subtitle="Here's what your exam preparation looks like."><div className="exam-countdown"><CalendarDays size={16}/><div><span>Exam in</span><b>12 days</b></div></div><button className="primary-btn" onClick={()=>navigate('/analyze')}><Radar size={16}/> Analyze papers</button></PageHeader>
    <div className="kpi-grid">
      {[
        {label:'Papers / sources',value:String(paperCount),context:'Including current data',Icon:FolderOpen,color:'cyan'},
        {label:'Questions extracted',value:String(activeQuestions.length),context:`${repeatedCount} repeated records`,Icon:FileText,color:'violet'},
        {label:'Repeated groups',value:String(repeatedCount),context:'Across loaded records',Icon:Flame,color:'rose'},
        {label:'High-priority topics',value:String(priorityCount),context:'Score above 75',Icon:Target,color:'green'},
      ].map(({label,value,context,Icon,color},i)=>{
        const I=Icon
        return <motion.div className="kpi-card" key={label} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:i*.06}}><div className={`kpi-icon ${color}`}><I size={18}/></div><div><span>{label}</span><strong>{countReady?value:'0'}</strong><small>{context}</small></div><svg className="spark" viewBox="0 0 70 28"><polyline points={i===0?'2,22 12,18 22,20 32,12 42,15 52,7 68,9':i===1?'2,20 12,16 22,21 32,10 42,13 52,6 68,8':i===2?'2,21 12,20 22,14 32,17 42,8 52,11 68,5':'2,24 12,19 22,20 32,14 42,10 52,12 68,4'}/></svg></motion.div>
      })}
    </div>
    <div className="dashboard-primary">
      <section className="panel topic-panel"><div className="panel-title"><div><span>Topic frequency</span><small>Historical appearances across PYQs</small></div><button><MoreHorizontal size={17}/></button></div><ResponsiveContainer width="100%" height={280}><BarChart layout="vertical" data={topicData} margin={{left:8,right:20}}><CartesianGrid horizontal={false} stroke="var(--chart-grid)"/><XAxis type="number" axisLine={false} tickLine={false} tick={{fill:'var(--text-muted)',fontSize:11}}/><YAxis type="category" dataKey="name" width={126} axisLine={false} tickLine={false} tick={{fill:'var(--text-secondary)',fontSize:12}}/><Tooltip contentStyle={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:8,color:'var(--text)'}} cursor={{fill:'rgba(124,92,252,.06)'}}/><Bar dataKey="questions" radius={[0,6,6,0]} barSize={13}>{topicData.map((_,i)=><Cell key={i} fill={i===0?'#9275ff':i<3?'#7c5cfc':i<6?'#5a55a5':'#34384f'}/>)}</Bar></BarChart></ResponsiveContainer></section>
      <section className="panel donut-panel"><div className="panel-title"><div><span>Marks weightage</span><small>Unit-wise contribution</small></div><button><MoreHorizontal size={17}/></button></div><div className="dashboard-donut"><ResponsiveContainer width="100%" height={220}><PieChart><Pie data={unitStats.map(item=>({name:item.unit,value:item.marks}))} dataKey="value" innerRadius={63} outerRadius={86} stroke="none">{unitStats.map((_,i)=><Cell key={i} fill={['#9275ff','#735bf2','#4d73cf','#34d3cf','#30374f'][i%5]}/>)}</Pie><Tooltip/></PieChart></ResponsiveContainer><div className="donut-center"><strong>{unitStats.reduce((sum,item)=>sum+item.marks,0)}</strong><span>Total marks</span></div></div><div className="unit-list">{unitStats.map((item,i)=><div key={item.unit}><i style={{background:['#9275ff','#735bf2','#4d73cf','#34d3cf','#30374f'][i%5]}}/><span>{item.unit}</span><b>{item.percentage}%</b></div>)}</div></section>
    </div>
    <div className="dashboard-secondary">
      <section className="panel heat-panel"><div className="panel-title"><div><span>Repeated question heatmap</span><small>Topic occurrences by year</small></div><button onClick={()=>navigate('/analytics')}>View all <ArrowRight size={13}/></button></div><div className="dashboard-heat">{[2021,2022,2023,2024,2025].map(y=><b key={y}>{y}</b>)}{topicStats.slice(0,5).map((topic)=>{const years=[2021,2022,2023,2024,2025];return <div className="heat-row-wrap" key={topic.topic}><span>{topic.topic}</span>{years.map(year=>{const count=activeQuestions.filter(q=>q.topic===topic.topic&&q.year===year).length;return <i key={year} className={`h${Math.min(4,count)}`} title={`${topic.topic}, ${year}: ${count} appearances`}/>})}</div>})}</div></section>
      <section className="panel sprint-panel"><div className="panel-title"><div><span>Study sprint</span><small>Next 7 days</small></div><button onClick={()=>navigate('/planner')}>Open <ArrowRight size={13}/></button></div><div className="progress-ring"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="42"/><circle cx="50" cy="50" r="42" pathLength="100" strokeDasharray="68 100"/></svg><div><strong>68%</strong><span>completed</span></div></div><div className="next-session"><Clock3 size={16}/><div><span>Next session</span><b>Dynamic Programming</b></div><em>45 min</em></div></section>
      <section className="panel priority-panel"><div className="panel-title"><div><span>Top priorities</span><small>Calculated study score</small></div></div>{topicStats.slice(0,3).map((topic,i)=>{const sample=activeQuestions.find(q=>q.topic===topic.topic)!;const score=calculatePriorityScore(sample,activeQuestions);return <button key={topic.topic} onClick={()=>navigate('/questions')}><span>{i+1}</span><div><b>{topic.topic}</b><small>{sample?.unit||'General'}</small></div><em>{score}<small>/100</small></em></button>})}</section>
    </div>
  </>
}

function Papers() {
  const navigate=useNavigate()
  const [view,setView]=useState<'grid'|'list'>('grid'); const [files,setFiles]=useState(['DAA_EndSem_2025.pdf','DAA_MidSem_2024.pdf','DAA_EndSem_2023.pdf'])
  const [processing,setProcessing]=useState(false)
  const addFiles=async (list:FileList|null)=>{
    if(!list)return
    setProcessing(true)
    const uploaded: Question[]=[]
    const names:string[]=[]
    for (const file of Array.from(list)) {
      const isPdf=file.type==='application/pdf'||file.name.toLowerCase().endsWith('.pdf')
      const isImage=/^image\/(jpeg|png|jpg)/.test(file.type)||/\.(jpg|jpeg|png)$/i.test(file.name)
      if(!isPdf&&!isImage){toast.error(`${file.name}: unsupported file type`);continue}
      if(file.size>20*1024*1024){toast.error(`${file.name}: file exceeds 20 MB`);continue}
      try{
        const extracted=isPdf?await extractPdf(file):await extractImage(file)
        if(!extracted.text.trim()){toast.error(`${file.name}: no readable text found. Manual extraction remains available.`);continue}
        const yearMatch=file.name.match(/20\d{2}/)
        const parsed=parseQuestions(extracted.text,subjects[0],file.name,yearMatch?Number(yearMatch[0]):new Date().getFullYear())
        uploaded.push(...parsed)
        names.push(file.name)
        toast.success(`${file.name}: extracted by ${extracted.method==='ocr'?'Tesseract OCR':'PDF text'}`)
      }catch(error){
        console.error('Document extraction failed',error)
        toast.error(`${file.name}: extraction failed. Review manual text input.`)
      }
    }
    if(uploaded.length){
      const existing=getUploadedQuestions()
      const combined=annotateRepetition([...existing,...uploaded])
      localStorage.setItem('examradar-uploaded-questions',JSON.stringify(combined))
    }
    if(names.length)setFiles(v=>[...v,...names])
    setProcessing(false)
  }
  return <><PageHeader title="My Question Papers" subtitle="Upload, preview, and manage previous year papers."><button className="secondary-btn" onClick={()=>{setFiles(['DAA_Sample_2025.pdf','DAA_Sample_2024.pdf','DAA_Sample_2023.pdf','DAA_Sample_2022.pdf','DAA_Sample_2021.pdf']);toast.success('Sample papers loaded')}}><Sparkles size={16}/> Load sample PYQs</button><button className="primary-btn" onClick={()=>navigate('/analyze')}><Radar size={16}/> Analyze</button></PageHeader>
    <label className="upload-zone" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();addFiles(e.dataTransfer.files)}}><input type="file" multiple accept=".pdf,.jpg,.jpeg,.png" onChange={e=>addFiles(e.target.files)}/><div className="upload-icon"><UploadCloud size={24}/></div><div><b>Drop PDF or image files here</b><span>PDF, JPG, JPEG or PNG · up to 20 MB</span></div><button type="button" onClick={()=>document.querySelector<HTMLInputElement>('.upload-zone input')?.click()}>Browse files</button></label>
    {processing&&<div className="processing-bar"><span/><b>Validating documents…</b></div>}
    <div className="library-toolbar"><div><b>{files.length} papers</b><span>Design and Analysis of Algorithms</span></div><div className="view-toggle"><button className={view==='grid'?'active':''} onClick={()=>setView('grid')}><Grid2X2 size={15}/></button><button className={view==='list'?'active':''} onClick={()=>setView('list')}><List size={15}/></button></div></div>
    <div className={view==='grid'?'paper-grid':'paper-list'}>{files.map((name,i)=><article className="paper-card" key={name}><div className="paper-preview"><div className="paper-page"><span>GGSIPU · End Semester</span><b>{subjects[0]}</b><i/><i/><i/><small>202{[5,4,3,2,1][i%5]}</small></div><div className="paper-actions"><button title="Preview"><Search size={14}/></button><button title="Delete" onClick={()=>setFiles(v=>v.filter(x=>x!==name))}><Trash2 size={14}/></button></div></div><div className="paper-info"><div><FileText size={16}/><b>{name}</b></div><span>{i===0?'Analyzed':'Ready for extraction'} · {['10','8','12','9','11'][i%5]} questions</span></div></article>)}</div>
  </>
}

function Syllabus() {
  const [sourceText,setSourceText]=useState("Unit I - Mathematical Foundations\nUnit II - Divide and Conquer\nUnit III - Greedy Algorithms\nUnit IV - Dynamic Programming\nUnit V - Graphs and Backtracking")
  const [units,setUnits]=useState([
    {name:'Unit I — Mathematical Foundations',topics:['Asymptotic notation','Recurrence relations','Master theorem'],open:true},
    {name:'Unit II — Divide and Conquer',topics:['Merge Sort','Quick Sort','Binary Search'],open:true},
    {name:'Unit III — Greedy Algorithms',topics:['Fractional Knapsack','Huffman coding','Minimum Spanning Tree'],open:false},
    {name:'Unit IV — Dynamic Programming',topics:['0/1 Knapsack','LCS','Matrix chain multiplication'],open:true},
    {name:'Unit V — Advanced Topics',topics:['Graph algorithms','Backtracking','NP completeness'],open:false},
  ])
  const toggle=(i:number)=>setUnits(v=>v.map((u,j)=>j===i?{...u,open:!u.open}:u))
  const loadSample=()=>{setSourceText("Unit I - Mathematical Foundations\nUnit II - Divide and Conquer\nUnit III - Greedy Algorithms\nUnit IV - Dynamic Programming\nUnit V - Graphs and Backtracking");setUnits([
    {name:'Unit I — Mathematical Foundations',topics:['Asymptotic notation','Recurrence relations','Master theorem'],open:true},
    {name:'Unit II — Divide and Conquer',topics:['Merge Sort','Quick Sort','Binary Search'],open:true},
    {name:'Unit III — Greedy Algorithms',topics:['Fractional Knapsack','Huffman coding','Minimum Spanning Tree'],open:false},
    {name:'Unit IV — Dynamic Programming',topics:['0/1 Knapsack','LCS','Matrix chain multiplication'],open:true},
    {name:'Unit V — Advanced Topics',topics:['Graph algorithms','Backtracking','NP completeness'],open:false},
  ]);toast.success('Illustrative DAA syllabus loaded')}
  const parseText=()=>{const romans=['I','II','III','IV','V','VI','VII','VIII'];const parsed=sourceText.split(/\n+/).map(x=>x.trim()).filter(Boolean).slice(0,8).map((name,i)=>({name:`Unit ${romans[i]} — ${name.replace(/^Unit\s+[IVX\d]+[\s—:-]*\s*/,'').trim() || 'Course Unit'}`,topics:['Topic 1','Topic 2'],open:i===0}));if(parsed.length)setUnits(parsed);toast.success(`${parsed.length} syllabus units parsed`)}
  const totalTopics=units.reduce((n,u)=>n+u.topics.length,0)
  return <>
    <PageHeader title="Syllabus Manager" subtitle="Structure units and map historical questions.">
      <button className="secondary-btn" onClick={loadSample}><UploadCloud size={16}/> Load sample</button>
      <button className="primary-btn" onClick={()=>{localStorage.setItem('examradar-syllabus',JSON.stringify(units));toast.success('Syllabus changes saved')}}><Check size={16}/> Save syllabus</button>
    </PageHeader>
    <div className="syllabus-layout">
      <aside className="panel syllabus-source">
        <div className="panel-title"><div><span>Syllabus source</span><small>Design and Analysis of Algorithms</small></div></div>
        <label className="source-upload">
          <input type="file" accept=".pdf,.txt,.doc,.docx" onChange={e=>e.target.files?.[0]&&toast.success(`${e.target.files[0].name} selected for browser parsing`)}/>
          <UploadCloud size={18}/><div><b>Upload document</b><span>PDF, TXT, DOC or DOCX</span></div>
        </label>
        <label className="paste-box"><span>Paste syllabus text</span><textarea value={sourceText} onChange={e=>setSourceText(e.target.value)} placeholder="Unit I — Divide and Conquer..."/></label>
        <button className="secondary-btn full" onClick={parseText}><WandSparkles size={16}/> Parse syllabus</button>
      </aside>
      <section className="panel unit-builder">
        <div className="panel-title"><div><span>Course structure</span><small>{units.length} units · {totalTopics} topics</small></div><button className="small-secondary" onClick={()=>setUnits(v=>[...v,{name:`Unit ${v.length+1}`,topics:['New topic'],open:true}])}><Plus size={15}/> Add unit</button></div>
        {units.length===0?
          <div className="empty-state"><Layers3 size={28}/><b>No syllabus units yet</b><span>Load the sample syllabus or paste text to begin.</span></div>:
          <div className="syllabus-unit-list">{units.map((u,i)=><div className="unit-item" key={`${u.name}-${i}`}>
            <div className="unit-head">
              <button className="unit-toggle" onClick={()=>toggle(i)} aria-label={`Toggle ${u.name}`}><ChevronDown size={16} className={u.open?'rot':''}/></button>
              <button className="unit-title" onClick={()=>toggle(i)}><b>{u.name}</b><span>{u.topics.length} topics · {[12,18,14,22,9][i%5]} mapped questions</span></button>
              <div className="unit-metrics"><span>{[34,52,48,62,27][i%5]} marks</span><div><i style={{width:`${[34,52,48,62,27][i%5]*1.3}%`}}/></div></div>
              <button className="unit-delete" onClick={()=>setUnits(v=>v.filter((_,j)=>j!==i))} title="Delete unit"><Trash2 size={14}/></button>
            </div>
            {u.open&&<div className="topic-list">{u.topics.map(t=><div key={t}><GripIcon/><b>{t}</b><span>Mapped</span><button onClick={()=>{const next=prompt('Edit topic',t);if(next)setUnits(v=>v.map((x,j)=>j===i?{...x,topics:x.topics.map(y=>y===t?next:y)}:x))}} title="Edit topic"><Settings size={13}/></button><button onClick={()=>setUnits(v=>v.map((x,j)=>j===i?{...x,topics:x.topics.filter(y=>y!==t)}:x))} title="Delete topic"><X size={13}/></button></div>)}<button className="add-topic" onClick={()=>{const topic=prompt('Topic name','New topic');if(topic)setUnits(v=>v.map((x,j)=>j===i?{...x,topics:[...x.topics,topic]}:x))}}><Plus size={14}/> Add topic</button></div>}
          </div>)}</div>}
      </section>
    </div>
  </>
}

function GripIcon(){return <span className="grip">••<br/>••</span>}

function Analyze() {
  const navigate=useNavigate(); const [running,setRunning]=useState(true); const [stage,setStage]=useState(0)
  const stages=['Reading documents','Extracting questions','Identifying marks','Normalizing question text','Mapping syllabus topics','Detecting repeated patterns','Calculating topic frequency','Calculating marks weightage','Ranking study priorities','Preparing intelligence report']
  useEffect(()=>{if(!running)return;const t=setInterval(()=>setStage(s=>{if(s>=stages.length-1){clearInterval(t);setTimeout(()=>setRunning(false),700);return s}return s+1}),650);return()=>clearInterval(t)},[running,stages.length])
  const percent=running?Math.min(100,Math.round((stage+1)/stages.length*100)):100
  return <div className="analysis-page">
    <div className="analysis-grid"/>
    <div className="analysis-head"><Logo/><span>ILLUSTRATIVE DEMO PROCESSING</span></div>
    {running?
      <div className="analysis-workspace">
        <section className="analysis-radar-panel">
          <div className="analysis-radar">
            <div className="analysis-ring r1"/><div className="analysis-ring r2"/><div className="analysis-ring r3"/>
            <div className="analysis-sweep"/><Radar size={44}/>
            {[0,1,2,3,4,5].map(i=><motion.i key={i} className={`radar-data rd${i}`} initial={{opacity:0,scale:.5}} animate={{opacity:i<=stage/2?1:0,scale:i<=stage/2?1:.5}} transition={{delay:i*.08}}/>)}
            <div className="paper-fragment pf1"><FileText size={13}/><span>2025 PYQ</span></div>
            <div className="paper-fragment pf2"><FileText size={13}/><span>Syllabus</span></div>
          </div>
          <div className="live-counters"><div><span>Documents</span><b>{Math.min(5,stage>1?stage-1:1)}</b></div><div><span>Questions</span><b>{Math.round(percent*2.48)}</b></div><div><span>Topics</span><b>{Math.min(8,Math.round(percent*.08))}</b></div></div>
        </section>
        <section className="analysis-timeline-panel">
          <div className="analysis-status"><div><span>PROCESSING</span><b>{stages[stage]}</b></div><strong>{percent}%</strong></div>
          <div className="processing-timeline">{stages.map((s,i)=><div key={s} className={i<stage?'done':i===stage?'active':'pending'}><span>{i<stage?<Check size={12}/>:i+1}</span><div><b>{s}</b><small>{i<stage?'Completed':i===stage?'In progress':'Waiting'}</small></div></div>)}</div>
        </section>
        <div className="processing-track"><i style={{width:`${percent}%`}}/></div>
      </div>:
      <motion.div className="analysis-success" initial={{opacity:0,scale:.94}} animate={{opacity:1,scale:1}}>
        <div className="success-mark"><Check size={38}/></div><span>ANALYSIS COMPLETE</span>
        <h1>Your exam intelligence report is ready.</h1><p>248 sample questions · 91 repeated groups · 8 priority topics</p>
        <button className="primary-btn" onClick={()=>navigate('/analytics')}>View intelligence report <ArrowRight size={16}/></button>
      </motion.div>}
  </div>
}

function Analytics() {
  const [year,setYear]=useState('All years'); const [unit,setUnit]=useState('All units')
  const [marksFilter,setMarksFilter]=useState('Any marks')
  const activeQuestions=getActiveQuestions()
  const filteredQuestions=activeQuestions.filter(q=>
    (year==='All years'||q.year===Number(year)) &&
    (unit==='All units'||q.unit===unit) &&
    (marksFilter==='Any marks'||(marksFilter==='5 marks'?q.marks===5:q.marks>=8&&q.marks<=10))
  )
  const topicStats=calculateTopicAnalytics(filteredQuestions)
  const unitStats=calculateUnitMarks(filteredQuestions)
  const data=topicStats.map(item=>({name:item.topic,frequency:item.frequency,marks:item.marks,count:item.count}))
  const [selected,setSelected]=useState<number|null>(null)
  return <><PageHeader title="Exam Intelligence" subtitle="Historical patterns derived from illustrative sample data."><button className="secondary-btn" onClick={()=>{const doc=new jsPDF();doc.text('ExamRadar — Exam Intelligence Report',14,20);doc.text('DAA illustrative dataset: 248 questions across 2021–2025',14,30);doc.save('examradar-intelligence.pdf');toast.success('Report exported')}}><Download size={16}/> Export report</button></PageHeader>
    <div className="filter-bar"><label>Subject<select><option>{subjects[0]}</option></select></label><label>Year<select value={year} onChange={e=>setYear(e.target.value)}><option>All years</option>{[2025,2024,2023,2022,2021].map(y=><option key={y}>{y}</option>)}</select></label><label>Unit<select value={unit} onChange={e=>setUnit(e.target.value)}><option>All units</option>{['Unit I','Unit II','Unit III','Unit IV','Unit V'].map(u=><option key={u}>{u}</option>)}</select></label><label>Marks<select value={marksFilter} onChange={e=>setMarksFilter(e.target.value)}><option>Any marks</option><option>5 marks</option><option>8–10 marks</option></select></label><button className="reset-btn" onClick={()=>{setYear('All years');setUnit('All units');setMarksFilter('Any marks')}}>Reset filters</button></div>
    <div className="analytics-grid"><section className="panel analytics-bar"><div className="panel-title"><div><span>Topic frequency</span><small>Appearances · marks · years</small></div></div><ResponsiveContainer width="100%" height={300}><BarChart layout="vertical" data={data} margin={{left:10,right:20}}><CartesianGrid horizontal={false} stroke="var(--chart-grid)"/><XAxis type="number" hide/><YAxis type="category" dataKey="name" width={135} axisLine={false} tickLine={false} tick={{fill:'var(--text-secondary)',fontSize:12}}/><Tooltip contentStyle={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:8}}/><Bar dataKey="frequency" radius={[0,6,6,0]} barSize={16} onClick={(_,i)=>setSelected(i)}>{data.map((_,i)=><Cell key={i} fill={i===0?'#9275ff':'#6754b5'} cursor="pointer"/>)}</Bar></BarChart></ResponsiveContainer></section>
      <section className="panel marks-table"><div className="panel-title"><div><span>Marks weightage</span><small>Historical contribution</small></div></div><div className="analytics-donut"><ResponsiveContainer width="100%" height={170}><PieChart><Pie data={unitStats.map(item=>({name:item.unit,value:item.marks}))} innerRadius={50} outerRadius={72} dataKey="value" stroke="none">{unitStats.map((_,i)=><Cell key={i} fill={['#9275ff','#735bf2','#4d73cf','#34d3cf','#30374f'][i%5]}/>)}</Pie></PieChart></ResponsiveContainer><strong>{unitStats.reduce((sum,item)=>sum+item.marks,0)}</strong></div><div className="weight-table">{unitStats.map((item,i)=><div key={item.unit}><i style={{background:['#9275ff','#735bf2','#4d73cf','#34d3cf','#30374f'][i%5]}}/><span>{item.unit}</span><b>{item.percentage}%</b><em>{item.marks} marks</em></div>)}</div></section>
    </div>
    <section className="panel full-heat"><div className="panel-title"><div><span>Repeated question heatmap</span><small>Normalized topic groups by academic year · illustrative + uploaded records</small></div><div className="heat-legend"><span>Low</span><i/><i/><i/><i/><span>High</span></div></div><div className="analytics-heat"><div className="heat-head"><span>Topic</span>{[2021,2022,2023,2024,2025].map(y=><b key={y}>{y}</b>)}</div>{topicStats.map((item,r)=><div className="heat-row-full" key={item.topic}><span>{item.topic}</span>{[2021,2022,2023,2024,2025].map(year=>{const count=filteredQuestions.filter(q=>q.topic===item.topic&&q.year===year).length;return <button key={year} className={`h${Math.min(4,count)}`} onClick={()=>setSelected(r)} title={`${item.topic}, ${year}: ${count} appearances`}/>})}</div>)}</div></section>
    {selected!==null&&<motion.aside className="topic-drawer" initial={{x:360}} animate={{x:0}}><div className="drawer-head"><div><span>TOPIC DETAIL</span><h3>{data[selected]?.name}</h3></div><button onClick={()=>setSelected(null)}><X size={18}/></button></div><div className="drawer-score"><Target size={19}/><div><span>Study priority</span><b>{data[selected]&&filteredQuestions.length?(calculatePriorityScore(filteredQuestions.find(q=>q.topic===data[selected].name),filteredQuestions)):0}/100</b></div></div><div className="drawer-stat"><span>Appearances</span><b>{data[selected]?.frequency}</b></div><div className="drawer-stat"><span>Historical marks</span><b>{data[selected]?.marks}</b></div><div className="drawer-questions"><b>Source questions</b><p>{filteredQuestions.find(q=>q.topic===data[selected]?.name)?.text || 'No source question matches the active filters.'}</p></div></motion.aside>}
  </>
}

function Questions() {
  const [search,setSearch]=useState(''); const [bookmarks,setBookmarks]=useState<string[]>([]); const [selected,setSelected]=useState<Question|null>(null); const [repeated,setRepeated]=useState(false); const [sort,setSort]=useState('Priority')
  const activeQuestions=getActiveQuestions()
  const filtered=[...activeQuestions].filter(q=>(!search||q.text.toLowerCase().includes(search.toLowerCase())||q.topic.toLowerCase().includes(search.toLowerCase()))&&(!repeated||q.repeated>=3)).sort((a,b)=>sort==='Marks'?b.marks-a.marks:sort==='Recent year'?b.year-a.year:b.repeated-a.repeated)
  return <><PageHeader title="Question Explorer" subtitle="Search, compare, and add questions to your preparation plan."><button className="secondary-btn" onClick={()=>setRepeated(v=>!v)}><Flame size={16}/> {repeated?'Show all':'Repeated only'}</button></PageHeader>
    <div className="question-toolbar"><div className="question-search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search questions, topics, or concepts..."/><kbd>⌘ F</kbd></div><label className="sort-control"><span>Sort</span><select value={sort} onChange={e=>setSort(e.target.value)}><option>Priority</option><option>Recent year</option><option>Marks</option></select></label><button className="icon-btn" aria-label="List view"><List size={16}/></button></div>
    <div className="question-layout"><section className="question-list">{filtered.length===0?<div className="question-empty"><Search size={24}/><b>No matching questions</b><span>Try another topic or clear the repeated-only filter.</span></div>:filtered.map(q=><article className="question-card" key={q.id} onClick={()=>setSelected(q)}>
      <div className="question-card-head"><div className="question-badges"><span>{q.year}</span><em>{q.marks} marks</em></div><button onClick={e=>{e.stopPropagation();setBookmarks(v=>v.includes(q.id)?v.filter(x=>x!==q.id):[...v,q.id])}} className={bookmarks.includes(q.id)?'saved':''} aria-label="Bookmark question"><Bookmark size={15} fill={bookmarks.includes(q.id)?'currentColor':'none'}/></button></div>
      <h3>{q.text}</h3>
      <div className="question-meta"><span>{q.unit}</span><span>{q.topic}</span>{q.repeated>=3&&<b><Flame size={12}/> {q.repeated} appearances</b>}<em>Priority {Math.min(98,72+q.repeated*4)}</em></div>
    </article>)}</section><aside className="question-summary"><div className="summary-ring"><strong>{filtered.length}</strong><span>Questions</span></div><div><span>Repeated</span><b>{filtered.filter(q=>q.repeated>=3).length}</b></div><div><span>Total marks</span><b>{filtered.reduce((n,q)=>n+q.marks,0)}</b></div><div><span>Bookmarked</span><b>{bookmarks.length}</b></div></aside></div>
    <AnimatePresence>{selected&&<><motion.button className="drawer-overlay" onClick={()=>setSelected(null)} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}/><motion.aside className="question-drawer" initial={{x:420}} animate={{x:0}} exit={{x:420}}><div className="drawer-head"><div><span>{selected.id}</span><h3>{selected.topic}</h3></div><button onClick={()=>setSelected(null)}><X size={18}/></button></div><div className="drawer-tags"><span>{selected.year}</span><span>{selected.marks} marks</span><span>{selected.unit}</span></div><div className="original-question"><span>ORIGINAL QUESTION</span><p>{selected.text}</p></div><div className="similar"><span>HISTORICAL MATCHES</span>{activeQuestions.filter(q=>q.normalized===selected.normalized&&q.id!==selected.id).slice(0,3).map(q=><div key={q.id}><b>{q.year}</b><p>{q.text}</p></div>)}{selected.repeated>1&&<small>Similarity is heuristic-based and may include rephrased questions.</small>}</div><div className="drawer-actions"><button className="primary-btn" onClick={()=>{setBookmarks(v=>v.includes(selected.id)?v:v.concat(selected.id));toast.success('Added to bookmarks')}}><Bookmark size={15}/> Bookmark</button><button className="secondary-btn" onClick={()=>toast.success('Added to revision studio')}><Plus size={15}/> Add to cheat sheet</button></div></motion.aside></>}</AnimatePresence>
  </>
}

function Planner() {
  const [timer,setTimer]=useState(()=>Number(localStorage.getItem('examradar-timer')||45*60)); const [running,setRunning]=useState(false); const [completed,setCompleted]=useState<string[]>(()=>{try{return JSON.parse(localStorage.getItem('examradar-progress')||'["Topic scan"]')}catch{return ['Topic scan']}})
  const [preset,setPreset]=useState('7-Day Preparation')
  useEffect(()=>{localStorage.setItem('examradar-timer',String(timer))},[timer])
  useEffect(()=>{localStorage.setItem('examradar-progress',JSON.stringify(completed))},[completed])
  useEffect(()=>{if(!running)return;const t=setInterval(()=>setTimer(v=>v>0?v-1:0),1000);return()=>clearInterval(t)},[running])
  const mins=Math.floor(timer/60).toString().padStart(2,'0'); const secs=(timer%60).toString().padStart(2,'0')
  const tasks=['Dynamic Programming','Greedy Algorithms','Divide & Conquer','Graph Algorithms','Backtracking']
  const presetMinutes = preset==='24-Hour Exam'?24*60:preset==='3-Day Sprint'?18*60:preset==='Custom plan'?8*60:7*4*60
  const schedule=generateStudySchedule(tasks.map((name,i)=>({name,priority:100-i*8,estimatedMinutes:45})),presetMinutes,45,10)
  const toggle=(t:string)=>setCompleted(v=>v.includes(t)?v.filter(x=>x!==t):[...v,t])
  return <><PageHeader title="Smart Sprint Planner" subtitle="A practical schedule built around your exam date and priorities."><button className="secondary-btn" onClick={()=>toast.success('Plan regenerated')}><Sparkles size={16}/> Regenerate</button><button className="primary-btn" onClick={()=>{const doc=new jsPDF();doc.text('ExamRadar — 7 Day Study Sprint',14,20);tasks.forEach((t,i)=>doc.text(`${i+1}. ${t} — 45 min`,14,35+i*10));doc.save('examradar-sprint.pdf');toast.success('Sprint plan downloaded')}}><Download size={16}/> Download plan</button></PageHeader>
    <div className="preset-row"><button className={preset==='7-Day Preparation'?'active':''} onClick={()=>setPreset('7-Day Preparation')}><Zap size={15}/><b>7-Day Preparation</b><span>Balanced</span></button><button className={preset==='3-Day Sprint'?'active':''} onClick={()=>setPreset('3-Day Sprint')}><Clock3 size={15}/><b>3-Day Sprint</b><span>18 hours</span></button><button className={preset==='24-Hour Exam'?'active':''} onClick={()=>setPreset('24-Hour Exam')}><Flame size={15}/><b>24-Hour Exam</b><span>Emergency</span></button><button className={preset==='Custom plan'?'active':''} onClick={()=>setPreset('Custom plan')}><Plus size={15}/><b>Custom plan</b><span>Configure</span></button></div>
    <div className="planner-layout"><section className="panel timeline-panel"><div className="panel-title"><div><span>{preset}</span><small>{schedule.length} priority sessions planned</small></div><button>Today <ChevronDown size={13}/></button></div><div className="timeline">{schedule.slice(0,5).map((session,i)=><div className="timeline-row" key={`${session.topic}-${i}`}><b>{['09:00','11:00','13:30','15:30','17:30'][i]}</b><div className={i===0?'session violet':i===3?'session break':'session'}>{i===3?<><CoffeeIcon/><div><strong>Recovery break</strong><span>{session.breakMinutes} minutes</span></div></>:<><span>{session.topic.split(' ').map(word=>word[0]).join('').slice(0,3)}</span><div><strong>{session.topic}</strong><span>{session.priority>=92?'High priority':'Priority session'} · {session.minutes} min</span></div><button onClick={()=>toggle(session.topic)}>{completed.includes(session.topic)?<Check size={14}/>:<ChevronRight size={14}/>}</button></>}</div></div>)}</div></section>
    <aside className="planner-side"><section className="panel focus-card"><div className="panel-title"><div><span>Focus timer</span><small>{running?'Session in progress':'Ready to begin'}</small></div><button className="timer-reset" onClick={()=>{setRunning(false);setTimer(45*60)}}>Reset</button></div><div className="timer-ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle cx="60" cy="60" r="52" pathLength="100" strokeDasharray={`${timer/2700*100} 100`}/></svg><strong>{mins}:{secs}</strong></div><button className="primary-btn full" onClick={()=>setRunning(v=>!v)}>{running?<><span className="pause-bars"/> Pause</>:timer<45*60?<><Play size={15} fill="currentColor"/> Resume</>:<><Play size={15} fill="currentColor"/> Start focus</>}</button></section><section className="panel checklist"><div className="panel-title"><div><span>Topic checklist</span><small>{completed.length}/{tasks.length+1} complete</small></div></div>{['Topic scan',...tasks].map(t=><button key={t} onClick={()=>toggle(t)} className={completed.includes(t)?'done':''}><span>{completed.includes(t)&&<Check size={12}/>}</span><b>{t}</b></button>)}</section></aside></div>
  </>
}

function CoffeeIcon(){return <Clock3 size={16}/>}

function CheatSheet() {
  const [zoom,setZoom]=useState(88); const [font,setFont]=useState(12)
  const [page,setPage]=useState(1)
  const download=()=>{const doc=new jsPDF();doc.setFont('helvetica','bold');doc.text('ExamRadar · DAA Revision Sheet',14,16);doc.setFont('helvetica','normal');doc.setFontSize(font);const lines=['Merge Sort','Divide the array into halves, recursively sort, then merge in O(n) time.','Recurrence: T(n)=2T(n/2)+O(n)','Time: O(n log n)  |  Space: O(n)','Quick Sort','Partition around a pivot; worst case O(n^2), average O(n log n).','Dynamic Programming','Use optimal substructure and overlapping subproblems.','0/1 Knapsack: DP table O(nW).','LCS: DP table O(mn).'];lines.forEach((l,i)=>doc.text(l,14+(i>4?95:0),28+(i%5)*12));doc.save('examradar-daa-cheatsheet.pdf');toast.success('Revision sheet downloaded')}
  return <div className="studio-page"><div className="studio-top"><div><h1>Revision Studio</h1><span>DAA · Revision Sheet</span></div><div><button className="icon-btn" onClick={()=>setPage(v=>Math.max(1,v-1))} aria-label="Previous page"><ChevronLeft size={16}/></button><span>Page {page} of 2</span><button className="icon-btn" onClick={()=>setPage(v=>Math.min(2,v+1))} aria-label="Next page"><ChevronRight size={16}/></button><button className="icon-btn" onClick={()=>setZoom(v=>Math.max(60,v-10))} aria-label="Zoom out"><span>A−</span></button><span>{zoom}%</span><button className="icon-btn" onClick={()=>setZoom(v=>Math.min(120,v+10))} aria-label="Zoom in"><span>A+</span></button><button className="secondary-btn" onClick={()=>window.print()}><FileText size={15}/> Print</button><button className="secondary-btn" onClick={download}><Download size={15}/> Export PDF</button></div></div>
    <div className="studio-layout"><aside className="studio-config"><div className="config-section"><span>DOCUMENT</span><label>Subject<select><option>{subjects[0]}</option></select></label><label>Revision detail<select><option>Balanced</option><option>Ultra compact</option><option>Detailed</option></select></label><label>Font size<select value={font} onChange={e=>setFont(+e.target.value)}><option value={10}>10 pt</option><option value={12}>12 pt</option><option value={14}>14 pt</option></select></label></div><div className="config-section"><span>TOPICS</span>{['Merge Sort','Quick Sort','Binary Search','Greedy Algorithms','Dynamic Programming','0/1 Knapsack','LCS','Dijkstra','MST','Backtracking'].map((t,i)=><label className="topic-check" key={t}><input type="checkbox" defaultChecked={i<6}/><span>{t}</span></label>)}</div><button className="primary-btn full" onClick={()=>toast.success('Cheat sheet regenerated')}><WandSparkles size={15}/> Generate</button></aside>
      <main className="document-stage"><div className="a4-page" style={{transform:`scale(${zoom/100})`}}><div className="sheet-head"><div><Logo/><span>Revision intelligence</span></div><b>DAA · SEMESTER 5</b></div><h1>Exam Sprint Sheet</h1><p className="sheet-meta">Priority topics · Illustrative high-frequency patterns · 2021–2025</p><div className="sheet-columns"><section><h2>01 <span>Divide & Conquer</span></h2><h3>Merge Sort</h3><p><b>Idea:</b> Divide, recursively sort, then merge sorted halves.</p><div className="pseudo"><b>Pseudocode</b><code>{`MERGE-SORT(A, p, r)\n if p < r\n  q = floor((p+r)/2)\n  MERGE-SORT(A,p,q)\n  MERGE-SORT(A,q+1,r)\n  MERGE(A,p,q,r)`}</code></div><p><b>T(n):</b> 2T(n/2) + O(n)</p><p><b>Complexity:</b> O(n log n) time · O(n) space</p><h3>Quick Sort</h3><p><b>Average:</b> O(n log n) · <b>Worst:</b> O(n²)</p><h3>Binary Search</h3><p>Sorted array · T(n)=T(n/2)+O(1)</p><div className="mini-flow"><b>Binary Search</b><div><span>mid = (l+r)/2</span><i/><span>Compare key</span><i/><span>Move l or r</span></div></div></section><section><h2>02 <span>Optimization</span></h2><h3>Greedy Algorithms</h3><p>Choose locally optimal step; prove with exchange argument.</p><h3>Dynamic Programming</h3><p>Use <b>optimal substructure</b> and <b>overlapping subproblems</b>.</p><div className="formula-grid"><div><b>0/1 Knapsack</b><span>DP[i][w]</span><em>O(nW)</em></div><div><b>LCS</b><span>dp[i][j]</span><em>O(mn)</em></div></div><h3>Dry run: 0/1 Knapsack</h3><table><thead><tr><th>i</th><th>W=0</th><th>W=5</th><th>W=10</th></tr></thead><tbody><tr><td>0</td><td>0</td><td>0</td><td>0</td></tr><tr><td>1</td><td>0</td><td>10</td><td>10</td></tr><tr><td>2</td><td>0</td><td>10</td><td>22</td></tr></tbody></table><h3>Common mistakes</h3><ul><li>Confusing greedy and DP applicability.</li><li>Missing base cases in recurrence.</li><li>Using total space when asked auxiliary space.</li></ul></section></div>      <div className="sheet-footer"><span>ExamRadar · Illustrative study material</span><span>{page} / 2</span></div></div></main>
      <aside className="studio-outline"><span>OUTLINE</span>{['Divide & Conquer','Optimization','Repeated Questions','Common Mistakes'].map((t,i)=><button key={t} className={i===0?'active':''}><i>{i+1}</i><b>{t}</b></button>)}</aside>
    </div>
  </div>
}

function Reports() {
  const reports=[
    {title:'Exam Intelligence Report',description:'Topic frequency, marks weightage, repetitions, and priorities.',type:'ANALYTICS',subject:subjects[0],date:'Generated today',icon:BarChart3},
    {title:'DAA Study Plan',description:'A 7-day priority-led revision schedule for the upcoming exam.',type:'SPRINT',subject:subjects[0],date:'Generated today',icon:CalendarDays},
    {title:'Revision Sheet',description:'Two-column DAA formulas, pseudocode, dry runs, and diagrams.',type:'REVISION',subject:subjects[0],date:'Saved yesterday',icon:FileText},
  ]
  const download=(title:string)=>{const doc=new jsPDF();doc.text(title,14,20);doc.text(subjects[0],14,30);doc.save(`${title.toLowerCase().replaceAll(' ','-')}.pdf`);toast.success(`${title} downloaded`)}
  return <><PageHeader title="Reports" subtitle="Saved documents and generated preparation reports."><button className="primary-btn" onClick={()=>toast.success('New report created')}><Plus size={16}/> New report</button></PageHeader>
    {reports.length===0?<div className="report-empty"><FileText size={28}/><b>No reports yet</b><span>Generate an intelligence report or revision sheet to see it here.</span></div>:<div className="report-grid">{reports.map((r,i)=>{const Icon=r.icon;return <article className="report-card" key={r.title}><div className={`report-cover c${i}`}><Icon size={28}/><span>{r.type}</span></div><div className="report-content"><div className="report-meta"><span>{r.type}</span><button aria-label={`More options for ${r.title}`}><MoreHorizontal size={16}/></button></div><h3>{r.title}</h3><p>{r.description}</p><div className="report-details"><span>{r.subject}</span><small>{r.date}</small></div><div className="report-actions"><button className="secondary-btn" onClick={()=>toast.success(`${r.title} opened`)}>View report</button><button className="icon-btn" onClick={()=>download(r.title)} aria-label={`Download ${r.title}`}><Download size={15}/></button></div></div></article>})}</div>}
  </>
}

function SettingsPage() {
  const [profile,setProfile]=useState({name:'Anuj Kumar',email:'demo@examradar.app',daily:'4 hours'})
  return <><PageHeader title="Settings" subtitle="Manage your demo profile and preferences."/><div className="settings-layout"><section className="panel settings-card"><div className="panel-title"><div><span>Student profile</span><small>Used across the demo workspace</small></div></div><div className="profile-photo"><div>AK</div><button onClick={()=>toast.success('Demo avatar is already selected')}>Change avatar</button></div><div className="settings-fields"><label>Full name<input value={profile.name} onChange={e=>setProfile(v=>({...v,name:e.target.value}))}/></label><label>Email address<input value={profile.email} onChange={e=>setProfile(v=>({...v,email:e.target.value}))}/></label><label>University<input defaultValue="Guru Gobind Singh Indraprastha University"/></label><label>Daily study time<select value={profile.daily} onChange={e=>setProfile(v=>({...v,daily:e.target.value}))}><option>2 hours</option><option>4 hours</option><option>6 hours</option><option>8 hours</option></select></label></div><button className="primary-btn" onClick={()=>toast.success('Profile saved')}>Save changes</button></section><aside className="panel settings-card"><div className="panel-title"><div><span>Preferences</span><small>Workspace behavior</small></div></div>{['Dark mode','Demo mode','Desktop notifications','Reduced motion'].map((x,i)=><label className="setting-toggle" key={x}><div><b>{x}</b><span>{['Use the dark interface','Show guided demo indicators','Receive study reminders','Minimize decorative motion'][i]}</span></div><input type="checkbox" defaultChecked={i!==3}/><i/></label>)}</aside></div></>
}

function Protected({children}:{children:ReactNode}) {
  const isAuth=localStorage.getItem('examradar-auth')==='true'
  return isAuth?<>{children}</>:<Navigate to="/login" replace/>
}

function App() {
  useEffect(()=>{
    const theme=localStorage.getItem('examradar-theme') || 'dark'
    document.documentElement.dataset.theme=theme
  },[])
  const route=(page:ReactNode)=><Protected><Shell>{page}</Shell></Protected>
  return <><Toaster position="top-right" richColors/><Routes><Route path="/" element={<Landing/>}/><Route path="/login" element={<Auth mode="login"/>}/><Route path="/signup" element={<Auth mode="signup"/>}/><Route path="/onboarding" element={<Protected><Onboarding/></Protected>}/><Route path="/dashboard" element={route(<Dashboard/>)} /><Route path="/papers" element={route(<Papers/>)} /><Route path="/syllabus" element={route(<Syllabus/>)} /><Route path="/analyze" element={route(<Analyze/>)} /><Route path="/analytics" element={route(<Analytics/>)} /><Route path="/questions" element={route(<Questions/>)} /><Route path="/planner" element={route(<Planner/>)} /><Route path="/cheatsheet" element={route(<CheatSheet/>)} /><Route path="/reports" element={route(<Reports/>)} /><Route path="/settings" element={route(<SettingsPage/>)} /><Route path="*" element={<Navigate to="/" replace/>}/></Routes></>
}

export default App
