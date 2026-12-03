
import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    useNavigate,
} from "react-router-dom";

import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    BookOpen,
    CheckCircle2,
    ClipboardCheck,
    GraduationCap,
    Loader2,
    LockKeyhole,
    RefreshCw,
    ShieldCheck,
    Trophy,
} from "lucide-react";

import ExaminationCenter from "./ExaminationCenter";

import {
    academyRequest,
    performancePath,
} from "./academyAssessmentApi";

// ============================================================
// SHARED STYLES
// ============================================================

const PANEL = `
    rounded-3xl
    border
    border-slate-200
    bg-white
    dark:border-white/10
    dark:bg-[#0b1728]
`;

const PRIMARY_BUTTON = `
    inline-flex
    min-h-[44px]
    items-center
    justify-center
    gap-2
    rounded-xl
    bg-blue-600
    px-4
    py-3
    text-sm
    font-bold
    text-white
    transition
    hover:bg-blue-700
    disabled:cursor-not-allowed
    disabled:opacity-50
`;

const SECONDARY_BUTTON = `
    inline-flex
    min-h-[44px]
    items-center
    justify-center
    gap-2
    rounded-xl
    border
    border-slate-200
    bg-white
    px-4
    py-3
    text-sm
    font-bold
    text-slate-700
    transition
    hover:bg-slate-50
    dark:border-white/10
    dark:bg-white/5
    dark:text-slate-200
    dark:hover:bg-white/10
`;

// ============================================================
// HELPERS
// ============================================================

function safeObject(value) {
    return (
        value &&
        typeof value === "object" &&
        !Array.isArray(value)
    )
        ? value
        : {};
}

function normalizeEnrollment(response) {
    const root = safeObject(
        response?.data || response
    );

    const enrollment = safeObject(
        root.enrollment ||
        root.academic_enrollment ||
        root.current_enrollment ||
        root
    );

    const enrollmentId =
        enrollment.id ??
        enrollment.enrollment_id ??
        root.enrollment_id ??
        null;

    return {
        ...enrollment,
        id: enrollmentId,
    };
}

function normalizePerformance(response) {
    const root = safeObject(
        response?.data || response
    );

    return {
        ...root,

        enrollment: safeObject(
            root.enrollment
        ),

        summary: safeObject(
            root.summary
        ),

        form: safeObject(
            root.form
        ),

        terms: Array.isArray(root.terms)
            ? root.terms
            : [],

        assessments: Array.isArray(
            root.assessments
        )
            ? root.assessments
            : [],

        documents: safeObject(
            root.documents
        ),
    };
}

function getName(value, fallback) {
    if (
        typeof value === "string" &&
        value.trim()
    ) {
        return value;
    }

    return (
        value?.name ||
        value?.title ||
        fallback
    );
}

function formatMarks(value, maximum) {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return "—";
    }

    const number = Number(value);

    if (!Number.isFinite(number)) {
        return "—";
    }

    return `${number.toFixed(2)} / ${maximum}`;
}

function formatPercentage(value) {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return "—";
    }

    const number = Number(value);

    return Number.isFinite(number)
        ? `${number.toFixed(2)}%`
        : "—";
}

// ============================================================
// LOADING SKELETON
// ============================================================

function ExaminationSkeleton() {
    return (
        <div
            role="status"
            aria-label="Loading examination center"
            className="space-y-5"
        >
            <div
                className={`${PANEL} animate-pulse p-6`}
            >
                <div className="h-4 w-40 rounded bg-slate-200 dark:bg-white/10" />

                <div className="mt-4 h-8 w-64 max-w-full rounded bg-slate-200 dark:bg-white/10" />

                <div className="mt-3 h-4 w-96 max-w-full rounded bg-slate-200 dark:bg-white/10" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                {[1, 2, 3, 4].map((item) => (
                    <div
                        key={item}
                        className={`${PANEL} animate-pulse p-5`}
                    >
                        <div className="h-11 w-11 rounded-xl bg-slate-200 dark:bg-white/10" />

                        <div className="mt-4 h-4 w-28 rounded bg-slate-200 dark:bg-white/10" />

                        <div className="mt-3 h-8 w-20 rounded bg-slate-200 dark:bg-white/10" />
                    </div>
                ))}

            </div>

            <div className="grid gap-4 lg:grid-cols-3">

                {[1, 2, 3].map((item) => (
                    <div
                        key={item}
                        className={`${PANEL} animate-pulse p-5`}
                    >
                        <div className="h-12 w-12 rounded-xl bg-slate-200 dark:bg-white/10" />

                        <div className="mt-5 h-5 w-48 max-w-full rounded bg-slate-200 dark:bg-white/10" />

                        <div className="mt-3 h-4 w-full rounded bg-slate-200 dark:bg-white/10" />

                        <div className="mt-2 h-4 w-3/4 rounded bg-slate-200 dark:bg-white/10" />

                        <div className="mt-6 h-11 rounded-xl bg-slate-200 dark:bg-white/10" />
                    </div>
                ))}

            </div>
        </div>
    );
}

// ============================================================
// ERROR STATE
// ============================================================

function ExaminationError({
    message,
    onRetry,
    onBack,
}) {
    return (
        <section
            role="alert"
            className={`${PANEL} p-6 sm:p-10`}
        >
            <div className="mx-auto max-w-lg text-center">

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
                    <AlertCircle size={32} />
                </div>

                <h2 className="mt-5 text-xl font-black">
                    Unable to load examinations
                </h2>

                <p className="mt-3 break-words text-sm leading-7 text-slate-500 dark:text-slate-400">
                    {message ||
                        "The examination center could not be loaded."}
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-3">

                    <button
                        type="button"
                        onClick={onRetry}
                        className={PRIMARY_BUTTON}
                    >
                        <RefreshCw size={17} />
                        Try again
                    </button>

                    <button
                        type="button"
                        onClick={onBack}
                        className={SECONDARY_BUTTON}
                    >
                        <ArrowLeft size={17} />
                        Dashboard
                    </button>

                </div>

            </div>
        </section>
    );
}

// ============================================================
// STATISTIC CARD
// ============================================================

function StatisticCard({
    icon: Icon,
    label,
    value,
    description,
    color = "blue",
}) {
    const colors = {
        blue: "bg-blue-500/10 text-blue-600 dark:text-blue-400",

        emerald:
            "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",

        violet:
            "bg-violet-500/10 text-violet-600 dark:text-violet-400",

        amber:
            "bg-amber-500/10 text-amber-600 dark:text-amber-400",
    };

    return (
        <article className={`${PANEL} p-5`}>

            <div
                className={`
                    flex h-11 w-11
                    items-center justify-center
                    rounded-xl
                    ${colors[color] || colors.blue}
                `}
            >
                <Icon size={22} />
            </div>

            <p className="mt-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                {label}
            </p>

            <p className="mt-2 text-2xl font-black">
                {value}
            </p>

            <p className="mt-2 text-xs leading-6 text-slate-500 dark:text-slate-400">
                {description}
            </p>

        </article>
    );
}

// ============================================================
// ACADEMIC POLICY PANEL
// ============================================================

function AcademicPolicyPanel() {
    return (
        <section className={`${PANEL} p-5 sm:p-6`}>

            <div className="flex items-start gap-3">

                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600">
                    <ShieldCheck size={23} />
                </div>

                <div>
                    <h2 className="text-lg font-black">
                        Academic grading policy
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        How your official academic results
                        are calculated.
                    </p>
                </div>

            </div>

            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">

                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">

                    <p className="text-xs font-bold text-slate-500">
                        Lesson assessments
                    </p>

                    <p className="mt-2 text-xl font-black">
                        10 marks
                    </p>

                    <p className="mt-2 text-xs leading-6 text-slate-500">
                        Each normal assessment is
                        normalized to 10 marks.
                    </p>

                </div>

                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">

                    <p className="text-xs font-bold text-slate-500">
                        Term results
                    </p>

                    <p className="mt-2 text-xl font-black">
                        50 + 50
                    </p>

                    <p className="mt-2 text-xs leading-6 text-slate-500">
                        Continuous assessment and
                        term examination.
                    </p>

                </div>

                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">

                    <p className="text-xs font-bold text-slate-500">
                        Overall Form
                    </p>

                    <p className="mt-2 text-xl font-black">
                        100 marks
                    </p>

                    <p className="mt-2 text-xs leading-6 text-slate-500">
                        Three-term contribution plus
                        overall examination.
                    </p>

                </div>

                <div className="rounded-2xl bg-slate-50 p-4 dark:bg-white/5">

                    <p className="text-xs font-bold text-slate-500">
                        Promotion
                    </p>

                    <p className="mt-2 text-xl font-black">
                        40%
                    </p>

                    <p className="mt-2 text-xs leading-6 text-slate-500">
                        Minimum overall result required
                        to qualify for promotion.
                    </p>

                </div>

            </div>

            <div className="mt-5 rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4">

                <div className="flex items-start gap-3">

                    <LockKeyhole
                        size={19}
                        className="mt-0.5 shrink-0 text-blue-600"
                    />

                    <div>

                        <p className="text-sm font-bold">
                            Examination eligibility
                        </p>

                        <p className="mt-2 text-xs leading-7 text-slate-500 dark:text-slate-400">
                            Complete all required normal
                            assessments before taking a term
                            examination. All three terms must
                            be completed and graded before
                            the overall Form examination
                            becomes available. Students who
                            fail the overall examination must
                            wait 14 days before a resit.
                            Practical laboratories are not
                            included in official academic
                            grading.
                        </p>

                    </div>

                </div>

            </div>

        </section>
    );
}

// ============================================================
// MAIN EXAMINATION PAGE
// ============================================================

export default function StudentExaminationsPage() {

    const navigate = useNavigate();

    const [enrollment, setEnrollment] =
        useState(null);

    const [data, setData] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    const [refreshing, setRefreshing] =
        useState(false);

    const [error, setError] =
        useState("");

    const [lastUpdated, setLastUpdated] =
        useState(null);

    const abortRef = useRef(null);

    const requestVersion = useRef(0);

    // ========================================================
    // LOAD EXAMINATION DATA
    // ========================================================

    const loadExaminations = useCallback(
        async ({ refresh = false } = {}) => {

            abortRef.current?.abort();

            const controller =
                new AbortController();

            abortRef.current = controller;

            const version =
                ++requestVersion.current;

            const isCurrent = () =>
                !controller.signal.aborted &&
                version === requestVersion.current;

            setError("");

            if (refresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            try {

                // --------------------------------------------
                // 1. LOAD THE STUDENT'S CURRENT ENROLLMENT
                // --------------------------------------------

                const enrollmentResponse =
                    await academyRequest(
                        "/student/my-enrollment/",
                        {
                            method: "GET",
                            signal: controller.signal,
                        }
                    );

                if (!isCurrent()) {
                    return;
                }

                const currentEnrollment =
                    normalizeEnrollment(
                        enrollmentResponse
                    );

                if (!currentEnrollment.id) {
                    throw new Error(
                        "No academic enrollment was found. " +
                        "Please enroll in an academic Form " +
                        "before accessing examinations."
                    );
                }

                // --------------------------------------------
                // 2. LOAD OFFICIAL ACADEMIC PERFORMANCE
                // --------------------------------------------

                const performanceResponse =
                    await academyRequest(
                        performancePath(
                            currentEnrollment.id
                        ),
                        {
                            method: "GET",
                            signal: controller.signal,
                        }
                    );

                if (!isCurrent()) {
                    return;
                }

                const performance =
                    normalizePerformance(
                        performanceResponse
                    );

                // --------------------------------------------
                // 3. UPDATE THE PAGE
                // --------------------------------------------

                setEnrollment(
                    currentEnrollment
                );

                setData(performance);

                setLastUpdated(
                    new Date()
                );

            } catch (requestError) {

                if (!isCurrent()) {
                    return;
                }

                console.error(
                    "Examination Center API error:",
                    requestError
                );

                setError(
                    requestError?.message ||
                    "Unable to load academic examinations."
                );

            } finally {

                if (isCurrent()) {

                    setLoading(false);

                    setRefreshing(false);
                }
            }
        },
        []
    );

    // ========================================================
    // INITIAL LOAD
    // ========================================================

    useEffect(() => {

        loadExaminations();

        return () => {

            requestVersion.current += 1;

            abortRef.current?.abort();
        };

    }, [loadExaminations]);

    // ========================================================
    // REFRESH
    // ========================================================

    const handleRefresh = useCallback(
        () => {

            loadExaminations({
                refresh: true,
            });

        },
        [loadExaminations]
    );

    // ========================================================
    // DERIVED ACADEMIC INFORMATION
    // ========================================================

    const summary = data?.summary || {};

    const form = data?.form || {};

    const completedTerms =
        Number(summary.completed_terms || 0);

    const requiredTerms =
        Number(summary.required_terms || 3);

    const levelName = getName(
        data?.enrollment?.level ||
        enrollment?.level ||
        enrollment?.level_name,
        "Current Form"
    );

    const programmeName = getName(
        data?.enrollment?.programme ||
        enrollment?.programme ||
        enrollment?.programme_name,
        "AB Tech Bridge Academy"
    );

    const midterms = (
        data?.assessments || []
    ).filter(
        (assessment) =>
            assessment.scope === "LESSON" &&
            assessment.assessment_type === "MID_TERM"
    );

    const configuredExaminations = (
        data?.terms || []
    ).filter(
        (term) => Boolean(
            term.examination?.id
        )
    ).length + (
            form.examination?.id ? 1 : 0
        );

    const overallScore =
        form.total ??
        form.overall_score ??
        null;

    // ========================================================
    // RENDER
    // ========================================================

    return (

        <main className="
            mx-auto
            w-full
            min-w-0
            max-w-[1600px]
            space-y-6
            p-4
            text-slate-900
            dark:text-white
            sm:p-6
            lg:p-8
        ">

            {/* ================================================
                TOP NAVIGATION
            ================================================ */}

            <div className="flex flex-wrap items-center justify-between gap-3">

                <button
                    type="button"
                    onClick={() =>
                        navigate("/portal/academy")
                    }
                    className={SECONDARY_BUTTON}
                >
                    <ArrowLeft size={17} />

                    Academy dashboard
                </button>

                <button
                    type="button"
                    onClick={handleRefresh}
                    disabled={loading || refreshing}
                    className={SECONDARY_BUTTON}
                >

                    <RefreshCw
                        size={17}
                        className={
                            refreshing
                                ? "animate-spin"
                                : ""
                        }
                    />

                    {refreshing
                        ? "Refreshing..."
                        : "Refresh examinations"}

                </button>

            </div>

            {/* ================================================
                PAGE HEADER

                Always rendered, even when the API fails.
            ================================================ */}

            <header className="
                relative
                overflow-hidden
                rounded-[28px]
                bg-gradient-to-br
                from-slate-950
                via-blue-950
                to-indigo-950
                p-6
                text-white
                sm:p-9
            ">

                <div className="relative z-10">

                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-blue-300">

                        <GraduationCap size={18} />

                        AB Tech Bridge Academy

                    </div>

                    <h1 className="mt-4 text-3xl font-black sm:text-4xl">

                        Examination Center

                    </h1>

                    <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">

                        Access your midterm tests,
                        end-of-term examinations,
                        overall Form examination,
                        official academic results
                        and promotion status.

                    </p>

                    <div className="mt-5 flex flex-wrap gap-2">

                        <span className="rounded-full bg-white/10 px-3 py-2 text-xs font-bold">

                            {programmeName}

                        </span>

                        <span className="rounded-full bg-blue-500/20 px-3 py-2 text-xs font-bold text-blue-200">

                            {levelName}

                        </span>

                        <span className="rounded-full bg-emerald-500/15 px-3 py-2 text-xs font-bold text-emerald-300">

                            Official academic evaluation

                        </span>

                    </div>

                </div>

                <GraduationCap
                    size={220}
                    className="
                        pointer-events-none
                        absolute
                        -bottom-14
                        -right-10
                        rotate-[-15deg]
                        text-white/[0.035]
                    "
                />

            </header>

            {/* ================================================
                INITIAL LOADING
            ================================================ */}

            {loading && !data && (
                <ExaminationSkeleton />
            )}

            {/* ================================================
                API ERROR
            ================================================ */}

            {error && (

                <ExaminationError
                    message={error}
                    onRetry={handleRefresh}
                    onBack={() =>
                        navigate("/portal/academy")
                    }
                />

            )}

            {/* ================================================
                LOADED ACADEMIC CONTENT
            ================================================ */}

            {data && (

                <>

                    {/* ========================================
                        ACADEMIC STATISTICS
                    ======================================== */}

                    <section className="
                        grid
                        gap-4
                        sm:grid-cols-2
                        xl:grid-cols-4
                    ">

                        <StatisticCard
                            icon={ClipboardCheck}
                            label="Midterm tests"
                            value={midterms.length}
                            description="Configured academic midterm assessments."
                            color="blue"
                        />

                        <StatisticCard
                            icon={BookOpen}
                            label="Examinations"
                            value={`${configuredExaminations}/4`}
                            description="Three term exams and one overall Form exam."
                            color="violet"
                        />

                        <StatisticCard
                            icon={CheckCircle2}
                            label="Finalized terms"
                            value={`${completedTerms}/${requiredTerms}`}
                            description="Terms with all required assessments graded."
                            color="emerald"
                        />

                        <StatisticCard
                            icon={Trophy}
                            label="Overall result"
                            value={formatPercentage(
                                overallScore
                            )}
                            description={
                                form.passed
                                    ? "Your Form has been successfully completed."
                                    : "Official result after the overall examination."
                            }
                            color="amber"
                        />

                    </section>

                    {/* ========================================
                        LAST UPDATED
                    ======================================== */}

                    {lastUpdated && (

                        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">

                            <span className="inline-flex items-center gap-2">

                                <CheckCircle2
                                    size={15}
                                    className="text-emerald-500"
                                />

                                Last updated:{" "}
                                {lastUpdated.toLocaleString()}

                            </span>

                            {refreshing && (

                                <span className="inline-flex items-center gap-2 text-blue-600">

                                    <Loader2
                                        size={15}
                                        className="animate-spin"
                                    />

                                    Updating academic records...

                                </span>

                            )}

                        </div>

                    )}

                    {/* ========================================
                        ACTUAL EXAMINATION CENTER

                        This component now receives the data
                        it requires, preventing the blank page.
                    ======================================== */}

                    <ExaminationCenter
                        data={data}
                        loading={refreshing}
                        onRefresh={handleRefresh}
                    />

                    {/* ========================================
                        PROMOTION RESULT
                    ======================================== */}

                    {form.passed === true && (

                        <section className="
                            rounded-3xl
                            border
                            border-emerald-500/20
                            bg-emerald-500/5
                            p-6
                        ">

                            <div className="flex items-start gap-4">

                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">

                                    <Trophy size={28} />

                                </div>

                                <div className="min-w-0 flex-1">

                                    <h2 className="text-xl font-black text-emerald-600 dark:text-emerald-400">

                                        Form successfully completed

                                    </h2>

                                    <p className="mt-2 text-sm leading-7 text-slate-500 dark:text-slate-400">

                                        Your official overall
                                        academic result is{" "}

                                        <strong>
                                            {formatPercentage(
                                                overallScore
                                            )}
                                        </strong>.

                                        {" "}

                                        {form.programme_completed
                                            ? "You have completed your academic programme."
                                            : form.promotion_unlocked
                                                ? "You have qualified for promotion to the next Form."
                                                : "Your academic result has been finalized."}

                                    </p>

                                    <div className="mt-4 grid gap-3 sm:grid-cols-2">

                                        <div className="rounded-xl bg-white/70 p-4 dark:bg-white/5">

                                            <p className="text-xs text-slate-500">
                                                Term contribution
                                            </p>

                                            <p className="mt-2 text-lg font-black">

                                                {formatMarks(
                                                    form.ca ??
                                                    form.continuous_assessment_score,
                                                    50
                                                )}

                                            </p>

                                        </div>

                                        <div className="rounded-xl bg-white/70 p-4 dark:bg-white/5">

                                            <p className="text-xs text-slate-500">
                                                Overall examination
                                            </p>

                                            <p className="mt-2 text-lg font-black">

                                                {formatMarks(
                                                    form.exam ??
                                                    form.final_examination_score,
                                                    50
                                                )}

                                            </p>

                                        </div>

                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            navigate(
                                                "/portal/academy"
                                            )
                                        }
                                        className={`${PRIMARY_BUTTON} mt-5`}
                                    >

                                        View academic dashboard

                                        <ArrowRight size={17} />

                                    </button>

                                </div>

                            </div>

                        </section>

                    )}

                </>

            )}

            {/* ================================================
                ACADEMIC POLICY

                Always visible, even without API data.
            ================================================ */}

            <AcademicPolicyPanel />

            {/* ================================================
                FOOTER
            ================================================ */}

            <footer className="pb-4 pt-2 text-center">

                <p className="text-xs leading-6 text-slate-400">

                    AB Tech Bridge Academy · Academic
                    Assessment and Examination System

                </p>

            </footer>

        </main>

    );
}
