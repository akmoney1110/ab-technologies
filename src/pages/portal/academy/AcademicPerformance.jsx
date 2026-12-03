import { API_BASE_URL } from "../../../config/site.js";
import ExaminationCenter from "./ExaminationCenter";
import { useEffect, useState } from 'react';
import { Award, BookOpenCheck, ClipboardCheck, GraduationCap, RefreshCw, Trophy, Clock3, CheckCircle2 } from 'lucide-react';

const API_URL = (API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '');
const panel = 'min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm dark:border-white/10 dark:bg-[#0b1728]';
const muted = 'text-sm text-slate-500 dark:text-slate-400';
const label = v => String(v || 'Pending').replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
const score = (v, max) => v == null || v === '' || !Number.isFinite(Number(v)) ? '—' : `${Number(v).toFixed(2)}${max ? ` / ${max}` : ''}`;
const date = v => v ? new Date(v).toLocaleString('en-NG') : '—';
function Metric({ icon: Icon, title, value, note }) {
    return <div className={panel}><Icon className="mb-3 text-[#98753B] dark:text-[#C4A265]" size={22} /><p className={muted}>{title}</p><p className="mt-2 text-2xl font-bold">{value}</p><p className="mt-2 text-xs text-slate-500">{note}</p></div>;
}
function Pill({ value }) {
    const good = ['GRADED', 'FINALIZED', 'PASSED', 'COMPLETED', 'UNLOCKED', 'EXAM_ELIGIBLE'].includes(value);
    const bad = ['FAILED', 'RESIT_REQUIRED', 'EXPIRED'].includes(value);
    return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${good ? 'bg-emerald-500/10 text-emerald-600' : bad ? 'bg-red-500/10 text-red-600' : 'bg-slate-500/10 text-slate-500'}`}>{label(value)}</span>;
}
export default function AcademicPerformance({ enrollmentId }) {
    const [history, setHistory] = useState([]);
    const [historyError, setHistoryError] = useState('');
    const [selection, setSelection] = useState(null);
    useEffect(() => {
        setSelection(null); setHistory([]); setHistoryError('');
        if (!enrollmentId) return;
        const controller = new AbortController();
        const token = localStorage.getItem('access_token') || localStorage.getItem('access');
        fetch(`${API_URL}/api/learning/student/academic-journey/`, { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal })
            .then(r => { if (!r.ok) throw new Error('Past Form records are unavailable.'); return r.json(); })
            .then(body => {
                const forms = Array.isArray(body) ? body : body.forms || body.academic_journey || [];
                if (!controller.signal.aborted) setHistory(forms.filter(f => {
                    const status = String(f.status || f.enrollment?.status || '').toUpperCase();
                    return ['COMPLETED', 'PASSED', 'GRADUATED', 'PROMOTED'].includes(status) && f.is_locked !== true && f.locked !== true && (f.enrollment_id ?? f.enrollment?.id) != null;
                }));
            }).catch(e => { if (!controller.signal.aborted) setHistoryError(e.message); });
        return () => controller.abort();
    }, [enrollmentId]);
    const options = [...new Map(history.map(f => [String(f.enrollment_id ?? f.enrollment?.id), f])).entries()].filter(([id]) => id !== String(enrollmentId));
    const selected = options.some(([id]) => id === selection) ? selection : enrollmentId;
    return <div className="space-y-4"><header className="rounded-2xl border-t-4 border-[#C4A265] bg-[#10254C] p-6 text-white sm:p-8"><p className="text-xs font-bold tracking-[.2em] text-[#E4CFA8]">FIRST TECH ACADEMY / ACADEMIC RECORDS</p><h2 className="mt-3 text-3xl font-semibold">Academic performance</h2><p className="mt-2 text-sm text-slate-200">Your results, achievement and academic history.</p><label className="mt-6 block text-xs font-semibold text-[#E4CFA8]" htmlFor="fta-form-record">Academic Form</label><select id="fta-form-record" value={String(selected ?? '')} onChange={e => setSelection(e.target.value)} className="mt-2 w-full max-w-md rounded-lg bg-white p-3 text-sm font-semibold text-[#10254C]"><option value={String(enrollmentId ?? '')}>Current Form</option>{options.map(([id, f]) => <option key={id} value={id}>{f.level_name || f.level?.name || (typeof f.level === 'string' ? f.level : f.name) || 'Past Form'} — Academic history</option>)}</select>{historyError && <p className="mt-2 text-xs text-slate-200">{historyError}</p>}</header><PerformanceRecord key={selected} enrollmentId={selected} historical={String(selected) !== String(enrollmentId)} /></div>;
}

function PerformanceRecord({ enrollmentId, historical }) {
    const [data, setData] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);
    const [refresh, setRefresh] = useState(0);
    const [term, setTerm] = useState('ALL');
    const [scope, setScope] = useState('ALL');
    const [now, setNow] = useState(Date.now());
    const [downloadError, setDownloadError] = useState('');
    const [downloading, setDownloading] = useState(null);
    const download = async d => {
        setDownloadError(''); setDownloading(`${d.kind}-${d.id}`);
        try {
            const token = (localStorage.getItem('access_token') || localStorage.getItem('access'));
            if (!token) throw new Error('Please sign in again.');
            const response = await fetch(`${API_URL}/api/learning/student/academic-documents/${d.kind.toLowerCase()}/${encodeURIComponent(d.id)}/download/`, { headers: { Authorization: `Bearer ${token}` } });
            if (!response.ok) throw new Error('Document is unavailable or access was denied.');
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a'); a.href = url; a.download = d.number + '.pdf'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch (e) { setDownloadError(e.message); } finally { setDownloading(null); }
    };
    useEffect(() => {
        if (!enrollmentId) { setData(null); setLoading(false); return; }
        const controller = new AbortController();
        const load = async () => {
            setLoading(true); setError('');
            try {
                const token = (localStorage.getItem('access_token') || localStorage.getItem('access'));
                if (!token) throw new Error('Please sign in again.');
                const response = await fetch(`${API_URL}/api/learning/student/enrollments/${encodeURIComponent(enrollmentId)}/academic-performance/`, { headers: { Authorization: `Bearer ${token}` }, signal: controller.signal });
                const body = await response.json().catch(() => ({}));
                if (!response.ok) throw new Error(body.detail || 'Academic records could not be loaded.');
                if (!controller.signal.aborted) { setData(body); setNow(Date.now()); }
            } catch (e) { if (!controller.signal.aborted) setError(e.message); }
            finally { if (!controller.signal.aborted) setLoading(false); }
        };
        load();
        return () => controller.abort();
    }, [enrollmentId, refresh]);
    useEffect(() => { const onFocus = () => setRefresh(v => v + 1); window.addEventListener('focus', onFocus); window.addEventListener('academy:assessment-completed', onFocus); return () => { window.removeEventListener('focus', onFocus); window.removeEventListener('academy:assessment-completed', onFocus); }; }, []);
    useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
    if (!enrollmentId) return null;
    if (loading && (!data || String(data.enrollment_id) !== String(enrollmentId))) return <section className={panel}><RefreshCw className="animate-spin text-[#98753B] dark:text-[#C4A265]" /><p className="mt-3">Loading academic records…</p></section>;
    if (error) return <section className={panel}><p role="alert" className="text-red-600">{error}</p><button className="mt-3 text-[#98753B] dark:text-[#C4A265] font-semibold" onClick={() => setRefresh(v => v + 1)}>Retry academic records</button></section>;
    if (!data || String(data.enrollment_id) !== String(enrollmentId)) return null;
    const { summary = {}, form = {}, terms = [], assessments = [], roadmap = [], documents = [] } = data;
    const remaining = Math.max(0, Math.ceil((new Date(form.next_resit_at).getTime() - now) / 1000));
    const countdown = form.next_resit_at && remaining > 0 ? `${Math.floor(remaining / 86400)}d ${Math.floor(remaining % 86400 / 3600)}h ${Math.floor(remaining % 3600 / 60)}m ${remaining % 60}s` : null;
    const rows = assessments.filter(a => a.scope !== "PRACTICAL" && a.assessment_type !== "PRACTICAL").filter(a => (term === 'ALL' || String(a.term_number) === term) && (scope === 'ALL' || a.scope === scope));
    return <section id="academic-performance" className="space-y-5" aria-label="Academic performance">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold tracking-widest text-[#98753B] dark:text-[#C4A265]">ACADEMIC RECORD</p><h2 className="mt-1 text-2xl font-bold">Marks, examinations & promotion</h2><p className={muted}>{data.programme} · {data.level?.name} · Normal assessments only</p></div><button disabled={loading} onClick={() => setRefresh(v => v + 1)} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold dark:border-white/10"><RefreshCw size={16} className={loading ? 'animate-spin' : ''} /> Refresh results</button></div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Metric icon={ClipboardCheck} title="Required assessments graded" value={`${summary.graded ?? "—"}/${summary.required ?? "—"}`} note="Includes term examinations, excludes labs" />
            <Metric icon={BookOpenCheck} title="Average lesson mark" value={score(summary.lesson_average, 10)} note="Graded, grade-counting normal assessments" />
            <Metric icon={GraduationCap} title="Terms finalized" value={`${summary.completed_terms ?? "—"}/${summary.required_terms ?? "—"}`} note="All required assessments must be graded" />
            <Metric icon={Trophy} title="Overall Form result" value={score(form.total, 100)} note={`Promotion threshold: ${form.passing_score ?? "—"}%`} />
        </div>
        <PerformanceCharts terms={terms} summary={summary} form={form} />
        <div className={panel}><h3 className="font-bold text-lg">Three-term results</h3><p className={muted}>Each term: continuous assessment /50 + examination /50.</p><div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm whitespace-nowrap"><thead className="text-xs text-slate-500"><tr>{['Term', 'CA /50', 'Exam /50', 'Total /100', 'Grade', 'Status'].map(x => <th key={x} className="p-3">{x}</th>)}</tr></thead><tbody>{[1, 2, 3].map(n => { const t = terms.find(x => Number(x.number) === n); return <tr key={n} className="border-t border-slate-100 dark:border-white/10"><td className="p-3 font-semibold">Term {n}</td><td className="p-3">{score(t?.ca)}</td><td className="p-3">{score(t?.exam)}</td><td className="p-3 font-semibold">{score(t?.total)}</td><td className="p-3">{t?.grade || '—'}</td><td className="p-3"><Pill value={t?.status || 'NOT_CONFIGURED'} />{t?.configuration_issues > 0 && <p className="mt-1 text-xs text-amber-600">Configuration pending</p>}</td></tr> })}</tbody></table></div><p className="mt-3 text-xs text-slate-500">Unfinalized CA is provisional. A dash means no official mark is available, not zero.</p></div>
        {!historical && <ExaminationCenter data={data} enrollmentId={enrollmentId} loading={loading} onRefresh={() => setRefresh(v => v + 1)} />}
        <div className={panel}><h3 className="text-lg font-bold">Overall examination history</h3>
            {(form.history || []).length > 0 && <div className="mt-5 overflow-x-auto"><h4 className="mb-2 font-semibold">Examination history</h4><table className="w-full whitespace-nowrap text-left text-sm"><thead><tr className="text-slate-500">{['Attempt', 'Exam /50', 'Overall /100', 'Grade', 'Outcome', 'Graded'].map(x => <th key={x} className="p-2">{x}</th>)}</tr></thead><tbody>{(form.history || []).map(h => <tr key={h.number} className="border-t border-slate-100 dark:border-white/10"><td className="p-2">{h.number}{h.is_resit ? ' · Resit' : ''}</td><td className="p-2">{score(h.exam)}</td><td className="p-2">{score(h.total)}</td><td className="p-2">{h.grade}</td><td className="p-2"><Pill value={h.outcome} /></td><td className="p-2">{date(h.graded_at)}</td></tr>)}</tbody></table></div>}</div>
        <div className={panel}><h3 className="text-lg font-bold">Assessment marks</h3><p className={muted}>Normal lesson assessments and term examinations. No practical lab marks.</p><div className="my-4 flex flex-wrap gap-3"><select aria-label="Filter term" value={term} onChange={e => setTerm(e.target.value)} className="rounded-lg border border-slate-200 bg-transparent p-2 text-sm dark:border-white/10 dark:bg-[#0b1728]"><option value="ALL">All terms</option>{[1, 2, 3].map(n => <option key={n} value={n}>Term {n}</option>)}</select><select aria-label="Filter assessment type" value={scope} onChange={e => setScope(e.target.value)} className="rounded-lg border border-slate-200 bg-transparent p-2 text-sm dark:border-white/10 dark:bg-[#0b1728]"><option value="ALL">All academic assessments</option><option value="LESSON">Lesson assessments</option><option value="TERM">Term examinations</option></select></div><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="text-xs text-slate-500">{['Assessment', 'Term', 'Official mark', 'Raw mark', 'Status'].map(x => <th key={x} className="p-3">{x}</th>)}</tr></thead><tbody>{rows.map(a => <tr key={a.id} className="border-t border-slate-100 dark:border-white/10"><td className="p-3 min-w-48"><p className="font-semibold">{a.title}</p><p className="text-xs text-slate-500">{a.subject} · {label(a.scope)}{!a.counts_towards_grade ? ' · Not counted' : ''}</p></td><td className="p-3">{a.term_number}</td><td className="p-3 whitespace-nowrap font-semibold">{score(a.attempt?.score, a.maximum)}</td><td className="p-3 whitespace-nowrap">{score(a.attempt?.raw_score, a.attempt?.raw_maximum)}</td><td className="p-3"><Pill value={a.status} /></td></tr>)}</tbody></table>{!rows.length && <p className="py-6 text-center text-sm text-slate-500">No assessments match these filters.</p>}</div></div>
        <div className="grid gap-5 lg:grid-cols-2"><div className={panel}><h3 className="text-lg font-bold">Academic progression</h3><div className="mt-4 space-y-3">{roadmap.filter(l => ['COMPLETED', 'PASSED', 'CURRENT', 'IN_PROGRESS', 'ACTIVE', 'PROMOTED'].includes(String(l.status).toUpperCase()) || (l.status !== 'LOCKED' && data.level?.id != null && String(l.id) === String(data.level.id))).map(l => <div key={l.id} className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 dark:bg-white/5"><div className="flex items-center gap-2"><GraduationCap size={17} className="text-[#98753B] dark:text-[#C4A265]" /><span className="font-semibold">{l.name}</span></div><Pill value={l.status} /></div>)}</div><p className="mt-4 text-xs text-slate-500">{form.programme_completed ? 'All Forms completed.' : form.promotion_unlocked ? 'Your promotion is recorded. Enrollment into the next Form must be authorized by the server.' : 'Pass your current Form to unlock the next one.'}</p></div><div className={panel}><h3 className="text-lg font-bold">Certificates & transcripts</h3><p className={muted}>Official issued records only.</p>{downloadError && <p role="alert" className="mt-2 text-sm text-red-600">{downloadError}</p>}<div className="mt-4 space-y-3">{documents.map(d => <div key={`${d.kind}-${d.id}`} className="rounded-xl bg-slate-50 p-3 dark:bg-white/5"><div className="flex gap-3"><Award className="shrink-0 text-[#98753B] dark:text-[#C4A265]" size={22} /><div className="min-w-0"><p className="font-semibold">{d.title}</p><p className="break-all text-xs text-slate-500">{d.number}</p><p className="mt-1 text-xs">Issued {date(d.issued_at)}</p><p className="mt-1 break-all text-xs">Verification: {d.verification_code}</p><p className="mt-1 text-xs text-slate-500">{d.file_ready ? <button disabled={downloading !== null} onClick={() => download(d)} className="font-semibold text-[#98753B] dark:text-[#C4A265]">{downloading === `${d.kind}-${d.id}` ? 'Downloading…' : 'Download document'}</button> : 'Document file not generated yet'}</p></div></div></div>)}{!documents.length && <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500 dark:bg-white/5">No official documents have been issued yet.</p>}</div></div></div>
    </section>;
}

const validMark = (v, max) => v != null && v !== '' && Number.isFinite(Number(v)) && Number(v) >= 0 && Number(v) <= max;
function PerformanceCharts({ terms, summary, form }) {
    const required = Number(summary.required), graded = Number(summary.graded);
    const hasProgress = summary.required != null && summary.graded != null && Number.isFinite(required) && Number.isFinite(graded) && required > 0 && graded >= 0 && graded <= required;
    const percent = hasProgress ? 100 * graded / required : 0;
    return <div className="grid gap-4 xl:grid-cols-[1.65fr_1fr]">
        <section className={panel}><p className="text-xs font-bold tracking-widest text-[#98753B] dark:text-[#C4A265]">RESULT ANALYTICS</p><h3 className="mt-2 text-xl font-semibold">Term performance</h3><p className={muted}>Reported totals out of 100 · provisional until finalized</p>
            <div className="mt-6 flex gap-3"><div className="flex h-48 flex-col justify-between text-[10px] text-slate-500">{[100, 75, 50, 25, 0].map(n => <span key={n}>{n}</span>)}</div><div className="relative flex h-48 flex-1 items-end justify-around gap-4 border-b border-slate-300 dark:border-white/20" style={{ backgroundImage: 'repeating-linear-gradient(to top, transparent 0, transparent calc(25% - 1px), rgba(148,163,184,.25) calc(25% - 1px), rgba(148,163,184,.25) 25%)' }}>{[1, 2, 3].map(n => { const t = terms.find(x => Number(x.number) === n); const ok = validMark(t?.total, 100); return <div key={n} className="relative flex h-full w-1/4 max-w-20 items-end justify-center" role="img" aria-label={`Term ${n}: ${ok ? score(t.total, 100) : 'Pending'}`}><div className="absolute -bottom-7 whitespace-nowrap text-xs text-slate-500">Term {n}</div>{ok ? <div className="relative w-full rounded-t-md bg-[#10254C] dark:bg-[#C4A265]" style={{ height: `${Number(t.total)}%` }}><span className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs font-bold tabular-nums">{Number(t.total).toFixed(1)}</span></div> : <span className="self-center text-xs text-slate-500">Pending</span>}</div> })}</div></div><div className="mt-12 border-t border-slate-100 pt-4 dark:border-white/10"><h4 className="text-sm font-semibold">Overall Form mark breakdown</h4><div className="mt-3 grid grid-cols-2 gap-4">{[['Continuous assessment', form.ca, '#10254C'], ['Overall examination', form.exam, '#C4A265']].map(([name, value, color]) => <div key={name}><p className="text-xs text-slate-500">{name}</p><p className="my-2 font-semibold">{score(value, 50)}</p><div className="h-2 rounded-full bg-slate-100 dark:bg-white/10"><div className="h-full rounded-full" style={{ width: `${validMark(value, 50) ? Number(value) * 2 : 0}%`, background: color }} /></div></div>)}</div></div></section>
        <section className={panel}><p className="text-xs font-bold tracking-widest text-[#98753B] dark:text-[#C4A265]">ASSESSMENT PROGRESS</p><h3 className="mt-2 text-xl font-semibold">Grading completion</h3><p className={muted}>Required academic assessments, not lesson completion</p><div role="img" aria-label={hasProgress ? `${graded} of ${required} graded` : 'No grading data'} className="mx-auto my-6 flex h-44 w-44 items-center justify-center rounded-full" style={{ background: `conic-gradient(#C4A265 ${percent}%, #E2E8F0 0)` }}><div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white dark:bg-[#0b1728]"><strong className="text-3xl tabular-nums">{hasProgress ? `${Math.round(percent)}%` : '—'}</strong><span className="text-xs text-slate-500">Graded</span></div></div><div className="space-y-3 text-sm"><div className="flex justify-between"><span>Graded assessments</span><strong>{hasProgress ? graded : '—'}</strong></div><div className="flex justify-between"><span>Awaiting completion or grading</span><strong>{hasProgress ? required - graded : '—'}</strong></div></div></section>
    </div>;
}

