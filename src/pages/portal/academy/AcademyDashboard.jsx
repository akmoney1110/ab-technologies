import DashboardAnnouncements from "./director/DashboardAnnouncements";
import StudentFaculty from "./StudentFaculty";
import { API_BASE_URL } from "../../../config/site.js";
// PROMOTION_DASHBOARD_V2
import PendingPromotionCard from "./PendingPromotionCard";
import SpecializationNotice from "./SpecializationNotice";

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AcademicPerformance from "./AcademicPerformance";
import {
    BookOpen,
    GraduationCap,
    CalendarDays,
    Clock3,
    Target,
    Trophy,
    ArrowRight,
    ArrowUpRight,
    Sparkles,
    Laptop,
    ClipboardCheck,
    Monitor,
    Layers3,
    BookMarked,
    RefreshCw,
    CheckCircle2,
    CircleAlert,
    Compass,
    ChartNoAxesCombined,
    CalendarCheck,
    ChevronRight,
    Play,
    FlaskConical,
    UserRound,
    BookOpenCheck,
    Timer,
    CircleDashed,
    Rocket, // ADD THIS
} from "lucide-react";

const API_URL =
    API_BASE_URL || "http://127.0.0.1:8000";

/* -------------------------------------------------------
   HELPERS
------------------------------------------------------- */

const formatNumber = (value) =>
    new Intl.NumberFormat().format(Number(value || 0));

const getDisplayName = (value) => {
    if (!value) return "Not available";

    if (typeof value === "string") return value;

    return (
        value.name ||
        value.title ||
        value.version ||
        "Not available"
    );
};

const getGreeting = () => {
    const hour = new Date().getHours();

    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";

    return "Good evening";
};

const formatDate = (value) => {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return new Intl.DateTimeFormat("en-NG", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(date);
};

const formatDuration = (minutes) => {
    const total = Number(minutes || 0);

    const hours = Math.floor(total / 60);
    const remainingMinutes = total % 60;

    if (hours === 0) return `${remainingMinutes} min`;

    if (remainingMinutes === 0) return `${hours} hr`;

    return `${hours} hr ${remainingMinutes} min`;
};

const formatStatus = (value) => {
    if (!value) return "Not available";

    return String(value)
        .replaceAll("_", " ")
        .toLowerCase()
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const isLessonAvailable = (lesson) => lesson?.is_published === true && lesson?.is_available === true && lesson?.is_locked !== true;

const getAllLessons = (subjects = []) => {
    return subjects.flatMap((subject) =>
        (subject.modules || []).flatMap((module) =>
            (module.lessons || []).map((lesson) => ({
                ...lesson,
                subject_name: subject.name,
                module_name: module.title,
            }))
        )
    );
};

const getSubjectProgress = (subject) => {
    const lessons = (subject.modules || []).flatMap(
        (module) => module.lessons || []
    );

    const availableLessons = lessons.filter(isLessonAvailable);
    const total = availableLessons.length;

    const completed = availableLessons.filter(
        (lesson) => lesson.progress?.completed
    ).length;

    return {
        total,
        completed,
        remaining: Math.max(total - completed, 0),
        percentage: total
            ? Math.round((completed / total) * 100)
            : 0,
    };
};

/* -------------------------------------------------------
   PROGRESS RING
------------------------------------------------------- */

function ProgressRing({ progress = 0 }) {
    const percentage = Math.min(
        100,
        Math.max(0, Number(progress) || 0)
    );

    const radius = 43;
    const circumference = 2 * Math.PI * radius;

    const offset =
        circumference - (percentage / 100) * circumference;

    return (
        <div className="relative flex h-36 w-36 items-center justify-center">
            <svg
                viewBox="0 0 100 100"
                className="h-full w-full -rotate-90"
            >
                <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    className="text-white/15"
                />

                <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeLinecap="round"
                    fill="none"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    className="text-[#C4A265] transition-all duration-1000"
                />
            </svg>

            <div className="absolute text-center text-white">
                <p className="text-3xl font-bold">
                    {Math.round(percentage)}%
                </p>

                <p className="mt-1 text-[10px] text-slate-200">
                    Completed
                </p>
            </div>
        </div>
    );
}

/* -------------------------------------------------------
   STAT CARD
------------------------------------------------------- */

function StatCard({
    icon: Icon,
    label,
    value,
    description,
    color,
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-white/10 dark:bg-[#0b1728]">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        {label}
                    </p>

                    <p className="mt-3 text-3xl font-bold tracking-tight">
                        {value}
                    </p>
                </div>

                <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}
                >
                    <Icon size={21} />
                </div>
            </div>

            <p className="mt-3 text-xs leading-5 text-slate-400">
                {description}
            </p>
        </div>
    );
}

/* -------------------------------------------------------
   INFORMATION ITEM
------------------------------------------------------- */

function InformationItem({ icon: Icon, label, value }) {
    return (
        <div className="rounded-xl bg-slate-50 p-4 dark:bg-white/[0.035]">
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Icon size={15} />
                {label}
            </div>

            <p className="mt-2 break-words font-semibold">
                {value || "Not available"}
            </p>
        </div>
    );
}

/* -------------------------------------------------------
   SECTION HEADER
------------------------------------------------------- */

function SectionHeader({
    eyebrow,
    title,
    description,
    icon: Icon,
}) {
    return (
        <div className="mb-5">
            <div className="flex items-center gap-2 text-[#10254C] dark:text-[#C4A265]">
                {Icon && <Icon size={17} />}

                <span className="text-xs font-bold tracking-wider">
                    {eyebrow}
                </span>
            </div>

            <h2 className="mt-2 text-xl font-bold">
                {title}
            </h2>

            {description && (
                <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    {description}
                </p>
            )}
        </div>
    );
}

/* -------------------------------------------------------
   LESSON STATUS
------------------------------------------------------- */

function LessonStatus({ progress, lesson }) {
    if (!isLessonAvailable(lesson)) {
        return <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600"><CircleDashed size={15} />Coming soon</span>;
    }
    if (progress?.completed) {
        return (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                <CheckCircle2 size={15} />
                Completed
            </span>
        );
    }

    if (progress?.started) {
        return (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#10254C]">
                <Play size={14} />
                In progress
            </span>
        );
    }

    return (
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <CircleDashed size={14} />
            Not started
        </span>
    );
}

/* -------------------------------------------------------
   MAIN DASHBOARD
------------------------------------------------------- */

export default function AcademyDashboard() {
    const navigate = useNavigate();

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [view, setView] = useState("overview");

    /* ---------------------------------------------------
       LOAD AUTHENTICATED STUDENT DATA
    --------------------------------------------------- */

    useEffect(() => {
        const controller = new AbortController();

        const loadDashboard = async () => {
            const token = localStorage.getItem("access_token");

            if (!token) {
                navigate("/academy/register", { replace: true });
                return;
            }

            try {
                setLoading(true);
                setError("");

                const response = await fetch(
                    `${API_URL}/api/learning/student/my-enrollment/`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`,
                            "Content-Type": "application/json",
                        },
                        signal: controller.signal,
                    }
                );

                let data = {};

                try {
                    data = await response.json();
                } catch {
                    data = {};
                }

                if (response.status === 401) {
                    throw new Error(
                        "Your session has expired. Please sign in again."
                    );
                }

                if (
                    response.status === 404 &&
                    data.enrolled === false
                ) {
                    navigate("/academy/enroll", {
                        replace: true,
                    });
                    return;
                }

                if (!response.ok) {
                    throw new Error(
                        data.detail ||
                        data.message ||
                        "We could not load your academic information."
                    );
                }

                if (
                    data.enrolled !== true ||
                    !data.enrollment
                ) {
                    navigate("/academy/enroll", {
                        replace: true,
                    });
                    return;
                }

                if (data.curriculum_configured === false) {
                    throw new Error(
                        data.message ||
                        "Your curriculum has not been configured yet."
                    );
                }

                setDashboard(data);

            } catch (err) {
                if (err.name !== "AbortError") {
                    setError(
                        err.message ||
                        "Something went wrong while loading your dashboard."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        loadDashboard();

        return () => controller.abort();
    }, [navigate, refreshKey]);

    useEffect(() => {
        const refresh = () => setRefreshKey(value => value + 1);
        window.addEventListener("academy:progression-updated", refresh);
        window.addEventListener("academy:assessment-completed", refresh);
        return () => {
            window.removeEventListener("academy:progression-updated", refresh);
            window.removeEventListener("academy:assessment-completed", refresh);
        };
    }, []);

    /* ---------------------------------------------------
       REAL DATA FROM THE API
    --------------------------------------------------- */

    const student = dashboard?.student;
    const enrollment = dashboard?.enrollment;
    const academicProgress = dashboard?.progress;

    const firstName = useMemo(() => {
        const user = JSON.parse(
            localStorage.getItem("ab_user") || "{}"
        );

        return (
            student?.full_name?.trim()?.split(/\s+/)[0] ||
            user.first_name ||
            user.firstName ||
            user.full_name?.split(" ")[0] ||
            "Student"
        );
    }, [student]);

    const subjects = dashboard?.curriculum || [];

    const allLessons = useMemo(
        () => getAllLessons(subjects).filter(isLessonAvailable),
        [subjects]
    );

    const totalLessons = Number(
        academicProgress?.total_lessons ??
        dashboard?.total_lessons ??
        0
    );

    const completedLessons = Number(
        academicProgress?.completed_lessons ??
        dashboard?.completed_lessons ??
        0
    );

    const remainingLessons = Number(
        academicProgress?.remaining_lessons ??
        Math.max(totalLessons - completedLessons, 0)
    );

    const progressPercentage = Number(
        academicProgress?.percentage ??
        dashboard?.progress_percentage ??
        0
    );

    const learningMinutes = Number(
        academicProgress?.total_learning_minutes ??
        dashboard?.total_learning_minutes ??
        0
    );

    const totalSubjects = subjects.length;

    const totalModules = subjects.reduce(
        (total, subject) =>
            total + (subject.modules?.length || 0),
        0
    );

    const totalExercises = allLessons.reduce(
        (total, lesson) =>
            total + (lesson.practical_exercises?.length || 0),
        0
    );

    const labSessions = dashboard?.lab_sessions || [];

    const completedLabSessions = labSessions.filter(
        (session) =>
            String(session.status).toUpperCase() === "COMPLETED"
    ).length;

    const programme = getDisplayName(enrollment?.programme);
    const level = getDisplayName(enrollment?.level);
    const curriculum = getDisplayName(enrollment?.curriculum);
    const academicYear = getDisplayName(enrollment?.academic_year);
    const academicClass = getDisplayName(enrollment?.academic_class);

    const currentTerm = getDisplayName(dashboard?.current_term);

    const learningMode = enrollment?.learning_mode
        ? formatStatus(enrollment.learning_mode)
        : "Not available";

    const enrollmentStatus = formatStatus(enrollment?.status);

    const lastActivity = academicProgress?.last_activity_at;

    const enrolledAt = enrollment?.enrolled_at;

    const recentLessons = [...allLessons]
        .filter(
            (lesson) =>
                lesson.progress?.started ||
                lesson.progress?.completed
        )
        .sort((a, b) => {
            const dateA = new Date(
                a.progress?.completed_at ||
                a.progress?.started_at ||
                0
            ).getTime();

            const dateB = new Date(
                b.progress?.completed_at ||
                b.progress?.started_at ||
                0
            ).getTime();

            return dateB - dateA;
        })
        .slice(0, 5);

    /* ---------------------------------------------------
       LOADING STATE
    --------------------------------------------------- */

    if (loading) {
        return (
            <div className="flex min-h-[65vh] flex-col items-center justify-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#C4A265]/10 text-[#10254C]">
                    <RefreshCw
                        size={27}
                        className="animate-spin"
                    />
                </div>

                <h2 className="mt-5 text-lg font-semibold">
                    Preparing your learning space
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                    Retrieving your academic records and learning progress...
                </p>
            </div>
        );
    }

    /* ---------------------------------------------------
       ERROR STATE
    --------------------------------------------------- */

    if (error) {
        const sessionExpired = error
            .toLowerCase()
            .includes("session has expired");

        return (
            <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
                    <CircleAlert size={28} />
                </div>

                <h2 className="mt-5 text-xl font-bold">
                    We couldn't load your dashboard
                </h2>

                <p className="mt-2 text-sm leading-6 text-slate-500">
                    {error}
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                    {!sessionExpired && (
                        <button
                            onClick={() =>
                                setRefreshKey((value) => value + 1)
                            }
                            className="rounded-xl bg-[#10254C] px-5 py-3 text-sm font-semibold text-white hover:bg-[#091831]"
                        >
                            Try again
                        </button>
                    )}

                    {sessionExpired && (
                        <button
                            onClick={() =>
                                navigate("/academy/register")
                            }
                            className="rounded-xl bg-[#10254C] px-5 py-3 text-sm font-semibold text-white hover:bg-[#091831]"
                        >
                            Sign in again
                        </button>
                    )}
                </div>
            </div>
        );
    }

    /* ---------------------------------------------------
       DASHBOARD UI
    --------------------------------------------------- */

    const percent = Math.max(0, Math.min(100, Number(progressPercentage) || 0));
    const labPercent = labSessions.length ? Math.round(completedLabSessions / labSessions.length * 100) : 0;
    const panel = "rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-white/10 dark:bg-[#0b1728]";
    const tabs = [["overview", "Overview", ChartNoAxesCombined], ["curriculum", "Curriculum", BookOpen], ["activity", "Learning activity", Clock3], ["performance", "Academic performance", Trophy], ["records", "Academic information", GraduationCap]];
    return (
        <div className="space-y-6 pb-10">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <div><p className="text-[11px] font-bold uppercase tracking-[.22em] text-[#98753B] dark:text-[#C4A265]">First Tech Academy / Student portal</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#10254C] dark:text-white">{getGreeting()}, {firstName}.</h1><p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Your academic workspace</p></div>
                <button type="button" onClick={() => setRefreshKey(v => v + 1)} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium dark:border-white/10 dark:bg-[#0b1728]"><RefreshCw size={15} /> Refresh</button>
            </header>
            <SpecializationNotice />
<DashboardAnnouncements />
            

            {(dashboard?.pending_promotions || []).map(promotion => (
                <PendingPromotionCard
                    key={promotion.promotion_id}
                    promotion={promotion}
                />
            ))}



            <section className="relative isolate overflow-hidden rounded-2xl bg-[#10254C] p-6 text-white sm:p-8">
                <img alt="" aria-hidden="true" src={`${import.meta.env.BASE_URL}branding/780A0664-DCB9-47E9-8522-CB1E1AA1F8CB.PNG`} className="pointer-events-none absolute -right-12 -top-20 -z-10 w-96 opacity-10" />
                <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
                    <div><div className="flex flex-wrap items-center gap-3 text-xs text-[#E4CFA8]"><span className="uppercase tracking-[.18em]">Current academic placement</span><span className="rounded border border-white/20 px-2 py-1">{enrollmentStatus}</span></div><h2 className="mt-3 text-3xl font-semibold sm:text-4xl">{level}</h2><p className="mt-2 text-sm text-slate-200">{programme}</p><div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-200"><span>{currentTerm}</span><span>{academicYear}</span><span>{learningMode}</span><StudentFaculty compact form={level} term={dashboard?.current_term?.term_number} /></div><div className="mt-6 flex flex-wrap gap-2"><button onClick={() => navigate('/portal/academy/lessons')} className="inline-flex items-center gap-2 rounded-lg bg-[#C4A265] px-4 py-3 text-sm font-bold text-[#091831]">{dashboard?.read_only ? 'Review completed Form' : 'Continue learning'}<ArrowRight size={16} /></button><button onClick={() => navigate('/portal/academy/examinations')} className="rounded-lg border border-white/30 px-4 py-3 text-sm">Examination centre</button></div></div>
                    <ProgressRing progress={progressPercentage} />
                </div>
            </section>
            <nav aria-label="Dashboard sections" className="flex gap-1 overflow-x-auto border-b border-slate-200 dark:border-white/10">
                {tabs.map(([id, label, Icon]) => <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)} className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold ${view === id ? 'border-[#C4A265] text-[#10254C] dark:text-[#C4A265]' : 'border-transparent text-slate-500 dark:text-slate-400'}`}><Icon size={16} />{label}</button>)}
            </nav>
            <div className="relative isolate space-y-6 rounded-2xl">
                {/* Decorative crest behind the currently selected dashboard section. */}
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-2xl">
                    <img alt="" src={`${import.meta.env.BASE_URL}branding/780A0664-DCB9-47E9-8522-CB1E1AA1F8CB.PNG`}
                        className="absolute left-1/2 top-8 w-[min(85%,580px)] -translate-x-1/2 object-contain"
                        style={{ opacity: 0.24 }} />
                </div>
                <style>{`
            .fta-active-dashboard > .grid > .bg-white,
            .fta-active-dashboard > section.bg-white,
            .fta-active-dashboard > section.grid > .bg-white {
              background-color: rgba(255,255,255,.76);
            }
            .dark .fta-active-dashboard > .grid > .bg-white,
            .dark .fta-active-dashboard > section.bg-white,
            .dark .fta-active-dashboard > section.grid > .bg-white {
              background-color: rgba(11,23,40,.80);
            }
          `}</style>
                <div className="fta-active-dashboard relative space-y-6">
                    {view === 'overview' && <>
                        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            {[[BookOpen, 'Total lessons', formatNumber(totalLessons)], [CheckCircle2, 'Completed', formatNumber(completedLessons)], [Target, 'Remaining', formatNumber(remainingLessons)], [Clock3, 'Learning time', formatDuration(learningMinutes)]].map(([Icon, label, value]) => <div key={label} className={panel}><div className="flex items-center justify-between gap-2 text-sm text-slate-500 dark:text-slate-400">{label}<Icon size={19} className="text-[#98753B]" /></div><p className="mt-3 text-3xl font-semibold tabular-nums text-[#10254C] dark:text-white">{value}</p></div>)}
                        </div>
                        <div className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
                            <section className={panel}><h2 className="text-lg font-semibold">Subject attainment</h2><p className="mt-1 text-xs text-slate-500">Available lesson completion by subject</p><div className="mt-6 space-y-5">{subjects.length ? subjects.map(subject => { const p = getSubjectProgress(subject); return <div key={subject.id}><div className="mb-2 flex justify-between gap-3 text-sm"><span>{subject.name}</span><span className="shrink-0 tabular-nums text-slate-500">{p.completed}/{p.total} · {p.percentage}%</span></div><div role="img" aria-label={`${subject.name}: ${p.percentage}% completed`} className="h-3 overflow-hidden rounded bg-slate-100 dark:bg-white/10"><div className="h-full rounded bg-[#10254C] dark:bg-[#C4A265]" style={{ width: `${p.percentage}%` }} /></div></div> }) : <p className="text-sm text-slate-500">No subjects configured.</p>}</div><button onClick={() => setView('curriculum')} className="mt-6 text-sm font-semibold text-[#98753B]">Explore curriculum →</button></section>
                            <section className={panel}><h2 className="text-lg font-semibold">Learning distribution</h2><p className="mt-1 text-xs text-slate-500">Recorded lesson completion</p><div role="img" aria-label={`${percent}% completed`} className="mx-auto my-5 flex h-40 w-40 items-center justify-center rounded-full" style={{ background: `conic-gradient(#C4A265 ${percent}%, #E2E8F0 0)` }}><div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-white dark:bg-[#0b1728]"><strong className="text-3xl tabular-nums">{totalLessons ? `${percent}%` : '—'}</strong><span className="text-xs text-slate-500">Completed</span></div></div><div className="flex justify-between text-xs"><span>Completed · {completedLessons}</span><span>Remaining · {remainingLessons}</span></div></section>
                        </div>
                        <div className="grid gap-4 lg:grid-cols-2"><section className={panel}><h2 className="text-lg font-semibold">Practical learning</h2><p className="mt-2 text-3xl font-semibold">{completedLabSessions}<span className="text-base font-normal text-slate-500"> / {labSessions.length} sessions</span></p><div className="mt-4 h-3 rounded bg-slate-100 dark:bg-white/10"><div className="h-full rounded bg-[#C4A265]" style={{ width: `${labPercent}%` }} /></div><p className="mt-2 text-xs text-slate-500">{labPercent}% of recorded sessions completed · {totalExercises} available exercises</p><button onClick={() => setView('activity')} className="mt-4 text-sm font-semibold text-[#98753B]">View activity →</button></section><section className={panel}><h2 className="text-lg font-semibold">Curriculum at a glance</h2><div className="mt-5 grid grid-cols-2 gap-4">{[[totalSubjects, 'Subjects'], [totalModules, 'Modules'], [totalExercises, 'Exercises'], [labSessions.length, 'Lab sessions']].map(([v, l]) => <div key={l}><p className="text-2xl font-semibold tabular-nums">{v}</p><p className="text-xs text-slate-500">{l}</p></div>)}</div></section></div>
                    </>}
                    <div hidden={view !== 'performance'}><AcademicPerformance enrollmentId={enrollment?.id} /></div>
                    {view === 'records' && <>
                        <section
                            id="academic-overview"
                            className="grid gap-5 lg:grid-cols-3"
                        >
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#0b1728] lg:col-span-2">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="text-lg font-bold">
                                            My academic information
                                        </h2>

                                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                            Your registered academic placement.
                                        </p>
                                    </div>

                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C4A265]/10 text-[#10254C]">
                                        <GraduationCap size={22} />
                                    </div>
                                </div>

                                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                                    <InformationItem
                                        icon={BookMarked}
                                        label="Programme"
                                        value={programme}
                                    />

                                    <InformationItem
                                        icon={GraduationCap}
                                        label="Academic level"
                                        value={level}
                                    />

                                    <InformationItem
                                        icon={Layers3}
                                        label="Curriculum"
                                        value={curriculum}
                                    />

                                    <InformationItem
                                        icon={CalendarDays}
                                        label="Academic year"
                                        value={academicYear}
                                    />

                                    <InformationItem
                                        icon={Monitor}
                                        label="Learning mode"
                                        value={learningMode}
                                    />

                                    <InformationItem
                                        icon={UserRound}
                                        label="Academic class"
                                        value={
                                            academicClass === "Not available" ? "Not assigned" : academicClass
                                        }
                                    />
                                </div>
                            </div>

                            {/* CURRENT TERM */}

                            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#0b1728]">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C4A265]/10 text-[#98753B]">
                                    <CalendarCheck size={22} />
                                </div>

                                <h3 className="mt-5 text-lg font-bold">
                                    Current academic term
                                </h3>

                                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                    Your current learning period.
                                </p>

                                <div className="mt-5 rounded-xl border border-[#C4A265]/30 bg-[#F8F3E9] p-4 dark:border-blue-400/20 dark:bg-blue-400/5">
                                    <p className="text-xs font-medium text-[#10254C] dark:text-[#C4A265]">
                                        CURRENT TERM
                                    </p>

                                    <p className="mt-2 text-xl font-bold text-[#10254C] dark:text-slate-200">
                                        {currentTerm}
                                    </p>

                                    {dashboard?.current_term?.term_number && (
                                        <p className="mt-1 text-xs text-blue-700/70 dark:text-blue-200/70">
                                            Term {dashboard.current_term.term_number}
                                        </p>
                                    )}
                                </div>

                                <div className="mt-5 space-y-3">
                                    <div className="flex items-center justify-between gap-3 text-sm">
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Enrolled on
                                        </span>

                                        <span className="font-medium">
                                            {formatDate(enrolledAt)}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between gap-3 text-sm">
                                        <span className="text-slate-500 dark:text-slate-400">
                                            Last activity
                                        </span>

                                        <span className="font-medium">
                                            {formatDate(lastActivity)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </section>

                    </>}
                    {view === 'curriculum' && <>
                        <section>
                            <SectionHeader
                                eyebrow="CURRICULUM OVERVIEW"
                                title="Your academic curriculum"
                                description="An overview of the actual subjects, modules and lessons configured for your current term."
                                icon={BookMarked}
                            />

                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                <StatCard
                                    icon={BookMarked}
                                    label="Subjects"
                                    value={formatNumber(totalSubjects)}
                                    description="Subjects in your current term"
                                    color="bg-[#C4A265]/10 text-[#10254C]"
                                />

                                <StatCard
                                    icon={Layers3}
                                    label="Modules"
                                    value={formatNumber(totalModules)}
                                    description="Modules in your curriculum outline"
                                    color="bg-[#C4A265]/10 text-[#98753B]"
                                />

                                <StatCard
                                    icon={FlaskConical}
                                    label="Practical exercises"
                                    value={formatNumber(totalExercises)}
                                    description="Exercises attached to published lessons"
                                    color="bg-emerald-500/10 text-emerald-600"
                                />

                                <StatCard
                                    icon={Laptop}
                                    label="Lab sessions"
                                    value={formatNumber(labSessions.length)}
                                    description="Your recorded practical lab sessions"
                                    color="bg-amber-500/10 text-amber-600"
                                />
                            </div>
                        </section>

                        <section id="my-learning">
                            <SectionHeader
                                eyebrow="MY LEARNING"
                                title="Subjects and modules"
                                description="Explore the subjects and modules that make up your current curriculum."
                                icon={BookOpen}
                            />

                            {subjects.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center dark:border-white/10 dark:bg-[#0b1728]">
                                    <BookOpen
                                        size={32}
                                        className="mx-auto text-slate-400"
                                    />

                                    <h3 className="mt-3 font-semibold">
                                        No subjects configured yet
                                    </h3>

                                    <p className="mt-2 text-sm text-slate-500">
                                        There are currently no subjects configured for this term.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-5">
                                    {subjects.map((subject) => {
                                        const subjectProgress =
                                            getSubjectProgress(subject);

                                        return (
                                            <div
                                                key={subject.id}
                                                className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-white/10 dark:bg-[#0b1728]"
                                            >
                                                <div className="border-b border-slate-100 p-5 dark:border-white/10 sm:p-6">
                                                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                                        <div>
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <h3 className="text-lg font-bold">
                                                                    {subject.name}
                                                                </h3>

                                                                {subject.code && (
                                                                    <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500 dark:bg-white/5">
                                                                        {subject.code}
                                                                    </span>
                                                                )}
                                                            </div>

                                                            {subject.description && (
                                                                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
                                                                    {subject.description}
                                                                </p>
                                                            )}
                                                        </div>

                                                        <div className="flex gap-4 text-xs text-slate-500">
                                                            <div>
                                                                <p className="text-lg font-bold text-slate-900 dark:text-white">
                                                                    {subject.modules?.length || 0}
                                                                </p>
                                                                Modules
                                                            </div>

                                                            <div>
                                                                <p className="text-lg font-bold text-slate-900 dark:text-white">
                                                                    {subjectProgress.total}
                                                                </p>
                                                                Lessons
                                                            </div>

                                                            <div>
                                                                <p className="text-lg font-bold text-emerald-600">
                                                                    {subjectProgress.completed}
                                                                </p>
                                                                Completed
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div className="mt-5">
                                                        <div className="mb-2 flex items-center justify-between text-xs">
                                                            <span className="text-slate-500">
                                                                Subject progress
                                                            </span>

                                                            <span className="font-semibold">
                                                                {subjectProgress.percentage}%
                                                            </span>
                                                        </div>

                                                        <div className="h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
                                                            <div
                                                                className="h-full rounded-full bg-[#10254C] transition-all"
                                                                style={{
                                                                    width: `${subjectProgress.percentage}%`,
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>

                                                <details className="group border-t border-slate-100 p-5 dark:border-white/10 sm:p-6"><summary className="cursor-pointer text-sm font-semibold text-[#10254C] dark:text-[#C4A265]">Explore modules and lessons</summary><div className="mt-4 space-y-4">
                                                    {(subject.modules || []).length === 0 ? (
                                                        <p className="text-sm text-slate-500">
                                                            No modules are currently configured.
                                                        </p>
                                                    ) : (
                                                        subject.modules.map((module) => (
                                                            <div
                                                                key={module.id}
                                                                className="rounded-xl bg-slate-50 p-4 dark:bg-white/[0.035]"
                                                            >
                                                                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                                                                    <div>
                                                                        <h4 className="font-semibold">
                                                                            {module.title}
                                                                        </h4>

                                                                        {module.description && (
                                                                            <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                                                                                {module.description}
                                                                            </p>
                                                                        )}
                                                                    </div>

                                                                    <span className="text-xs text-slate-500">
                                                                        {module.lessons?.length || 0} lessons
                                                                    </span>
                                                                </div>

                                                                <div className="mt-4 space-y-2">
                                                                    {(module.lessons || []).map(
                                                                        (lesson) => (
                                                                            <div
                                                                                key={lesson.id}
                                                                                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-[#0b1728] sm:flex-row sm:items-center"
                                                                            >
                                                                                <div className="flex min-w-0 items-start gap-3">
                                                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#C4A265]/10 text-[#10254C]">
                                                                                        <BookOpen size={17} />
                                                                                    </div>

                                                                                    <div className="min-w-0">
                                                                                        <p className="font-medium">
                                                                                            {lesson.title}
                                                                                        </p>

                                                                                        <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                                                                                            {lesson.duration_minutes ? (
                                                                                                <span>
                                                                                                    <Clock3
                                                                                                        size={12}
                                                                                                        className="mr-1 inline"
                                                                                                    />
                                                                                                    {lesson.duration_minutes} min
                                                                                                </span>
                                                                                            ) : null}

                                                                                            {lesson.practical_exercises?.length > 0 && (
                                                                                                <span>
                                                                                                    <FlaskConical
                                                                                                        size={12}
                                                                                                        className="mr-1 inline"
                                                                                                    />
                                                                                                    {lesson.practical_exercises.length} practical exercise(s)
                                                                                                </span>
                                                                                            )}
                                                                                        </div>
                                                                                    </div>
                                                                                </div>

                                                                                <div className="flex items-center justify-between gap-3 sm:justify-end">
                                                                                    <LessonStatus
                                                                                        progress={lesson.progress}
                                                                                        lesson={lesson}
                                                                                    />

                                                                                    {isLessonAvailable(lesson) ? (
                                                                                        <button
                                                                                            onClick={() => navigate(`/portal/academy/lessons/${lesson.id}?enrollment_id=${enrollment?.id}`)}
                                                                                            className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-[#10254C] transition hover:bg-[#F8F3E9] dark:hover:bg-[#C4A265]/10"
                                                                                        >
                                                                                            Open lesson
                                                                                            <ChevronRight size={14} />
                                                                                        </button>
                                                                                    ) : (
                                                                                        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-500 dark:bg-white/10">Coming soon</span>
                                                                                    )}
                                                                                </div>
                                                                            </div>
                                                                        )
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ))
                                                    )}
                                                </div></details>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </section>

                    </>}
                    {view === 'activity' && <>
                        <section className="grid gap-5 lg:grid-cols-2">
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#0b1728]">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-lg font-bold">
                                            Recent learning activity
                                        </h2>

                                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                            Lessons you have started or completed.
                                        </p>
                                    </div>

                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C4A265]/10 text-[#10254C]">
                                        <ChartNoAxesCombined size={20} />
                                    </div>
                                </div>

                                <div className="mt-5 space-y-3">
                                    {recentLessons.length === 0 ? (
                                        <div className="rounded-xl bg-slate-50 p-5 text-center dark:bg-white/[0.035]">
                                            <BookOpenCheck
                                                size={27}
                                                className="mx-auto text-slate-400"
                                            />

                                            <p className="mt-3 text-sm font-medium">
                                                No lesson activity recorded yet
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                                Your learning activity will appear here
                                                when you begin studying lessons.
                                            </p>
                                        </div>
                                    ) : (
                                        recentLessons.map((lesson) => (
                                            <div
                                                key={lesson.id}
                                                className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 dark:bg-white/[0.035]"
                                            >
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#C4A265]/10 text-[#10254C]">
                                                        <BookOpen size={17} />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-semibold">
                                                            {lesson.title}
                                                        </p>

                                                        <p className="mt-1 truncate text-xs text-slate-400">
                                                            {lesson.subject_name} · {lesson.module_name}
                                                        </p>
                                                    </div>
                                                </div>

                                                <LessonStatus
                                                    progress={lesson.progress} lesson={lesson}
                                                />
                                            </div>
                                        ))
                                    )}
                                </div>

                                <button
                                    onClick={() =>
                                        navigate("/portal/academy/lessons")
                                    }
                                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#10254C] hover:text-blue-700"
                                >
                                    Open my lessons
                                    <ArrowUpRight size={16} />
                                </button>
                            </div>

                            {/* PRACTICAL LAB ACTIVITY */}

                            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-[#0b1728]">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <h2 className="text-lg font-bold">
                                            Practical lab activity
                                        </h2>

                                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                            Your recorded practical sessions.
                                        </p>
                                    </div>

                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C4A265]/10 text-[#98753B]">
                                        <Laptop size={20} />
                                    </div>
                                </div>

                                <div className="mt-5 grid grid-cols-2 gap-3">
                                    <div className="rounded-xl bg-slate-50 p-4 dark:bg-white/[0.035]">
                                        <p className="text-2xl font-bold">
                                            {formatNumber(labSessions.length)}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            Recorded sessions
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-slate-50 p-4 dark:bg-white/[0.035]">
                                        <p className="text-2xl font-bold text-emerald-600">
                                            {formatNumber(completedLabSessions)}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            Completed sessions
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-5 space-y-3">
                                    {labSessions.length === 0 ? (
                                        <div className="rounded-xl bg-slate-50 p-5 text-center dark:bg-white/[0.035]">
                                            <FlaskConical
                                                size={27}
                                                className="mx-auto text-slate-400"
                                            />

                                            <p className="mt-3 text-sm font-medium">
                                                No lab sessions recorded
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                                Your practical activity will appear
                                                here when you start a lab exercise.
                                            </p>
                                        </div>
                                    ) : (
                                        labSessions.slice(0, 4).map((session) => (
                                            <div
                                                key={session.id}
                                                className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3 dark:bg-white/[0.035]"
                                            >
                                                <div className="flex min-w-0 items-center gap-3">
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#C4A265]/10 text-[#98753B]">
                                                        <FlaskConical size={17} />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="truncate text-sm font-semibold">
                                                            {session.exercise_title}
                                                        </p>

                                                        <p className="mt-1 text-xs text-slate-400">
                                                            Started {formatDate(session.started_at)}
                                                        </p>
                                                    </div>
                                                </div>

                                                <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-500 dark:bg-white/10">
                                                    {formatStatus(session.status)}
                                                </span>
                                            </div>
                                        ))
                                    )}
                                </div>


                            </div>
                        </section>

                    </>}
                </div>
            </div>
            <footer className="flex flex-wrap justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-500 dark:border-white/10"><span>First Tech Academy</span><span>Learn. Build. Innovate.</span></footer>
        </div>
    );
}
