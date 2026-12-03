import { API_BASE_URL } from "../../../config/site.js";

import React, {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";

import {
    useNavigate,
    useParams,
    useLocation,
} from "react-router-dom";

import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    BookOpen,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock3,
    FlaskConical,
    GraduationCap,
    Layers3,
    Loader2,
    Menu,
    Play,
    RefreshCw,
    Search,
    Trophy,
    X,
} from "lucide-react";

import StudentLabPage from "./StudentLabPage";

/* ============================================================
   AB TECH BRIDGE ACADEMY

   STUDENT TERM LABORATORY

   Responsibilities:
   - Load the selected academic term laboratory
   - Display lessons and practical exercises
   - Track term progress
   - Navigate between exercises
   - Save before switching exercises
   - Embed the shared StudentLabPage controller

   IMPORTANT:
   This component does NOT manage individual laboratory
   sessions, engine state, assessments or submissions.

   StudentLabPage handles those responsibilities.
============================================================ */

/* ============================================================
   API CONFIGURATION
============================================================ */

const API_URL = (
    API_BASE_URL ||
    "http://127.0.0.1:8000"
).replace(/\/$/, "");

const API_BASE = `${API_URL}/api/learning`;

const LAB_BASE =
    "/portal/academy/practical-labs";

/* ============================================================
   API HELPERS
============================================================ */

function getToken() {
    return (
        localStorage.getItem("access_token") ||
        localStorage.getItem("access") ||
        ""
    );
}

async function apiRequest(path, options = {}) {
    const headers = new Headers(
        options.headers || {}
    );

    const token = getToken();

    if (token) {
        headers.set(
            "Authorization",
            `Bearer ${token}`
        );
    }

    headers.set(
        "Accept",
        "application/json"
    );

    const response = await fetch(
        `${API_BASE}${path}`,
        {
            ...options,
            headers,
        }
    );

    const raw = await response.text();

    let data = {};

    if (raw) {
        try {
            data = JSON.parse(raw);
        } catch {
            data = {
                detail: raw,
            };
        }
    }

    if (!response.ok) {
        throw new Error(
            data?.detail ||
            data?.message ||
            data?.error ||
            `Request failed with status ${response.status}.`
        );
    }

    return data;
}

/* ============================================================
   GENERAL HELPERS
============================================================ */

function safeObject(value) {
    return (
        value &&
        typeof value === "object" &&
        !Array.isArray(value)
    )
        ? value
        : {};
}

function safeArray(value) {
    return Array.isArray(value)
        ? value
        : [];
}

function normalizeId(value) {
    return String(value ?? "");
}

function sameId(first, second) {
    return (
        normalizeId(first) ===
        normalizeId(second)
    );
}

function isValidId(value) {
    return /^[1-9]\d*$/.test(
        normalizeId(value)
    );
}

function getExerciseStatus(exercise) {
    const status = String(
        exercise?.status || ""
    ).toUpperCase();

    if (
        exercise?.completed ||
        status === "COMPLETED"
    ) {
        return "COMPLETED";
    }

    if (
        exercise?.started ||
        status === "STARTED" ||
        status === "IN_PROGRESS"
    ) {
        return "STARTED";
    }

    return "NOT_STARTED";
}

function getExerciseTitle(exercise) {
    return (
        exercise?.title ||
        exercise?.lesson_title ||
        "Practical exercise"
    );
}

function getLessonTitle(exercise) {
    return (
        exercise?.lesson_title ||
        exercise?.title ||
        "Practical lesson"
    );
}

function getProgress(exercises) {
    const items = safeArray(exercises);

    const completed = items.filter(
        item =>
            getExerciseStatus(item) ===
            "COMPLETED"
    ).length;

    const started = items.filter(
        item =>
            getExerciseStatus(item) ===
            "STARTED"
    ).length;

    const total = items.length;

    return {
        total,
        completed,
        started,

        remaining:
            Math.max(
                0,
                total - completed
            ),

        percentage:
            total > 0
                ? Math.round(
                    completed / total * 100
                )
                : 0,
    };
}

/* ============================================================
   VALIDATE TERM RESPONSE

   Prevent exercises belonging to another academic term
   from appearing in the selected laboratory.
============================================================ */

function normalizeTermResponse(
    response,
    termId
) {
    const root = safeObject(
        response?.data || response
    );

    const laboratory = safeObject(
        root.laboratory
    );

    if (
        !laboratory.id ||
        !sameId(
            laboratory.term_id,
            termId
        )
    ) {
        throw new Error(
            "The requested academic term laboratory could not be loaded."
        );
    }

    const exercises = safeArray(
        root.exercises
    );

    const exerciseIds = new Set();

    for (const exercise of exercises) {
        if (!isValidId(exercise.id)) {
            throw new Error(
                "The laboratory contains an invalid practical exercise."
            );
        }

        if (
            !sameId(
                exercise.term_id,
                termId
            )
        ) {
            throw new Error(
                "The server returned an exercise outside the selected academic term."
            );
        }

        const id = normalizeId(
            exercise.id
        );

        if (exerciseIds.has(id)) {
            throw new Error(
                "The laboratory contains duplicate practical exercises."
            );
        }

        exerciseIds.add(id);
    }

    return {
        laboratory,

        exercises,

        curriculum: safeArray(
            root.curriculum
        ),

        navigation: safeArray(
            root.navigation
        ),

        resumeExerciseId:
            root.resume_exercise_id ||
            laboratory.resume_exercise_id ||
            null,
    };
}

/* ============================================================
   GROUP EXERCISES BY SUBJECT, MODULE AND LESSON

   Uses the existing exercise metadata returned by Django.

   Each lesson can contain more than one practical exercise.
============================================================ */

function buildLessonGroups(exercises) {
    const groups = new Map();

    for (const exercise of exercises) {
        const subjectId =
            exercise.subject_id ||
            exercise.subject_name ||
            "subject";

        const moduleId =
            exercise.module_id ||
            exercise.module_title ||
            "module";

        const lessonId =
            exercise.lesson_id ||
            exercise.lesson_title ||
            exercise.id;

        const key =
            `${subjectId}:${moduleId}:${lessonId}`;

        if (!groups.has(key)) {
            groups.set(key, {
                key,

                lessonId:
                    exercise.lesson_id,

                title:
                    getLessonTitle(exercise),

                subject:
                    exercise.subject_name ||
                    "Computer Studies",

                module:
                    exercise.module_title ||
                    "",

                exercises: [],
            });
        }

        groups.get(key)
            .exercises
            .push(exercise);
    }

    return Array.from(
        groups.values()
    );
}

/* ============================================================
   SHARED STYLES
============================================================ */

const BUTTON_BASE = `
    inline-flex
    min-h-[44px]
    min-w-0
    items-center
    justify-center
    gap-2
    rounded-xl
    px-4
    py-2.5
    text-xs
    font-bold
    transition
    focus-visible:outline
    focus-visible:outline-2
    focus-visible:outline-offset-2
    focus-visible:outline-blue-500
    disabled:cursor-not-allowed
    disabled:opacity-40
`;

const BUTTON_PRIMARY = `
    ${BUTTON_BASE}
    bg-blue-600
    text-white
    hover:bg-blue-500
`;

const BUTTON_SECONDARY = `
    ${BUTTON_BASE}
    border
    border-slate-200
    bg-white
    text-slate-700
    hover:bg-slate-100
    dark:border-white/10
    dark:bg-white/[0.04]
    dark:text-slate-200
    dark:hover:bg-white/10
`;

const PANEL = `
    min-w-0
    rounded-2xl
    border
    border-slate-200
    bg-white
    dark:border-white/10
    dark:bg-[#101c30]
`;

/* ============================================================
   PROGRESS BAR
============================================================ */

function ProgressBar({
    value = 0,
    className = "",
}) {
    const percentage = Math.max(
        0,
        Math.min(
            100,
            Number(value) || 0
        )
    );

    return (
        <div
            role="progressbar"
            aria-label="Laboratory progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percentage}
            className={`
                h-2
                w-full
                overflow-hidden
                rounded-full
                bg-slate-200
                dark:bg-white/10
                ${className}
            `}
        >
            <div
                className="
                    h-full
                    rounded-full
                    bg-gradient-to-r
                    from-blue-600
                    to-cyan-400
                    transition-all
                    duration-300
                "
                style={{
                    width: `${percentage}%`,
                }}
            />
        </div>
    );
}

/* ============================================================
   EXERCISE STATUS
============================================================ */

function ExerciseStatus({
    exercise,
    compact = false,
}) {
    const status =
        getExerciseStatus(exercise);

    if (status === "COMPLETED") {
        return (
            <span className="
                inline-flex
                shrink-0
                items-center
                gap-1.5
                text-xs
                font-semibold
                text-emerald-500
            ">
                <CheckCircle2 size={15} />

                {!compact && "Completed"}
            </span>
        );
    }

    if (status === "STARTED") {
        return (
            <span className="
                inline-flex
                shrink-0
                items-center
                gap-1.5
                text-xs
                font-semibold
                text-amber-500
            ">
                <Clock3 size={15} />

                {!compact && "In progress"}
            </span>
        );
    }

    return (
        <span className="
            inline-flex
            shrink-0
            items-center
            gap-1.5
            text-xs
            font-semibold
            text-slate-400
        ">
            <FlaskConical size={15} />

            {!compact && "Not started"}
        </span>
    );
}

/* ============================================================
   LOADING SCREEN
============================================================ */

function LaboratoryLoading() {
    return (
        <div className="
            fixed
            inset-0
            z-[100]
            flex
            items-center
            justify-center
            bg-slate-50
            p-5
            text-slate-900
            dark:bg-[#020611]
            dark:text-white
        ">
            <div className="max-w-sm text-center">
                <div className="
                    mx-auto
                    flex
                    h-20
                    w-20
                    items-center
                    justify-center
                    rounded-3xl
                    bg-blue-500/10
                    text-blue-500
                ">
                    <FlaskConical size={38} />
                </div>

                <Loader2
                    size={25}
                    className="
                        mx-auto
                        mt-6
                        animate-spin
                        text-blue-500
                    "
                />

                <h2 className="mt-5 text-xl font-black">
                    Preparing your laboratory
                </h2>

                <p className="
                    mt-2
                    text-sm
                    leading-6
                    text-slate-500
                ">
                    Loading your academic term,
                    lessons and practical exercises.
                </p>
            </div>
        </div>
    );
}

/* ============================================================
   ERROR SCREEN
============================================================ */

function LaboratoryError({
    message,
    onRetry,
    onBack,
}) {
    return (
        <div className="
            fixed
            inset-0
            z-[100]
            flex
            items-center
            justify-center
            bg-slate-50
            p-5
            text-slate-900
            dark:bg-[#020611]
            dark:text-white
        ">
            <section className={`
                ${PANEL}
                w-full
                max-w-md
                p-6
                text-center
                sm:p-8
            `}>
                <AlertCircle
                    size={42}
                    className="mx-auto text-red-500"
                />

                <h2 className="mt-5 text-xl font-black">
                    Laboratory unavailable
                </h2>

                <p className="
                    mt-3
                    break-words
                    text-sm
                    leading-7
                    text-slate-500
                ">
                    {message}
                </p>

                <div className="
                    mt-6
                    flex
                    flex-col
                    gap-3
                    sm:flex-row
                ">
                    <button
                        type="button"
                        onClick={onBack}
                        className={`${BUTTON_SECONDARY} flex-1`}
                    >
                        <ArrowLeft size={16} />
                        Go back
                    </button>

                    <button
                        type="button"
                        onClick={onRetry}
                        className={`${BUTTON_PRIMARY} flex-1`}
                    >
                        <RefreshCw size={16} />
                        Try again
                    </button>
                </div>
            </section>
        </div>
    );
}

/* ============================================================
   SIDEBAR EXERCISE BUTTON
============================================================ */

function SidebarExercise({
    exercise,
    selected,
    disabled,
    onSelect,
}) {
    const status =
        getExerciseStatus(exercise);

    return (
        <button
            type="button"
            disabled={disabled}
            aria-current={
                selected
                    ? "page"
                    : undefined
            }
            onClick={() =>
                onSelect(exercise.id)
            }
            className={`
                flex
                min-h-[56px]
                w-full
                min-w-0
                items-center
                gap-3
                rounded-xl
                border
                p-3
                text-left
                transition
                disabled:opacity-50

                ${selected
                    ? `
                        border-blue-500/30
                        bg-blue-500/10
                        text-blue-600
                        dark:text-blue-300
                    `
                    : `
                        border-transparent
                        hover:border-slate-200
                        hover:bg-slate-100
                        dark:hover:border-white/10
                        dark:hover:bg-white/[0.04]
                    `
                }
            `}
        >
            <div className={`
                flex
                h-9
                w-9
                shrink-0
                items-center
                justify-center
                rounded-xl

                ${selected
                    ? "bg-blue-600 text-white"
                    : status === "COMPLETED"
                        ? "bg-emerald-500/10 text-emerald-500"
                        : "bg-slate-100 text-slate-500 dark:bg-white/[0.06]"
                }
            `}>
                {status === "COMPLETED"
                    ? <CheckCircle2 size={17} />
                    : <FlaskConical size={17} />
                }
            </div>

            <div className="min-w-0 flex-1">
                <p className="
                    break-words
                    text-xs
                    font-bold
                    leading-5
                ">
                    {getExerciseTitle(exercise)}
                </p>

                <p className="
                    mt-1
                    text-[10px]
                    font-medium
                    text-slate-400
                ">
                    {status === "COMPLETED"
                        ? "Completed"
                        : status === "STARTED"
                            ? "Continue practical"
                            : "Ready to start"
                    }
                </p>
            </div>

            {selected
                ? (
                    <ChevronRight
                        size={15}
                        className="shrink-0"
                    />
                )
                : (
                    <ExerciseStatus
                        exercise={exercise}
                        compact
                    />
                )
            }
        </button>
    );
}

/* ============================================================
   LESSON SIDEBAR
============================================================ */

function LaboratorySidebar({
    laboratory,
    groups,
    progress,
    selectedExerciseId,
    disabled,
    onSelect,
    onOverview,
    onClose,
    mobile = false,
}) {
    const [search, setSearch] =
        useState("");

    const [
        collapsedLessons,
        setCollapsedLessons,
    ] = useState({});

    const filteredGroups = useMemo(
        () => {
            const query =
                search.trim().toLowerCase();

            if (!query) {
                return groups;
            }

            return groups
                .map(group => {
                    const groupMatches = [
                        group.title,
                        group.subject,
                        group.module,
                    ].some(value =>
                        String(value || "")
                            .toLowerCase()
                            .includes(query)
                    );

                    return {
                        ...group,

                        exercises:
                            groupMatches
                                ? group.exercises
                                : group.exercises.filter(
                                    exercise =>
                                        getExerciseTitle(exercise)
                                            .toLowerCase()
                                            .includes(query)
                                ),
                    };
                })
                .filter(
                    group =>
                        group.exercises.length > 0
                );
        },
        [groups, search]
    );

    const toggleLesson = key => {
        setCollapsedLessons(previous => ({
            ...previous,

            [key]:
                !previous[key],
        }));
    };

    return (
        <aside className="
            flex
            h-full
            min-h-0
            w-full
            min-w-0
            flex-col
            bg-white
            dark:bg-[#0b1526]
        ">
            {/* SIDEBAR HEADER */}

            <div className="
                shrink-0
                border-b
                border-slate-200
                p-4
                dark:border-white/10
            ">
                <div className="
                    flex
                    items-start
                    justify-between
                    gap-3
                ">
                    <div className="min-w-0">
                        <p className="
                            text-[10px]
                            font-extrabold
                            uppercase
                            tracking-widest
                            text-blue-500
                        ">
                            Practical curriculum
                        </p>

                        <h2 className="
                            mt-2
                            break-words
                            text-base
                            font-black
                        ">
                            {laboratory.level_name ||
                                "Academic laboratory"}
                        </h2>

                        <p className="
                            mt-1
                            text-xs
                            text-slate-500
                        ">
                            {laboratory.term_name ||
                                `Term ${laboratory.term_number || ""}`}
                        </p>
                    </div>

                    {mobile && (
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close lesson navigation"
                            className="
                                rounded-xl
                                p-2
                                hover:bg-slate-100
                                dark:hover:bg-white/10
                            "
                        >
                            <X size={20} />
                        </button>
                    )}
                </div>

                {/* TERM PROGRESS */}

                <div className="
                    mt-5
                    rounded-2xl
                    bg-slate-50
                    p-4
                    dark:bg-white/[0.04]
                ">
                    <div className="
                        flex
                        items-center
                        justify-between
                        gap-2
                    ">
                        <p className="text-xs font-bold">
                            Term progress
                        </p>

                        <span className="
                            text-xs
                            font-black
                            text-blue-500
                        ">
                            {progress.percentage}%
                        </span>
                    </div>

                    <ProgressBar
                        value={progress.percentage}
                        className="mt-3"
                    />

                    <p className="
                        mt-3
                        text-[11px]
                        text-slate-500
                    ">
                        {progress.completed} of{" "}
                        {progress.total} exercises completed
                    </p>
                </div>

                <button
                    type="button"
                    disabled={disabled}
                    onClick={onOverview}
                    className={`
                        mt-4
                        w-full
                        ${BUTTON_SECONDARY}
                    `}
                >
                    <Layers3 size={16} />

                    Laboratory overview
                </button>

                {/* SEARCH */}

                <div className="relative mt-4">
                    <Search
                        size={16}
                        className="
                            pointer-events-none
                            absolute
                            left-3
                            top-1/2
                            -translate-y-1/2
                            text-slate-400
                        "
                    />

                    <input
                        type="search"
                        value={search}
                        onChange={event =>
                            setSearch(
                                event.target.value
                            )
                        }
                        placeholder="Find a lesson..."
                        aria-label="Search practical lessons"
                        className="
                            min-h-[44px]
                            w-full
                            rounded-xl
                            border
                            border-slate-200
                            bg-slate-50
                            py-3
                            pl-9
                            pr-3
                            text-xs
                            outline-none
                            focus:border-blue-500
                            dark:border-white/10
                            dark:bg-white/[0.04]
                        "
                    />
                </div>
            </div>

            {/* LESSON LIST */}

            <div className="
                min-h-0
                flex-1
                overflow-y-auto
                overscroll-contain
                p-3
            ">
                {filteredGroups.length === 0 ? (
                    <div className="
                        px-3
                        py-10
                        text-center
                    ">
                        <Search
                            size={25}
                            className="
                                mx-auto
                                text-slate-400
                            "
                        />

                        <p className="
                            mt-3
                            text-xs
                            font-semibold
                            text-slate-500
                        ">
                            No matching lessons
                        </p>
                    </div>
                ) : (
                    filteredGroups.map(
                        (group, index) => {
                            const selectedInside =
                                group.exercises.some(
                                    exercise =>
                                        sameId(
                                            exercise.id,
                                            selectedExerciseId
                                        )
                                );

                            const collapsed =
                                !search &&
                                !selectedInside &&
                                Boolean(
                                    collapsedLessons[group.key]
                                );

                            const groupProgress =
                                getProgress(
                                    group.exercises
                                );

                            return (
                                <section
                                    key={group.key}
                                    className="
                                        mb-3
                                        rounded-2xl
                                        border
                                        border-slate-200
                                        p-2
                                        dark:border-white/10
                                    "
                                >
                                    <button
                                        type="button"
                                        aria-expanded={!collapsed}
                                        onClick={() =>
                                            toggleLesson(
                                                group.key
                                            )
                                        }
                                        className="
                                            flex
                                            w-full
                                            min-w-0
                                            items-start
                                            gap-2
                                            rounded-xl
                                            p-2
                                            text-left
                                            hover:bg-slate-50
                                            dark:hover:bg-white/[0.04]
                                        "
                                    >
                                        <div className="
                                            flex
                                            h-7
                                            w-7
                                            shrink-0
                                            items-center
                                            justify-center
                                            rounded-lg
                                            bg-blue-500/10
                                            text-[10px]
                                            font-black
                                            text-blue-500
                                        ">
                                            {String(index + 1)
                                                .padStart(2, "0")}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="
                                                break-words
                                                text-xs
                                                font-black
                                                leading-5
                                            ">
                                                {group.title}
                                            </p>

                                            <p className="
                                                mt-1
                                                text-[10px]
                                                text-slate-400
                                            ">
                                                {groupProgress.completed}/
                                                {groupProgress.total} completed
                                            </p>
                                        </div>

                                        <ChevronRight
                                            size={14}
                                            className={`
                                                mt-1
                                                shrink-0
                                                text-slate-400
                                                transition-transform

                                                ${!collapsed
                                                    ? "rotate-90"
                                                    : ""
                                                }
                                            `}
                                        />
                                    </button>

                                    {!collapsed && (
                                        <div className="
                                            mt-2
                                            space-y-1
                                        ">
                                            {group.exercises.map(
                                                exercise => (
                                                    <SidebarExercise
                                                        key={exercise.id}

                                                        exercise={exercise}

                                                        selected={
                                                            sameId(
                                                                exercise.id,
                                                                selectedExerciseId
                                                            )
                                                        }

                                                        disabled={disabled}

                                                        onSelect={onSelect}
                                                    />
                                                )
                                            )}
                                        </div>
                                    )}
                                </section>
                            );
                        }
                    )
                )}
            </div>

            {/* SIDEBAR FOOTER */}

            <div className="
                shrink-0
                border-t
                border-slate-200
                p-4
                dark:border-white/10
            ">
                <div className="
                    flex
                    items-center
                    gap-3
                ">
                    <GraduationCap
                        size={24}
                        className="shrink-0 text-blue-500"
                    />

                    <div className="min-w-0">
                        <p className="text-xs font-black">
                            AB Tech Bridge Academy
                        </p>

                        <p className="
                            mt-1
                            text-[10px]
                            text-slate-400
                        ">
                            Learn by doing
                        </p>
                    </div>
                </div>
            </div>
        </aside>
    );
}

/* ============================================================
   STATISTIC CARD
============================================================ */

function StatisticCard({
    icon: Icon,
    label,
    value,
    color = "blue",
}) {
    const colors = {
        blue:
            "bg-blue-500/10 text-blue-500",

        emerald:
            "bg-emerald-500/10 text-emerald-500",

        amber:
            "bg-amber-500/10 text-amber-500",

        violet:
            "bg-violet-500/10 text-violet-500",
    };

    return (
        <div className={`
            ${PANEL}
            p-4
            sm:p-5
        `}>
            <div className={`
                flex
                h-10
                w-10
                items-center
                justify-center
                rounded-xl
                ${colors[color] || colors.blue}
            `}>
                <Icon size={21} />
            </div>

            <p className="
                mt-4
                text-xs
                font-semibold
                text-slate-500
            ">
                {label}
            </p>

            <p className="
                mt-2
                break-words
                text-2xl
                font-black
            ">
                {value}
            </p>
        </div>
    );
}

/* ============================================================
   LABORATORY OVERVIEW
============================================================ */

function LaboratoryOverview({
    laboratory,
    exercises,
    groups,
    progress,
    resumeExercise,
    disabled,
    onSelect,
}) {
    return (
        <div className="
            mx-auto
            w-full
            min-w-0
            max-w-[1400px]
            space-y-6
            p-4
            sm:p-6
            xl:p-8
        ">
            {/* OVERVIEW HERO */}

            <section className="
                relative
                overflow-hidden
                rounded-3xl
                bg-gradient-to-br
                from-[#0b2147]
                via-[#123b75]
                to-[#125a88]
                p-6
                text-white
                sm:p-8
                xl:p-10
            ">
                <div className="
                    pointer-events-none
                    absolute
                    -right-16
                    -top-16
                    h-64
                    w-64
                    rounded-full
                    bg-cyan-400/10
                    blur-3xl
                " />

                <div className="
                    relative
                    flex
                    flex-col
                    items-start
                    justify-between
                    gap-6
                    lg:flex-row
                    lg:items-center
                ">
                    <div className="min-w-0 max-w-2xl">
                        <div className="
                            inline-flex
                            items-center
                            gap-2
                            rounded-full
                            border
                            border-white/15
                            bg-white/10
                            px-3
                            py-2
                            text-[10px]
                            font-bold
                            uppercase
                            tracking-wider
                        ">
                            <FlaskConical size={14} />

                            Interactive practical laboratory
                        </div>

                        <h1 className="
                            mt-5
                            break-words
                            text-2xl
                            font-black
                            leading-tight
                            sm:text-3xl
                            xl:text-4xl
                        ">
                            {laboratory.title ||
                                "Your practical laboratory"}
                        </h1>

                        <p className="
                            mt-4
                            max-w-xl
                            text-sm
                            leading-7
                            text-blue-100
                        ">
                            {laboratory.description ||
                                "Explore your lessons through dedicated interactive activities. Practise at your own pace, save your work and repeat each laboratory to improve your understanding."}
                        </p>

                        {resumeExercise && (
                            <button
                                type="button"
                                disabled={disabled}
                                onClick={() =>
                                    onSelect(
                                        resumeExercise.id
                                    )
                                }
                                className="
                                    mt-6
                                    inline-flex
                                    min-h-[48px]
                                    max-w-full
                                    items-center
                                    justify-center
                                    gap-3
                                    rounded-xl
                                    bg-white
                                    px-5
                                    py-3
                                    text-sm
                                    font-black
                                    text-blue-700
                                    transition
                                    hover:bg-blue-50
                                    disabled:opacity-50
                                "
                            >
                                <Play size={17} />

                                {getExerciseStatus(
                                    resumeExercise
                                ) === "STARTED"
                                    ? "Resume practical"
                                    : progress.completed === progress.total
                                        ? "Practise again"
                                        : "Start practical"
                                }

                                <ArrowRight size={16} />
                            </button>
                        )}
                    </div>

                    <div className="
                        w-full
                        shrink-0
                        rounded-3xl
                        border
                        border-white/15
                        bg-white/10
                        p-5
                        backdrop-blur-sm
                        lg:w-56
                    ">
                        <Trophy
                            size={30}
                            className="text-cyan-300"
                        />

                        <p className="
                            mt-4
                            text-4xl
                            font-black
                        ">
                            {progress.percentage}%
                        </p>

                        <p className="
                            mt-2
                            text-xs
                            font-semibold
                            text-blue-100
                        ">
                            Overall term progress
                        </p>

                        <div className="
                            mt-4
                            h-2
                            overflow-hidden
                            rounded-full
                            bg-white/15
                        ">
                            <div
                                className="
                                    h-full
                                    rounded-full
                                    bg-cyan-300
                                    transition-all
                                "
                                style={{
                                    width:
                                        `${progress.percentage}%`,
                                }}
                            />
                        </div>

                        <p className="
                            mt-3
                            text-xs
                            text-blue-100
                        ">
                            {progress.completed} /{" "}
                            {progress.total} completed
                        </p>
                    </div>
                </div>
            </section>

            {/* STATISTICS */}

            <div className="
                grid
                grid-cols-2
                gap-3
                xl:grid-cols-4
            ">
                <StatisticCard
                    icon={BookOpen}
                    label="Practical lessons"
                    value={groups.length}
                    color="blue"
                />

                <StatisticCard
                    icon={FlaskConical}
                    label="Total exercises"
                    value={progress.total}
                    color="violet"
                />

                <StatisticCard
                    icon={CheckCircle2}
                    label="Completed"
                    value={progress.completed}
                    color="emerald"
                />

                <StatisticCard
                    icon={Clock3}
                    label="In progress"
                    value={progress.started}
                    color="amber"
                />
            </div>

            {/* LESSONS */}

            <section>
                <div className="
                    mb-4
                    flex
                    flex-wrap
                    items-end
                    justify-between
                    gap-3
                ">
                    <div>
                        <p className="
                            text-[10px]
                            font-extrabold
                            uppercase
                            tracking-widest
                            text-blue-500
                        ">
                            Dedicated laboratories
                        </p>

                        <h2 className="
                            mt-2
                            text-xl
                            font-black
                            sm:text-2xl
                        ">
                            Your practical lessons
                        </h2>

                        <p className="
                            mt-2
                            text-sm
                            text-slate-500
                        ">
                            Select an exercise to open
                            its interactive laboratory.
                        </p>
                    </div>
                </div>

                {exercises.length === 0 ? (
                    <div className={`
                        ${PANEL}
                        p-10
                        text-center
                    `}>
                        <FlaskConical
                            size={36}
                            className="
                                mx-auto
                                text-slate-400
                            "
                        />

                        <h3 className="mt-4 font-black">
                            No practical exercises yet
                        </h3>

                        <p className="
                            mt-2
                            text-sm
                            text-slate-500
                        ">
                            Practical exercises for this
                            academic term will appear here
                            when they are published.
                        </p>
                    </div>
                ) : (
                    <div className="
                        grid
                        min-w-0
                        grid-cols-1
                        gap-4
                        xl:grid-cols-2
                    ">
                        {groups.map(
                            (group, index) => {
                                const lessonProgress =
                                    getProgress(
                                        group.exercises
                                    );

                                return (
                                    <article
                                        key={group.key}
                                        className={`
                                            ${PANEL}
                                            overflow-hidden
                                        `}
                                    >
                                        <div className="
                                            border-b
                                            border-slate-200
                                            p-5
                                            dark:border-white/10
                                        ">
                                            <div className="
                                                flex
                                                items-start
                                                gap-4
                                            ">
                                                <div className="
                                                    flex
                                                    h-12
                                                    w-12
                                                    shrink-0
                                                    items-center
                                                    justify-center
                                                    rounded-2xl
                                                    bg-blue-500/10
                                                    text-blue-500
                                                ">
                                                    <BookOpen size={23} />
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="
                                                        text-[10px]
                                                        font-extrabold
                                                        uppercase
                                                        tracking-wider
                                                        text-blue-500
                                                    ">
                                                        Practical lesson{" "}
                                                        {index + 1}
                                                    </p>

                                                    <h3 className="
                                                        mt-2
                                                        break-words
                                                        text-base
                                                        font-black
                                                    ">
                                                        {group.title}
                                                    </h3>

                                                    <p className="
                                                        mt-2
                                                        text-xs
                                                        leading-5
                                                        text-slate-500
                                                    ">
                                                        {group.subject}

                                                        {group.module &&
                                                            ` · ${group.module}`
                                                        }
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="mt-4">
                                                <div className="
                                                    mb-2
                                                    flex
                                                    items-center
                                                    justify-between
                                                    gap-2
                                                    text-[11px]
                                                    text-slate-500
                                                ">
                                                    <span>
                                                        Lesson progress
                                                    </span>

                                                    <span className="font-bold">
                                                        {lessonProgress.completed}/
                                                        {lessonProgress.total}
                                                    </span>
                                                </div>

                                                <ProgressBar
                                                    value={
                                                        lessonProgress.percentage
                                                    }
                                                />
                                            </div>
                                        </div>

                                        <div className="
                                            space-y-3
                                            p-4
                                        ">
                                            {group.exercises.map(
                                                exercise => (
                                                    <button
                                                        key={exercise.id}
                                                        type="button"
                                                        disabled={disabled}
                                                        onClick={() =>
                                                            onSelect(
                                                                exercise.id
                                                            )
                                                        }
                                                        className="
                                                            flex
                                                            min-h-[72px]
                                                            w-full
                                                            min-w-0
                                                            items-center
                                                            gap-3
                                                            rounded-xl
                                                            border
                                                            border-slate-200
                                                            p-3
                                                            text-left
                                                            transition
                                                            hover:border-blue-400
                                                            hover:bg-blue-500/5
                                                            disabled:opacity-50
                                                            dark:border-white/10
                                                        "
                                                    >
                                                        <div className="
                                                            flex
                                                            h-10
                                                            w-10
                                                            shrink-0
                                                            items-center
                                                            justify-center
                                                            rounded-xl
                                                            bg-violet-500/10
                                                            text-violet-500
                                                        ">
                                                            <FlaskConical size={20} />
                                                        </div>

                                                        <div className="min-w-0 flex-1">
                                                            <p className="
                                                                break-words
                                                                text-xs
                                                                font-black
                                                                leading-5
                                                            ">
                                                                {getExerciseTitle(
                                                                    exercise
                                                                )}
                                                            </p>

                                                            <div className="mt-2">
                                                                <ExerciseStatus
                                                                    exercise={exercise}
                                                                />
                                                            </div>
                                                        </div>

                                                        <ChevronRight
                                                            size={18}
                                                            className="
                                                                shrink-0
                                                                text-blue-500
                                                            "
                                                        />
                                                    </button>
                                                )
                                            )}
                                        </div>
                                    </article>
                                );
                            }
                        )}
                    </div>
                )}
            </section>
        </div>
    );
}

/* ============================================================
   MAIN TERM LABORATORY CONTROLLER

   This controller manages navigation ONLY.

   StudentLabPage owns:
   - Launching practical sessions
   - Restoring workspace state
   - Engine selection
   - Interactive state updates
   - Autosave
   - Assessment
   - Unlimited attempts
============================================================ */

export default function StudentTermLaboratory() {
    const navigate = useNavigate();

    const location = useLocation();

    const {
        termId,
        exerciseId,
    } = useParams();

    /* ========================================================
       REFERENCES
    ======================================================== */

    const workspaceRef =
        useRef(null);

    const requestRef =
        useRef(null);

    const requestVersion =
        useRef(0);

    const switchLock =
        useRef(false);

    /* ========================================================
       PAGE STATE
    ======================================================== */

    const [data, setData] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    const [refreshing, setRefreshing] =
        useState(false);

    const [switching, setSwitching] =
        useState(false);

    const [sidebarOpen, setSidebarOpen] =
        useState(false);

    const [error, setError] =
        useState("");

    const [
        navigationError,
        setNavigationError,
    ] = useState("");

    /* ========================================================
       ROUTES
    ======================================================== */

    const termPath =
        `${LAB_BASE}/terms/${termId}`;

    /* ========================================================
       LOAD TERM LABORATORY

       Request versioning prevents an older response
       from replacing the newly selected academic term.
    ======================================================== */

    const loadLaboratory = useCallback(
        async ({
            refresh = false,
        } = {}) => {
            requestRef.current?.abort();

            const controller =
                new AbortController();

            requestRef.current =
                controller;

            const version =
                ++requestVersion.current;

            if (refresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
                setRefreshing(false);
                setData(null);
            }

            setError("");

            try {
                if (!isValidId(termId)) {
                    throw new Error(
                        "Invalid academic term."
                    );
                }

                const response =
                    await apiRequest(
                        `/student/labs/terms/${encodeURIComponent(termId)}/`,
                        {
                            method: "GET",

                            signal:
                                controller.signal,
                        }
                    );

                if (
                    controller.signal.aborted ||
                    version !== requestVersion.current
                ) {
                    return;
                }

                const normalized =
                    normalizeTermResponse(
                        response,
                        termId
                    );

                setData(normalized);
            } catch (failure) {
                if (
                    controller.signal.aborted ||
                    version !== requestVersion.current
                ) {
                    return;
                }

                setError(
                    failure?.message ||
                    "Unable to load the practical laboratory."
                );
            } finally {
                if (
                    !controller.signal.aborted &&
                    version === requestVersion.current
                ) {
                    setLoading(false);

                    setRefreshing(false);
                }
            }
        },
        [termId]
    );

    /* ========================================================
       INITIAL LOAD AND TERM CHANGES
    ======================================================== */

    useEffect(() => {
        setSidebarOpen(false);

        setNavigationError("");

        loadLaboratory();

        return () => {
            requestRef.current?.abort();

            requestVersion.current += 1;
        };
    }, [loadLaboratory]);

    /* ========================================================
       VALIDATE CURRENT TERM DATA

       Never display a previously loaded term while
       a different term is being requested.
    ======================================================== */

    const scopedData =
        data &&
            sameId(
                data.laboratory?.term_id,
                termId
            )
            ? data
            : null;

    const laboratory =
        scopedData?.laboratory || {};

    const exercises = useMemo(
        () =>
            scopedData?.exercises || [],
        [scopedData]
    );

    const groups = useMemo(
        () =>
            buildLessonGroups(exercises),
        [exercises]
    );

    const progress = useMemo(
        () =>
            getProgress(exercises),
        [exercises]
    );

    /* ========================================================
       CURRENT EXERCISE
    ======================================================== */

    const selectedIndex = useMemo(
        () =>
            exercises.findIndex(
                exercise =>
                    sameId(
                        exercise.id,
                        exerciseId
                    )
            ),
        [exercises, exerciseId]
    );

    const selectedExercise =
        selectedIndex >= 0
            ? exercises[selectedIndex]
            : null;

    const previousExercise =
        selectedIndex > 0
            ? exercises[selectedIndex - 1]
            : null;

    const nextExercise =
        selectedIndex >= 0 &&
            selectedIndex < exercises.length - 1
            ? exercises[selectedIndex + 1]
            : null;

    /* ========================================================
       RESUME EXERCISE

       Prefer the backend resume exercise.
       Otherwise select an unfinished exercise.
       Completed laboratories remain available for practice.
    ======================================================== */

    const resumeExercise = useMemo(
        () => {
            const resumeId =
                scopedData?.resumeExerciseId;

            const backendResume =
                exercises.find(
                    exercise =>
                        sameId(
                            exercise.id,
                            resumeId
                        )
                );

            if (backendResume) {
                return backendResume;
            }

            const started =
                exercises.find(
                    exercise =>
                        getExerciseStatus(
                            exercise
                        ) === "STARTED"
                );

            if (started) {
                return started;
            }

            const unfinished =
                exercises.find(
                    exercise =>
                        getExerciseStatus(
                            exercise
                        ) !== "COMPLETED"
                );

            return (
                unfinished ||
                exercises[0] ||
                null
            );
        },
        [scopedData, exercises]
    );

    /* ========================================================
       RETURN TO ACADEMIC LESSON
    ======================================================== */

    const lessonReturnPath = useMemo(
        () => {
            const originLessonId =
                location.state?.originLessonId;

            if (
                isValidId(originLessonId)
            ) {
                return (
                    `/portal/academy/lessons/${originLessonId}`
                );
            }

            if (
                isValidId(
                    selectedExercise?.lesson_id
                )
            ) {
                return (
                    `/portal/academy/lessons/${selectedExercise.lesson_id}`
                );
            }

            return "/portal/academy/lessons";
        },
        [
            location.state,
            selectedExercise,
        ]
    );

    /* ========================================================
       SAFE NAVIGATION

       Save the active StudentLabPage workspace
       before switching or leaving.
    ======================================================== */

    const navigateSafely = useCallback(
        async destination => {
            if (switchLock.current) {
                return false;
            }

            switchLock.current = true;

            setSwitching(true);

            setNavigationError("");

            try {
                const controller =
                    workspaceRef.current;

                if (
                    controller &&
                    typeof controller.saveBeforeLeave ===
                    "function"
                ) {
                    const saved =
                        await controller.saveBeforeLeave();

                    if (!saved) {
                        setNavigationError(
                            "Your latest practical work could not be saved. Please finish the current operation or try saving again."
                        );

                        return false;
                    }
                }

                setSidebarOpen(false);

                navigate(
                    destination,
                    {
                        state:
                            location.state,
                    }
                );

                return true;
            } catch (failure) {
                setNavigationError(
                    failure?.message ||
                    "Unable to switch practical exercises."
                );

                return false;
            } finally {
                switchLock.current = false;

                setSwitching(false);
            }
        },
        [
            navigate,
            location.state,
        ]
    );

    /* ========================================================
       SELECT PRACTICAL EXERCISE
    ======================================================== */

    const selectExercise = useCallback(
        async id => {
            if (
                sameId(id, exerciseId)
            ) {
                setSidebarOpen(false);

                return;
            }

            const exists =
                exercises.some(
                    exercise =>
                        sameId(
                            exercise.id,
                            id
                        )
                );

            if (!exists) {
                setNavigationError(
                    "This practical exercise does not belong to the selected academic term."
                );

                return;
            }

            await navigateSafely(
                `${termPath}/exercises/${id}`
            );
        },
        [
            exercises,
            exerciseId,
            navigateSafely,
            termPath,
        ]
    );

    /* ========================================================
       OVERVIEW NAVIGATION
    ======================================================== */

    const openOverview = useCallback(
        async () => {
            if (!exerciseId) {
                setSidebarOpen(false);

                return;
            }

            await navigateSafely(
                termPath
            );
        },
        [
            exerciseId,
            navigateSafely,
            termPath,
        ]
    );

    /* ========================================================
       EXIT EMBEDDED STUDENT LAB

       StudentLabPage has already saved its workspace
       before invoking this callback.
    ======================================================== */

    const handleLabExit = useCallback(
        () => {
            setSidebarOpen(false);

            setNavigationError("");

            navigate(
                termPath,
                {
                    state:
                        location.state,
                }
            );
        },
        [
            navigate,
            termPath,
            location.state,
        ]
    );

    /* ========================================================
       REFRESH TERM PROGRESS

       Called by StudentLabPage after session changes,
       completed assessments and new attempts.

       This does not remount the current laboratory.
    ======================================================== */

    const refreshProgress = useCallback(
        () => {
            loadLaboratory({
                refresh: true,
            });
        },
        [loadLaboratory]
    );

    /* ========================================================
       CLOSE MOBILE SIDEBAR WITH ESCAPE
    ======================================================== */

    useEffect(() => {
        if (!sidebarOpen) {
            return;
        }

        const handleKeyDown = event => {
            if (
                event.key === "Escape"
            ) {
                setSidebarOpen(false);
            }
        };

        window.addEventListener(
            "keydown",
            handleKeyDown
        );

        return () => {
            window.removeEventListener(
                "keydown",
                handleKeyDown
            );
        };
    }, [sidebarOpen]);

    /* ========================================================
       LOADING STATE
    ======================================================== */

    if (
        loading ||
        (!scopedData && !error)
    ) {
        return <LaboratoryLoading />;
    }

    /* ========================================================
       ERROR STATE
    ======================================================== */

    if (
        error &&
        !scopedData
    ) {
        return (
            <LaboratoryError
                message={error}

                onRetry={() =>
                    loadLaboratory()
                }

                onBack={() =>
                    navigate(
                        lessonReturnPath
                    )
                }
            />
        );
    }

    /* ========================================================
       INVALID EXERCISE

       Never launch an exercise that is not part
       of the selected academic term.
    ======================================================== */

    if (
        exerciseId &&
        !selectedExercise
    ) {
        return (
            <LaboratoryError
                message="
                    This practical exercise does not
                    belong to the selected academic
                    term or is no longer available.
                "

                onRetry={() =>
                    loadLaboratory()
                }

                onBack={() =>
                    navigate(
                        termPath,
                        {
                            state:
                                location.state,
                        }
                    )
                }
            />
        );
    }

    /* ========================================================
       MAIN PAGE
    ======================================================== */

    return (
        <div className="
            fixed
            inset-0
            z-[100]
            flex
            h-full
            w-full
            min-h-0
            min-w-0
            max-w-full
            flex-col
            overflow-hidden
            bg-slate-50
            text-slate-900
            dark:bg-[#020611]
            dark:text-white
        ">
            {/* ================================================
                TOP NAVIGATION
            ================================================ */}

            <header className="
                relative
                z-30
                shrink-0
                border-b
                border-slate-200
                bg-white
                dark:border-white/10
                dark:bg-[#0b1526]
            ">
                <div className="
                    flex
                    min-h-[64px]
                    min-w-0
                    items-center
                    justify-between
                    gap-2
                    px-3
                    py-3
                    sm:gap-4
                    sm:px-5
                ">
                    <div className="
                        flex
                        min-w-0
                        flex-1
                        items-center
                        gap-2
                        sm:gap-3
                    ">
                        {/* MOBILE MENU */}

                        <button
                            type="button"
                            disabled={switching}
                            onClick={() =>
                                setSidebarOpen(true)
                            }
                            aria-label="Open lesson navigation"
                            className="
                                flex
                                h-11
                                w-11
                                shrink-0
                                items-center
                                justify-center
                                rounded-xl
                                border
                                border-slate-200
                                hover:bg-slate-100
                                dark:border-white/10
                                dark:hover:bg-white/10
                                lg:hidden
                            "
                        >
                            <Menu size={20} />
                        </button>

                        {/* BACK TO LESSON */}

                        <button
                            type="button"
                            disabled={switching}
                            onClick={() =>
                                navigateSafely(
                                    lessonReturnPath
                                )
                            }
                            aria-label="Return to academic lesson"
                            className="
                                flex
                                h-11
                                w-11
                                shrink-0
                                items-center
                                justify-center
                                rounded-xl
                                border
                                border-slate-200
                                hover:bg-slate-100
                                disabled:opacity-50
                                dark:border-white/10
                                dark:hover:bg-white/10
                            "
                        >
                            <ArrowLeft size={19} />
                        </button>

                        {/* TITLE */}

                        <div className="min-w-0 flex-1">
                            <p className="
                                truncate
                                text-[10px]
                                font-extrabold
                                uppercase
                                tracking-wider
                                text-blue-500
                            ">
                                AB Tech Bridge Academy
                            </p>

                            <h1 className="
                                mt-1
                                truncate
                                text-sm
                                font-black
                                sm:text-base
                            ">
                                {laboratory.title ||
                                    "Practical laboratory"}
                            </h1>
                        </div>
                    </div>

                    {/* HEADER ACTIONS */}

                    <div className="
                        flex
                        shrink-0
                        items-center
                        gap-2
                    ">
                        <div className="
                            hidden
                            min-w-[100px]
                            lg:block
                        ">
                            <div className="
                                mb-1.5
                                flex
                                items-center
                                justify-between
                                gap-3
                                text-[10px]
                                font-bold
                            ">
                                <span className="text-slate-400">
                                    Progress
                                </span>

                                <span className="text-blue-500">
                                    {progress.percentage}%
                                </span>
                            </div>

                            <ProgressBar
                                value={
                                    progress.percentage
                                }
                            />
                        </div>

                        <button
                            type="button"
                            disabled={
                                refreshing ||
                                switching
                            }
                            onClick={
                                refreshProgress
                            }
                            aria-label="Refresh laboratory progress"
                            title="Refresh progress"
                            className="
                                flex
                                h-11
                                w-11
                                shrink-0
                                items-center
                                justify-center
                                rounded-xl
                                border
                                border-slate-200
                                hover:bg-slate-100
                                disabled:opacity-50
                                dark:border-white/10
                                dark:hover:bg-white/10
                            "
                        >
                            <RefreshCw
                                size={17}
                                className={
                                    refreshing
                                        ? "animate-spin"
                                        : ""
                                }
                            />
                        </button>
                    </div>
                </div>
            </header>

            {/* ================================================
                NAVIGATION ERROR
            ================================================ */}

            {(navigationError || error) && (
                <div
                    role="alert"
                    className="
                        relative
                        z-30
                        flex
                        shrink-0
                        items-start
                        gap-3
                        border-b
                        border-red-500/20
                        bg-red-50
                        px-4
                        py-3
                        text-xs
                        text-red-700
                        dark:bg-red-500/10
                        dark:text-red-300
                    "
                >
                    <AlertCircle
                        size={18}
                        className="shrink-0"
                    />

                    <p className="
                        min-w-0
                        flex-1
                        break-words
                        leading-6
                    ">
                        {navigationError || error}
                    </p>

                    <button
                        type="button"
                        aria-label="Dismiss error"
                        onClick={() => {
                            setNavigationError("");

                            setError("");
                        }}
                        className="shrink-0"
                    >
                        <X size={18} />
                    </button>
                </div>
            )}

            {/* ================================================
                MAIN LABORATORY LAYOUT
            ================================================ */}

            <div className="
                relative
                flex
                min-h-0
                min-w-0
                flex-1
                overflow-hidden
            ">
                {/* DESKTOP SIDEBAR */}

                <div className="
                    hidden
                    min-h-0
                    w-[290px]
                    shrink-0
                    border-r
                    border-slate-200
                    dark:border-white/10
                    lg:block
                    2xl:w-[320px]
                ">
                    <LaboratorySidebar
                        laboratory={laboratory}

                        groups={groups}

                        progress={progress}

                        selectedExerciseId={
                            exerciseId
                        }

                        disabled={switching}

                        onSelect={selectExercise}

                        onOverview={openOverview}
                    />
                </div>

                {/* ============================================
                    MAIN CONTENT
                ============================================ */}

                <main className="
                    relative
                    flex
                    min-h-0
                    min-w-0
                    w-full
                    flex-1
                    flex-col
                    overflow-hidden
                ">
                    {/* ========================================
                        TERM OVERVIEW
                    ======================================== */}

                    {!selectedExercise ? (
                        <div className="
                            min-h-0
                            min-w-0
                            flex-1
                            overflow-y-auto
                            overflow-x-hidden
                            overscroll-contain
                        ">
                            <LaboratoryOverview
                                laboratory={
                                    laboratory
                                }

                                exercises={
                                    exercises
                                }

                                groups={
                                    groups
                                }

                                progress={
                                    progress
                                }

                                resumeExercise={
                                    resumeExercise
                                }

                                disabled={
                                    switching
                                }

                                onSelect={
                                    selectExercise
                                }
                            />
                        </div>
                    ) : (
                        <>
                            {/* ================================
                                EXERCISE CONTEXT
                            ================================ */}

                            <div className="
                                flex
                                min-w-0
                                shrink-0
                                items-center
                                justify-between
                                gap-3
                                border-b
                                border-slate-200
                                bg-white
                                px-3
                                py-3
                                dark:border-white/10
                                dark:bg-[#0b1526]
                                sm:px-5
                            ">
                                <div className="
                                    min-w-0
                                    flex-1
                                ">
                                    <div className="
                                        flex
                                        min-w-0
                                        items-center
                                        gap-2
                                        text-[10px]
                                        font-semibold
                                        text-slate-400
                                    ">
                                        <span className="truncate">
                                            {laboratory.level_name ||
                                                "Academic level"}
                                        </span>

                                        <ChevronRight
                                            size={12}
                                            className="shrink-0"
                                        />

                                        <span className="truncate">
                                            {laboratory.term_name ||
                                                `Term ${laboratory.term_number || ""}`}
                                        </span>
                                    </div>

                                    <p className="
                                        mt-1
                                        truncate
                                        text-xs
                                        font-black
                                        text-blue-500
                                        sm:text-sm
                                    ">
                                        {getLessonTitle(
                                            selectedExercise
                                        )}
                                    </p>
                                </div>

                                <div className="
                                    hidden
                                    shrink-0
                                    sm:block
                                ">
                                    <ExerciseStatus
                                        exercise={
                                            selectedExercise
                                        }
                                    />
                                </div>

                                <button
                                    type="button"
                                    disabled={switching}
                                    onClick={openOverview}
                                    className="
                                        inline-flex
                                        min-h-[40px]
                                        shrink-0
                                        items-center
                                        gap-2
                                        rounded-xl
                                        border
                                        border-slate-200
                                        px-3
                                        text-xs
                                        font-bold
                                        hover:bg-slate-100
                                        disabled:opacity-50
                                        dark:border-white/10
                                        dark:hover:bg-white/10
                                    "
                                >
                                    <Layers3 size={15} />

                                    <span className="hidden md:inline">
                                        Overview
                                    </span>
                                </button>
                            </div>

                            {/* ================================
                                SHARED LABORATORY WORKSPACE

                                THIS IS THE IMPORTANT FIX.

                                Do not render LabEngineRenderer
                                directly in this component.

                                StudentLabPage provides:
                                - engine
                                - state
                                - configuration
                                - disabled
                                - onChange

                                The selected exercise ID is
                                passed explicitly.
                            ================================ */}

                            <div className="
                                relative
                                min-h-0
                                min-w-0
                                w-full
                                max-w-full
                                flex-1
                                overflow-hidden
                            ">
                                <StudentLabPage
                                    key={
                                        `${termId}-${selectedExercise.id}`
                                    }

                                    ref={
                                        workspaceRef
                                    }

                                    exerciseId={
                                        selectedExercise.id
                                    }

                                    embedded

                                    onExit={
                                        handleLabExit
                                    }

                                    onSessionChange={
                                        refreshProgress
                                    }
                                />
                            </div>

                            {/* ================================
                                PREVIOUS / NEXT EXERCISE
                            ================================ */}

                            <footer className="
                                relative
                                z-20
                                flex
                                min-w-0
                                shrink-0
                                items-center
                                justify-between
                                gap-2
                                border-t
                                border-slate-200
                                bg-white
                                p-3
                                dark:border-white/10
                                dark:bg-[#0b1526]
                                sm:gap-4
                                sm:px-5
                            ">
                                <button
                                    type="button"
                                    disabled={
                                        !previousExercise ||
                                        switching
                                    }
                                    onClick={() => {
                                        if (previousExercise) {
                                            selectExercise(
                                                previousExercise.id
                                            );
                                        }
                                    }}
                                    className={
                                        BUTTON_SECONDARY
                                    }
                                >
                                    <ChevronLeft size={17} />

                                    <span className="hidden sm:inline">
                                        Previous exercise
                                    </span>

                                    <span className="sm:hidden">
                                        Previous
                                    </span>
                                </button>

                                <div className="
                                    min-w-0
                                    flex-1
                                    text-center
                                ">
                                    <p className="
                                        text-xs
                                        font-black
                                    ">
                                        {selectedIndex + 1} /{" "}
                                        {exercises.length}
                                    </p>

                                    <p className="
                                        mt-1
                                        hidden
                                        text-[10px]
                                        text-slate-400
                                        sm:block
                                    ">
                                        Practical exercises
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    disabled={
                                        !nextExercise ||
                                        switching
                                    }
                                    onClick={() => {
                                        if (nextExercise) {
                                            selectExercise(
                                                nextExercise.id
                                            );
                                        }
                                    }}
                                    className={
                                        BUTTON_PRIMARY
                                    }
                                >
                                    <span className="hidden sm:inline">
                                        Next exercise
                                    </span>

                                    <span className="sm:hidden">
                                        Next
                                    </span>

                                    <ChevronRight size={17} />
                                </button>
                            </footer>
                        </>
                    )}

                    {/* ========================================
                        SAVE BEFORE SWITCHING OVERLAY
                    ======================================== */}

                    {switching && (
                        <div
                            role="status"
                            className="
                                absolute
                                inset-0
                                z-40
                                flex
                                items-center
                                justify-center
                                bg-white/70
                                p-4
                                backdrop-blur-sm
                                dark:bg-[#020611]/70
                            "
                        >
                            <div className={`
                                ${PANEL}
                                max-w-sm
                                p-6
                                text-center
                                shadow-xl
                            `}>
                                <Loader2
                                    size={32}
                                    className="
                                        mx-auto
                                        animate-spin
                                        text-blue-500
                                    "
                                />

                                <h3 className="
                                    mt-4
                                    text-sm
                                    font-black
                                ">
                                    Saving practical work
                                </h3>

                                <p className="
                                    mt-2
                                    text-xs
                                    leading-6
                                    text-slate-500
                                ">
                                    Preparing your next
                                    learning activity...
                                </p>
                            </div>
                        </div>
                    )}
                </main>
            </div>

            {/* ================================================
                MOBILE LESSON NAVIGATION
            ================================================ */}

            {sidebarOpen && (
                <div className="
                    fixed
                    inset-0
                    z-[150]
                    flex
                    lg:hidden
                ">
                    <button
                        type="button"
                        aria-label="Close navigation overlay"
                        onClick={() =>
                            setSidebarOpen(false)
                        }
                        className="
                            absolute
                            inset-0
                            bg-black/60
                            backdrop-blur-sm
                        "
                    />

                    <div className="
                        relative
                        h-full
                        min-h-0
                        w-[88%]
                        max-w-[340px]
                        shadow-2xl
                    ">
                        <LaboratorySidebar
                            laboratory={
                                laboratory
                            }

                            groups={
                                groups
                            }

                            progress={
                                progress
                            }

                            selectedExerciseId={
                                exerciseId
                            }

                            disabled={
                                switching
                            }

                            onSelect={
                                selectExercise
                            }

                            onOverview={
                                openOverview
                            }

                            onClose={() =>
                                setSidebarOpen(false)
                            }

                            mobile
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
