/**
 * AB Tech Bridge Academy — FRONTEND-OWNED Form 1 term examinations.
 * Three dedicated practical screens; five interactive tasks per term (10 marks each).
 * The browser grades for preview/submission. Official scores require server acknowledgement.
 * NOTE: client marks are tamperable; deploy server-side evidence verification before
 * using this for high-stakes examinations.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, AlertTriangle, Send, Loader2, Save, ShieldCheck, Monitor, FolderOpen, FileSpreadsheet, Maximize2, Minimize2, ZoomIn, ZoomOut, RotateCcw, Eye, EyeOff, ListChecks, X, WifiOff, ChevronRight, Info, Move, Expand, LockKeyhole } from 'lucide-react';
import Form1PracticalLab from './Form1PracticalLab';
import Form1Term1VisualExam from './Form1Term1VisualExam';

const CATS = ['Input device', 'Output device', 'Storage device', 'Processing component'];
const item = (id, label) => ({ id, label });
const task = (id, title, instructions, activity, config, rubric) => ({ task_id: id, title, instructions, max_marks: 10, configuration: { student: { activity, heading: title, prompt: instructions, ...config } }, rubric });
const EXAMS = {
  1: {
    title: 'Computer Fundamentals Practical', subtitle: 'Explore, identify, classify and sequence computer concepts', accent: 'from-blue-950 via-blue-900 to-cyan-700', icon: Monitor, tasks: [
      task('t1-1', 'Identify a computer workstation', 'Inspect the workstation and identify all four numbered components.', 'hardware', { parts: [{ id: 'display', number: 1 }, { id: 'tower', number: 2 }, { id: 'keys', number: 3 }, { id: 'pointer', number: 4 }], options: ['Monitor', 'System unit', 'Keyboard', 'Mouse', 'Printer', 'Router'] }, { identifications: { display: 'Monitor', tower: 'System unit', keys: 'Keyboard', pointer: 'Mouse' } }),
      task('t1-2', 'Classify computer hardware', 'Classify the hardware by its main function.', 'classify', { categories: CATS, items: [item('keyboard', 'Keyboard'), item('monitor', 'Monitor'), item('ssd', 'SSD'), item('cpu', 'CPU'), item('mouse', 'Mouse')] }, { answers: { keyboard: 'Input device', monitor: 'Output device', ssd: 'Storage device', cpu: 'Processing component', mouse: 'Input device' } }),
      task('t1-3', 'Recognise computer types', 'Identify each computer by its form factor.', 'classify', { categories: ['Desktop', 'Laptop', 'Tablet', 'Smartphone'], items: [item('tower_pc', 'Computer with a separate tower and monitor'), item('notebook', 'Portable clamshell computer with built-in keyboard'), item('touch_slate', 'Handheld touchscreen slate'), item('pocket_phone', 'Pocket-sized touchscreen phone')] }, { answers: { tower_pc: 'Desktop', notebook: 'Laptop', touch_slate: 'Tablet', pocket_phone: 'Smartphone' } }),
      task('t1-4', 'Demonstrate the IPO cycle', 'Put the processing steps in the correct order.', 'sequence', { items: [item('output', 'Display or play the result'), item('input', 'Enter data with an input device'), item('store', 'Save the result for future use'), item('process', 'Process data using the CPU')] }, { sequence: ['input', 'process', 'output', 'store'] }),
      task('t1-5', 'Distinguish software types', 'Classify each software example correctly.', 'classify', { categories: ['System software', 'Application software'], items: [item('os', 'Operating system'), item('word', 'Word processor'), item('driver', 'Device driver'), item('browser', 'Web browser'), item('spreadsheet', 'Spreadsheet program')] }, { answers: { os: 'System software', word: 'Application software', driver: 'System software', browser: 'Application software', spreadsheet: 'Application software' } }),
    ]
  },
  2: {
    title: 'Computer Operations Practical', subtitle: 'Work with a virtual desktop, files, security and troubleshooting', accent: 'from-indigo-950 via-violet-900 to-blue-700', icon: FolderOpen, tasks: [
      task('t2-1', 'Operate the desktop', 'Open Files and Settings, use a command, and close an application. Double-click icons to open them.', 'desktop', { desktopIcons: ['Files', 'Settings', 'Browser'], commands: ['View', 'Open', 'Properties', 'Help'] }, { required_actions: ['open:Files', 'open:Settings', 'close:Files'] }),
      task('t2-2', 'Organise files and folders', 'Create a folder called Academy, rename it to Form1, then move it to Documents.', 'files', { initialFiles: [{ id: 'readme', name: 'Readme.txt', kind: 'file', location: 'Desktop' }] }, { file: { name: 'Form1', kind: 'folder', location: 'Documents' }, required_history: ['create:Academy', 'rename:', 'move:'] }),
      task('t2-3', 'Practice safe computer startup', 'Arrange the steps for a safe computer session.', 'sequence', { items: [item('shutdown', 'Save work and shut down safely'), item('power', 'Turn on the computer'), item('login', 'Sign in to your account'), item('work', 'Open the needed application')] }, { sequence: ['power', 'login', 'work', 'shutdown'] }),
      task('t2-4', 'Use settings and account security', 'Inspect Accounts and Security in Settings, then lock the computer.', 'desktop', { desktopIcons: ['Settings', 'Files'], commands: ['Display', 'Sound', 'Accounts', 'Security'] }, { required_actions: ['open:Settings', 'Settings:Accounts', 'Settings:Security', 'system:Lock'] }),
      task('t2-5', 'Troubleshoot a basic computer issue', 'Arrange the safest troubleshooting procedure.', 'sequence', { items: [item('describe', 'Identify and describe the problem'), item('check', 'Check simple connections and settings'), item('restart', 'Restart safely if appropriate'), item('report', 'Report the issue if it persists')] }, { sequence: ['describe', 'check', 'restart', 'report'] }),
    ]
  },
  3: {
    title: 'Digital Productivity Practical', subtitle: 'Create documents, spreadsheets, presentations and safe online communication', accent: 'from-slate-950 via-teal-900 to-emerald-700', icon: FileSpreadsheet, tasks: [
      task('t3-1', 'Typing and keyboard accuracy', 'Type: Technology helps us learn, create and solve problems. Save as TypingPractice.docx.', 'document', {}, { required_text: 'Technology helps us learn, create and solve problems.', filename: 'TypingPractice.docx' }),
      task('t3-2', 'Create and format a document', 'Write a document titled My Digital Skills, add a short paragraph, apply bold and name it MyDigitalSkills.docx.', 'document', {}, { required_title: 'My Digital Skills', style: { bold: true }, filename: 'MyDigitalSkills.docx' }),
      task('t3-3', 'Enter spreadsheet data and formulas', 'Enter Item in A1, Cost in B1, numeric costs in B2 and B3, and =SUM(B2:B3) in B4.', 'spreadsheet', {}, { cells: { A1: 'Item', B1: 'Cost', B4: '=SUM(B2:B3)' }, numeric_cells: ['B2', 'B3'] }),
      task('t3-4', 'Design a two-slide presentation', 'Create at least two slides on safe computer use with meaningful titles and content.', 'slides', {}, { minimum_slides: 2, require_titles: true, require_content: true }),
      task('t3-5', 'Practice web research and email', 'Search for computer safety and draft a polite email explaining a safety tip. This is a simulation.', 'browser', {}, { required_search: 'computer safety', require_email: true }),
    ]
  }
};
const object = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const norm = v => String(v ?? '').trim().toLowerCase();
const match = (a, b) => norm(a) === norm(b);
const clamp = n => Math.max(0, Math.min(10, Math.round(n * 100) / 100));
const ratio = (correct, total) => total ? clamp(correct / total * 10) : 0;
function scoreTask(task, state) {
  const v = object(state), r = task.rubric, c = task.configuration.student;
  switch (c.activity) {
    case 'hardware': { const expected = r.identifications; return ratio(Object.entries(expected).filter(([k, val]) => match(v.identifications?.[k], val)).length, Object.keys(expected).length); }
    case 'classify': { const expected = r.answers; return ratio(Object.entries(expected).filter(([k, val]) => match(v.answers?.[k], val)).length, Object.keys(expected).length); }
    case 'sequence': { const seq = Array.isArray(v.sequence) ? v.sequence : []; return ratio(r.sequence.filter((id, i) => seq[i] === id).length, r.sequence.length); }
    case 'desktop': { const actions = (Array.isArray(v.actions) ? v.actions : []).map(x => String(x.action)); const required = r.required_actions; return ratio(required.filter(a => actions.includes(a)).length, required.length); }
    case 'files': { const files = Array.isArray(v.files) ? v.files : []; const f = files.some(x => match(x.name, r.file.name) && match(x.location, r.file.location) && match(x.kind, r.file.kind)); const h = (Array.isArray(v.history) ? v.history : []).map(x => typeof x === 'string' ? x : JSON.stringify(x)); const hits = r.required_history.filter(prefix => h.some(x => x.includes(prefix))).length; return ratio(hits + Number(f), r.required_history.length + 1); }
    case 'document': { let got = 0, total = 0; const text = String(v.text || ''); if (r.required_text) { total += 2; got += 2 * Number(text.trim() === r.required_text); } if (r.required_title) { total += 2; got += 2 * Number(text.toLowerCase().includes(r.required_title.toLowerCase())); total += 1; got += Number(text.trim().length >= r.required_title.length + 25); } if (r.style) { total += 1; got += Number(Boolean(v.style?.bold) === Boolean(r.style.bold)); } if (r.filename) { total += 1; got += Number(match(v.filename, r.filename)); } return ratio(got, total); }
    case 'spreadsheet': { let got = 0, total = 0; for (const [cell, expected] of Object.entries(r.cells)) { total++; got += Number(match(v.cells?.[cell], expected)); } for (const cell of r.numeric_cells) { total++; got += Number(String(v.cells?.[cell] ?? '').trim() !== '' && Number.isFinite(Number(v.cells?.[cell]))); } return ratio(got, total); }
    case 'slides': { const slides = Array.isArray(v.slides) ? v.slides : []; const valid = slides.slice(0, r.minimum_slides); return ratio(valid.filter(s => String(s.title || '').trim().length >= 3 && String(s.body || '').trim().length >= 15).length, r.minimum_slides); }
    case 'browser': { const history = Array.isArray(v.history) ? v.history : []; const searched = history.some(x => x.kind === 'search' && norm(x.value).includes(r.required_search)); const mail = String(v.emailBody || '').trim().length >= 35 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v.emailTo || '')); return ratio(Number(searched) + Number(mail), 2); }
    default: return 0;
  }
}
function inferProgress(task, v) { const s = object(v); switch (task.configuration.student.activity) { case 'classify': return Object.keys(object(s.answers)).length > 0; case 'hardware': return Object.keys(object(s.identifications)).length > 0; case 'sequence': return (s.sequence || []).length > 0; case 'desktop': return (s.actions || []).length > 0; case 'files': return (s.history || []).length > 0; case 'document': return !!String(s.text || '').trim(); case 'spreadsheet': return Object.keys(object(s.cells)).length > 0; case 'slides': return (s.slides || []).some(x => x.title || x.body); case 'browser': return (s.history || []).length > 0 || !!s.emailBody; default: return false; } }
function duration(seconds) { if (seconds === null) return 'Not supplied'; const s = Math.max(0, Math.ceil(seconds)); return `${String(Math.floor(s / 3600)).padStart(2, '0')}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
function deadlineFrom(data) { const seconds = data?.attempt?.remaining_seconds ?? data?.remaining_seconds; if (seconds !== undefined && seconds !== null && seconds !== '') { const n = Number(seconds); if (Number.isFinite(n) && n >= 0) return Date.now() + n * 1000; } const expiry = data?.attempt?.expires_at ?? data?.expires_at; const server = data?.server_time; if (typeof expiry === 'string' && /(Z|[+-]\d\d:?\d\d)$/i.test(expiry) && server) { const delta = Date.parse(expiry) - Date.parse(server); if (Number.isFinite(delta)) return Date.now() + Math.max(0, delta); } return null; }
const storageKey = (attemptId, term) => `abacademy:form1:term${term}:attempt:${attemptId}`;
const readLocal = key => { try { return object(JSON.parse(localStorage.getItem(key) || '{}')); } catch { return {}; } };
const mergeStates = (remote, local) => ({ ...object(remote), ...object(local) });

/**
 * submitResult({ attemptId, assessmentId, term, score, maximum_marks, task_marks, evidence, timed_out })
 * MUST be supplied by the parent to use the official backend's accepted marks contract.
 * Never treat an HTTP failure as a successful official submission.
 */
// ============================================================
// Premium examination workspace: responsive, accessible, zoomable.
// The actual activity is performed by the installed Form1PracticalLab.
// Zoom/pan is a view control, not an imitation of 3D hardware rotation.
// ============================================================
const cx = (...items) => items.filter(Boolean).join(' ');
const fmt = (n) => Number(n || 0).toLocaleString(undefined, { maximumFractionDigits: 2 });
const numberOr = (value, fallback) => Number.isFinite(Number(value)) ? Number(value) : fallback;

function getAttempt(initialExam) {
  return initialExam?.attempt || initialExam?.data?.attempt || {};
}
function confirmedGrade(response) {
  const root = response?.data && typeof response.data === 'object' ? response.data : response;
  const status = String(root?.attempt?.status || root?.status || '').toUpperCase();
  const code = String(root?.code || '').toUpperCase();
  if (root?.success === false || root?.accepted === false) return null;
  if (status === 'GRADED' || (code === 'ASSESSMENT_GRADED' && root?.attempt?.status === 'GRADED')) return root;
  return null;
}
function Pill({ children, className = '' }) {
  return <span className={cx('inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm', className)}>{children}</span>;
}
function ToolButton({ title, onClick, disabled, children, active = false }) {
  return <button type="button" aria-label={title} title={title} disabled={disabled} onClick={onClick}
    className={cx('inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-xl border px-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:opacity-40',
      active ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-slate-50')}>
    {children}
  </button>;
}
function LabViewport({ task, value, onChange, readOnly, zoom, setZoom, immersive, setImmersive }) {
  const VisualRenderer = String(task.task_id).startsWith('t1-') ? Form1Term1VisualExam : Form1PracticalLab;
  
  const frameRef = useRef(null);
  const scrollerRef = useRef(null);
  const [showTips, setShowTips] = useState(false);
  const [fullscreenError, setFullscreenError] = useState('');
  const boundedZoom = (v) => Math.min(1.8, Math.max(.65, Math.round(v * 10) / 10));
  const changeZoom = (v) => setZoom(boundedZoom(v));
  const toggleFullscreen = async () => {
    const frame = frameRef.current;
    if (!frame) return;
    setFullscreenError('');
    try {
      if (document.fullscreenElement === frame) {
        await document.exitFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
        await frame.requestFullscreen?.();
      } else if (frame.requestFullscreen) {
        await frame.requestFullscreen();
      } else {
        setImmersive(v => !v); // Full-window fallback for unsupported browsers.
      }
    } catch {
      setImmersive(v => !v); // Full-window fallback if native fullscreen is denied.
    }
  };
  useEffect(() => {
    const handle = () => setImmersive(document.fullscreenElement === frameRef.current);
    document.addEventListener('fullscreenchange', handle);
    return () => document.removeEventListener('fullscreenchange', handle);
  }, [setImmersive]);
  useEffect(() => {
    if (!immersive) return;
    const onKey = e => { if (e.key === 'Escape' && !document.fullscreenElement) setImmersive(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [immersive, setImmersive]);
  useEffect(() => {
    const el = scrollerRef.current;
    if (el) { el.scrollTop = 0; el.scrollLeft = 0; }
  }, [task.task_id]);
  const safeTask = useMemo(() => {
    const { rubric: _rubric, ...visible } = task;
    return visible;
  }, [task]);
  return <div ref={frameRef} className={cx('overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-inner', immersive && 'fixed inset-0 z-[80] flex h-[100dvh] w-screen flex-col rounded-none border-0')}>
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-3 py-3 sm:px-4">
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-600"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-700"><Monitor size={15} /></span><span>Interactive simulation workspace</span></div>
      <div className="flex flex-wrap items-center gap-1.5">
        <ToolButton title="Zoom out" disabled={zoom <= .65} onClick={() => changeZoom(zoom - .1)}><ZoomOut size={17} /></ToolButton>
        <span aria-live="polite" className="min-w-12 text-center text-xs font-bold tabular-nums text-slate-700">{Math.round(zoom * 100)}%</span>
        <ToolButton title="Zoom in" disabled={zoom >= 1.8} onClick={() => changeZoom(zoom + .1)}><ZoomIn size={17} /></ToolButton>
        <ToolButton title="Reset zoom" onClick={() => changeZoom(1)}><RotateCcw size={16} /></ToolButton>
        <ToolButton title={immersive ? 'Exit fullscreen examination lab' : 'Open fullscreen examination lab'} active={immersive} onClick={toggleFullscreen}>{immersive ? <Minimize2 size={17} /> : <Maximize2 size={17} />}<span className="hidden sm:inline">{immersive ? 'Exit fullscreen' : 'Fullscreen lab'}</span></ToolButton>
        <ToolButton title="Workspace controls" active={showTips} onClick={() => setShowTips(s => !s)}><Info size={17} /></ToolButton>
      </div>
    </div>
    {fullscreenError && <p role="alert" className="px-4 py-2 text-xs text-red-700">{fullscreenError}</p>}
    {showTips && <div className="flex items-start gap-2 border-b border-blue-100 bg-blue-50 px-4 py-3 text-xs leading-5 text-blue-900"><Move size={16} className="mt-0.5 shrink-0" /><span>Use the zoom buttons to enlarge the simulation. Scroll inside the workspace to inspect its edges. Interact with the lab directly to complete the task. Fullscreen provides extra room. If a lab supports 3D rotation, use its built-in mouse or touch controls.</span></div>}
    <div ref={scrollerRef} className={cx('overflow-auto overscroll-contain bg-[radial-gradient(circle_at_50%_10%,#e0efff_0%,#f1f5f9_65%)]', immersive ? 'min-h-0 flex-1' : 'max-h-[720px] min-h-[440px]')}>
      <div style={{ width: zoom > 1 ? `${zoom * 100}%` : '100%', minWidth: 680, minHeight: 420 }} className="p-3 sm:p-5">
        <div style={{ zoom }} className="mx-auto max-w-[1400px] rounded-xl bg-white p-2 shadow-sm sm:p-4">
          <VisualRenderer key={task.task_id} task={safeTask} configuration={safeTask.configuration} value={object(value)} onChange={onChange} readOnly={readOnly} />
        </div>
      </div>
    </div>
    <div className="flex items-center justify-between gap-2 border-t border-slate-200 bg-white px-4 py-2 text-[11px] text-slate-500"><span>Real lab interaction · Work saved as you go</span><span className="flex items-center gap-1">{readOnly ? <><LockKeyhole size={12} /> Locked</> : <><ShieldCheck size={12} /> Active</>}</span></div>
  </div>;
}

function TermScreen({ term, initialExam, assessmentId, submitResult, onExit, onSubmitted }) {
  const exam = EXAMS[Number(term)];
  const attempt = getAttempt(initialExam);
  const attemptId = attempt?.id ?? attempt?.pk;
  const draftKey = attemptId ? storageKey(attemptId, term) : null;
  const [states, setStates] = useState(() => mergeStates(initialExam?.workspace_state, draftKey ? readLocal(draftKey) : {}));
  const statesRef = useRef(states);
  const [index, setIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [immersive, setImmersive] = useState(false);
  const [reviewed, setReviewed] = useState({});
  const [deadline] = useState(() => deadlineFrom(initialExam));
  const [now, setNow] = useState(Date.now());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [draftStatus, setDraftStatus] = useState('Saved locally');
  const [showTaskList, setShowTaskList] = useState(false);
  const submittingRef = useRef(false);
  const autoSubmittedRef = useRef(false);
  const timedOut = deadline !== null && now >= deadline;
  const remaining = deadline === null ? null : Math.max(0, Math.ceil((deadline - now) / 1000));
  const active = exam?.tasks[index];
  const locked = timedOut || busy || Boolean(receipt);
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  useEffect(() => { statesRef.current = states; }, [states]);
  useEffect(() => {
    if (!draftKey || receipt) return;
    setDraftStatus('Saving…');
    const timer = setTimeout(() => {
      try { localStorage.setItem(draftKey, JSON.stringify(states)); setDraftStatus('Saved locally'); }
      catch { setDraftStatus('Local storage unavailable'); }
    }, 350);
    return () => clearTimeout(timer);
  }, [draftKey, states, receipt]);
  useEffect(() => {
    const warn = (event) => {
      if (!receipt && !submittingRef.current && Object.values(statesRef.current).some(s => Object.keys(object(s)).length)) {
        event.preventDefault(); event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [receipt]);
  const update = useCallback((id, value) => {
    if (submittingRef.current || locked) return;
    if (!value || typeof value !== 'object' || Array.isArray(value)) return;
    setStates(previous => ({ ...previous, [id]: value }));
  }, [locked]);
  const marks = useMemo(() => exam.tasks.map(t => ({ task_id: t.task_id, marks: scoreTask(t, states[t.task_id]), max_marks: 10 })), [exam, states]);
  const progress = exam.tasks.filter(t => inferProgress(t, states[t.task_id])).length;
  const reviewedCount = exam.tasks.filter(t => reviewed[t.task_id]).length;
  const preview = marks.reduce((sum, mark) => sum + mark.marks, 0);
  const submit = useCallback(async (expired = false) => {
    if (submittingRef.current || receipt) return;
    if (!attemptId || !assessmentId) { setError('The examination attempt or assessment ID is missing. Please reopen this examination from the academy portal.'); return; }
    submittingRef.current = true;
    setBusy(true);
    setError('');
    setConfirmOpen(false);
    try {
      if (typeof submitResult !== 'function') throw new Error('The official submission adapter is missing. No marks were recorded.');
      const evidence = statesRef.current;
      const task_marks = exam.tasks.map(t => ({ task_id: t.task_id, marks: scoreTask(t, evidence[t.task_id]), max_marks: 10 }));
      const score = task_marks.reduce((sum, row) => sum + row.marks, 0);
      const response = await submitResult({ attemptId, assessmentId, term: Number(term), score, total_marks: 50, maximum_marks: 50, task_marks, evidence, timed_out: expired });
      const accepted = confirmedGrade(response);
      if (!accepted) throw new Error(response?.detail || response?.data?.detail || 'The academy has not confirmed an official GRADED result. Your work is preserved.');
      setReceipt(accepted);
      if (draftKey) { try { localStorage.removeItem(draftKey); } catch { /* storage optional */ } }
      onSubmitted?.(accepted);
    } catch (err) {
      setError(err?.message || 'Submission failed. Your examination work is preserved.');
    } finally {
      submittingRef.current = false;
      setBusy(false);
    }
  }, [attemptId, assessmentId, term, exam, submitResult, receipt, draftKey, onSubmitted]);
  useEffect(() => {
    if (timedOut && !receipt && !submittingRef.current && !busy && !autoSubmittedRef.current) { autoSubmittedRef.current = true; submit(true); }
  }, [timedOut, receipt, busy, submit]);
  useEffect(() => { if (!confirmOpen) return; const onKey = e => { if (e.key === 'Escape' && !busy) setConfirmOpen(false); }; window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey); }, [confirmOpen, busy]);
  if (!exam) return <div role="alert" className="m-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-red-900">This term examination is not installed.</div>;
  if (receipt) {
    const official = receipt.attempt || {};
    return <main className="flex min-h-[75vh] items-center justify-center bg-slate-50 p-5"><section className="w-full max-w-xl rounded-3xl border border-emerald-100 bg-white p-8 text-center shadow-xl sm:p-12">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-emerald-50 text-emerald-600"><CheckCircle2 size={44} /></div>
      <p className="mt-6 text-xs font-bold uppercase tracking-[.25em] text-emerald-700">Official submission confirmed</p>
      <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950">Examination completed</h1>
      <p className="mt-3 text-sm leading-6 text-slate-600">Your practical work has been recorded by AB Tech Bridge Academy. Your academic result is processed by the academy system.</p>
      <div className="mt-7 grid grid-cols-2 gap-3 text-left"><div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Official exam marks</p><p className="mt-1 text-2xl font-extrabold text-slate-900">{official.normalized_score ?? official.score ?? 'Recorded'}<span className="text-base text-slate-400"> / 50</span></p></div><div className="rounded-2xl bg-slate-50 p-4"><p className="text-xs text-slate-500">Attempt status</p><p className="mt-2 text-lg font-extrabold text-emerald-700">GRADED</p></div></div>
      <button type="button" onClick={onExit} className="mt-8 w-full rounded-xl bg-blue-700 px-5 py-3.5 font-bold text-white transition hover:bg-blue-800">Return to examination center</button>
    </section></main>;
  }
  const Icon = exam.icon;
  return <main className="min-h-screen bg-slate-50 pb-12 text-slate-900">
    <header className={cx('relative overflow-hidden bg-gradient-to-br text-white', exam.accent)}>
      <div className="pointer-events-none absolute -right-20 -top-36 h-96 w-96 rounded-full border-[60px] border-white/5" /><div className="pointer-events-none absolute bottom-0 left-1/2 h-48 w-48 rounded-full bg-cyan-300/10 blur-3xl" />
      <div className="relative mx-auto max-w-[1500px] px-4 py-6 sm:px-8 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-5"><div className="flex items-center gap-4"><div className="rounded-2xl border border-white/20 bg-white/10 p-3 shadow-xl backdrop-blur"><Icon size={29} /></div><div><p className="text-[11px] font-bold uppercase tracking-[.23em] text-white/70">AB Tech Bridge Academy · Form 1 · Term {term}</p><h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">{exam.title}</h1><p className="mt-1 text-sm text-white/75">{exam.subtitle}</p></div></div>
          <div role="timer" aria-label="Examination time remaining" className={cx('rounded-2xl border px-5 py-3 shadow-xl backdrop-blur', timedOut ? 'border-red-300 bg-red-600' : remaining !== null && remaining <= 300 ? 'border-amber-300 bg-amber-600/80' : 'border-white/20 bg-white/10')}><p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest"><Clock3 size={15} /> Time remaining</p><p className="mt-1 font-mono text-2xl font-extrabold tabular-nums">{duration(remaining)}</p></div></div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4"><div className="rounded-xl border border-white/15 bg-white/10 p-3"><p className="text-[11px] text-white/70">Tasks started</p><p className="mt-1 text-lg font-bold">{progress} / 5</p></div><div className="rounded-xl border border-white/15 bg-white/10 p-3"><p className="text-[11px] text-white/70">Tasks reviewed</p><p className="mt-1 text-lg font-bold">{reviewedCount} / 5</p></div><div className="rounded-xl border border-white/15 bg-white/10 p-3"><p className="text-[11px] text-white/70">Examination maximum</p><p className="mt-1 text-lg font-bold">50 marks</p></div><div className="rounded-xl border border-white/15 bg-white/10 p-3"><p className="text-[11px] text-white/70">Draft status</p><p className="mt-1 flex items-center gap-1.5 text-xs font-bold"><Save size={14} />{draftStatus}</p></div></div>
      </div>
    </header>
    <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><button type="button" disabled={busy} onClick={onExit} className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-200 disabled:opacity-50"><ArrowLeft size={16} /> Examination center</button><div className="flex flex-wrap items-center gap-2"><Pill><ShieldCheck size={14} className="text-emerald-600" /> Official practical assessment</Pill><Pill><Save size={14} /> Auto-save</Pill><button type="button" onClick={() => setShowTaskList(s => !s)} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 lg:hidden"><ListChecks size={16} /> Tasks</button></div></div>
      {error && <div role="alert" className="mb-5 flex flex-wrap items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-900"><AlertTriangle size={18} className="shrink-0" /><span className="flex-1">{error}</span><button type="button" disabled={busy} onClick={() => submit(timedOut)} className="font-bold underline">Retry submission</button></div>}
      {timedOut && <div role="status" className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm font-semibold text-amber-950">Time has elapsed. The workspace is locked. Keep this page open until the academy confirms your submission.</div>}
      <div className="grid items-start gap-5 lg:grid-cols-[290px_minmax(0,1fr)]">
        <aside className={cx('rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:sticky lg:top-5', !showTaskList && 'hidden lg:block')}><div className="flex items-center justify-between px-2 py-2"><h2 className="text-xs font-extrabold uppercase tracking-[.18em] text-slate-500">Examination navigator</h2><button type="button" className="lg:hidden" aria-label="Close task list" onClick={() => setShowTaskList(false)}><X size={18} /></button></div>
          <div className="mt-2 space-y-2">{exam.tasks.map((t, i) => <button type="button" key={t.task_id} onClick={() => { setIndex(i); setZoom(1); setShowTaskList(false); }} aria-current={index === i ? 'step' : undefined} className={cx('w-full rounded-xl border p-3 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600', index === i ? 'border-blue-400 bg-blue-50 shadow-sm' : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50')}><div className="flex items-center gap-3"><span className={cx('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black', index === i ? 'bg-blue-700 text-white' : reviewed[t.task_id] ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600')}>{reviewed[t.task_id] ? <CheckCircle2 size={18} /> : i + 1}</span><span className="min-w-0 flex-1"><span className="block text-sm font-bold text-slate-900">{t.title}</span><span className="mt-1 block text-[11px] font-medium text-slate-500">{reviewed[t.task_id] ? 'Reviewed' : inferProgress(t, states[t.task_id]) ? 'Work started' : 'Not started'} · 10 marks</span></span>{index === i && <ChevronRight size={15} className="text-blue-600" />}</div></button>)}</div>
          <div className="mt-4 rounded-xl bg-slate-50 p-4 text-xs leading-5 text-slate-600"><ShieldCheck size={18} className="mb-2 text-blue-700" />Your work is saved locally to this browser. Review all five tasks before submitting. Leaving this page does not stop the official exam timer.</div>
        </aside>
        <div className="min-w-0 space-y-4"><section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"><div className="flex flex-wrap items-center justify-between gap-2"><Pill className="border-blue-100 bg-blue-50 text-blue-700">Task {index + 1} of 5</Pill><span className="text-xs font-bold text-slate-500">Maximum 10 marks</span></div><h2 className="mt-4 text-xl font-black tracking-tight text-slate-950 sm:text-2xl">{active.title}</h2><p className="mt-2 max-w-4xl text-sm leading-7 text-slate-600">{active.instructions}</p>
          <div className="mt-5"><LabViewport task={active} value={states[active.task_id]} onChange={next => update(active.task_id, next)} readOnly={locked} zoom={zoom} setZoom={setZoom} immersive={immersive} setImmersive={setImmersive} /></div>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4"><label className="inline-flex cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700"><input type="checkbox" checked={Boolean(reviewed[active.task_id])} onChange={e => setReviewed(old => ({ ...old, [active.task_id]: e.target.checked }))} className="h-4 w-4 rounded border-slate-300 text-blue-700" />Mark this task as reviewed</label><span className="text-xs text-slate-500">Task marks are calculated from your actions</span></div></section>
          <div className="flex flex-wrap items-center justify-between gap-3"><button type="button" disabled={index === 0 || busy} onClick={() => { setIndex(i => Math.max(0, i - 1)); setZoom(1); }} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40"><ArrowLeft size={17} /> Previous</button><div className="flex flex-wrap gap-2"><button type="button" disabled={index === 4 || busy} onClick={() => { setIndex(i => Math.min(4, i + 1)); setZoom(1); }} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40">Next <ArrowRight size={17} /></button><button type="button" disabled={busy || timedOut || !attemptId} onClick={() => setConfirmOpen(true)} className="inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-blue-700/15 hover:bg-blue-800 disabled:opacity-40"><Send size={17} /> Submit examination</button></div></div>
        </div>
      </div>
    </div>
    {confirmOpen && <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm" onMouseDown={e => { if (e.target === e.currentTarget && !busy) setConfirmOpen(false); }}><section role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8"><div className="flex items-center justify-between"><div className="rounded-2xl bg-blue-50 p-3 text-blue-700"><Send size={22} /></div><button type="button" aria-label="Close confirmation" disabled={busy} onClick={() => setConfirmOpen(false)}><X size={20} /></button></div><h2 id="confirm-title" className="mt-5 text-2xl font-black text-slate-950">Submit your examination?</h2><p className="mt-3 text-sm leading-6 text-slate-600">You have started <strong>{progress} of 5</strong> practical tasks and reviewed <strong>{reviewedCount} of 5</strong>. Once the academy confirms submission, this attempt cannot be edited.</p><div className="mt-5 space-y-2 rounded-2xl bg-slate-50 p-4">{exam.tasks.map((t, i) => <div key={t.task_id} className="flex items-center justify-between gap-3 text-xs"><span className="truncate text-slate-700">{i + 1}. {t.title}</span><span className={cx('shrink-0 font-bold', inferProgress(t, states[t.task_id]) ? 'text-emerald-700' : 'text-amber-700')}>{inferProgress(t, states[t.task_id]) ? 'Started' : 'Not started'}</span></div>)}</div><div className="mt-6 flex justify-end gap-3"><button type="button" disabled={busy} onClick={() => setConfirmOpen(false)} className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700">Continue working</button><button type="button" disabled={busy} onClick={() => submit(false)} className="rounded-xl bg-blue-700 px-4 py-3 text-sm font-bold text-white disabled:opacity-40">Confirm submission</button></div></section></div>}
    {busy && <div role="status" className="fixed bottom-5 right-5 z-[95] flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-bold text-white shadow-2xl"><Loader2 size={18} className="animate-spin" /> Recording official examination…</div>}
  </main>;
}

export function Form1FirstTermPractical(props) { return <TermScreen {...props} term={1} />; }
export function Form1SecondTermPractical(props) { return <TermScreen {...props} term={2} />; }
export function Form1ThirdTermPractical(props) { return <TermScreen {...props} term={3} />; }
export function getForm1TermPractical(term) { return { 1: Form1FirstTermPractical, 2: Form1SecondTermPractical, 3: Form1ThirdTermPractical }[Number(term)] || null; }
export default TermScreen;
