import SpecializationNotice from "./SpecializationNotice";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowRight, BookOpen, CheckCircle2, ClipboardCheck, Clock3,
    GraduationCap, Lock, RefreshCw, AlertCircle, FlaskConical,
    MonitorPlay, ShieldCheck,
} from "lucide-react";
import { academyRequest, assessmentPath, performancePath } from "./academyAssessmentApi";

const panel = "rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#0b1728]";
const muted = "text-sm leading-6 text-slate-500 dark:text-slate-400";
const primary = "inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 disabled:cursor-not-allowed disabled:opacity-40";
const secondary = "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 disabled:opacity-40 dark:border-white/10 dark:hover:bg-white/5";
const fmt = (value, maximum) => value == null ? "—" : `${value} / ${maximum}`;
const label = value => String(value || "LOCKED").replaceAll("_", " ").toLowerCase();
const isPractical = action => action?.delivery_mode === "PRACTICAL_EXAM" || action?.mode === "PRACTICAL_EXAM" || action?.is_practical === true || action?.exam_format === "PRACTICAL";
const isFinished = action => ["COMPLETED", "GRADED"].includes(action?.status);
const isPending = action => ["AWAITING_GRADING", "SUBMITTED"].includes(action?.status);
const canOpen = action => Boolean(action?.id && (action?.eligible || action?.can_start || action?.can_resume || isFinished(action) || isPending(action)));
const getActionLabel = action => isFinished(action) ? "View recorded result" : isPending(action) ? "View submission" : action?.can_resume ? "Resume examination" : action?.eligible || action?.can_start ? "Start examination" : "Unavailable";

function ExamCard({ title, action, result, onOpen, busy, children }) {
    const ready = canOpen(action);
    const practical = isPractical(action);
    const complete = isFinished(action);
    const pending = isPending(action);
    const Icon = complete ? CheckCircle2 : practical ? FlaskConical : ClipboardCheck;
    return (
        <article className={`${panel} flex h-full flex-col gap-4`}>
            <div className="flex items-start justify-between gap-3">
                <div className="rounded-2xl bg-blue-500/10 p-3 text-blue-600 dark:text-blue-300"><Icon size={23} aria-hidden="true" /></div>
                <div className="flex flex-wrap justify-end gap-2">
                    {practical && <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-300">Interactive practical</span>}
                    <span className="rounded-full bg-slate-500/10 px-3 py-1 text-xs font-bold capitalize">{label(action?.status)}</span>
                </div>
            </div>
            <div>
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{action?.title || title}</h3>
                <p className={`${muted} mt-1`}>{action?.detail || "Examination details will appear when configured."}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-slate-500/5 p-3"><p className={muted}>Official marks</p><strong>{action?.maximum_marks ?? 50}</strong></div>
                <div className="rounded-xl bg-slate-500/5 p-3"><p className={muted}>Duration</p><strong>{action?.time_limit_minutes ? `${action.time_limit_minutes} min` : "Not specified"}</strong></div>
            </div>
            {result != null && <p className="font-bold text-emerald-600 dark:text-emerald-400">Official result: {result}</p>}
            {practical && <p className="flex items-start gap-2 text-xs leading-5 text-indigo-700 dark:text-indigo-300"><MonitorPlay size={15} className="mt-0.5 shrink-0" /> Practical tasks are based on this term’s lessons. Progress is saved by the examination workspace.</p>}
            {children}
            <button type="button" className={`${primary} mt-auto`} disabled={!ready || busy} onClick={() => onOpen(action.id)}>
                {complete ? <CheckCircle2 size={17} /> : pending ? <ShieldCheck size={17} /> : ready ? <ArrowRight size={17} /> : <Lock size={17} />}
                {getActionLabel(action)}
            </button>
        </article>
    );
}

export default function ExaminationCenter({ data, enrollmentId, loading = false, onRefresh }) {
    const navigate = useNavigate();
    const id = enrollmentId || data?.enrollment_id;
    const [now, setNow] = useState(() => Date.now());
    const [revision, setRevision] = useState(0);
    const [live, setLive] = useState(null);
    const [liveLoading, setLiveLoading] = useState(false);
    const [liveError, setLiveError] = useState("");

    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(timer);
    }, []);
    useEffect(() => {
        const refresh = () => setRevision(value => value + 1);
        window.addEventListener("focus", refresh);
        window.addEventListener("academy:assessment-completed", refresh);
        return () => {
            window.removeEventListener("focus", refresh);
            window.removeEventListener("academy:assessment-completed", refresh);
        };
    }, []);
    useEffect(() => {
        if (!id) { setLive(null); return; }
        const controller = new AbortController();
        setLive(null);
        setLiveError("");
        setLiveLoading(true);
        academyRequest(`/student/enrollments/${encodeURIComponent(id)}/term-examinations/`, { signal: controller.signal })
            .then(body => {
                if (!controller.signal.aborted) setLive({ id: String(id), rows: Array.isArray(body?.examinations) ? body.examinations : [] });
            })
            .catch(error => {
                if (!controller.signal.aborted) setLiveError(error?.message || "Unable to refresh eligibility.");
            })
            .finally(() => { if (!controller.signal.aborted) setLiveLoading(false); });
        return () => controller.abort();
    }, [id, revision]);

    const open = useCallback(assessmentId => {
        if (assessmentId != null) navigate(assessmentPath(assessmentId));
    }, [navigate]);
    const refresh = useCallback(() => {
        setRevision(value => value + 1);
        onRefresh?.();
    }, [onRefresh]);
    const terms = useMemo(() => Array.isArray(data?.terms) ? data.terms : [], [data?.terms]);
    if (!data) return null;
    const form = data.form || {};
    const summary = data.summary || {};
    const midterms = (data.assessments || []).filter(item => item.scope === "LESSON" && item.assessment_type === "MID_TERM");
    const count = Math.max(0, Math.min(3, Number(summary.completed_terms) || 0));
    const requiredTerms = Number(summary.required_terms) > 0 ? Number(summary.required_terms) : 3;
    const remaining = form.next_resit_at ? Math.max(0, Math.ceil((Date.parse(form.next_resit_at) - now) / 1000) || 0) : 0;

    return (
        <section id="examination-center" className="space-y-6 text-slate-900 dark:text-white">
            <header className="flex flex-wrap items-center justify-between gap-3">
                <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400">Academic evaluation</p><h2 className="mt-1 text-2xl font-black sm:text-3xl">Examination Center</h2><p className={`${muted} mt-1`}>Midterms, end-of-term examinations and overall Form evaluation.</p></div>
                <button type="button" disabled={loading || liveLoading} onClick={refresh} className={secondary}><RefreshCw size={16} className={loading || liveLoading ? "animate-spin" : ""} /> Refresh</button>
            </header>
            <div className="grid gap-3 sm:grid-cols-3">
                {[["Finalized terms", `${count}/${requiredTerms}`], ["Term examination maximum", "50 marks"], ["Overall Form pass threshold", "40/100"]].map(([heading, value]) => <div key={heading} className={panel}><p className={muted}>{heading}</p><strong className="mt-2 block text-xl font-black">{value}</strong></div>)}
            </div>
            <div className={panel}>
                <h3 className="flex items-center gap-2 font-bold"><BookOpen size={19} /> Midterm tests</h3>
                <p className={`${muted} mt-1`}>Lesson-level academic assessments remain separate from end-of-term practical examinations.</p>
                {midterms.length ? <div className="mt-4 grid gap-4 md:grid-cols-2">{midterms.map(item => {
                    const action = item.status === "GRADED" ? { ...item.action, id: item.id, status: "COMPLETED", eligible: false, can_resume: false, detail: "Your official score is recorded." } : item.action;
                    return <ExamCard key={item.id} title={item.title} action={action} result={item.attempt?.score == null ? null : fmt(item.attempt.score, 10)} onOpen={open} busy={loading}><p className={muted}>Term {item.term_number} · {item.subject}</p></ExamCard>;
                })}</div> : <p className={`${muted} mt-3`}>No required midterm tests configured.</p>}
            </div>
            {liveError && <p role="alert" className="flex items-start gap-2 text-sm text-amber-700 dark:text-amber-300"><AlertCircle size={17} className="shrink-0" /> Live term eligibility unavailable: {liveError}. Showing the last dashboard records.</p>}
            <div className="grid gap-4 xl:grid-cols-3">{[1, 2, 3].map(number => {
                const term = terms.find(item => Number(item.number) === number);
                const gate = live?.id === String(id) ? live.rows.find(item => Number(item.term_number) === number) : null;
                const action = gate ? {
                    ...term?.examination,
                    id: gate.examination_id ?? term?.examination?.id,
                    title: gate.examination_title ?? term?.examination?.title,
                    status: gate.status ?? term?.examination?.status,
                    eligible: gate.can_start === true,
                    can_start: gate.can_start === true,
                    can_resume: gate.can_resume === true,
                    detail: gate.detail ?? term?.examination?.detail,
                    // Only display practical mode when explicitly supplied by the backend.
                    delivery_mode: gate.delivery_mode ?? term?.examination?.delivery_mode,
                    mode: gate.mode ?? term?.examination?.mode,
                    is_practical: gate.is_practical ?? term?.examination?.is_practical,
                    exam_format: gate.exam_format ?? term?.examination?.exam_format,
                    maximum_marks: gate.maximum_marks ?? term?.examination?.maximum_marks,
                    time_limit_minutes: gate.time_limit_minutes ?? term?.examination?.time_limit_minutes,
                } : term?.examination;
                return <ExamCard key={number} title={`Term ${number} Examination`} action={action} result={term?.exam == null ? null : fmt(term.exam, 50)} onOpen={open} busy={loading}>
                    <p className={muted}>Term result: {fmt(term?.total, 100)}</p>
                    <p className={muted}>{gate ? `Required lesson assessments graded: ${gate.graded_assessments ?? 0}/${gate.required_assessments ?? 0}` : `Required academic assessments graded: ${term?.graded ?? 0}/${term?.required ?? 0} (includes examination).`}</p>
                    {gate?.outstanding_assessments?.length > 0 && <p className={muted}>Outstanding: {gate.outstanding_assessments.map(item => item.title).join(", ")}</p>}
                </ExamCard>;
            })}</div>
            <SpecializationNotice compact />
            <div className="rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-blue-950 p-6 text-white shadow-lg sm:p-8">
                <GraduationCap size={32} aria-hidden="true" />
                <h3 className="mt-3 text-2xl font-black">Overall Form Examination</h3>
                <p className="mt-2 text-sm leading-6 text-slate-300">Your three-term performance contributes Form CA /50; the overall Form examination contributes /50. Promotion requires at least 40/100 overall. Completing all three terms establishes examination eligibility, regardless of individual term passes.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">{[["Form CA", form.ca, 50], ["Examination", form.exam, 50], ["Overall result", form.total, 100]].map(([name, value, max]) => <div key={name} className="rounded-2xl border border-white/10 bg-white/10 p-4"><p className="text-xs text-slate-300">{name}</p><strong className="mt-2 block text-xl">{fmt(value, max)}</strong></div>)}</div>
                <p className="mt-4 text-sm">Finalized terms: {count}/{requiredTerms}</p>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label="Finalized terms" aria-valuemin={0} aria-valuemax={requiredTerms} aria-valuenow={count}><div className="h-full rounded-full bg-indigo-400 transition-all" style={{ width: `${Math.min(100, count / requiredTerms * 100)}%` }} /></div>
                {form.passed ? <p className="mt-4 font-bold text-emerald-300">{form.programme_completed ? "Programme completed" : form.promotion_unlocked ? form.next_level?.name ? `Promotion unlocked: ${form.next_level.name}` : "Form passed — check specialization eligibility" : "Form passed"}</p> : remaining > 0 ? <p className="mt-4 flex items-center gap-2 text-amber-300"><Clock3 size={16} /> Form restart availability: {Math.floor(remaining / 86400)}d {Math.floor(remaining % 86400 / 3600)}h {Math.floor(remaining % 3600 / 60)}m {remaining % 60}s</p> : null}
                <p className="mt-3 text-sm text-slate-300">{form.examination?.detail || "Complete all three terms."}</p>
                {!form.passed && <button type="button" className={`${primary} mt-4`} disabled={loading || !form.examination?.id || !(form.examination.eligible || form.examination.can_resume) || remaining > 0} onClick={() => open(form.examination.id)}>{form.examination?.can_resume ? "Resume overall examination" : "Open overall examination"} <ArrowRight size={17} /></button>}
            </div>
        </section>
    );
}

export function StudentExaminationsPage() {
    const navigate = useNavigate();
    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [refresh, setRefresh] = useState(0);
    useEffect(() => {
        const controller = new AbortController();
        (async () => {
            setLoading(true);
            setError("");
            try {
                const enrollment = await academyRequest("/student/my-enrollment/", { signal: controller.signal });
                const id = enrollment.enrollment?.id || enrollment.enrollment_id;
                if (!id) throw new Error("No academic enrollment found.");
                const result = await academyRequest(performancePath(id), { signal: controller.signal });
                if (!controller.signal.aborted) setData(result);
            } catch (cause) {
                if (!controller.signal.aborted) setError(cause?.message || "Unable to load examinations.");
            } finally {
                if (!controller.signal.aborted) setLoading(false);
            }
        })();
        return () => controller.abort();
    }, [refresh]);
    return <main className="mx-auto max-w-7xl space-y-5 p-4 sm:p-6">
        <button type="button" className="text-sm font-bold text-blue-600 hover:underline dark:text-blue-400" onClick={() => navigate("/portal/academy")}>← Academy dashboard</button>
        {error && <div role="alert" className={panel}><p>{error}</p><button type="button" className={`${secondary} mt-3`} onClick={() => setRefresh(value => value + 1)}>Retry</button></div>}
        {loading && !data && <p className={muted}>Loading examinations…</p>}
        {data && <ExaminationCenter data={data} loading={loading} onRefresh={() => setRefresh(value => value + 1)} />}
    </main>;
}
