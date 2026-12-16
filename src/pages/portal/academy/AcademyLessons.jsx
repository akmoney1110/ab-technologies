import { API_BASE_URL } from "../../../config/site.js";
// PROMOTION_LESSONS_V2
// FTA_LESSONS_PREMIUM_V1
import PendingPromotionCard from "./PendingPromotionCard";
import SpecializationNotice from "./SpecializationNotice";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft, ArrowRight, BookMarked, BookOpen, BookOpenCheck, CalendarDays,
    Check, CheckCircle2, ChevronDown, ChevronRight, Circle, Clock3, FileText,
    FilterX, FlaskConical, FolderOpen, GraduationCap, Layers3, LockKeyhole,
    PlayCircle, RefreshCw, Search, ShieldCheck, Sparkles, Target, X,
    AlertCircle, Compass, LayoutGrid, List, RotateCcw
} from "lucide-react";

/**
 * FIRST TECH ACADEMY — STUDENT LESSONS
 * Programme -> Form -> Term -> Subject -> Module -> Lesson
 *
 * Backend contract:
 * GET /api/learning/student/my-enrollment/
 * {
 *   enrollment: { id, programme, level },
 *   current_term: { id, name, term_number },
 *   terms: [{ id, name, term_number, is_unlocked, is_completed, is_current }],
 *   curriculum: [{ id, name, term_id | term: {id}, modules: [
 *     {id, title, lessons:[{id,title,progress,...}]}
 *   ]}]
 * }
 *
 * IMPORTANT: If subjects lack a term association, this page does NOT guess
 * or silently show them under Term 1. Correct the enrollment serializer.
 * Term completion is read from official term results, never lesson percentages.
 */

const API_URL = (API_BASE_URL || "http://127.0.0.1:8000").replace(/\/$/, "");
const ENDPOINT = `${API_URL}/api/learning/student/my-enrollment/`;
const JOURNEY_ENDPOINT = `${API_URL}/api/learning/student/academic-journey/`;
const EMPTY_OBJECT = Object.freeze({});
const EMPTY_ARRAY = Object.freeze([]);
const cx = (...parts) => parts.filter(Boolean).join(" ");
const same = (a, b) => a != null && b != null && String(a) === String(b);
const array = (v) => Array.isArray(v) ? v : [];
const key = (v) => String(v ?? "");
const number = (v) => Number.isFinite(Number(v)) ? Number(v) : 0;
const clamp = (v) => Math.max(0, Math.min(100, number(v)));
const termOrdinal = (n) => ({ 1: "First Term", 2: "Second Term", 3: "Third Term" })[Number(n)] || `Term ${n}`;
const fmtDuration = (v) => !number(v) ? "Self-paced" : number(v) < 60 ? `${number(v)} min` : `${Math.floor(number(v) / 60)} hr${number(v) % 60 ? ` ${number(v) % 60} min` : ""}`;
const formatLabel = (v) => String(v || "Not started").replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase());

const lessonAvailable = lesson => lesson?.is_published === true && lesson?.is_available === true && lesson?.is_locked !== true;

function lessonStatus(lesson) {
    if (!lessonAvailable(lesson)) return "coming_soon";
    if (lesson?.progress?.completed || lesson?.progress?.is_completed) return "completed";
    if (lesson?.progress?.started || lesson?.progress?.started_at || number(lesson?.progress?.progress_percentage) > 0) return "in_progress";
    return "not_started";
}
function stats(lessons) {
    const total = lessons.length;
    const available = lessons.filter(lessonAvailable);
    const completed = available.filter(l => lessonStatus(l) === "completed").length;
    const inProgress = available.filter(l => lessonStatus(l) === "in_progress").length;
    return { total, available: available.length, upcoming: total - available.length, completed, inProgress, remaining: available.length - completed, percentage: available.length ? Math.round(completed / available.length * 100) : 0 };
}
// FTA_PUBLISHED_CURRICULUM_ONLY_V1
// Display only officially published curriculum content.
// Preserve all existing academic access restrictions.

const visibleCurriculum = items => array(items)
    .filter(subject => subject && subject.is_published !== false)
    .map(subject => {
        const modules = array(subject.modules)
            .filter(module => module?.is_published === true)
            .map(module => {
                const lessons = array(module.lessons)
                    .filter(lesson => lesson?.is_published === true);

                return {
                    ...module,
                    lessons,
                    total_lessons: lessons.length,
                };
            })
            .filter(module => module.lessons.length > 0);

        return {
            ...subject,
            modules,
            total_modules: modules.length,
            total_lessons: modules.reduce(
                (total, module) => total + module.lessons.length,
                0
            ),
        };
    })
    .filter(subject => subject.modules.length > 0);

function allSubjectLessons(subject) {
    return array(subject.modules).flatMap(m => array(m.lessons).map(l => ({
        ...l, subject_id: subject.id, subject_name: subject.name,
        module_id: m.id, module_title: m.title,
        term_id: getSubjectTermId(subject)
    })));
}
function getSubjectTermId(s) {
    return s.term_id ?? s.term?.id ?? s.academic_term_id ?? s.academic_term?.id ?? null;
}
function getFormLabel(f) {
    return f?.level_name || f?.level?.name || f?.level || f?.name || "Academic Form";
}
function normalizeForm(f, current = false) {
    const enrollment = f?.enrollment || {};
    return {
        ...f,
        id: f?.id ?? f?.enrollment_id ?? enrollment.id,
        label: getFormLabel(f) !== "Academic Form" ? getFormLabel(f) : getFormLabel(enrollment),
        is_current: current || f?.is_current === true,
        is_completed: f?.is_completed === true || f?.is_promoted === true,
        is_unlocked: current || f?.is_unlocked === true || f?.is_completed === true || f?.is_promoted === true,
        curriculum: visibleCurriculum(f?.curriculum),
        terms: array(f?.terms),
        current_term: f?.current_term || null,
        enrollment
    };
}

function getTermNumber(t) {
    return number(t?.term_number ?? t?.number ?? t?.order ?? t?.sequence);
}
function termTitle(t) {
    return t?.name || (getTermNumber(t) ? termOrdinal(getTermNumber(t)) : "Academic Term");
}
function ProgressBar({ value, light = false }) {
    return <div className={cx("h-1.5 w-full overflow-hidden rounded-full", light ? "bg-white/20" : "bg-slate-100 dark:bg-white/10")}>
        <div className={cx("h-full rounded-full transition-all duration-500", light ? "bg-[#C4A265]" : "bg-[#10254C] dark:bg-[#C4A265]")} style={{ width: `${clamp(value)}%` }} />
    </div>;
}
function StatePill({ status }) {
    const config = {
        completed: [CheckCircle2, "Completed", "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"],
        in_progress: [PlayCircle, "In progress", "bg-[#F8F3E9] text-[#091831] dark:bg-[#C4A265]/10 dark:text-[#E4D6BB]"],
        not_started: [Circle, "Not started", "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300"],
        coming_soon: [LockKeyhole, "Coming soon", "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300"]
    };
    const [Icon, label, style] = config[status] || config.not_started;
    return <span className={cx("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold", style)}><Icon size={12} />{label}</span>;
}
function Metric({ icon: Icon, label, value, description }) {
    return <div className="bg-white p-4 dark:bg-[#101e32] sm:p-5">
        <div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500 dark:text-slate-400">{label}</span><Icon size={19} className="text-[#10254C] dark:text-[#E4D6BB]" /></div>
        <div className="mt-2 text-2xl font-semibold tabular-nums tracking-tight text-slate-900 dark:text-white">{value}</div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{description}</p>
    </div>;
}
function EmptyState({ icon: Icon = BookOpen, title, description, action }) {
    return <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center dark:border-white/10 dark:bg-[#101e32]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500 dark:bg-white/10"><Icon size={25} /></div>
        <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">{title}</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">{description}</p>
        {action}
    </div>;
}

export default function AcademyLessons() {
    const navigate = useNavigate();
    const [dashboard, setDashboard] = useState(null);
    const [journey, setJourney] = useState([]);
    const [journeyNotice, setJourneyNotice] = useState("");
    const [formId, setFormId] = useState(null);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");
    const [termId, setTermId] = useState(null);
    const [subjectId, setSubjectId] = useState(null);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [selectedLesson, setSelectedLesson] = useState(null);
    const [expandedModules, setExpandedModules] = useState({});


    const requestRef = useRef(null);


    const load = useCallback(async ({ quiet = false } = {}) => {
        requestRef.current?.abort();
        const controller = new AbortController();
        requestRef.current = controller;
        if (!quiet) setLoading(true); else setRefreshing(true);
        setError("");
        try {
            const token = localStorage.getItem("access_token") || localStorage.getItem("access");
            if (!token) throw new Error("Your login session could not be found. Please sign in again.");
            const response = await fetch(ENDPOINT, {
                method: "GET", headers: { Authorization: `Bearer ${token}`, Accept: "application/json" }, signal: controller.signal
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(data.detail || data.message || "Unable to load your curriculum.");
            if (data.enrolled === false) { navigate("/academy/enroll", { replace: true }); return; }
            if (!Array.isArray(data.curriculum)) throw new Error("The enrollment API did not return a curriculum array.");
            if (controller.signal.aborted) return;
            setDashboard(data);
            // History is a separate, optional read-only endpoint. Failure must not
            // break active studies or fabricate previously completed Forms.
            try {
                const journeyResponse = await fetch(JOURNEY_ENDPOINT, {
                    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
                    signal: controller.signal,
                });
                if (journeyResponse.ok) {
                    const history = await journeyResponse.json();
                    const forms = Array.isArray(history) ? history : array(history.forms || history.academic_journey);
                    setJourney(forms.map(f => normalizeForm(f)));
                    setJourneyNotice("");
                } else {
                    setJourney([]);
                    setJourneyNotice("Previous Forms are not available from the academic journey API yet.");
                }
            } catch (historyError) {
                if (historyError.name === "AbortError") return;
                setJourney([]);
                setJourneyNotice("Previous Forms could not be loaded. Your current Form remains available.");
            }
        } catch (e) {
            if (e.name !== "AbortError" && !controller.signal.aborted) setError(e.message || "Unable to load your lessons.");
        } finally {
            if (!controller.signal.aborted) { setLoading(false); setRefreshing(false); }
        }
    }, [navigate]);

    useEffect(() => {
        load();
        const refresh = () => load({ quiet: true });
        window.addEventListener("focus", refresh);
        window.addEventListener("academy:assessment-completed", refresh);
        window.addEventListener("academy:progression-updated", refresh);
        return () => {
            requestRef.current?.abort();
            window.removeEventListener("focus", refresh);
            window.removeEventListener("academy:assessment-completed", refresh);
            window.removeEventListener("academy:progression-updated", refresh);
        };
    }, [load]);

    // The active enrollment remains authoritative. Historical Forms are read-only
    // and are never substituted for the current enrollment or used for promotion.
    const activeForm = useMemo(() => normalizeForm({
        id: dashboard?.enrollment?.id,
        enrollment: dashboard?.enrollment || {},
        level: dashboard?.enrollment?.level,
        current_term: dashboard?.current_term,
        curriculum: dashboard?.curriculum,
        terms: dashboard?.terms,
        form_cycle_id: dashboard?.form_cycle_id,
        is_completed: dashboard?.read_only === true || dashboard?.enrollment?.status === "COMPLETED",
        is_unlocked: true,
    }, dashboard?.read_only !== true && dashboard?.enrollment?.status !== "COMPLETED"), [dashboard]);
    const forms = useMemo(() => {
        if (!dashboard) return [];
        const historical = journey.filter(f => f.id != null && !same(f.id, activeForm.id));
        const pending = array(dashboard?.pending_promotions)
            .filter(p => p.is_pending_payment === true)
            .map(p => ({
                ...p,
                label: p.level_name,
                is_current: false,
                is_completed: false,
                is_unlocked: false,
                is_pending_payment: true,
                enrollment: {},
                curriculum: [],
                terms: array(p.terms),
            }));

        return [...historical, activeForm, ...pending].sort((a, b) => {
            const rank = f => Number(String(f.label).match(/\d+/)?.[0] || 999);
            return rank(a) - rank(b);
        });
    }, [journey, activeForm, dashboard]);
    const selectedForm = useMemo(() => forms.find(f => same(f.id, formId)) || activeForm, [forms, formId, activeForm]);
    const isRevision = !selectedForm.is_current;
    const enrollment = selectedForm.enrollment || {};
    const currentTerm = selectedForm.current_term || EMPTY_OBJECT;
    const curriculum = selectedForm.curriculum || EMPTY_ARRAY;
    const apiTerms = selectedForm.terms || EMPTY_ARRAY;
    const terms = useMemo(() => {
        if (apiTerms.length) return [...apiTerms].sort((a, b) => getTermNumber(a) - getTermNumber(b));
        if (currentTerm.id != null) return [{ ...currentTerm, is_current: true, is_unlocked: true, is_completed: false }];
        return [];
    }, [apiTerms, currentTerm]);
    const activeCurrent = terms.find(t => t.is_current) || terms.find(t => same(t.id, currentTerm.id)) || null;
    const selectableTerms = terms.filter(t => t.is_unlocked === true || t.is_completed === true || t.is_current === true || same(t.id, currentTerm.id));

    useEffect(() => {
        if (!dashboard) return;
        if (!forms.some(f => same(f.id, formId))) setFormId(activeForm.id);
    }, [dashboard, forms, formId, activeForm.id]);
    useEffect(() => {
        const valid = selectableTerms.some(t => same(t.id, termId));
        if (!valid) {
            setTermId(activeCurrent?.id ?? selectableTerms[0]?.id ?? null);
            setSubjectId(null);
            setExpandedModules({});
        }
    }, [selectedForm.id, termId, apiTerms, currentTerm.id, activeCurrent?.id]);

    const selectedTerm = terms.find(t => same(t.id, termId)) || null;
    const selectedSubjects = useMemo(() => curriculum.filter(s => same(getSubjectTermId(s), selectedTerm?.id)), [curriculum, selectedTerm?.id]);
    const unassignedSubjects = useMemo(() => curriculum.filter(s => getSubjectTermId(s) == null), [curriculum]);
    useEffect(() => {
        if (!selectedSubjects.some(s => same(s.id, subjectId))) setSubjectId(selectedSubjects[0]?.id ?? null);
    }, [selectedTerm?.id, subjectId, curriculum]);
    const selectedSubject = selectedSubjects.find(s => same(s.id, subjectId)) || null;
    const termLessons = useMemo(() => selectedSubjects.flatMap(allSubjectLessons), [selectedSubjects]);
    const subjectLessons = useMemo(() => selectedSubject ? allSubjectLessons(selectedSubject) : [], [selectedSubject]);
    const termStats = useMemo(() => stats(termLessons), [termLessons]);
    const subjectStats = useMemo(() => stats(subjectLessons), [subjectLessons]);
    const totalStats = useMemo(() => stats(curriculum.flatMap(allSubjectLessons)), [curriculum]);
    const latestLesson = useMemo(() => [...termLessons].filter(l => lessonStatus(l) === "in_progress").sort((a, b) => {
        const date = l => Date.parse(l.progress?.last_activity_at || l.progress?.started_at || 0) || 0;
        return date(b) - date(a);
    })[0] || null, [termLessons]);
    const nextLesson = useMemo(() => latestLesson || termLessons.find(l => lessonAvailable(l) && lessonStatus(l) !== "completed") || null, [latestLesson, termLessons]);
    const filteredLessons = useMemo(() => {
        const q = search.trim().toLowerCase();
        return subjectLessons.filter(l => (statusFilter === "all" || lessonStatus(l) === statusFilter) &&
            (!q || [l.title, l.description, l.module_title, l.subject_name].some(v => String(v || "").toLowerCase().includes(q))));
    }, [subjectLessons, search, statusFilter]);
    const filteredIds = useMemo(() => new Set(filteredLessons.map(l => key(l.id))), [filteredLessons]);
    const visibleModules = useMemo(() => array(selectedSubject?.modules).map(m => ({ ...m, visibleLessons: array(m.lessons).filter(l => filteredIds.has(key(l.id))) })).filter(m => m.visibleLessons.length), [selectedSubject, filteredIds]);

    const openLesson = lesson => {
        if (lesson?.id == null || !lessonAvailable(lesson)) return;
        // A historical lesson must be served from the matching enrollment by
        // the backend; the URL carries revision context for the lesson sidebar.
        const context = new URLSearchParams({ enrollment_id: String(selectedForm.id), term_id: String(selectedTerm?.id || "") });
        const cycleId = selectedForm.form_cycle_id ?? selectedForm.form_cycle?.id;
        if (cycleId != null) context.set("form_cycle_id", String(cycleId));
        navigate(`/portal/academy/lessons/${lesson.id}?${context}`);
    };
    const selectForm = f => {
        if (f.is_pending_payment || !f.is_unlocked || f.id == null) return;
        setFormId(f.id); setTermId(null); setSubjectId(null);
        setSelectedLesson(null); setExpandedModules({});
        setSearch(""); setStatusFilter("all");
    };
    const selectTerm = t => {
        if (!selectableTerms.some(x => same(x.id, t.id))) return;
        setTermId(t.id); setSubjectId(null); setExpandedModules({});
    };
    const selectSubject = s => { setSubjectId(s.id); setSearch(""); setStatusFilter("all"); setExpandedModules({}); setSelectedLesson(null); };
    const resetFilters = () => { setSearch(""); setStatusFilter("all"); };
    const toggleModule = (id, expanded) => setExpandedModules(prev => ({ ...prev, [key(id)]: !expanded }));
    const base = "rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#101e32]";

    if (loading) return <div className="flex min-h-[65vh] items-center justify-center">
        <div className="text-center"><RefreshCw className="mx-auto animate-spin text-[#10254C]" size={32} /><h2 className="mt-5 text-lg font-bold">Preparing your learning workspace</h2><p className="mt-2 text-sm text-slate-500">Loading your academic programme and curriculum…</p></div>
    </div>;

    if (error && !dashboard) return <div className="mx-auto max-w-xl py-16">
        <EmptyState icon={AlertCircle} title="Your learning workspace could not load" description={error} action={<button onClick={() => load()} className="mt-5 rounded-xl bg-[#10254C] px-5 py-3 text-sm font-bold text-white">Try again</button>} />
    </div>;

    return <main className="mx-auto max-w-[1500px] space-y-5 pb-12 text-[#10254C] dark:text-slate-100">
        <SpecializationNotice compact />

        {(dashboard?.pending_promotions || []).map(promotion => (
            <PendingPromotionCard
                key={promotion.promotion_id}
                promotion={promotion}
            />
        ))}

        {/* Form is the permanent top-level context. */}
        <section className="relative overflow-hidden rounded-[28px] bg-[#10254C] px-5 py-6 text-white shadow-sm sm:px-7 sm:py-7">

            <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-[#C4A265]" />
            <div className="relative grid gap-7 lg:grid-cols-[minmax(0,1fr)_270px] lg:items-center">
                <div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-widest text-[#F8F3E9]"><GraduationCap size={15} /> First Tech Academy · Learning Centre</div>
                    <p className="mt-4 text-xs font-semibold uppercase tracking-widest text-[#E4D6BB]">{typeof enrollment.programme === "object" ? (enrollment.programme?.name || enrollment.programme?.title || "Academic programme") : (enrollment.programme || "Your academic programme")}</p>
                    <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{selectedForm.label || "Your enrolled Form"}</h1>
                    <p className="mt-3 max-w-xl text-sm leading-7 text-white/85">{isRevision ? "Revision workspace · Your active enrollment is unchanged." : "A structured learning journey."} Select a term and subject to begin learning.</p>
                    <div className="mt-5 flex flex-wrap items-center gap-2 text-xs">
                        <span className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2"><CalendarDays size={14} />{termTitle(activeCurrent || currentTerm)}</span>
                        <span className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2"><BookOpen size={14} />{totalStats.available} available · {totalStats.upcoming} upcoming</span>
                        <span className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2"><ShieldCheck size={14} />{terms.filter(t => t.is_completed).length} finalized terms</span>
                    </div>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#F8F3E9]"><span>Overall lesson progress</span><Target size={18} /></div>
                    <div className="mt-3 text-4xl font-semibold tabular-nums">{totalStats.percentage}%</div>
                    <div className="mt-4"><ProgressBar value={totalStats.percentage} light /></div>
                    <p className="mt-3 text-xs text-[#F8F3E9]">{totalStats.completed} of {totalStats.available} available lessons completed</p>
                    <p className="mt-2 text-[11px] text-white/75">Lesson progress is separate from official term results.</p>
                </div>
            </div>
        </section>

        {/* Form-level academic journey: completed Forms remain revisitable. */}
        <section className={cx(base, "p-5 sm:p-6")}>
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div><p className="text-[11px] font-extrabold uppercase tracking-widest text-[#10254C] dark:text-[#E4D6BB]">01 / Academic Form</p><h2 className="mt-1 text-xl font-extrabold">Select your Form</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Your current Form opens by default. Select a completed Form to revise its lessons without changing your active enrollment.</p></div>
                {isRevision && activeForm.is_current && <button type="button" onClick={() => selectForm(activeForm)} className="inline-flex items-center gap-2 rounded-xl bg-[#10254C] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#091831]"><ArrowRight size={15} /> Return to current Form</button>}
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {forms.map((f, index) => {
                    const chosen = same(f.id, selectedForm.id);
                    const accessible = !f.is_pending_payment
                        && f.is_unlocked
                        && f.id != null;
                    return <button key={key(f.id) || index} type="button" disabled={!accessible} onClick={() => selectForm(f)} aria-pressed={chosen} className={cx("rounded-xl border p-4 text-left transition", chosen ? "border-[#C4A265] bg-[#F8F3E9]/70 ring-2 ring-[#C4A265]/10 dark:bg-[#C4A265]/10" : accessible ? "border-slate-200 hover:border-[#C4A265] hover:shadow-md dark:border-white/10" : "cursor-not-allowed border-slate-200 opacity-60 dark:border-white/10")}>
                        <div className="flex items-center justify-between"><div className={cx("flex h-11 w-11 items-center justify-center rounded-xl", f.is_completed ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10" : f.is_current ? "bg-[#10254C] text-white" : "bg-slate-100 text-slate-500 dark:bg-white/10")}>{f.is_completed ? <CheckCircle2 size={21} /> : f.is_current ? <GraduationCap size={21} /> : <LockKeyhole size={21} />}</div><span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">{f.is_pending_payment ? "Payment required" : f.is_current ? (dashboard?.read_only ? "Completed" : "Current") : f.is_completed ? "Completed" : "Locked"}</span></div>
                        <h3 className="mt-4 text-lg font-extrabold">{f.label}</h3>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{f.is_pending_payment ? "Promoted · Awaiting tuition payment" : f.is_current ? (dashboard?.read_only ? "Open revision workspace" : "Continue active studies") : f.is_completed ? "Open revision workspace" : "Not yet available"}</p>
                        <div className="mt-4 flex items-center justify-between text-xs font-semibold text-[#10254C] dark:text-[#E4D6BB]"><span>{f.is_pending_payment ? "Tuition payment required" : accessible ? `${f.terms.length} academic terms` : "Access restricted"}</span>{accessible ? <ArrowRight size={16} /> : <LockKeyhole size={15} />}</div>
                    </button>;
                })}
            </div>
            {journeyNotice && <div role="status" className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">{journeyNotice} The page will not invent completed Forms or expose unverified lessons.</div>}
            {isRevision && <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-200"><RotateCcw size={19} className="shrink-0" /><div><strong>Revision mode · {selectedForm.label}</strong><p className="mt-1 text-xs leading-5">You are viewing a previous Form. Your active Form and grades remain unchanged. Completed assessments are not automatically restarted.</p></div></div>}
        </section>

        {/* Term is a deliberate stage, not a flat list of everything. */}
        <section className={cx(base, "p-5 sm:p-6")}>
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div><p className="text-[11px] font-extrabold uppercase tracking-widest text-[#10254C] dark:text-[#E4D6BB]">02 / Academic term</p><h2 className="mt-1 text-xl font-extrabold">Select your term</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Your completed terms remain available for revision. Future terms unlock automatically after official finalization.</p></div>
                <button type="button" onClick={() => load({ quiet: true })} disabled={refreshing} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 disabled:opacity-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"><RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />Refresh progress</button>
            </div>
            {terms.length === 0 ? <div className="mt-5"><EmptyState icon={CalendarDays} title="Academic terms are not available" description="Your enrollment API needs to return the official term progression and current term." /></div> :
                <div className="mt-6 grid gap-3 md:grid-cols-3">
                    {terms.map((t, index) => {
                        const selected = same(t.id, selectedTerm?.id);
                        const accessible = selectableTerms.some(x => same(x.id, t.id));
                        const completed = Boolean(t.is_completed);
                        const current = Boolean(t.is_current || same(t.id, currentTerm.id));
                        const Icon = completed ? CheckCircle2 : accessible ? BookOpen : LockKeyhole;
                        const tSubjects = curriculum.filter(s => same(getSubjectTermId(s), t.id));
                        const p = stats(tSubjects.flatMap(allSubjectLessons));
                        return <button key={key(t.id) || index} type="button" disabled={!accessible} onClick={() => selectTerm(t)} aria-pressed={selected}
                            className={cx("group relative flex min-h-[142px] flex-col rounded-2xl border p-4 text-left transition sm:p-5", selected ? "border-[#C4A265] bg-[#F8F3E9]/70 ring-2 ring-[#C4A265]/10 dark:bg-[#C4A265]/10" : accessible ? "border-slate-200 bg-slate-50/60 hover:-translate-y-0.5 hover:border-[#C4A265] hover:shadow-md dark:border-white/10 dark:bg-white/[0.025]" : "cursor-not-allowed border-slate-200 bg-slate-50/50 opacity-65 dark:border-white/10 dark:bg-white/[0.02]")}>
                            <div className="flex items-center justify-between gap-3">
                                <div className={cx("flex h-11 w-11 items-center justify-center rounded-xl", completed ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300" : selected ? "bg-[#10254C] text-white" : "bg-white text-slate-500 dark:bg-white/10 dark:text-slate-300")}><Icon size={21} /></div>
                                {selected ? <span className="rounded-full bg-[#10254C] px-2.5 py-1 text-[10px] font-bold text-white">Selected</span> : current ? <span className="rounded-full bg-[#F8F3E9] px-2.5 py-1 text-[10px] font-bold text-[#091831] dark:bg-[#C4A265]/15 dark:text-[#E4D6BB]">Current</span> : completed ? <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">Finalized</span> : !accessible ? <LockKeyhole size={15} className="text-slate-400" /> : null}
                            </div>
                            <h3 className="mt-4 text-base font-extrabold">{termTitle(t)}</h3>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{!accessible ? "Locked until the preceding term is finalized" : completed ? "Completed · Available for revision" : current ? "Your active academic term" : "Available to study"}</p>
                            <div className="mt-auto flex items-center justify-between gap-2 pt-4 text-[11px] font-semibold text-slate-500 dark:text-slate-400"><span>{accessible ? `${tSubjects.length} subjects · ${p.total} lessons` : "Not yet available"}</span>{accessible ? <ChevronRight size={16} className={selected ? "text-[#10254C]" : "text-slate-400"} /> : null}</div>
                        </button>;
                    })}
                </div>}
            {unassignedSubjects.length > 0 && <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200"><AlertCircle size={17} className="mt-0.5 shrink-0" /><span><strong>{unassignedSubjects.length} subject(s) have no academic term ID.</strong> They are intentionally hidden from term content to prevent First Term lessons appearing in Second Term. Add <code>term_id</code> to each subject in the enrollment serializer.</span></div>}
        </section>

        {selectedTerm && <>
            <section className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <span>{selectedForm.label || "Form"}</span><ChevronRight size={14} /><span className="text-[#10254C] dark:text-[#E4D6BB]">{termTitle(selectedTerm)}</span>{selectedSubject && <><ChevronRight size={14} /><span className="max-w-[250px] truncate text-slate-900 dark:text-white">{selectedSubject.name}</span></>}
            </section>

            <section className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 dark:border-white/10 dark:bg-white/10 xl:grid-cols-4">
                <Metric icon={BookOpen} label="Term lessons" value={termStats.total} description="Listed in this academic term" />
                <Metric icon={BookOpenCheck} label="Completed" value={termStats.completed} description="Finished lessons" />
                <Metric icon={PlayCircle} label="In progress" value={termStats.inProgress} description="Lessons already started" />
                <Metric icon={Target} label="Remaining" value={termStats.remaining} description="Available lessons left to study" />
            </section>

            {nextLesson && <section className="flex flex-col gap-4 rounded-2xl border border-[#E4D6BB] bg-[#F8F3E9] p-5 dark:border-[#C4A265]/20 dark:bg-white/5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-3"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#10254C] text-white"><PlayCircle size={23} /></div><div className="min-w-0"><p className="text-[11px] font-extrabold uppercase tracking-wider text-[#10254C] dark:text-[#E4D6BB]">{latestLesson ? "Continue where you stopped" : "Recommended next lesson"}</p><h3 className="mt-1 truncate text-base font-extrabold">{nextLesson.title}</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{nextLesson.subject_name} · {nextLesson.module_title}</p></div></div>
                <button onClick={() => openLesson(nextLesson)} className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#C4A265] px-5 py-3 text-xs font-bold text-[#091831] hover:bg-[#D5B77D]"><PlayCircle size={16} /> {latestLesson ? "Continue lesson" : "Open lesson"} <ArrowRight size={15} /></button>
            </section>}

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(240px,300px)_minmax(0,1fr)]">
                {/* Subjects belong only to the selected term. */}
                <section className={cx(base, "p-4 sm:p-5")}>
                    <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-[11px] font-extrabold uppercase tracking-widest text-[#10254C] dark:text-[#E4D6BB]">03 / Subject selection</p><h2 className="mt-1 text-xl font-extrabold">{termTitle(selectedTerm)} subjects</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Choose one subject to see its modules and lessons. Subjects from other terms are hidden.</p></div><span className="rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600 dark:bg-white/10 dark:text-slate-300">{selectedSubjects.length} subjects</span></div>
                    {selectedSubjects.length === 0 ? <div className="mt-5"><EmptyState icon={BookMarked} title="No subjects configured for this term" description="The selected term is available, but no subjects with matching term IDs were returned by your curriculum API." /></div> :
                        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-1">{selectedSubjects.map((s, index) => {
                            const p = stats(allSubjectLessons(s)); const selected = same(s.id, subjectId);
                            return <button key={key(s.id)} onClick={() => selectSubject(s)} aria-pressed={selected} className={cx("rounded-xl border p-4 text-left transition hover:shadow-sm", selected ? "border-[#C4A265] bg-[#F8F3E9]/70 ring-2 ring-[#C4A265]/10 dark:bg-[#C4A265]/10" : "border-slate-200 bg-slate-50/50 dark:border-white/10 dark:bg-white/[0.025]")}>
                                <div className="flex items-start justify-between gap-3"><div className={cx("flex h-11 w-11 items-center justify-center rounded-xl", selected ? "bg-[#10254C] text-white" : "bg-white text-[#10254C] dark:bg-white/10 dark:text-[#E4D6BB]")}><BookMarked size={21} /></div><span className="rounded-lg bg-white px-2.5 py-1 text-[10px] font-bold text-slate-500 dark:bg-white/10 dark:text-slate-300">{s.code || `SUBJECT ${index + 1}`}</span></div>
                                <h3 className="mt-4 text-base font-extrabold">{s.name}</h3><p className="mt-1 line-clamp-2 min-h-[38px] text-xs leading-5 text-slate-500 dark:text-slate-400">{s.description || "Explore this subject's structured learning modules and lessons."}</p>
                                <div className="mt-4 flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400"><span>{array(s.modules).length} modules</span><span>{p.completed}/{p.total} lessons</span></div><div className="mt-3"><ProgressBar value={p.percentage} /></div>
                                <div className="mt-3 flex items-center justify-between text-xs font-bold text-[#10254C] dark:text-[#E4D6BB]"><span>{p.percentage}% complete</span><span className="inline-flex items-center gap-1">{selected ? "Selected" : "Explore subject"}<ArrowRight size={14} /></span></div>
                            </button>;
                        })}</div>}
                </section>

                {selectedSubject && <section className={cx(base, "overflow-hidden")} id="lesson-library">
                    <div className="border-b border-slate-100 p-5 dark:border-white/10 sm:p-6">
                        <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[11px] font-extrabold uppercase tracking-widest text-[#10254C] dark:text-[#E4D6BB]">04 / Lesson library</p><h2 className="mt-1 text-xl font-extrabold">{selectedSubject.name}</h2><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Follow the modules in this subject. Expand a module to access its lessons.</p></div><div className="min-w-[130px] rounded-xl bg-slate-50 px-4 py-3 text-center dark:bg-white/5"><strong className="text-xl">{subjectStats.percentage}%</strong><p className="text-[11px] text-slate-500">Subject progress</p></div></div>
                        <div className="mt-5 grid gap-3 md:grid-cols-[minmax(0,1fr)_170px_auto]">
                            <label className="relative block"><Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search this subject's lessons…" className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-xs outline-none focus:border-[#C4A265] dark:border-white/10 dark:bg-white/5" /></label>
                            <select aria-label="Lesson status" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="h-11 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold dark:border-white/10 dark:bg-[#14243a]"><option value="all">All statuses</option><option value="not_started">Not started</option><option value="in_progress">In progress</option><option value="completed">Completed</option><option value="coming_soon">Coming soon</option></select>
                            <button onClick={resetFilters} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 text-xs font-bold hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5"><FilterX size={15} />Clear</button>
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400"><span>Showing {filteredLessons.length} of {subjectLessons.length} lessons</span><span>{array(selectedSubject.modules).length} modules</span></div>
                    </div>
                    {visibleModules.length === 0 ? <div className="p-5"><EmptyState icon={Search} title="No lessons match your filters" description="Try another search or clear the selected lesson status." action={<button onClick={resetFilters} className="mt-4 text-sm font-bold text-[#10254C]">Clear filters</button>} /></div> :
                        <div className="divide-y divide-slate-100 dark:divide-white/10">{visibleModules.map((m, index) => {
                            const expanded = expandedModules[key(m.id)] ?? (index === 0 || Boolean(search.trim()) || statusFilter !== "all");
                            const p = stats(array(m.lessons));
                            return <div key={key(m.id)}>
                                <button type="button" onClick={() => toggleModule(m.id, expanded)} aria-expanded={expanded} className="flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-slate-50 dark:hover:bg-white/[0.025] sm:p-5">
                                    <div className="flex min-w-0 items-center gap-3"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F8F3E9] text-[#10254C] dark:bg-[#C4A265]/10 dark:text-[#E4D6BB]"><Layers3 size={20} /></div><div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Module {index + 1}</p><h3 className="mt-1 truncate text-sm font-extrabold">{m.title}</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{p.completed} of {p.total} lessons completed</p></div></div>
                                    <div className="flex shrink-0 items-center gap-3"><div className="hidden w-24 sm:block"><ProgressBar value={p.percentage} /></div><span className="text-xs font-bold text-slate-500">{p.percentage}%</span>{expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}</div>
                                </button>
                                {expanded && <div className="space-y-2 border-t border-slate-100 bg-slate-50/50 px-3 py-3 dark:border-white/10 dark:bg-white/[0.015] sm:px-5">{m.visibleLessons.map((l, i) => {
                                    const status = lessonStatus(l); const details = same(selectedLesson?.id, l.id);
                                    return <article key={key(l.id)} className={cx("rounded-xl border bg-white dark:bg-[#101e32]", details ? "border-[#C4A265] dark:border-[#C4A265]/30" : "border-slate-200/70 dark:border-white/10")}>
                                        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                                            <div className="flex min-w-0 flex-1 items-start gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-white/10">{status === "completed" ? <CheckCircle2 size={18} className="text-emerald-600" /> : status === "in_progress" ? <PlayCircle size={18} className="text-[#10254C]" /> : <FileText size={18} />}</div><div className="min-w-0"><button disabled={!lessonAvailable(l)} onClick={() => openLesson(l)} className={cx("text-left text-sm font-bold leading-5", lessonAvailable(l) ? "hover:text-[#10254C] dark:hover:text-[#C4A265]" : "cursor-default text-slate-600 dark:text-slate-300")}>{l.title}</button><div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400"><span className="inline-flex items-center gap-1"><FileText size={12} />{formatLabel(l.lesson_type || "Lesson")}</span><span className="inline-flex items-center gap-1"><Clock3 size={12} />{fmtDuration(l.duration_minutes)}</span>{array(l.practical_exercises).length > 0 && <span className="inline-flex items-center gap-1"><FlaskConical size={12} />{l.practical_exercises.length} labs</span>}</div></div></div>
                                            <div className="flex shrink-0 flex-wrap items-center gap-2"><StatePill status={status} /><button onClick={() => setSelectedLesson(details ? null : l)} aria-expanded={details} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5">{details ? "Hide details" : "Details"}</button>{lessonAvailable(l) ? <button onClick={() => openLesson(l)} className="inline-flex items-center gap-1.5 rounded-lg bg-[#10254C] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#091831]">{status === "completed" ? "Review" : status === "in_progress" ? "Continue" : "Start"}<ArrowRight size={13} /></button> : <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-500 dark:bg-white/10"><LockKeyhole size={13} />Coming soon</span>}</div>
                                        </div>
                                        {details && <div className="border-t border-slate-100 px-4 py-4 text-sm leading-6 text-slate-600 dark:border-white/10 dark:text-slate-300"><p className="font-bold text-slate-900 dark:text-white">Lesson overview</p><p className="mt-2 whitespace-pre-line">{l.description || "No lesson description has been provided yet."}</p>{lessonAvailable(l) && l.content && <p className="mt-3 line-clamp-4 whitespace-pre-line rounded-lg bg-slate-50 p-3 text-xs dark:bg-white/5">{typeof l.content === "string" ? l.content : "Open the lesson to view its full learning content."}</p>}</div>}
                                    </article>;
                                })}</div>}
                            </div>;
                        })}</div>}
                </section>}
            </div>
        </>}

        {error && dashboard && <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200"><AlertCircle size={16} /><span>Unable to refresh the latest academic status: {error}</span></div>}
        <footer className={cx(base, "flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center")}>
            <div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F8F3E9] text-[#10254C] dark:bg-[#C4A265]/10"><Sparkles size={21} /></div><div><h3 className="text-sm font-extrabold">Learn with purpose. Progress with confidence.</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Your academic journey stays organized by Form, Term, Subject and Module.</p></div></div>
            <button onClick={() => navigate("/portal/academy")} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5"><ArrowLeft size={15} />Back to academy</button>
        </footer>
    </main>;
}
