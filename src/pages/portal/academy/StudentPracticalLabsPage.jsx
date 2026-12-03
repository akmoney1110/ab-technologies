import React, {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import { useNavigate } from "react-router-dom";

import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    BookOpen,
    CheckCircle2,
    ChevronRight,
    Clock3,
    FlaskConical,
    GraduationCap,
    Layers3,
    Loader2,
    Monitor,
    Play,
    RefreshCw,
    Sparkles,
    Trophy,
} from "lucide-react";

import { practicalLabApi } from "./labs/practicalLabApi";

// ============================================================
// CONSTANTS
// ============================================================

const LAB_BASE = "/portal/academy/practical-labs";

const TERM_STYLES = [
    {
        gradient: "from-blue-600 to-cyan-500",
        background: "bg-blue-50 dark:bg-blue-500/10",
        text: "text-blue-600 dark:text-blue-400",
        progress: "bg-blue-600",
        button: "bg-blue-600 hover:bg-blue-700",
    },
    {
        gradient: "from-violet-600 to-purple-500",
        background: "bg-violet-50 dark:bg-violet-500/10",
        text: "text-violet-600 dark:text-violet-400",
        progress: "bg-violet-600",
        button: "bg-violet-600 hover:bg-violet-700",
    },
    {
        gradient: "from-emerald-600 to-teal-500",
        background: "bg-emerald-50 dark:bg-emerald-500/10",
        text: "text-emerald-600 dark:text-emerald-400",
        progress: "bg-emerald-600",
        button: "bg-emerald-600 hover:bg-emerald-700",
    },
];

function getTermStyle(termNumber) {
    const index = Math.max(
        0,
        Number(termNumber || 1) - 1
    );

    return TERM_STYLES[
        index % TERM_STYLES.length
    ];
}

function normalizeProgress(value) {
    return Math.min(
        100,
        Math.max(0, Number(value) || 0)
    );
}

// ============================================================
// PROGRESS BAR
// ============================================================

function ProgressBar({
    value = 0,
    color = "bg-blue-600",
}) {
    const percentage = normalizeProgress(value);

    return (
        <div
            role="progressbar"
            aria-label="Laboratory progress"
            aria-valuenow={percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10"
        >
            <div
                className={`h-full rounded-full transition-all duration-700 ${color}`}
                style={{
                    width: `${percentage}%`,
                }}
            />
        </div>
    );
}

// ============================================================
// STATISTICS CARD
// ============================================================

function StatCard({
    icon: Icon,
    label,
    value,
    color = "text-blue-600",
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-[#0c1627] sm:p-5">

            <div className="flex items-center justify-between gap-3">

                <div className="min-w-0">

                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {label}
                    </p>

                    <h3 className="mt-2 text-2xl font-black text-slate-900 dark:text-white sm:text-3xl">
                        {value}
                    </h3>

                </div>

                <div className={`rounded-xl bg-slate-50 p-3 dark:bg-white/5 ${color}`}>

                    <Icon size={23} />

                </div>

            </div>

        </div>
    );
}

// ============================================================
// TERM LABORATORY CARD
// ============================================================

function TermLaboratoryCard({
    laboratory,
    onOpen,
    onResume,
}) {
    const style = getTermStyle(
        laboratory.term_number
    );

    const total = Number(
        laboratory.total_exercises || 0
    );

    const completed = Number(
        laboratory.completed_exercises || 0
    );

    const started = Number(
        laboratory.started_exercises || 0
    );

    const progress = normalizeProgress(
        laboratory.progress_percentage
    );

    const isCompleted =
        total > 0 && completed >= total;

    const hasExercises = total > 0;

    const hasStarted =
        started > 0 || completed > 0;

    return (
        <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-white/10 dark:bg-[#0c1627]">

            {/* LABORATORY COVER */}

            <div className={`relative h-44 overflow-hidden bg-gradient-to-br ${style.gradient} p-6 text-white`}>

                {laboratory.cover_image && (
                    <>
                        <img
                            src={laboratory.cover_image}
                            alt=""
                            className="absolute inset-0 h-full w-full object-cover"
                        />

                        <div className="absolute inset-0 bg-slate-950/55" />
                    </>
                )}

                <div className="pointer-events-none absolute -right-10 -top-12 h-48 w-48 rounded-full border border-white/20" />

                <div className="pointer-events-none absolute -bottom-16 right-12 h-40 w-40 rounded-full border border-white/20" />

                <Monitor
                    size={110}
                    strokeWidth={0.7}
                    className="absolute -bottom-3 right-5 rotate-[-8deg] text-white/20"
                />

                <div className="relative z-10 flex h-full flex-col justify-between">

                    <div className="flex items-center justify-between gap-3">

                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/15 backdrop-blur">

                            <FlaskConical size={25} />

                        </div>

                        {isCompleted ? (

                            <span className="flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-[11px] font-bold backdrop-blur">

                                <CheckCircle2 size={13} />

                                Completed

                            </span>

                        ) : (

                            <span className="rounded-full bg-white/20 px-3 py-1.5 text-[11px] font-bold backdrop-blur">

                                {laboratory.level_name}

                            </span>

                        )}

                    </div>

                    <div>

                        <p className="text-[10px] font-extrabold uppercase tracking-[0.22em] text-white/75">

                            Practical laboratory

                        </p>

                        <h2 className="mt-1 text-2xl font-black">

                            {laboratory.term_name}

                        </h2>

                    </div>

                </div>

            </div>

            {/* LABORATORY DETAILS */}

            <div className="flex flex-1 flex-col p-5 sm:p-6">

                <h3 className="text-lg font-black leading-snug text-slate-900 dark:text-white">

                    {laboratory.title}

                </h3>

                <p className="mt-3 min-h-[60px] text-sm leading-6 text-slate-500 dark:text-slate-400">

                    {laboratory.description ||
                        "Explore interactive practical lessons and develop hands-on technology skills."}

                </p>

                {/* LESSON AND EXERCISE COUNTS */}

                <div className="mt-5 grid grid-cols-2 gap-3">

                    <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">

                        <div className="flex items-center gap-2">

                            <BookOpen
                                size={16}
                                className={style.text}
                            />

                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">

                                Lessons

                            </span>

                        </div>

                        <p className="mt-2 text-xl font-black text-slate-900 dark:text-white">

                            {laboratory.total_lessons || 0}

                        </p>

                    </div>

                    <div className="rounded-xl bg-slate-50 p-3 dark:bg-white/5">

                        <div className="flex items-center gap-2">

                            <FlaskConical
                                size={16}
                                className={style.text}
                            />

                            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">

                                Exercises

                            </span>

                        </div>

                        <p className="mt-2 text-xl font-black text-slate-900 dark:text-white">

                            {total}

                        </p>

                    </div>

                </div>

                {/* LABORATORY PROGRESS */}

                <div className="mt-6">

                    <div className="mb-2 flex items-center justify-between">

                        <span className="text-xs font-bold text-slate-600 dark:text-slate-300">

                            Laboratory progress

                        </span>

                        <span className={`text-sm font-black ${style.text}`}>

                            {Math.round(progress)}%

                        </span>

                    </div>

                    <ProgressBar
                        value={progress}
                        color={style.progress}
                    />

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">

                        <span className="flex items-center gap-1.5">

                            <CheckCircle2
                                size={14}
                                className="text-emerald-500"
                            />

                            {completed} of {total} completed

                        </span>

                        {started > 0 && (

                            <span className="flex items-center gap-1.5">

                                <Clock3
                                    size={14}
                                    className="text-amber-500"
                                />

                                {started} in progress

                            </span>

                        )}

                    </div>

                </div>

                {/* ACTIONS */}

                <div className="mt-auto space-y-3 pt-6">

                    <button
                        type="button"
                        onClick={() => onOpen(laboratory)}
                        className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-bold text-white transition ${style.button}`}
                    >

                        {isCompleted ? (

                            <Trophy size={17} />

                        ) : (

                            <FlaskConical size={17} />

                        )}

                        {isCompleted
                            ? "Review laboratory"
                            : "Enter laboratory"}

                        <ArrowRight size={16} />

                    </button>

                    {hasExercises &&
                        hasStarted &&
                        !isCompleted &&
                        laboratory.resume_exercise_id && (

                            <button
                                type="button"
                                onClick={() => onResume(laboratory)}
                                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-50 dark:border-white/10 dark:text-slate-200 dark:hover:bg-white/5"
                            >

                                <Play size={16} />

                                Continue practical work

                            </button>

                        )}

                    {!hasExercises && (

                        <p className="text-center text-xs text-slate-400">

                            Practical exercises will appear here when published.

                        </p>

                    )}

                </div>

            </div>

        </article>
    );
}

// ============================================================
// LOADING STATE
// ============================================================

function LoadingState() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-[#020611]">

            <div className="text-center">

                <Loader2
                    size={42}
                    className="mx-auto animate-spin text-blue-600"
                />

                <h2 className="mt-5 text-lg font-black text-slate-900 dark:text-white">

                    Preparing your laboratories

                </h2>

                <p className="mt-2 text-sm text-slate-500">

                    Loading your academic curriculum...

                </p>

            </div>

        </div>
    );
}

// ============================================================
// MAIN PAGE
// ============================================================

export default function StudentPracticalLabsPage() {

    const navigate = useNavigate();

    const [data, setData] = useState(null);

    const [loading, setLoading] = useState(true);

    const [refreshing, setRefreshing] = useState(false);

    const [error, setError] = useState("");

    // ========================================================
    // LOAD LABORATORIES
    // ========================================================

    const loadLaboratories = useCallback(
        async (signal, refresh = false) => {

            if (refresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            try {

                const response =
                    await practicalLabApi.getLaboratories(
                        signal
                    );

                if (!response.enrolled) {
                    throw new Error(
                        "You do not have an active academic enrollment."
                    );
                }

                setData(response);

            } catch (requestError) {

                if (requestError.name === "AbortError") {
                    return;
                }

                setError(
                    requestError.message ||
                    "Unable to load your practical laboratories."
                );

            } finally {

                if (!signal?.aborted) {
                    setLoading(false);
                    setRefreshing(false);
                }

            }
        },
        []
    );

    useEffect(() => {

        const controller = new AbortController();

        loadLaboratories(controller.signal);

        return () => controller.abort();

    }, [loadLaboratories]);

    // ========================================================
    // DATA
    // ========================================================

    const laboratories = useMemo(() => {

        return [...(data?.laboratories || [])].sort(
            (a, b) =>
                Number(a.term_number) -
                Number(b.term_number)
        );

    }, [data]);

    const enrollment = data?.enrollment || {};

    const summary = data?.summary || {};

    const totalLessons = laboratories.reduce(
        (total, lab) =>
            total + Number(lab.total_lessons || 0),
        0
    );

    const overallProgress = normalizeProgress(
        summary.progress_percentage
    );

    const resumeLaboratory = useMemo(() => {

        return (
            laboratories.find(
                (lab) =>
                    Number(lab.started_exercises) > 0 &&
                    lab.resume_exercise_id
            ) ||

            laboratories.find(
                (lab) =>
                    lab.resume_exercise_id &&
                    Number(lab.progress_percentage) < 100
            ) ||

            null
        );

    }, [laboratories]);

    // ========================================================
    // NAVIGATION
    // ========================================================

    const openLaboratory = (laboratory) => {

        navigate(
            `${LAB_BASE}/terms/${laboratory.term_id}`
        );

    };

    const resumeLaboratoryWork = (laboratory) => {

        if (!laboratory.resume_exercise_id) {

            openLaboratory(laboratory);

            return;
        }

        navigate(
            `${LAB_BASE}/terms/${laboratory.term_id}/exercises/${laboratory.resume_exercise_id}`
        );

    };

    // ========================================================
    // LOADING
    // ========================================================

    if (loading) {
        return <LoadingState />;
    }

    // ========================================================
    // ERROR
    // ========================================================

    if (error && !data) {

        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 p-5 dark:bg-[#020611]">

                <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-white/10 dark:bg-[#0c1627]">

                    <AlertCircle
                        size={45}
                        className="mx-auto text-red-500"
                    />

                    <h2 className="mt-5 text-xl font-black text-slate-900 dark:text-white">

                        Laboratories unavailable

                    </h2>

                    <p className="mt-3 text-sm leading-7 text-slate-500">

                        {error}

                    </p>

                    <div className="mt-6 flex flex-wrap justify-center gap-3">

                        <button
                            type="button"
                            onClick={() => navigate("/portal/academy")}
                            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold dark:border-white/10"
                        >

                            Back to Academy

                        </button>

                        <button
                            type="button"
                            onClick={() => loadLaboratories()}
                            className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white"
                        >

                            Try again

                        </button>

                    </div>

                </div>

            </div>
        );
    }

    // ========================================================
    // MAIN DASHBOARD
    // ========================================================

    return (
        <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#020611] dark:text-white">

            {/* TOP NAVIGATION */}

            <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-white/10 dark:bg-[#081121]/95">

                <div className="mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 py-4 sm:px-7">

                    <div className="flex min-w-0 items-center gap-3">

                        <button
                            type="button"
                            onClick={() => navigate("/portal/academy")}
                            aria-label="Back to Academy"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 transition hover:bg-slate-50 dark:border-white/10 dark:hover:bg-white/5"
                        >

                            <ArrowLeft size={19} />

                        </button>

                        <div className="min-w-0">

                            <p className="truncate text-[10px] font-extrabold uppercase tracking-widest text-blue-600 dark:text-blue-400">

                                AB Tech Bridge Academy

                            </p>

                            <h1 className="truncate text-base font-black sm:text-lg">

                                Practical Laboratories

                            </h1>

                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={() =>
                            loadLaboratories(undefined, true)
                        }
                        disabled={refreshing}
                        className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-bold disabled:opacity-50 dark:border-white/10"
                    >

                        <RefreshCw
                            size={16}
                            className={
                                refreshing
                                    ? "animate-spin"
                                    : ""
                            }
                        />

                        <span className="hidden sm:inline">

                            Refresh

                        </span>

                    </button>

                </div>

            </header>

            <main className="mx-auto max-w-[1500px] space-y-8 px-4 py-6 sm:px-7 sm:py-9">

                {/* HERO */}

                <section className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#101d35] via-[#142d50] to-[#1d4ed8] p-6 text-white shadow-xl sm:p-9 lg:p-11">

                    <div className="pointer-events-none absolute inset-0 opacity-20">

                        <div
                            className="absolute inset-0"
                            style={{
                                backgroundImage:
                                    "linear-gradient(rgba(255,255,255,.12) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.12) 1px, transparent 1px)",

                                backgroundSize: "35px 35px",
                            }}
                        />

                    </div>

                    <div className="pointer-events-none absolute -right-20 -top-24 h-96 w-96 rounded-full border border-white/15" />

                    <div className="pointer-events-none absolute -bottom-32 right-16 h-80 w-80 rounded-full border border-white/15" />

                    <Monitor
                        size={270}
                        strokeWidth={0.6}
                        className="pointer-events-none absolute -bottom-16 right-10 hidden rotate-[-12deg] text-white/10 lg:block"
                    />

                    <div className="relative z-10 max-w-3xl">

                        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold backdrop-blur">

                            <GraduationCap size={17} />

                            {enrollment.level_name || "Student"}

                            <span className="text-white/40">·</span>

                            {enrollment.programme_name || "Academy"}

                        </div>

                        <h2 className="mt-5 text-3xl font-black leading-tight sm:text-4xl lg:text-5xl">

                            Learn by doing.

                            <span className="mt-1 block text-blue-200">

                                Build real technical skills.

                            </span>

                        </h2>

                        <p className="mt-4 max-w-xl text-sm leading-7 text-blue-100/80 sm:text-base">

                            Explore your dedicated academic term laboratories,
                            complete interactive practical lessons and
                            continue your learning from where you stopped.

                        </p>

                        <div className="mt-6 flex flex-wrap gap-3">

                            {resumeLaboratory && (

                                <button
                                    type="button"
                                    onClick={() =>
                                        resumeLaboratoryWork(
                                            resumeLaboratory
                                        )
                                    }
                                    className="flex items-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-black text-blue-700 transition hover:bg-blue-50"
                                >

                                    <Play size={18} />

                                    {Number(
                                        resumeLaboratory.started_exercises
                                    ) > 0
                                        ? "Continue learning"
                                        : "Start practical learning"}

                                    <ArrowRight size={17} />

                                </button>

                            )}

                            <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-xs font-semibold text-blue-100">

                                <Sparkles size={16} />

                                Interactive learning

                            </div>

                        </div>

                    </div>

                </section>

                {/* STATISTICS */}

                <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 sm:gap-4">

                    <StatCard
                        icon={Layers3}
                        label="Term laboratories"
                        value={laboratories.length}
                        color="text-blue-600"
                    />

                    <StatCard
                        icon={BookOpen}
                        label="Practical lessons"
                        value={totalLessons}
                        color="text-violet-600"
                    />

                    <StatCard
                        icon={FlaskConical}
                        label="Total exercises"
                        value={summary.total_exercises || 0}
                        color="text-cyan-600"
                    />

                    <StatCard
                        icon={CheckCircle2}
                        label="Completed exercises"
                        value={summary.completed_exercises || 0}
                        color="text-emerald-600"
                    />

                </section>

                {/* OVERALL PROGRESS */}

                <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#0c1627] sm:p-6">

                    <div className="mb-4 flex items-center justify-between gap-3">

                        <div className="flex items-center gap-3">

                            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600 dark:bg-emerald-500/10">

                                <Trophy size={23} />

                            </div>

                            <div>

                                <h3 className="font-black">

                                    Overall practical progress

                                </h3>

                                <p className="mt-1 text-xs text-slate-500">

                                    Across all your term laboratories

                                </p>

                            </div>

                        </div>

                        <span className="text-2xl font-black text-emerald-600">

                            {Math.round(overallProgress)}%

                        </span>

                    </div>

                    <ProgressBar
                        value={overallProgress}
                        color="bg-emerald-500"
                    />

                    <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-slate-500">

                        <span>

                            {summary.completed_exercises || 0} of{" "}
                            {summary.total_exercises || 0} exercises completed

                        </span>

                        <span>

                            {summary.started_exercises || 0} in progress

                        </span>

                    </div>

                </section>

                {/* REFRESH ERROR */}

                {error && (

                    <div
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300"
                    >

                        {error}

                    </div>

                )}

                {/* TERM LABORATORIES */}

                <section>

                    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">

                        <div>

                            <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-blue-600 dark:text-blue-400">

                                Your academic laboratories

                            </p>

                            <h2 className="mt-2 text-2xl font-black">

                                {enrollment.level_name} Laboratories

                            </h2>

                            <p className="mt-2 text-sm text-slate-500">

                                Choose a term to explore its practical lessons.

                            </p>

                        </div>

                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">

                            {laboratories.length} laboratories

                            <ChevronRight size={15} />

                        </div>

                    </div>

                    {laboratories.length > 0 ? (

                        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

                            {laboratories.map((laboratory) => (

                                <TermLaboratoryCard
                                    key={laboratory.id}
                                    laboratory={laboratory}
                                    onOpen={openLaboratory}
                                    onResume={resumeLaboratoryWork}
                                />

                            ))}

                        </div>

                    ) : (

                        <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-white/10 dark:bg-[#0c1627]">

                            <FlaskConical
                                size={45}
                                className="mx-auto text-slate-400"
                            />

                            <h3 className="mt-4 text-lg font-black">

                                No laboratories available yet

                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">

                                Your practical laboratories will appear here
                                once they have been published for your
                                academic curriculum.

                            </p>

                        </div>

                    )}

                </section>

                {/* FOOTER */}

                <footer className="border-t border-slate-200 py-5 text-center text-xs text-slate-400 dark:border-white/10">

                    AB Tech Bridge Academy · Practical Learning Environment

                </footer>

            </main>

        </div>
    );
}