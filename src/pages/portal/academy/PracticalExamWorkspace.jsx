/**
 * AB Tech Bridge Academy — official term practical examination workspace.
 * React 18+, Tailwind CSS, lucide-react.
 *
 * Required props:
 *   assessmentId: number
 *   apiRequest: async (url, options) => parsed JSON response
 *   renderTask: ({task, value, onChange, readOnly}) => ReactNode
 * Optional:
 *   enrollmentId, onExit, onSubmitted, apiPrefix (default '/academic')
 *
 * IMPORTANT: renderTask must provide the REAL interactive lab engine.
 * It must call onChange(nextSerializableTaskState) to persist work.
 * Never send expected answers, rubrics, or grader secrets to the browser.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, CheckCircle2, Circle, Clock3, Cloud,
  CloudOff, Loader2, LockKeyhole, ShieldCheck, AlertTriangle,
  Send, RotateCcw, BookOpen, PanelLeftClose, PanelLeftOpen,
} from 'lucide-react';

const parseTime = (value) => {
  if (!value) return null;
  const n = Date.parse(value);
  return Number.isFinite(n) ? n : null;
};
const timeLabel = (seconds) => {
  if (seconds == null) return 'No fixed timer';
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
    : `${m}:${String(sec).padStart(2, '0')}`;
};
const errorText = (error) => {
  if (typeof error?.detail === 'string') return error.detail;
  if (typeof error?.message === 'string') return error.message;
  return 'The request could not be completed. Please try again.';
};
const unwrap = (result) => result?.data && typeof result.data === 'object' ? result.data : result;
const readTaskValue = (workspace, taskId) => workspace?.[String(taskId)] ?? {};
// A review checkbox is not practical evidence. Never award an empty submission.
const hasTaskEvidence = (value) => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  return Object.entries(value).some(([key, item]) => {
    if (key.startsWith('__') || item == null || item === '') return false;
    if (Array.isArray(item)) return item.length > 0;
    if (typeof item === 'object') return Object.keys(item).length > 0;
    if (typeof item === 'boolean') return item === true;
    return true;
  });
};
const evidenceCount = (tasks, workspace) =>
  tasks.filter(task => hasTaskEvidence(readTaskValue(workspace, task.task_id))).length;
// A numeric server remaining_seconds is preferable to interpreting a timezone-ambiguous timestamp.
// Zero is a genuine server-reported expiry; never turn it into extra exam time.
const getClockDeadline = (data) => {
  const remaining = data?.attempt?.remaining_seconds ?? data?.remaining_seconds;
  if (remaining !== null && remaining !== undefined && remaining !== '') {
    const seconds = Number(remaining);
    if (Number.isFinite(seconds) && seconds >= 0) {
      return Date.now() + seconds * 1000;
    }
  }
  const raw = data?.attempt?.expires_at ?? data?.expires_at;
  // Do not interpret naive ISO timestamps as the student's local timezone.
  if (typeof raw !== 'string' || !/(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw.trim())) {
    return null;
  }
  const expiry = parseTime(raw);
  const serverTime = parseTime(data?.server_time);
  if (expiry === null || serverTime === null) return null;
  return Date.now() + Math.max(0, expiry - serverTime);
};

export default function PracticalExamWorkspace({
  assessmentId,
  initialExam = null,
  enrollmentId,
  apiRequest,
  renderTask,
  onExit,
  onSubmitted,
  apiPrefix = '/academic',
}) {
  const [exam, setExam] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [workspace, setWorkspace] = useState({});
  const [loadState, setLoadState] = useState('loading');
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [error, setError] = useState('');
  const [nowMs, setNowMs] = useState(Date.now());
  const [clockDeadlineMs, setClockDeadlineMs] = useState(null);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const completed = useMemo(() => Object.fromEntries(Object.entries(workspace).filter(([k, v]) => v && typeof v === "object" && v.__reviewed === true).map(([k]) => [k, true])), [workspace]);
  const workspaceRef = useRef({});
  const dirtyRef = useRef(false);
  const savingRef = useRef(false);
  const revisionRef = useRef(0);
  const mountedRef = useRef(true);
  const examRef = useRef(null);
  const timerRef = useRef(null);
  const timeoutInFlightRef = useRef(false);
  const [timeoutError, setTimeoutError] = useState('');

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const call = useCallback(async (url, options = {}) => {
    if (typeof apiRequest !== 'function') throw new Error('An API request function is required.');
    const result = unwrap(await apiRequest(url, options));
    if (!result || result.success === false) {
      throw new Error(typeof result?.detail === 'string' ? result.detail : 'The server rejected this request.');
    }
    return result;
  }, [apiRequest]);

  const startUrl = useMemo(() => {
    const query = enrollmentId ? `?enrollment_id=${encodeURIComponent(enrollmentId)}` : '';
    return `${apiPrefix}/assessments/${encodeURIComponent(assessmentId)}/start/${query}`;
  }, [apiPrefix, assessmentId, enrollmentId]);
  // If your existing start endpoint differs, change startUrl only.

  const load = useCallback(async () => {
    setLoadState('loading'); setError('');
    try {
      const data = initialExam || await call(startUrl, { method: 'POST' });
      if (data.mode !== 'PRACTICAL_EXAM') {
        throw new Error('This assessment did not return a practical examination.');
      }
      if (Array.isArray(data.tasks) && data.tasks.some(t => t.expected_outcome !== undefined || t.answer_key !== undefined || t.grading_rubric !== undefined)) {
        throw new Error('The server exposed private examination marking data. Contact the academy administrator.');
      }
      if (!data.attempt?.id || !Array.isArray(data.tasks)) {
        throw new Error('The examination response is incomplete.');
      }
      const initial = data.workspace_state && typeof data.workspace_state === 'object' && !Array.isArray(data.workspace_state)
        ? data.workspace_state : {};
      workspaceRef.current = initial;
      dirtyRef.current = false;
      revisionRef.current = 0;
      examRef.current = data;
      if (mountedRef.current) {
        setExam(data); setWorkspace(initial); setDirty(false); setSaveError('');
        setActiveId(data.tasks[0]?.task_id ?? null);
        setClockDeadlineMs(getClockDeadline(data));
        setSubmitted(['SUBMITTED', 'GRADED'].includes(String(data.attempt?.status || '').toUpperCase()));
        setSubmissionResult(data.attempt?.status === 'GRADED' ? { status: 'GRADED', score: data.attempt?.score, normalized_score: data.attempt?.normalized_score } : null);
        setLoadState('ready');
      }
    } catch (e) {
      if (mountedRef.current) { setError(errorText(e)); setLoadState('error'); }
    }
  }, [call, startUrl, initialExam]);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    timerRef.current = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timerRef.current);
  }, []);

  const attemptId = exam?.attempt?.id;
  const remainingSeconds = clockDeadlineMs == null ? null : Math.max(0, Math.ceil((clockDeadlineMs - nowMs) / 1000));
  const expired = remainingSeconds != null && remainingSeconds <= 0;
  const locked = submitted || submitting || expired || loadState !== 'ready';
  const tasks = exam?.tasks || [];
  const activeIndex = Math.max(0, tasks.findIndex(t => String(t.task_id) === String(activeId)));
  const activeTask = tasks[activeIndex];
  const totalMarks = tasks.reduce((sum, t) => sum + (Number(t.max_marks) || 0), 0);
  const completedCount = tasks.filter(t => completed[String(t.task_id)]).length;
  const answeredCount = evidenceCount(tasks, workspace);

  // Once time ends, submit the last server-saved evidence. A scheduled backend
  // command also finalizes attempts when this browser is closed/offline.
  useEffect(() => {
    if (!expired || submitted || loadState !== 'ready' || !attemptId || timeoutInFlightRef.current) return;
    timeoutInFlightRef.current = true;
    let alive = true;
    (async () => {
      try {
        const result = await call(`${apiPrefix}/practical-exams/${attemptId}/timeout/`, {
          method: 'POST', body: JSON.stringify({}),
        });
        if (!alive) return;
        dirtyRef.current = false;
        setDirty(false);
        setSubmitted(true);
        setTimeoutError('');
        onSubmitted?.(result);
      } catch (e) {
        if (alive) setTimeoutError(errorText(e));
      } finally {
        timeoutInFlightRef.current = false;
      }
    })();
    return () => { alive = false; };
  }, [expired, submitted, loadState, attemptId, apiPrefix, call, onSubmitted]);

  const updateTask = useCallback((taskId, nextValue) => {
    if (submitted || submitting || expired || loadState !== 'ready') return;
    // The engine supplies serializable state. Do not mutate previous state.
    const next = { ...workspaceRef.current, [String(taskId)]: nextValue };
    workspaceRef.current = next;
    dirtyRef.current = true;
    revisionRef.current += 1;
    setWorkspace(next);
    setDirty(true);
    setSaveError('');
  }, [expired, loadState, submitted, submitting]);

  const save = useCallback(async ({ silent = false } = {}) => {
    const current = examRef.current;
    if (!current?.attempt?.id || !dirtyRef.current || savingRef.current || submitted || submitting || expired) return true;
    savingRef.current = true;
    setSaving(true);
    const snapshot = workspaceRef.current;
    const revision = revisionRef.current;
    try {
      await call(`${apiPrefix}/practical-exams/${current.attempt.id}/workspace/`, {
        method: 'PUT', body: JSON.stringify({ workspace_state: snapshot }),
      });
      if (revisionRef.current === revision) {
        dirtyRef.current = false;
        if (mountedRef.current) setDirty(false);
      }
      if (mountedRef.current) setSaveError('');
      return true;
    } catch (e) {
      if (mountedRef.current) setSaveError(errorText(e));
      if (!silent && mountedRef.current) setError(errorText(e));
      return false;
    } finally {
      savingRef.current = false;
      if (mountedRef.current) setSaving(false);
    }
  }, [apiPrefix, call, expired, submitted, submitting]);

  // Debounced autosave after changes; also periodically retries while dirty.
  useEffect(() => {
    if (!dirty || submitted || expired || loadState !== 'ready') return;
    const handle = setTimeout(() => { void save({ silent: true }); }, 1500);
    return () => clearTimeout(handle);
  }, [workspace, dirty, submitted, expired, loadState, save]);
  useEffect(() => {
    if (loadState !== 'ready') return;
    const interval = setInterval(() => { if (dirtyRef.current) void save({ silent: true }); }, 15000);
    return () => clearInterval(interval);
  }, [loadState, save]);
  useEffect(() => {
    const handler = (e) => {
      if (dirtyRef.current && !submitted) { e.preventDefault(); e.returnValue = ''; }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [submitted]);

  const exit = useCallback(async () => {
    if (dirtyRef.current && !expired) {
      const ok = await save();
      if (!ok || dirtyRef.current) return;
    }
    onExit?.();
  }, [expired, onExit, save]);

  const submit = useCallback(async () => {
    if (!exam?.attempt?.id || submitted || submitting || expired || savingRef.current) return;
    // Prevent accidental official zero caused by a disconnected engine or empty state.
    if (evidenceCount(exam.tasks || [], workspaceRef.current) === 0) {
      setError('No practical answers have been recorded. Complete an interactive activity before submitting. Review checkboxes do not count as answers.');
      setConfirmSubmit(false);
      return;
    }
    setSubmitting(true); setError('');
    try {
      // Submit latest complete workspace atomically; no separate save race.
      const result = await call(`${apiPrefix}/practical-exams/${exam.attempt.id}/submit/`, {
        method: 'POST', body: JSON.stringify({ workspace_state: workspaceRef.current }),
      });
      const status = String(result?.status || '').toUpperCase();
      if (!['SUBMITTED', 'GRADED'].includes(status)) {
        throw new Error('The server did not confirm submission. Your work remains in this tab.');
      }
      dirtyRef.current = false;
      setDirty(false);
      setSubmissionResult(result);
      setSubmitted(true);
      setConfirmSubmit(false);
      onSubmitted?.(result);
    } catch (e) {
      setError(errorText(e));
    } finally {
      if (mountedRef.current) setSubmitting(false);
    }
  }, [apiPrefix, call, exam, expired, onSubmitted, submitted, submitting]);

  if (loadState === 'loading') return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center gap-4 bg-slate-950 text-white">
      <Loader2 className="h-9 w-9 animate-spin text-cyan-400" />
      <p className="text-sm text-slate-300">Preparing your secure practical examination…</p>
    </div>
  );
  if (loadState === 'error') return (
    <div className="min-h-[65vh] flex items-center justify-center bg-slate-950 p-6 text-white">
      <div className="w-full max-w-md rounded-2xl border border-rose-500/30 bg-slate-900 p-7 text-center">
        <AlertTriangle className="mx-auto mb-3 text-rose-400" size={32} />
        <h2 className="text-xl font-semibold">Unable to open examination</h2>
        <p className="my-4 text-sm text-slate-300">{error}</p>
        <button onClick={load} className="rounded-xl bg-cyan-500 px-5 py-2.5 font-semibold text-slate-950">Try again</button>
      </div>
    </div>
  );
  if (submitted) return (
    <div className="min-h-[65vh] flex items-center justify-center bg-slate-950 p-6 text-white">
      <div className="w-full max-w-xl rounded-3xl border border-emerald-500/30 bg-slate-900 p-10 text-center shadow-2xl">
        <CheckCircle2 size={52} className="mx-auto mb-5 text-emerald-400" />
        <h2 className="text-2xl font-bold">{submissionResult?.status === 'GRADED' ? 'Examination graded' : 'Examination submitted'}</h2>
        <p className="mt-3 text-slate-300">{submissionResult?.status === 'GRADED' ? 'Your submission has been graded by the server. Your workspace is locked.' : 'Your practical work has been submitted and is awaiting official grading. Your workspace is locked.'}</p>
        {submissionResult?.status === 'GRADED' && submissionResult?.score != null && (
          <p className="mt-4 text-2xl font-bold text-cyan-300">{submissionResult.score} / {submissionResult.total_marks || '50.00'} marks</p>
        )}
        <p className="mt-5 text-xs text-slate-400">Attempt #{attemptId}</p>
        {onExit && <button onClick={onExit} className="mt-6 rounded-xl bg-cyan-500 px-6 py-3 font-semibold text-slate-950">Return to dashboard</button>}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-[85vh] flex-col bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/95 px-4 py-3 backdrop-blur-xl md:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <button onClick={() => void exit()} className="rounded-lg p-2 hover:bg-white/10" aria-label="Exit examination"><ArrowLeft size={19} /></button>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300"><ShieldCheck size={22} /></div>
            <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-400">Official practical examination</p>
              <h1 className="truncate text-base font-bold md:text-lg">{exam.assessment?.title || 'Term examination'}</h1></div>
          </div>
          <div className="flex items-center gap-3">
            <div className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold ${remainingSeconds != null && remainingSeconds < 300 ? 'border-rose-500/50 bg-rose-500/10 text-rose-300' : 'border-white/10 bg-white/5'}`}>
              <Clock3 size={16} /><span className="tabular-nums">{timeLabel(remainingSeconds)}</span>
            </div>
            <div className="hidden items-center gap-1.5 text-xs text-slate-400 sm:flex">
              {saving ? <Loader2 size={15} className="animate-spin" /> : saveError ? <CloudOff size={15} className="text-rose-400" /> : <Cloud size={15} className="text-emerald-400" />}
              {saving ? 'Saving…' : saveError ? 'Save failed' : dirty ? 'Unsaved' : 'Saved'}
            </div>
            <button disabled={locked} onClick={() => setConfirmSubmit(true)} className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-bold text-slate-950 disabled:cursor-not-allowed disabled:opacity-40"><Send size={15} /> Submit</button>
          </div>
        </div>
      </header>
      {expired && <div className="border-b border-rose-500/30 bg-rose-500/10 px-5 py-3 text-sm text-rose-200">Time is up. Your last saved work is being automatically submitted for grading. {timeoutError ? `Submission is pending: ${timeoutError}` : ""}</div>}
      {saveError && <div className="border-b border-amber-500/20 bg-amber-500/10 px-5 py-2 text-sm text-amber-200">Autosave failed: {saveError}. Your work is still in this tab. Retry saving before leaving.</div>}
      {error && <div className="flex items-center justify-between border-b border-rose-500/30 bg-rose-500/10 px-5 py-2 text-sm text-rose-200"><span>{error}</span><button onClick={() => setError('')} aria-label="Dismiss error">×</button></div>}
      <div className="flex min-h-0 flex-1">
        {sidebarOpen && <aside className="w-72 shrink-0 border-r border-white/10 bg-slate-900/70 p-4 max-md:absolute max-md:bottom-0 max-md:top-[70px] max-md:z-10 max-md:shadow-2xl">
          <div className="mb-4 flex items-center justify-between"><h2 className="text-sm font-semibold">Examination tasks</h2><span className="text-xs text-slate-400">{tasks.length} tasks</span></div>
          <div className="mb-5 rounded-xl border border-white/10 bg-slate-950/60 p-4">
            <div className="mb-2 flex items-center justify-between text-xs text-slate-300"><span>Marked complete</span><span>{completedCount}/{tasks.length}</span></div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-cyan-400 transition-all" style={{ width: `${tasks.length ? completedCount / tasks.length * 100 : 0}%` }} /></div>
            <p className="mt-3 text-xs text-slate-400">Activities with recorded evidence: {answeredCount}/{tasks.length}</p><p className="mt-1 text-xs text-slate-400">Total possible marks: {totalMarks}</p>
          </div>
          <nav className="space-y-2" aria-label="Examination tasks">
            {tasks.map((task, index) => {
              const selected = String(task.task_id) === String(activeId);
              const done = !!completed[String(task.task_id)];
              return <button key={task.task_id} onClick={() => { setActiveId(task.task_id); setSidebarOpen(window.innerWidth >= 768); }}
                className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition ${selected ? 'border-cyan-400/50 bg-cyan-400/10' : 'border-transparent hover:border-white/10 hover:bg-white/5'}`}>
                {done ? <CheckCircle2 size={19} className="mt-0.5 shrink-0 text-emerald-400" /> : <Circle size={19} className={`mt-0.5 shrink-0 ${selected ? 'text-cyan-400' : 'text-slate-500'}`} />}
                <span className="min-w-0 flex-1"><span className="block text-[10px] uppercase tracking-wide text-slate-400">Task {index + 1} · {task.max_marks} marks</span><span className="mt-1 block text-sm font-medium">{task.title}</span></span>
              </button>;
            })}
          </nav>
        </aside>}
        <main className="flex min-w-0 flex-1 flex-col p-4 md:p-6">
          <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5">
            <div className="flex items-center justify-between gap-3"><button onClick={() => setSidebarOpen(v => !v)} className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300 hover:bg-white/5">{sidebarOpen ? <PanelLeftClose size={17} /> : <PanelLeftOpen size={17} />} Tasks</button>
              <div className="flex items-center gap-2 text-xs text-slate-400"><LockKeyhole size={14} /> Attempt #{attemptId} · Form cycle #{exam.attempt?.form_cycle_id}</div></div>
            {activeTask ? <>
              <div className="rounded-2xl border border-white/10 bg-slate-900 p-5 md:p-6">
                <div className="mb-3 flex flex-wrap items-center gap-3"><span className="rounded-lg bg-cyan-400/10 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-cyan-300">Task {activeIndex + 1} of {tasks.length}</span><span className="text-xs text-slate-400">{activeTask.max_marks} marks</span><span className="text-xs text-slate-500">{activeTask.engine}</span></div>
                <h2 className="text-xl font-bold md:text-2xl">{activeTask.title}</h2>
                <div className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-slate-300"><BookOpen size={18} className="mt-0.5 shrink-0 text-cyan-400" /><p className="whitespace-pre-wrap">{activeTask.instructions}</p></div>
              </div>
              <div className="min-h-[380px] flex-1 overflow-hidden rounded-2xl border border-white/10 bg-slate-900">
                {typeof renderTask === 'function' ? renderTask({
                  task: activeTask,
                  value: readTaskValue(workspace, activeTask.task_id),
                  onChange: (nextValue) => updateTask(activeTask.task_id, nextValue),
                  readOnly: locked,
                }) : <div className="flex min-h-[380px] flex-col items-center justify-center gap-3 p-8 text-center text-slate-400"><AlertTriangle size={30} className="text-amber-400" /><p className="max-w-lg">The {activeTask.engine} laboratory renderer is not connected. Install the appropriate interactive engine before publishing this examination.</p></div>}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/60 p-3">
                <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={!!completed[String(activeTask.task_id)]} disabled={locked} onChange={(e) => updateTask(activeTask.task_id, { ...readTaskValue(workspaceRef.current, activeTask.task_id), __reviewed: e.target.checked })} className="h-4 w-4 accent-cyan-400" /> Mark task as reviewed <span className="text-xs text-slate-500">(personal checklist only)</span></label>
                <div className="flex items-center gap-2"><button onClick={() => void save()} disabled={!dirty || saving || locked} className="rounded-lg border border-white/15 px-4 py-2 text-sm font-semibold disabled:opacity-40">{saving ? 'Saving…' : 'Save work'}</button>
                  <button onClick={() => setActiveId(tasks[Math.max(0, activeIndex - 1)].task_id)} disabled={activeIndex === 0} className="rounded-lg border border-white/15 p-2 disabled:opacity-30" aria-label="Previous task"><ArrowLeft size={18} /></button>
                  <button onClick={() => setActiveId(tasks[Math.min(tasks.length - 1, activeIndex + 1)].task_id)} disabled={activeIndex === tasks.length - 1} className="rounded-lg border border-white/15 p-2 disabled:opacity-30" aria-label="Next task"><ArrowRight size={18} /></button></div>
              </div>
            </> : <div className="rounded-2xl border border-white/10 bg-slate-900 p-8">No tasks have been assigned to this examination.</div>}
          </div>
        </main>
      </div>
      {confirmSubmit && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true" aria-labelledby="practical-submit-title">
        <div className="w-full max-w-md rounded-2xl border border-white/15 bg-slate-900 p-6 shadow-2xl">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/10 text-amber-300"><AlertTriangle size={25} /></div>
          <h2 id="practical-submit-title" className="text-xl font-bold">Submit practical examination?</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">Your recorded practical answers will be sent to the server. After submission you cannot edit this attempt. The server may grade automatically or queue it for review.</p>
          <p className="mt-3 text-xs text-slate-400">Recorded evidence: {answeredCount} of {tasks.length} tasks. Reviewed checklist: {completedCount}. The checklist does not determine your score.</p>
          <div className="mt-6 flex justify-end gap-3"><button disabled={submitting} onClick={() => setConfirmSubmit(false)} className="rounded-xl border border-white/15 px-4 py-2.5 text-sm font-semibold">Continue working</button>
            <button disabled={submitting || expired || saving} onClick={() => void submit()} className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-2.5 text-sm font-bold text-slate-950 disabled:opacity-40">{submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} Confirm submission</button></div>
        </div>
      </div>}
    </div>
  );
}
