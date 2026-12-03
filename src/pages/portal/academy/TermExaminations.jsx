
import React, {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    useNavigate,
} from "react-router-dom";

import {
    AlertCircle,
    ArrowRight,
    BookOpen,
    CheckCircle2,
    ClipboardCheck,
    Clock3,
    GraduationCap,
    Loader2,
    LockKeyhole,
    PlayCircle,
    RefreshCw,
    ShieldCheck,
    Trophy,
} from "lucide-react";

import {
    academyRequest,
} from "./academyAssessmentApi";


// ============================================================
// HELPERS
// ============================================================

function formatMarks(value) {

    const number = Number(value);

    return Number.isFinite(number)
        ? number.toFixed(2)
        : "0.00";
}


function getProgress(
    graded,
    required
) {

    const completedCount = Number(
        graded || 0
    );

    const requiredCount = Number(
        required || 0
    );

    if (requiredCount <= 0) {

        return 0;
    }

    return Math.min(
        100,
        Math.max(
            0,
            (
                completedCount /
                requiredCount
            ) * 100
        )
    );
}


function getStatusConfiguration(examination) {

    if (examination.awaiting_grading) {

        return {
            label: "Awaiting grading",
            icon: Clock3,
            color:
                "bg-amber-50 text-amber-700 border-amber-200",
        };
    }

    if (
        examination.completed &&
        examination.status === "COMPLETED"
    ) {

        return {
            label: "Completed",
            icon: CheckCircle2,
            color:
                "bg-emerald-50 text-emerald-700 border-emerald-200",
        };
    }

    if (examination.can_resume) {

        return {
            label: "In progress",
            icon: PlayCircle,
            color:
                "bg-blue-50 text-blue-700 border-blue-200",
        };
    }

    if (examination.can_start) {

        return {
            label: "Available",
            icon: ShieldCheck,
            color:
                "bg-emerald-50 text-emerald-700 border-emerald-200",
        };
    }

    if (
        examination.status === "EXAM_UNPUBLISHED" ||
        examination.status === "EXAM_NOT_CONFIGURED" ||
        examination.status === "EXAM_QUESTION_BANK_ERROR" ||
        examination.status === "EXAM_CONFIGURATION_ERROR"
    ) {

        return {
            label: "Awaiting configuration",
            icon: AlertCircle,
            color:
                "bg-amber-50 text-amber-700 border-amber-200",
        };
    }

    return {
        label: "Locked",
        icon: LockKeyhole,
        color:
            "bg-slate-100 text-slate-600 border-slate-200",
    };
}


// ============================================================
// EXAMINATION CARD
// ============================================================

function ExaminationCard({
    examination,
    onOpen,
}) {

    const configuration =
        getStatusConfiguration(
            examination
        );

    const StatusIcon =
        configuration.icon;

    const progress = getProgress(
        examination.graded_assessments,
        examination.required_assessments
    );

    const isAvailable =
        examination.can_start ||
        examination.can_resume;

    const isCompleted =
        examination.completed &&
        examination.status === "COMPLETED";

    const outstanding =
        examination.outstanding_assessments || [];

    return (

        <article
            className={`
                overflow-hidden rounded-3xl border
                bg-white shadow-sm transition-all
                dark:bg-slate-900
                ${isAvailable
                    ? "border-emerald-200 dark:border-emerald-800"
                    : "border-slate-200 dark:border-slate-800"
                }
            `}
        >

            {/* HEADER */}

            <div className="p-5 sm:p-6">

                <div className="flex flex-wrap items-start justify-between gap-4">

                    <div className="flex items-start gap-4">

                        <div
                            className={`
                                flex h-12 w-12 shrink-0
                                items-center justify-center
                                rounded-2xl
                                ${isAvailable
                                    ? "bg-emerald-100 text-emerald-700"
                                    : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                                }
                            `}
                        >

                            <GraduationCap size={24} />

                        </div>

                        <div>

                            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">

                                Term {examination.term_number}

                            </p>

                            <h3 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">

                                {
                                    examination.examination_title ||
                                    `Term ${examination.term_number} Examination`
                                }

                            </h3>

                            <p className="mt-1 text-sm text-slate-500">

                                Official academic examination

                            </p>

                        </div>

                    </div>

                    <span
                        className={`
                            inline-flex items-center gap-1.5
                            rounded-full border px-3 py-1.5
                            text-xs font-semibold
                            ${configuration.color}
                        `}
                    >

                        <StatusIcon size={14} />

                        {configuration.label}

                    </span>

                </div>


                {/* EXAMINATION INFORMATION */}

                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">

                    <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">

                        <BookOpen
                            size={17}
                            className="text-blue-600"
                        />

                        <p className="mt-2 text-xs text-slate-500">

                            Questions

                        </p>

                        <p className="text-lg font-bold text-slate-900 dark:text-white">

                            {
                                examination.questions_per_attempt ||
                                "—"
                            }

                        </p>

                    </div>

                    <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">

                        <Trophy
                            size={17}
                            className="text-amber-500"
                        />

                        <p className="mt-2 text-xs text-slate-500">

                            Maximum marks

                        </p>

                        <p className="text-lg font-bold text-slate-900 dark:text-white">

                            50

                        </p>

                    </div>

                    <div className="col-span-2 rounded-2xl bg-slate-50 p-3 dark:bg-slate-800 sm:col-span-1">

                        <ClipboardCheck
                            size={17}
                            className="text-emerald-600"
                        />

                        <p className="mt-2 text-xs text-slate-500">

                            Continuous assessment

                        </p>

                        <p className="text-lg font-bold text-slate-900 dark:text-white">

                            {
                                formatMarks(
                                    examination.continuous_assessment_score
                                )
                            }

                            <span className="text-xs font-normal text-slate-500">

                                /50

                            </span>

                        </p>

                    </div>

                </div>


                {/* ACADEMIC REQUIREMENTS */}

                <div className="mt-6">

                    <div className="flex items-center justify-between gap-3">

                        <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">

                            Required assessments

                        </p>

                        <p className="text-sm font-bold text-slate-900 dark:text-white">

                            {
                                examination.graded_assessments || 0
                            }

                            /

                            {
                                examination.required_assessments || 0
                            }

                        </p>

                    </div>

                    <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">

                        <div
                            className={`
                                h-full rounded-full
                                transition-all duration-700
                                ${progress === 100
                                    ? "bg-emerald-500"
                                    : "bg-blue-600"
                                }
                            `}
                            style={{
                                width: `${progress}%`,
                            }}
                        />

                    </div>

                    <p className="mt-2 text-xs text-slate-500">

                        {
                            progress.toFixed(0)
                        }

                        % of required assessments graded

                    </p>

                </div>


                {/* COMPLETED REQUIREMENTS */}

                {
                    examination.all_lessons_graded && (

                        <div className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 dark:border-emerald-900 dark:bg-emerald-950/30">

                            <CheckCircle2
                                size={20}
                                className="mt-0.5 shrink-0 text-emerald-600"
                            />

                            <div>

                                <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">

                                    All academic requirements completed

                                </p>

                                <p className="mt-1 text-xs leading-relaxed text-emerald-700 dark:text-emerald-400">

                                    Your lesson and midterm results
                                    have been recorded.

                                </p>

                            </div>

                        </div>

                    )
                }


                {/* OUTSTANDING ASSESSMENTS */}

                {
                    outstanding.length > 0 &&
                    !isCompleted && (

                        <div className="mt-5 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">

                            <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">

                                Outstanding assessments

                            </p>

                            <div className="mt-3 space-y-3">

                                {
                                    outstanding
                                        .slice(0, 5)
                                        .map((item) => (

                                            <div
                                                key={item.assessment_id}
                                                className="flex items-start gap-2"
                                            >

                                                <LockKeyhole
                                                    size={14}
                                                    className="mt-1 shrink-0 text-slate-400"
                                                />

                                                <div>

                                                    <p className="text-xs font-medium text-slate-700 dark:text-slate-300">

                                                        {item.title}

                                                    </p>

                                                    <p className="mt-1 text-xs text-slate-400">

                                                        {
                                                            item.detail
                                                        }

                                                    </p>

                                                </div>

                                            </div>

                                        ))
                                }

                                {
                                    outstanding.length > 5 && (

                                        <p className="text-xs text-slate-500">

                                            And {
                                                outstanding.length - 5
                                            } more assessments

                                        </p>

                                    )
                                }

                            </div>

                        </div>

                    )
                }


                {/* STATUS MESSAGE */}

                <div className="mt-5 flex items-start gap-2">

                    {
                        isAvailable
                            ? (

                                <ShieldCheck
                                    size={18}
                                    className="shrink-0 text-emerald-600"
                                />

                            )
                            : (

                                <AlertCircle
                                    size={18}
                                    className="shrink-0 text-slate-400"
                                />

                            )
                    }

                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">

                        {examination.detail}

                    </p>

                </div>

            </div>


            {/* ACTION */}

            <div className="border-t border-slate-100 bg-slate-50/60 p-5 dark:border-slate-800 dark:bg-slate-950/40 sm:px-6">

                {
                    isAvailable ? (

                        <button
                            type="button"
                            onClick={() =>
                                onOpen(examination)
                            }
                            className="
                                flex w-full items-center
                                justify-center gap-2
                                rounded-xl bg-blue-600
                                px-5 py-3.5 text-sm
                                font-semibold text-white
                                transition hover:bg-blue-700
                                focus:outline-none
                                focus:ring-4 focus:ring-blue-200
                            "
                        >

                            <PlayCircle size={19} />

                            {
                                examination.can_resume
                                    ? "Resume Examination"
                                    : "Start Examination"
                            }

                            <ArrowRight
                                size={17}
                                className="ml-auto"
                            />

                        </button>

                    ) : isCompleted ? (

                        <button
                            type="button"
                            onClick={() =>
                                onOpen(examination)
                            }
                            className="
                                flex w-full items-center
                                justify-center gap-2
                                rounded-xl border
                                border-emerald-200
                                bg-emerald-50 px-5 py-3.5
                                text-sm font-semibold
                                text-emerald-700
                                transition hover:bg-emerald-100
                            "
                        >

                            <CheckCircle2 size={18} />

                            View Completed Result

                        </button>

                    ) : (

                        <button
                            type="button"
                            disabled
                            className="
                                flex w-full cursor-not-allowed
                                items-center justify-center
                                gap-2 rounded-xl bg-slate-200
                                px-5 py-3.5 text-sm
                                font-semibold text-slate-500
                                dark:bg-slate-800
                            "
                        >

                            {
                                examination.awaiting_grading
                                    ? <Clock3 size={17} />
                                    : <LockKeyhole size={17} />
                            }

                            {
                                examination.awaiting_grading
                                    ? "Awaiting Grading"
                                    : "Examination Locked"
                            }

                        </button>

                    )
                }

            </div>

        </article>

    );

}


// ============================================================
// MAIN COMPONENT
// ============================================================

export default function TermExaminations({
    enrollmentId,
}) {

    const navigate = useNavigate();

    const [
        examinations,
        setExaminations,
    ] = useState([]);

    const [
        loading,
        setLoading,
    ] = useState(true);

    const [
        refreshing,
        setRefreshing,
    ] = useState(false);

    const [
        error,
        setError,
    ] = useState("");

    const [
        availableCount,
        setAvailableCount,
    ] = useState(0);


    // ========================================================
    // FETCH LIVE EXAMINATION ELIGIBILITY
    // ========================================================

    const loadExaminations = useCallback(

        async ({
            silent = false,
        } = {}) => {

            if (!enrollmentId) {

                setLoading(false);

                return;
            }

            try {

                if (silent) {

                    setRefreshing(true);

                } else {

                    setLoading(true);
                }

                setError("");

                const data = await academyRequest(
                    `/student/enrollments/${enrollmentId}/term-examinations/`
                );

                setExaminations(
                    Array.isArray(data.examinations)
                        ? data.examinations
                        : []
                );

                setAvailableCount(
                    Number(
                        data.available_examinations_count ||
                        0
                    )
                );

            } catch (requestError) {

                setError(
                    requestError?.data?.detail ||
                    requestError?.message ||
                    "Unable to load examinations."
                );

            } finally {

                setLoading(false);

                setRefreshing(false);
            }

        },

        [enrollmentId]

    );


    // ========================================================
    // INITIAL LOAD AND AUTOMATIC REFRESH
    // ========================================================

    useEffect(() => {

        if (!enrollmentId) {

            setLoading(false);

            return undefined;
        }

        loadExaminations();

        const handleFocus = () => {

            loadExaminations({
                silent: true,
            });

        };

        const handleAssessmentCompleted = () => {

            loadExaminations({
                silent: true,
            });

        };

        window.addEventListener(
            "focus",
            handleFocus
        );

        window.addEventListener(
            "academy:assessment-completed",
            handleAssessmentCompleted
        );

        return () => {

            window.removeEventListener(
                "focus",
                handleFocus
            );

            window.removeEventListener(
                "academy:assessment-completed",
                handleAssessmentCompleted
            );

        };

    }, [
        enrollmentId,
        loadExaminations,
    ]);


    // ========================================================
    // EXAMINATION NAVIGATION
    // ========================================================

    const handleOpen = useCallback(

        (examination) => {

            if (!examination.examination_id) {

                return;
            }

            if (
                !examination.can_start &&
                !examination.can_resume &&
                !examination.completed
            ) {

                return;
            }

            navigate(
                `/portal/academy/assessments/${examination.examination_id}`
            );

        },

        [navigate]

    );


    // ========================================================
    // LOADING
    // ========================================================

    if (loading) {

        return (

            <div className="flex min-h-[220px] flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-900">

                <Loader2
                    size={30}
                    className="animate-spin text-blue-600"
                />

                <p className="mt-4 text-sm text-slate-500">

                    Checking examination eligibility...

                </p>

            </div>

        );

    }


    // ========================================================
    // NO ENROLLMENT
    // ========================================================

    if (!enrollmentId) {

        return (

            <div className="rounded-3xl border border-slate-200 p-6 dark:border-slate-800">

                <p className="text-sm text-slate-500">

                    An active academic enrollment
                    is required to view examinations.

                </p>

            </div>

        );

    }


    // ========================================================
    // ERROR
    // ========================================================

    if (error) {

        return (

            <div className="rounded-3xl border border-red-200 bg-red-50 p-6">

                <AlertCircle
                    size={25}
                    className="text-red-600"
                />

                <h3 className="mt-3 font-semibold text-red-900">

                    Unable to load examinations

                </h3>

                <p className="mt-2 text-sm text-red-700">

                    {error}

                </p>

                <button
                    type="button"
                    onClick={() =>
                        loadExaminations()
                    }
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white"
                >

                    <RefreshCw size={16} />

                    Try Again

                </button>

            </div>

        );

    }


    // ========================================================
    // MAIN RENDER
    // ========================================================

    return (

        <section className="space-y-6">

            <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 p-6 text-white sm:p-8">

                <div className="flex flex-wrap items-start justify-between gap-4">

                    <div>

                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">

                            <GraduationCap size={26} />

                        </div>

                        <p className="text-xs font-semibold uppercase tracking-widest text-blue-200">

                            AB Tech Bridge Academy

                        </p>

                        <h2 className="mt-2 text-2xl font-bold sm:text-3xl">

                            Term Examinations

                        </h2>

                        <p className="mt-3 max-w-xl text-sm leading-relaxed text-blue-100">

                            Your examinations unlock automatically
                            when all required lesson assessments
                            have been completed and graded.

                        </p>

                    </div>

                    <button
                        type="button"
                        onClick={() =>
                            loadExaminations({
                                silent: true,
                            })
                        }
                        disabled={refreshing}
                        className="
                            inline-flex items-center gap-2
                            rounded-xl border border-white/20
                            bg-white/10 px-4 py-2.5
                            text-sm font-medium
                            transition hover:bg-white/20
                            disabled:opacity-50
                        "
                    >

                        <RefreshCw
                            size={16}
                            className={
                                refreshing
                                    ? "animate-spin"
                                    : ""
                            }
                        />

                        Refresh

                    </button>

                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">

                    <div className="rounded-2xl border border-white/10 bg-white/10 p-4">

                        <p className="text-xs text-blue-200">

                            Total examinations

                        </p>

                        <p className="mt-1 text-2xl font-bold">

                            {examinations.length}

                        </p>

                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/10 p-4">

                        <p className="text-xs text-blue-200">

                            Available now

                        </p>

                        <p className="mt-1 text-2xl font-bold">

                            {availableCount}

                        </p>

                    </div>

                </div>

            </div>


            {
                examinations.length === 0 ? (

                    <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">

                        <BookOpen
                            size={32}
                            className="mx-auto text-slate-400"
                        />

                        <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">

                            No examinations configured

                        </h3>

                        <p className="mt-2 text-sm text-slate-500">

                            Examinations will appear when
                            the academic curriculum is configured.

                        </p>

                    </div>

                ) : (

                    <div className="grid gap-5 xl:grid-cols-2">

                        {
                            examinations.map(
                                (examination) => (

                                    <ExaminationCard
                                        key={examination.term_id}
                                        examination={examination}
                                        onOpen={handleOpen}
                                    />

                                )
                            )
                        }

                    </div>

                )
            }

        </section>

    );

}
