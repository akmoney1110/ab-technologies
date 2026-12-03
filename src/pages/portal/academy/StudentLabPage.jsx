import { API_BASE_URL } from "../../../config/site.js";

import React, {
    forwardRef,
    useCallback,
    useEffect,
    useImperativeHandle,
    useMemo,
    useRef,
    useState,
} from "react";
import LabAssessmentAnswerReview from "./labs/LabAssessmentAnswerReview";
import {
    useNavigate,
    useParams,
} from "react-router-dom";

import {
    AlertCircle,
    ArrowLeft,
    BookOpen,
    CheckCircle2,
    Clock3,
    Cloud,
    CloudOff,
    FlaskConical,
    History,
    Loader2,
    LockKeyhole,
    Play,
    RotateCcw,
    Save,
    Send,
    Trophy,
    X,
} from "lucide-react";

import LabEngineRenderer from "./labs/LabEngineRenderer";
import LAB_ENGINES, {
    resolveLabEngine,
} from "./labs/labEngineRegistry";


/* ============================================================
   API CONFIGURATION
============================================================ */

const API_URL = (
    API_BASE_URL ||
    "http://127.0.0.1:8000"
).replace(/\/$/, "");

const API_BASE = `${API_URL}/api/learning`;

const AUTOSAVE_DELAY = 1200;

/* ============================================================
   LABORATORY ENGINE DEFINITIONS

   Each engine owns its own:
   - Workspace
   - Initial state
   - Activities
   - Completion requirements

   Add future laboratory engines here.
============================================================ */

const ENGINE_DEFINITIONS = LAB_ENGINES;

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
    const token = getToken();

    const headers = new Headers(
        options.headers || {}
    );

    if (token) {
        headers.set(
            "Authorization",
            `Bearer ${token}`
        );
    }

    if (
        options.body !== undefined &&
        options.body !== null &&
        !(options.body instanceof FormData) &&
        !headers.has("Content-Type")
    ) {
        headers.set(
            "Content-Type",
            "application/json"
        );
    }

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
        const error = new Error(
            data?.detail ||
            data?.message ||
            data?.error ||
            `Request failed with status ${response.status}.`
        );

        error.status = response.status;

        throw error;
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

function cloneObject(value) {
    return JSON.parse(
        JSON.stringify(
            safeObject(value)
        )
    );
}

function parseFeedback(value) {
    if (!value) {
        return {};
    }

    if (typeof value === "string") {
        try {
            return safeObject(
                JSON.parse(value)
            );
        } catch {
            return {
                message: value,
            };
        }
    }

    return safeObject(value);
}

function normalizeLaunchResponse(response = {}) {
    const root = response?.data || response;

    const exercise =
        root?.exercise ||
        root?.lab_exercise ||
        {};

    const session =
        root?.session ||
        root?.lab_session ||
        {};

    const starterData = safeObject(
        exercise?.starter_data ||
        root?.starter_data
    );

    return {
        exercise,
        session,
        starterData,

        attempts: Array.isArray(root?.attempts)
            ? root.attempts
            : [],

        activeSessionId:
            root?.active_session_id || null,
    };
}

function restoreWorkspace(
    session,
    starterData
) {
    const raw = safeObject(
        session?.workspace_state
    );

    /*
     * Older backend versions initialized the
     * workspace with starter_data.
     *
     * Do not treat lesson configuration as
     * completed student activities.
     */

    if (
        JSON.stringify(raw) ===
        JSON.stringify(starterData)
    ) {
        return {};
    }

    return cloneObject(raw);
}

function getEngineState(
    workspace,
    definition
) {
    if (!definition) {
        return {};
    }

    return {
        ...cloneObject(
            definition.initialState
        ),

        ...safeObject(
            workspace?.[
            definition.workspaceKey
            ]
        ),
    };
}

function getPercentage(result) {
    const feedback = parseFeedback(
        result?.feedback
    );

    const value =
        result?.percentage ??
        feedback?.percentage;

    if (
        value === undefined ||
        value === null ||
        value === ""
    ) {
        return null;
    }

    const number = Number(value);

    return Number.isFinite(number)
        ? Math.max(
            0,
            Math.min(100, number)
        )
        : null;
}

function getScoreLabel(result) {
    const percentage =
        getPercentage(result);

    if (percentage !== null) {
        return `${Math.round(percentage)}%`;
    }

    const score = result?.score;

    if (
        score === null ||
        score === undefined ||
        score === ""
    ) {
        return "—";
    }

    const feedback = parseFeedback(
        result?.feedback
    );

    const total =
        feedback?.total_points ??
        feedback?.maximum_score;

    if (total !== undefined && total !== null) {
        return `${score} / ${total}`;
    }

    return `${score} pts`;
}

function formatDate(value) {
    if (!value) {
        return "Date unavailable";
    }

    const date = new Date(value);

    if (
        Number.isNaN(date.getTime())
    ) {
        return "Date unavailable";
    }

    return date.toLocaleString(
        undefined,
        {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit",
        }
    );
}

/* ============================================================
   SHARED UI STYLES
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
    focus-visible:outline-violet-500
    disabled:cursor-not-allowed
    disabled:opacity-45
`;

const BUTTON_PRIMARY = `
    ${BUTTON_BASE}
    bg-violet-600
    text-white
    hover:bg-violet-500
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
    w-full
    min-w-0
    rounded-2xl
    border
    border-slate-200
    bg-white
    dark:border-white/10
    dark:bg-[#101c30]
`;

/* ============================================================
   ERROR MESSAGE
============================================================ */

function ErrorMessage({
    message,
    onClose,
}) {
    if (!message) {
        return null;
    }

    return (
        <div
            role="alert"
            className="
                flex
                min-w-0
                items-start
                gap-3
                rounded-xl
                border
                border-red-200
                bg-red-50
                p-4
                text-red-700
                dark:border-red-500/20
                dark:bg-red-500/10
                dark:text-red-300
            "
        >
            <AlertCircle
                size={19}
                className="mt-0.5 shrink-0"
            />

            <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">
                    Something went wrong
                </p>

                <p className="mt-1 break-words text-xs leading-6">
                    {message}
                </p>
            </div>

            {onClose && (
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Dismiss error"
                    className="
                        shrink-0
                        rounded-lg
                        p-1
                        hover:bg-red-500/10
                    "
                >
                    <X size={17} />
                </button>
            )}
        </div>
    );
}

/* ============================================================
   SUCCESS MESSAGE
============================================================ */

function SuccessMessage({
    message,
    onClose,
}) {
    if (!message) {
        return null;
    }

    return (
        <div
            role="status"
            className="
                flex
                min-w-0
                items-start
                gap-3
                rounded-xl
                border
                border-emerald-200
                bg-emerald-50
                p-4
                text-emerald-700
                dark:border-emerald-500/20
                dark:bg-emerald-500/10
                dark:text-emerald-300
            "
        >
            <CheckCircle2
                size={19}
                className="shrink-0"
            />

            <p className="min-w-0 flex-1 break-words text-xs font-medium leading-6">
                {message}
            </p>

            {onClose && (
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Dismiss notification"
                    className="shrink-0"
                >
                    <X size={17} />
                </button>
            )}
        </div>
    );
}

/* ============================================================
   SAVE STATUS
============================================================ */

function SaveStatus({
    saving,
    dirty,
    completed,
    saveFailed,
}) {
    if (completed) {
        return (
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-500">
                <CheckCircle2 size={15} />
                Assessment submitted
            </span>
        );
    }

    if (saving) {
        return (
            <span
                role="status"
                className="inline-flex items-center gap-2 text-xs font-semibold text-blue-500"
            >
                <Loader2
                    size={15}
                    className="animate-spin"
                />

                Saving your work...
            </span>
        );
    }

    if (saveFailed) {
        return (
            <span
                role="status"
                className="inline-flex items-center gap-2 text-xs font-semibold text-red-500"
            >
                <CloudOff size={15} />

                Save failed. Try again.
            </span>
        );
    }

    if (dirty) {
        return (
            <span className="inline-flex items-center gap-2 text-xs font-semibold text-amber-500">
                <Clock3 size={15} />

                Unsaved changes
            </span>
        );
    }

    return (
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-500">
            <Cloud size={15} />

            All changes saved
        </span>
    );
}

/* ============================================================
   ASSESSMENT RESULT
============================================================ */

function AssessmentResult({
    result,
    onRetry,
    onResume,
    onExit,
    busy,
    hasActiveAttempt,
}) {
    const feedback = parseFeedback(
        result?.feedback
    );

    const percentage =
        getPercentage(result);

    const passMark =
        feedback?.pass_mark;

    const passed =
        typeof feedback?.passed === "boolean"
            ? feedback.passed
            : (
                percentage !== null &&
                passMark !== undefined &&
                passMark !== null
            )
                ? percentage >= Number(passMark)
                : null;

    return (
        <section className={`${PANEL} overflow-hidden`}>
            <div className="p-4 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                        <div className="
                            mb-4
                            flex
                            h-12
                            w-12
                            items-center
                            justify-center
                            rounded-2xl
                            bg-violet-500/10
                            text-violet-500
                        ">
                            <Trophy size={26} />
                        </div>

                        <p className="text-[10px] font-extrabold uppercase tracking-widest text-violet-500">
                            Practical assessment
                        </p>

                        <h2 className="mt-2 break-words text-xl font-black sm:text-2xl">
                            {passed === true
                                ? "Excellent work!"
                                : "Assessment completed"}
                        </h2>

                        <p className="mt-2 text-sm leading-7 text-slate-500 dark:text-slate-400">
                            {feedback.message ||
                                "Your practical work has been submitted successfully."}
                        </p>
                    </div>

                    <div className="
                        min-w-[100px]
                        rounded-2xl
                        bg-slate-50
                        p-4
                        text-center
                        dark:bg-white/[0.04]
                    ">
                        <p className="text-[10px] font-bold uppercase text-slate-400">
                            Your score
                        </p>

                        <p className="mt-2 text-2xl font-black text-violet-500">
                            {getScoreLabel(result)}
                        </p>
                    </div>
                </div>

                {percentage !== null && (
                    <div className="mt-5">
                        <div
                            role="progressbar"
                            aria-label="Assessment score"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={percentage}
                            className="
                                h-2.5
                                overflow-hidden
                                rounded-full
                                bg-slate-200
                                dark:bg-white/10
                            "
                        >
                            <div
                                className="
                                    h-full
                                    rounded-full
                                    bg-gradient-to-r
                                    from-violet-600
                                    to-cyan-400
                                    transition-all
                                "
                                style={{
                                    width: `${percentage}%`,
                                }}
                            />
                        </div>

                        <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs">
                            <span className="text-slate-500">
                                Assessment score
                            </span>

                            <span className="font-bold text-violet-500">
                                {Math.round(percentage)}%
                            </span>
                        </div>
                    </div>
                )}

                {passed !== null && (
                    <div className={`
                        mt-4
                        rounded-xl
                        p-3
                        text-sm
                        font-bold
                        ${passed
                            ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                            : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                        }
                    `}>
                        {passed
                            ? "Assessment passed"
                            : "Keep practicing and try again."}

                        {passMark !== undefined &&
                            passMark !== null && (
                                <span className="ml-2 text-xs font-medium">
                                    Pass mark: {passMark}%
                                </span>
                            )}
                    </div>
                )}

                <div className="
                    mt-5
                    rounded-xl
                    border
                    border-slate-200
                    p-4
                    dark:border-white/10
                ">
                    <div className="flex items-start gap-3">
                        <LockKeyhole
                            size={18}
                            className="mt-0.5 shrink-0 text-slate-400"
                        />

                        <div>
                            <p className="text-sm font-bold">
                                Completed attempt
                            </p>

                            <p className="mt-1 text-xs leading-6 text-slate-500">
                                This attempt is saved and cannot
                                be edited. You can practice again
                                without losing your previous result.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                    {hasActiveAttempt ? (
                        <button
                            type="button"
                            disabled={busy}
                            onClick={onResume}
                            className={`${BUTTON_PRIMARY} flex-1`}
                        >
                            <Play size={16} />

                            Resume active attempt
                        </button>
                    ) : (
                        <button
                            type="button"
                            disabled={busy}
                            onClick={onRetry}
                            className={`${BUTTON_PRIMARY} flex-1`}
                        >
                            <RotateCcw size={16} />

                            Try again
                        </button>
                    )}

                    <button
                        type="button"
                        disabled={busy}
                        onClick={onExit}
                        className={`${BUTTON_SECONDARY} flex-1`}
                    >
                        <ArrowLeft size={16} />

                        Return
                    </button>
                </div>
            </div>
        </section>
    );
}

/* ============================================================
   ATTEMPT HISTORY
============================================================ */

function AttemptHistory({
    attempts,
    currentSessionId,
    activeSessionId,
    onReview,
    onResume,
    disabled,
}) {
    const [expanded, setExpanded] =
        useState(false);

    const safeAttempts =
        Array.isArray(attempts)
            ? attempts
            : [];

    if (
        !safeAttempts.length &&
        !activeSessionId
    ) {
        return null;
    }

    return (
        <section className={`${PANEL} overflow-hidden`}>
            <button
                type="button"
                aria-expanded={expanded}
                onClick={() => {
                    setExpanded(
                        (previous) => !previous
                    );
                }}
                className="
                    flex
                    w-full
                    min-w-0
                    flex-wrap
                    items-center
                    justify-between
                    gap-3
                    p-4
                    text-left
                "
            >
                <span className="flex min-w-0 items-center gap-3">
                    <span className="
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
                        <History size={20} />
                    </span>

                    <span className="min-w-0">
                        <span className="block text-sm font-extrabold">
                            Your attempts
                        </span>

                        <span className="mt-1 block text-xs text-slate-500">
                            {safeAttempts.length} completed
                            {" "}
                            {safeAttempts.length === 1
                                ? "attempt"
                                : "attempts"}
                        </span>
                    </span>
                </span>

                <span className="text-xs font-bold text-violet-500">
                    {expanded
                        ? "Hide history"
                        : "View history"}
                </span>
            </button>

            {expanded && (
                <div className="
                    space-y-3
                    border-t
                    border-slate-200
                    p-3
                    dark:border-white/10
                    sm:p-4
                ">
                    {activeSessionId &&
                        String(activeSessionId) !==
                        String(currentSessionId) && (
                            <div className="
                                flex
                                flex-wrap
                                items-center
                                justify-between
                                gap-3
                                rounded-xl
                                border
                                border-blue-500/20
                                bg-blue-500/5
                                p-3
                            ">
                                <div className="min-w-0">
                                    <p className="text-sm font-bold text-blue-500">
                                        Active attempt
                                    </p>

                                    <p className="mt-1 text-xs text-slate-500">
                                        Continue your unfinished work.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    disabled={disabled}
                                    onClick={onResume}
                                    className={BUTTON_PRIMARY}
                                >
                                    <Play size={14} />

                                    Resume
                                </button>
                            </div>
                        )}

                    {safeAttempts.map(
                        (attempt, index) => {
                            const attemptId =
                                attempt.session_id ??
                                attempt.id;

                            const selected =
                                String(attemptId) ===
                                String(currentSessionId);

                            return (
                                <div
                                    key={
                                        attemptId ??
                                        index
                                    }
                                    className="
                                        flex
                                        min-w-0
                                        flex-wrap
                                        items-center
                                        justify-between
                                        gap-3
                                        rounded-xl
                                        border
                                        border-slate-200
                                        p-3
                                        dark:border-white/10
                                    "
                                >
                                    <div className="min-w-0 flex-1">
                                        <p className="text-sm font-bold">
                                            Attempt{" "}
                                            {
                                                safeAttempts.length -
                                                index
                                            }
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {formatDate(
                                                attempt.completed_at
                                            )}
                                        </p>

                                        {selected && (
                                            <p className="mt-1 text-[10px] font-bold text-violet-500">
                                                Currently viewing
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-3">
                                        <span className="text-sm font-black text-violet-500">
                                            {getScoreLabel(
                                                attempt
                                            )}
                                        </span>

                                        <button
                                            type="button"
                                            disabled={
                                                disabled ||
                                                selected ||
                                                !attemptId
                                            }
                                            onClick={() => {
                                                onReview(
                                                    attemptId
                                                );
                                            }}
                                            className={BUTTON_SECONDARY}
                                        >
                                            {selected
                                                ? "Viewing"
                                                : "Review"}
                                        </button>
                                    </div>
                                </div>
                            );
                        }
                    )}
                </div>
            )}
        </section>
    );
}

/* ============================================================
   MAIN LABORATORY SESSION CONTROLLER
============================================================ */

const LabSessionController = forwardRef(
    function LabSessionController(
        {
            exerciseId,
            embedded = false,
            onExit,
            onSessionChange,
        },
        forwardedRef
    ) {
        const navigate = useNavigate();

        /* ====================================================
           SESSION STATE
        ==================================================== */

        const [exercise, setExercise] =
            useState(null);

        const [session, setSession] =
            useState(null);

        const [starterData, setStarterData] =
            useState({});

        const [workspace, setWorkspace] =
            useState({});

        const [attempts, setAttempts] =
            useState([]);

        const [
            activeSessionId,
            setActiveSessionId,
        ] = useState(null);

        const [result, setResult] =
            useState(null);

        /* ====================================================
           UI STATE
        ==================================================== */

        const [loading, setLoading] =
            useState(true);

        const [saving, setSaving] =
            useState(false);

        const [submitting, setSubmitting] =
            useState(false);

        const [switching, setSwitching] =
            useState(false);

        const [leaving, setLeaving] =
            useState(false);

        const [dirty, setDirty] =
            useState(false);

        const [saveFailed, setSaveFailed] =
            useState(false);

        const [error, setError] =
            useState("");

        const [notice, setNotice] =
            useState("");

        const [
            showExitConfirmation,
            setShowExitConfirmation,
        ] = useState(false);

        /* ====================================================
           REFS

           Refs are important here because student interactions
           must be available immediately to autosave and submit.
        ==================================================== */

        const latestWorkspace =
            useRef({});

        const savedSnapshot =
            useRef("{}");

        const pendingSave =
            useRef(null);

        const operationLock =
            useRef(false);

        const launchVersion =
            useRef(0);

        const launchAbort =
            useRef(null);

        const mounted =
            useRef(true);

        const sessionChangeRef =
            useRef(onSessionChange);

        useEffect(() => {
            sessionChangeRef.current =
                onSessionChange;
        }, [onSessionChange]);

        useEffect(() => {
            mounted.current = true;

            return () => {
                mounted.current = false;

                launchVersion.current += 1;

                launchAbort.current?.abort();
            };
        }, []);

        /* ====================================================
           ENGINE RESOLUTION
        ==================================================== */

        const engine = useMemo(
            () => {
                if (!exercise) {
                    return null;
                }

                return resolveLabEngine(
                    exercise,
                    starterData
                );
            },
            [exercise, starterData]
        );

        const definition =
            Object.prototype.hasOwnProperty.call(ENGINE_DEFINITIONS, engine)
                ? ENGINE_DEFINITIONS[engine]
                : null;

        const engineConfiguration =
            useMemo(
                () => safeObject(
                    starterData?.configuration
                ),
                [starterData]
            );

        const engineWorkspace =
            useMemo(
                () => getEngineState(
                    workspace,
                    definition
                ),
                [workspace, definition]
            );

        const completed =
            session?.status === "COMPLETED";

        const editable =
            session?.status === "STARTED";

        const busy =
            loading ||
            submitting ||
            switching ||
            leaving;

        const engineReady =
            useMemo(() => {
                if (!definition?.ready) {
                    return false;
                }

                try {
                    return Boolean(
                        definition.ready(
                            engineWorkspace,
                            engineConfiguration
                        )
                    );
                } catch (readinessError) {
                    console.error(
                        "Laboratory readiness error:",
                        readinessError
                    );

                    return false;
                }
            }, [
                definition,
                engineWorkspace,
                engineConfiguration,
            ]);

        /* ====================================================
           NOTIFY PARENT

           Keep StudentTermLaboratory updated.
        ==================================================== */

        const notifySessionChange =
            useCallback(() => {
                try {
                    const notification =
                        sessionChangeRef.current?.();

                    if (
                        notification &&
                        typeof notification.catch ===
                        "function"
                    ) {
                        notification.catch(
                            (notificationError) => {
                                console.error(
                                    "Unable to refresh laboratory navigation:",
                                    notificationError
                                );
                            }
                        );
                    }
                } catch (notificationError) {
                    console.error(
                        "Session notification failed:",
                        notificationError
                    );
                }
            }, []);

        /* ====================================================
           LOAD / RESUME / RETRY / REVIEW
        ==================================================== */

        const loadLab = useCallback(
            async (
                mode = "resume",
                reviewSessionId = null
            ) => {
                if (!exerciseId) {
                    setError(
                        "A laboratory exercise ID is required."
                    );

                    setLoading(false);

                    return false;
                }

                launchAbort.current?.abort();

                const controller =
                    new AbortController();

                launchAbort.current =
                    controller;

                const requestVersion =
                    ++launchVersion.current;

                const isCurrentRequest =
                    () => (
                        mounted.current &&
                        !controller.signal.aborted &&
                        requestVersion ===
                        launchVersion.current
                    );

                setLoading(true);
                setError("");
                setNotice("");

                try {
                    const payload = {
                        mode,
                    };

                    if (mode === "review") {
                        payload.session_id =
                            reviewSessionId;
                    }

                    const response =
                        await apiRequest(
                            `/student/labs/${encodeURIComponent(
                                exerciseId
                            )}/launch/`,
                            {
                                method: "POST",

                                signal:
                                    controller.signal,

                                body:
                                    JSON.stringify(
                                        payload
                                    ),
                            }
                        );

                    if (!isCurrentRequest()) {
                        return false;
                    }

                    const normalized =
                        normalizeLaunchResponse(
                            response
                        );

                    if (
                        !normalized.session?.id
                    ) {
                        throw new Error(
                            "The server did not return a valid laboratory session."
                        );
                    }

                    const returnedExerciseId =
                        normalized.exercise?.id ??
                        normalized.session?.exercise_id;

                    if (
                        returnedExerciseId !==
                        undefined &&
                        returnedExerciseId !==
                        null &&
                        String(returnedExerciseId) !==
                        String(exerciseId)
                    ) {
                        throw new Error(
                            "The server returned a different laboratory exercise."
                        );
                    }

                    if (
                        mode === "review" &&
                        (
                            String(
                                normalized.session.id
                            ) !==
                            String(reviewSessionId) ||
                            normalized.session.status !==
                            "COMPLETED"
                        )
                    ) {
                        throw new Error(
                            "The server could not open the requested completed attempt."
                        );
                    }

                    if (
                        mode === "retry" &&
                        normalized.session.status !==
                        "STARTED"
                    ) {
                        throw new Error(
                            "The server did not create or resume an editable attempt. Check that the launch endpoint supports retry mode."
                        );
                    }

                    const restored =
                        restoreWorkspace(
                            normalized.session,
                            normalized.starterData
                        );

                    /*
                     * Restore refs before updating React state.
                     */

                    latestWorkspace.current =
                        restored;

                    savedSnapshot.current =
                        JSON.stringify(restored);

                    pendingSave.current =
                        null;

                    setWorkspace(restored);

                    setExercise(
                        normalized.exercise
                    );

                    setSession(
                        normalized.session
                    );

                    setStarterData(
                        normalized.starterData
                    );

                    setAttempts(
                        normalized.attempts
                    );

                    setActiveSessionId(
                        normalized.activeSessionId ||
                        (
                            normalized.session.status ===
                                "STARTED"
                                ? normalized.session.id
                                : null
                        )
                    );

                    setDirty(false);
                    setSaveFailed(false);
                    setSaving(false);

                    setShowExitConfirmation(
                        false
                    );

                    if (
                        normalized.session.status ===
                        "COMPLETED"
                    ) {
                        setResult(
                            normalized.session.submission ||
                            normalized.session.result ||
                            {}
                        );
                    } else {
                        setResult(null);
                    }

                    notifySessionChange();

                    return true;
                } catch (loadError) {
                    if (!isCurrentRequest()) {
                        return false;
                    }

                    setError(
                        loadError.message ||
                        "Unable to load this laboratory."
                    );

                    return false;
                } finally {
                    if (isCurrentRequest()) {
                        setLoading(false);
                    }
                }
            },
            [
                exerciseId,
                notifySessionChange,
            ]
        );

        useEffect(() => {
            loadLab("resume");

            return () => {
                launchAbort.current?.abort();
            };
        }, [loadLab]);

        /* ====================================================
           UPDATE ENGINE WORKSPACE

           THIS IS THE IMPORTANT CONNECTION.

           Every dedicated laboratory receives this function
           through LabEngineRenderer.

           It supports:
           onChange(nextState)
           onChange(previous => nextState)
        ==================================================== */

        const updateEngineWorkspace =
            useCallback(
                (nextEngineState) => {
                    if (
                        !definition ||
                        !editable ||
                        completed ||
                        busy ||
                        operationLock.current
                    ) {
                        return;
                    }

                    const previousWorkspace =
                        latestWorkspace.current;

                    const previousEngineState =
                        getEngineState(
                            previousWorkspace,
                            definition
                        );

                    let resolvedState;

                    try {
                        resolvedState =
                            typeof nextEngineState ===
                                "function"
                                ? nextEngineState(
                                    previousEngineState
                                )
                                : nextEngineState;
                    } catch (updateError) {
                        console.error(
                            "Laboratory update failed:",
                            updateError
                        );

                        setError(
                            "Unable to update this activity."
                        );

                        return;
                    }

                    if (
                        !resolvedState ||
                        typeof resolvedState !==
                        "object" ||
                        Array.isArray(
                            resolvedState
                        )
                    ) {
                        console.error(
                            "Invalid engine workspace:",
                            resolvedState
                        );

                        return;
                    }

                    const nextWorkspace = {
                        ...previousWorkspace,

                        [
                            definition.workspaceKey
                        ]: resolvedState,
                    };

                    /*
                     * Validate that the workspace can be
                     * serialized before saving it.
                     */

                    let serialized;

                    try {
                        serialized =
                            JSON.stringify(
                                nextWorkspace
                            );
                    } catch {
                        setError(
                            "This activity returned invalid workspace data."
                        );

                        return;
                    }

                    /*
                     * Update the ref immediately.
                     *
                     * Do not wait for React's next render.
                     */

                    latestWorkspace.current =
                        nextWorkspace;

                    setWorkspace(
                        nextWorkspace
                    );

                    setDirty(
                        serialized !==
                        savedSnapshot.current
                    );

                    setNotice("");

                    /*
                     * Saving does not disable student controls.
                     * Students can continue interacting while
                     * autosave is running.
                     */
                },
                [
                    definition,
                    editable,
                    completed,
                    busy,
                ]
            );

        /* ====================================================
           SAVE WORKSPACE

           All save operations are serialized.
           Older requests cannot overwrite newer requests
           from this controller.
        ==================================================== */

        const saveWorkspace =
            useCallback(
                async (
                    showMessage = true
                ) => {
                    if (completed) {
                        return true;
                    }

                    if (
                        !session?.id ||
                        !editable
                    ) {
                        return false;
                    }

                    if (
                        operationLock.current
                    ) {
                        return false;
                    }

                    const sessionId =
                        session.id;

                    const currentVersion =
                        launchVersion.current;

                    const isCurrentSession =
                        () => (
                            mounted.current &&
                            currentVersion ===
                            launchVersion.current
                        );

                    /*
                     * Wait for any existing save to finish.
                     */

                    while (
                        pendingSave.current
                    ) {
                        const previousSave =
                            pendingSave.current;

                        await previousSave;

                        if (
                            !isCurrentSession() ||
                            operationLock.current
                        ) {
                            return false;
                        }
                    }

                    const snapshot =
                        JSON.stringify(
                            latestWorkspace.current
                        );

                    if (
                        snapshot ===
                        savedSnapshot.current
                    ) {
                        if (
                            isCurrentSession()
                        ) {
                            setDirty(false);
                            setSaveFailed(false);

                            if (showMessage) {
                                setNotice(
                                    "Your work is already saved."
                                );
                            }
                        }

                        return true;
                    }

                    if (
                        isCurrentSession()
                    ) {
                        setSaving(true);
                        setSaveFailed(false);
                    }

                    const operation =
                        (async () => {
                            try {
                                await apiRequest(
                                    `/student/labs/sessions/${sessionId}/workspace/`,
                                    {
                                        method: "PATCH",

                                        body:
                                            JSON.stringify({
                                                workspace_state:
                                                    JSON.parse(
                                                        snapshot
                                                    ),
                                            }),
                                    }
                                );

                                if (
                                    !isCurrentSession()
                                ) {
                                    return false;
                                }

                                savedSnapshot.current =
                                    snapshot;

                                setDirty(
                                    JSON.stringify(
                                        latestWorkspace.current
                                    ) !==
                                    snapshot
                                );

                                setSaveFailed(
                                    false
                                );

                                if (showMessage) {
                                    setNotice(
                                        "Your practical work has been saved."
                                    );
                                }

                                return true;
                            } catch (saveError) {
                                if (
                                    isCurrentSession()
                                ) {
                                    setSaveFailed(
                                        true
                                    );

                                    setError(
                                        saveError.message ||
                                        "Unable to save your practical work."
                                    );
                                }

                                return false;
                            }
                        })();

                    pendingSave.current =
                        operation;

                    try {
                        return await operation;
                    } finally {
                        if (
                            pendingSave.current ===
                            operation
                        ) {
                            pendingSave.current =
                                null;
                        }

                        if (
                            isCurrentSession()
                        ) {
                            setSaving(false);
                        }
                    }
                },
                [
                    session?.id,
                    completed,
                    editable,
                ]
            );

        /* ====================================================
           AUTOMATIC SAVE
        ==================================================== */

        useEffect(() => {
            if (
                !definition ||
                !session?.id ||
                !editable ||
                completed ||
                busy ||
                !dirty
            ) {
                return;
            }

            const timer =
                window.setTimeout(
                    () => {
                        saveWorkspace(false);
                    },
                    AUTOSAVE_DELAY
                );

            return () => {
                window.clearTimeout(timer);
            };
        }, [
            definition,
            session?.id,
            workspace,
            editable,
            completed,
            busy,
            dirty,
            saveWorkspace,
        ]);

        /* ====================================================
           SAVE BEFORE LEAVING

           StudentTermLaboratory calls this method before
           navigating to another practical exercise.
        ==================================================== */

        const saveBeforeLeave =
            useCallback(async () => {
                if (
                    operationLock.current ||
                    submitting ||
                    switching ||
                    loading
                ) {
                    return false;
                }

                if (
                    !session?.id ||
                    completed
                ) {
                    return true;
                }

                const saved =
                    await saveWorkspace(false);

                if (!saved) {
                    return false;
                }

                const unchanged =
                    JSON.stringify(
                        latestWorkspace.current
                    ) ===
                    savedSnapshot.current;

                if (!unchanged) {
                    setError(
                        "New changes were made while saving. Please try again."
                    );
                }

                return unchanged;
            }, [
                session?.id,
                completed,
                submitting,
                switching,
                loading,
                saveWorkspace,
            ]);

        useImperativeHandle(
            forwardedRef,
            () => ({
                saveBeforeLeave,
            }),
            [saveBeforeLeave]
        );

        /* ====================================================
           BROWSER EXIT PROTECTION
        ==================================================== */

        useEffect(() => {
            const warnBeforeUnload =
                (event) => {
                    if (
                        !session?.id ||
                        completed
                    ) {
                        return;
                    }

                    const hasUnsavedChanges =
                        JSON.stringify(
                            latestWorkspace.current
                        ) !==
                        savedSnapshot.current;

                    if (
                        hasUnsavedChanges ||
                        operationLock.current
                    ) {
                        event.preventDefault();

                        event.returnValue =
                            "";
                    }
                };

            window.addEventListener(
                "beforeunload",
                warnBeforeUnload
            );

            return () => {
                window.removeEventListener(
                    "beforeunload",
                    warnBeforeUnload
                );
            };
        }, [
            session?.id,
            completed,
        ]);

        /* ====================================================
           SUBMIT PRACTICAL ASSESSMENT
        ==================================================== */

        const submitLab =
            useCallback(async () => {
                if (
                    !session?.id ||
                    !definition ||
                    !editable ||
                    completed ||
                    busy ||
                    operationLock.current
                ) {
                    return;
                }

                /*
                 * Validate the latest engine workspace,
                 * not the old discovery activity counters.
                 */

                const currentEngineState =
                    getEngineState(
                        latestWorkspace.current,
                        definition
                    );

                let ready = false;

                try {
                    ready = Boolean(
                        definition.ready(
                            currentEngineState,
                            engineConfiguration
                        )
                    );
                } catch {
                    ready = false;
                }

                if (!ready) {
                    setError(
                        "Complete the required laboratory activities before submitting."
                    );

                    return;
                }

                const confirmed =
                    window.confirm(
                        "Submit your practical assessment? You can start another attempt afterwards."
                    );

                if (!confirmed) {
                    return;
                }

                operationLock.current =
                    true;

                setSubmitting(true);
                setError("");
                setNotice("");

                const sessionId =
                    session.id;

                const currentVersion =
                    launchVersion.current;

                const isCurrentSession =
                    () => (
                        mounted.current &&
                        currentVersion ===
                        launchVersion.current
                    );

                try {
                    /*
                     * Finish any earlier autosave first.
                     */

                    if (
                        pendingSave.current
                    ) {
                        await pendingSave.current;
                    }

                    if (
                        !isCurrentSession()
                    ) {
                        return;
                    }

                    /*
                     * Capture the final workspace.
                     */

                    const submissionWorkspace =
                        cloneObject(
                            latestWorkspace.current
                        );

                    submissionWorkspace[
                        definition.workspaceKey
                    ] = getEngineState(
                        submissionWorkspace,
                        definition
                    );

                    const submissionSnapshot =
                        JSON.stringify(
                            submissionWorkspace
                        );

                    /*
                     * Save the final workspace.
                     */

                    await apiRequest(
                        `/student/labs/sessions/${sessionId}/workspace/`,
                        {
                            method: "PATCH",

                            body:
                                JSON.stringify({
                                    workspace_state:
                                        submissionWorkspace,
                                }),
                        }
                    );

                    if (
                        !isCurrentSession()
                    ) {
                        return;
                    }

                    savedSnapshot.current =
                        submissionSnapshot;

                    latestWorkspace.current =
                        submissionWorkspace;

                    setWorkspace(
                        submissionWorkspace
                    );

                    setDirty(false);
                    setSaveFailed(false);

                    /*
                     * Submit the correct dedicated engine data.
                     */

                    const response =
                        await apiRequest(
                            `/student/labs/sessions/${sessionId}/submit/`,
                            {
                                method: "POST",

                                body:
                                    JSON.stringify({
                                        submitted_data: {
                                            ...submissionWorkspace,
                                            engine,
                                        },
                                    }),
                            }
                        );

                    if (
                        !isCurrentSession()
                    ) {
                        return;
                    }

                    const root =
                        response?.data ||
                        response;

                    const submission =
                        root?.submission ||
                        root?.result ||
                        root;

                    const completedAt =
                        root?.session?.completed_at ||
                        submission?.submitted_at ||
                        new Date().toISOString();

                    setResult(
                        submission
                    );

                    setSession(
                        (previous) => ({
                            ...previous,

                            ...safeObject(
                                root?.session
                            ),

                            status:
                                "COMPLETED",

                            completed_at:
                                completedAt,

                            submission,
                        })
                    );

                    setActiveSessionId(
                        null
                    );

                    /*
                     * Add this result to the attempt history.
                     */

                    setAttempts(
                        (previous) => {
                            const remaining =
                                previous.filter(
                                    (attempt) =>
                                        String(
                                            attempt.session_id ??
                                            attempt.id
                                        ) !==
                                        String(sessionId)
                                );

                            return [
                                {
                                    session_id:
                                        sessionId,

                                    completed_at:
                                        completedAt,

                                    score:
                                        submission?.score ??
                                        null,

                                    percentage:
                                        getPercentage(
                                            submission
                                        ),

                                    feedback:
                                        submission?.feedback,
                                },

                                ...remaining,
                            ];
                        }
                    );

                    setNotice(
                        "Your practical assessment has been submitted successfully."
                    );

                    notifySessionChange();
                } catch (submitError) {
                    if (
                        isCurrentSession()
                    ) {
                        setError(
                            submitError.message ||
                            "Unable to submit your practical assessment."
                        );
                    }
                } finally {
                    operationLock.current =
                        false;

                    if (
                        isCurrentSession()
                    ) {
                        setSubmitting(
                            false
                        );
                    }
                }
            }, [
                session?.id,
                definition,
                editable,
                completed,
                busy,
                engine,
                engineConfiguration,
                notifySessionChange,
            ]);

        /* ====================================================
           SWITCH BETWEEN ATTEMPTS
        ==================================================== */

        const switchAttempt =
            useCallback(
                async (
                    mode,
                    reviewSessionId = null
                ) => {
                    if (
                        operationLock.current ||
                        busy
                    ) {
                        return false;
                    }

                    /*
                     * Lock student interactions during
                     * attempt switching.
                     */

                    setSwitching(true);

                    try {
                        if (
                            session?.id &&
                            !completed
                        ) {
                            const saved =
                                await saveWorkspace(
                                    false
                                );

                            if (!saved) {
                                return false;
                            }

                            if (
                                JSON.stringify(
                                    latestWorkspace.current
                                ) !==
                                savedSnapshot.current
                            ) {
                                setError(
                                    "Please save your latest changes before switching attempts."
                                );

                                return false;
                            }
                        }

                        operationLock.current =
                            true;

                        return await loadLab(
                            mode,
                            reviewSessionId
                        );
                    } finally {
                        operationLock.current =
                            false;

                        if (
                            mounted.current
                        ) {
                            setSwitching(
                                false
                            );
                        }
                    }
                },
                [
                    busy,
                    session?.id,
                    completed,
                    saveWorkspace,
                    loadLab,
                ]
            );

        const retryLab =
            useCallback(() => {
                return switchAttempt(
                    "retry"
                );
            }, [switchAttempt]);

        const resumeLab =
            useCallback(() => {
                return switchAttempt(
                    "resume"
                );
            }, [switchAttempt]);

        const reviewAttempt =
            useCallback(
                (attemptId) => {
                    return switchAttempt(
                        "review",
                        attemptId
                    );
                },
                [switchAttempt]
            );

        /* ====================================================
           EXIT LABORATORY
        ==================================================== */

        const exitLab =
            useCallback(() => {
                if (
                    embedded &&
                    typeof onExit ===
                    "function"
                ) {
                    onExit();

                    return;
                }

                navigate(
                    "/portal/academy/lessons"
                );
            }, [
                embedded,
                onExit,
                navigate,
            ]);

        const requestExit =
            useCallback(() => {
                if (
                    submitting ||
                    switching ||
                    operationLock.current
                ) {
                    return;
                }

                if (
                    completed ||
                    !session?.id
                ) {
                    exitLab();

                    return;
                }

                setShowExitConfirmation(
                    true
                );
            }, [
                submitting,
                switching,
                completed,
                session?.id,
                exitLab,
            ]);

        const saveAndExit =
            useCallback(async () => {
                if (
                    leaving ||
                    operationLock.current
                ) {
                    return;
                }

                setLeaving(true);

                try {
                    const saved =
                        await saveBeforeLeave();

                    if (!saved) {
                        return;
                    }

                    setShowExitConfirmation(
                        false
                    );

                    exitLab();
                } finally {
                    if (
                        mounted.current
                    ) {
                        setLeaving(false);
                    }
                }
            }, [
                leaving,
                saveBeforeLeave,
                exitLab,
            ]);

        /* ====================================================
           RESPONSIVE SHARED SHELL

           No fixed-width activity sidebar.
           The dedicated engine controls its own layout.
        ==================================================== */

        const shellClass = `
            ${embedded
                ? "absolute inset-0"
                : "fixed inset-0 z-[100]"
            }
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
            dark:bg-[#07111f]
            dark:text-white
        `;

        /* ====================================================
           LOADING STATE
        ==================================================== */

        if (loading) {
            return (
                <div className={shellClass}>
                    <div className="
                        flex
                        min-h-0
                        flex-1
                        items-center
                        justify-center
                        overflow-y-auto
                        p-5
                    ">
                        <div className="w-full max-w-sm text-center">
                            <div className="
                                mx-auto
                                flex
                                h-20
                                w-20
                                items-center
                                justify-center
                                rounded-3xl
                                bg-violet-500/10
                            ">
                                <Loader2
                                    size={38}
                                    className="animate-spin text-violet-500"
                                />
                            </div>

                            <h2 className="mt-5 text-lg font-black">
                                Preparing your laboratory
                            </h2>

                            <p className="mt-2 text-sm leading-7 text-slate-500">
                                Loading your practical session
                                and restoring your saved work.
                            </p>
                        </div>
                    </div>
                </div>
            );
        }

        /* ====================================================
           LOAD FAILURE
        ==================================================== */

        if (
            !exercise ||
            !session?.id
        ) {
            return (
                <div className={shellClass}>
                    <div className="
                        flex
                        min-h-0
                        flex-1
                        items-center
                        justify-center
                        overflow-y-auto
                        p-4
                    ">
                        <div className={`${PANEL} max-w-lg p-5 text-center sm:p-7`}>
                            <AlertCircle
                                size={40}
                                className="mx-auto text-red-500"
                            />

                            <h2 className="mt-4 text-xl font-black">
                                Laboratory unavailable
                            </h2>

                            <p className="mt-3 break-words text-sm leading-7 text-slate-500">
                                {error ||
                                    "The laboratory could not be loaded."}
                            </p>

                            <div className="mt-6 flex flex-wrap justify-center gap-3">
                                <button
                                    type="button"
                                    onClick={exitLab}
                                    className={BUTTON_SECONDARY}
                                >
                                    <ArrowLeft size={16} />

                                    Go back
                                </button>

                                <button
                                    type="button"
                                    onClick={() => {
                                        loadLab(
                                            "resume"
                                        );
                                    }}
                                    className={BUTTON_PRIMARY}
                                >
                                    <RotateCcw size={16} />

                                    Try again
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            );
        }

        /* ====================================================
           MAIN LABORATORY INTERFACE
        ==================================================== */

        return (
            <div className={shellClass}>
                {/* ============================================
                    SHARED HEADER
                ============================================ */}

                <header className="
                    w-full
                    min-w-0
                    shrink-0
                    border-b
                    border-slate-200
                    bg-white
                    dark:border-white/10
                    dark:bg-[#0b1728]
                ">
                    <div className="
                        flex
                        w-full
                        min-w-0
                        flex-wrap
                        items-center
                        justify-between
                        gap-3
                        px-3
                        py-3
                        sm:px-5
                    ">
                        <div className="
                            flex
                            min-w-0
                            flex-[1_1_220px]
                            items-center
                            gap-3
                        ">
                            <div className="
                                flex
                                h-11
                                w-11
                                shrink-0
                                items-center
                                justify-center
                                rounded-2xl
                                bg-violet-600
                                text-white
                            ">
                                <FlaskConical
                                    size={22}
                                />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="
                                    break-words
                                    text-[9px]
                                    font-extrabold
                                    uppercase
                                    tracking-wider
                                    text-violet-500
                                ">
                                    AB Tech Bridge Academy
                                </p>

                                <h1 className="
                                    mt-1
                                    break-words
                                    text-sm
                                    font-black
                                    leading-5
                                    sm:text-base
                                ">
                                    {exercise.title ||
                                        starterData.title ||
                                        definition?.name ||
                                        "Practical Laboratory"}
                                </h1>
                            </div>
                        </div>

                        <div className="
                            flex
                            min-w-0
                            flex-wrap
                            items-center
                            gap-2
                        ">
                            {!completed && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        saveWorkspace(
                                            true
                                        );
                                    }}
                                    disabled={
                                        busy ||
                                        saving ||
                                        !editable
                                    }
                                    className={BUTTON_SECONDARY}
                                >
                                    {saving ? (
                                        <Loader2
                                            size={16}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <Save size={16} />
                                    )}

                                    <span>
                                        {saving
                                            ? "Saving..."
                                            : "Save"}
                                    </span>
                                </button>
                            )}

                            {completed && (
                                <button
                                    type="button"
                                    disabled={busy}
                                    onClick={
                                        activeSessionId
                                            ? resumeLab
                                            : retryLab
                                    }
                                    className={BUTTON_PRIMARY}
                                >
                                    <RotateCcw size={16} />

                                    {activeSessionId
                                        ? "Resume"
                                        : "Try again"}
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={requestExit}
                                disabled={
                                    submitting ||
                                    switching ||
                                    leaving
                                }
                                className={BUTTON_SECONDARY}
                            >
                                <X size={16} />

                                Exit
                            </button>
                        </div>
                    </div>

                    {/* ========================================
                        SESSION STATUS BAR
                    ======================================== */}

                    <div className="
                        flex
                        w-full
                        min-w-0
                        flex-wrap
                        items-center
                        justify-between
                        gap-x-4
                        gap-y-2
                        border-t
                        border-slate-100
                        px-3
                        py-2.5
                        dark:border-white/5
                        sm:px-5
                    ">
                        <SaveStatus
                            saving={saving}
                            dirty={dirty}
                            completed={completed}
                            saveFailed={saveFailed}
                        />

                        <div className="
                            flex
                            min-w-0
                            flex-wrap
                            items-center
                            gap-2
                        ">
                            {completed ? (
                                <span className="
                                    inline-flex
                                    items-center
                                    gap-1.5
                                    text-[11px]
                                    font-bold
                                    text-slate-500
                                ">
                                    <LockKeyhole
                                        size={13}
                                    />

                                    Review mode
                                </span>
                            ) : engineReady ? (
                                <span className="
                                    inline-flex
                                    items-center
                                    gap-1.5
                                    text-[11px]
                                    font-bold
                                    text-emerald-500
                                ">
                                    <CheckCircle2
                                        size={14}
                                    />

                                    Ready to submit
                                </span>
                            ) : (
                                <span className="text-[11px] font-semibold text-slate-500">
                                    Practical in progress
                                </span>
                            )}

                            <span className="
                                rounded-lg
                                bg-slate-100
                                px-2
                                py-1
                                text-[10px]
                                font-bold
                                text-slate-500
                                dark:bg-white/5
                            ">
                                Session #{session.id}
                            </span>
                        </div>
                    </div>
                </header>

                {/* ============================================
                    MAIN SCROLLABLE WORKSPACE
                ============================================ */}

                <main className="
                    relative
                    min-h-0
                    min-w-0
                    w-full
                    max-w-full
                    flex-1
                    overflow-x-hidden
                    overflow-y-auto
                    overscroll-contain
                ">
                    <div className="
                        mx-auto
                        w-full
                        min-w-0
                        max-w-[1600px]
                        space-y-4
                        px-2
                        py-3
                        sm:px-4
                        sm:py-5
                    ">
                        {/* ====================================
                            NOTIFICATIONS
                        ==================================== */}

                        <ErrorMessage
                            message={error}
                            onClose={() => {
                                setError("");
                            }}
                        />

                        <SuccessMessage
                            message={notice}
                            onClose={() => {
                                setNotice("");
                            }}
                        />

                        {/* ====================================
                            COMPLETED ATTEMPT RESULT
                        ==================================== */}

                        {completed && (
                            <>
                                <AssessmentResult
                                    result={result}
                                    onRetry={retryLab}
                                    onResume={resumeLab}
                                    onExit={requestExit}
                                    busy={busy}
                                    hasActiveAttempt={
                                        Boolean(
                                            activeSessionId &&
                                            String(
                                                activeSessionId
                                            ) !==
                                            String(
                                                session.id
                                            )
                                        )
                                    }
                                />
                                {result && (
                                    <LabAssessmentAnswerReview
                                        key={`answer-review-${session.id}`}
                                        result={result}
                                    />
                                )}
                            </>
                        )}

                        {/* ====================================
                            DEDICATED LABORATORY ENGINE

                            All laboratory engines receive
                            exactly the same props.

                            THIS FIXES THE MISSING WORKSPACE
                            CONNECTION ERROR.
                        ==================================== */}

                        {definition ? (
                            <div className="
                                relative
                                w-full
                                min-w-0
                                max-w-full
                            ">
                                <LabEngineRenderer
                                    key={`${engine}-${session.id}`}

                                    engine={engine}

                                    state={
                                        engineWorkspace
                                    }

                                    configuration={
                                        engineConfiguration
                                    }

                                    disabled={
                                        !editable ||
                                        completed ||
                                        busy
                                    }

                                    onChange={
                                        updateEngineWorkspace
                                    }
                                />
                            </div>
                        ) : (
                            <section className={`${PANEL} p-5 text-center sm:p-7`}>
                                <FlaskConical
                                    size={38}
                                    className="mx-auto text-violet-500"
                                />

                                <h2 className="mt-4 text-lg font-black">
                                    Dedicated laboratory not available
                                </h2>

                                <p className="mx-auto mt-2 max-w-lg text-sm leading-7 text-slate-500">
                                    This exercise has not been
                                    connected to a supported
                                    laboratory engine yet.
                                </p>

                                <div className="
                                    mt-4
                                    break-all
                                    rounded-xl
                                    bg-slate-100
                                    p-3
                                    text-xs
                                    dark:bg-white/5
                                ">
                                    Engine:{" "}
                                    {engine ||
                                        starterData.engine ||
                                        "Not configured"}
                                </div>

                                <button
                                    type="button"
                                    onClick={
                                        requestExit
                                    }
                                    className={`${BUTTON_SECONDARY} mt-5`}
                                >
                                    <ArrowLeft size={16} />

                                    Return to laboratory
                                </button>
                            </section>
                        )}

                        {/* ====================================
                            SUBMISSION PANEL
                        ==================================== */}

                        {definition &&
                            editable &&
                            !completed && (
                                <section className={`${PANEL} p-4 sm:p-5`}>
                                    <div className="
                                        flex
                                        min-w-0
                                        flex-wrap
                                        items-center
                                        justify-between
                                        gap-4
                                    ">
                                        <div className="
                                            flex
                                            min-w-0
                                            flex-[1_1_240px]
                                            items-start
                                            gap-3
                                        ">
                                            <div className={`
                                                flex
                                                h-11
                                                w-11
                                                shrink-0
                                                items-center
                                                justify-center
                                                rounded-xl
                                                ${engineReady
                                                    ? "bg-emerald-500/10 text-emerald-500"
                                                    : "bg-violet-500/10 text-violet-500"
                                                }
                                            `}>
                                                {engineReady ? (
                                                    <CheckCircle2
                                                        size={23}
                                                    />
                                                ) : (
                                                    <BookOpen
                                                        size={23}
                                                    />
                                                )}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <h3 className="break-words text-sm font-extrabold">
                                                    {engineReady
                                                        ? "Ready for assessment"
                                                        : "Complete your practical activities"}
                                                </h3>

                                                <p className="mt-1 text-xs leading-6 text-slate-500">
                                                    {engineReady
                                                        ? "You have completed the required activities. Submit your work when you are ready."
                                                        : "Finish the activities inside this laboratory before submitting your assessment."}
                                                </p>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            disabled={
                                                !engineReady ||
                                                busy ||
                                                saving
                                            }
                                            onClick={
                                                submitLab
                                            }
                                            className={`${BUTTON_PRIMARY} flex-[1_1_180px]`}
                                        >
                                            {submitting ? (
                                                <Loader2
                                                    size={17}
                                                    className="animate-spin"
                                                />
                                            ) : (
                                                <Send
                                                    size={17}
                                                />
                                            )}

                                            {submitting
                                                ? "Submitting..."
                                                : "Submit practical"}
                                        </button>
                                    </div>
                                </section>
                            )}

                        {/* ====================================
                            ATTEMPT HISTORY
                        ==================================== */}

                        <AttemptHistory
                            attempts={attempts}
                            currentSessionId={
                                session.id
                            }
                            activeSessionId={
                                activeSessionId
                            }
                            onReview={
                                reviewAttempt
                            }
                            onResume={
                                resumeLab
                            }
                            disabled={busy}
                        />

                        {/* ====================================
                            SESSION FOOTER
                        ==================================== */}

                        <footer className="
                            flex
                            min-w-0
                            flex-wrap
                            items-center
                            justify-between
                            gap-3
                            px-1
                            pb-5
                            pt-2
                            text-xs
                            text-slate-400
                        ">
                            <span>
                                AB Tech Bridge Academy
                            </span>

                            <span>
                                Dedicated Practical Laboratory
                            </span>
                        </footer>
                    </div>
                </main>

                {/* ============================================
                    EXIT CONFIRMATION
                ============================================ */}

                {showExitConfirmation && (
                    <div className="
                        absolute
                        inset-0
                        z-[120]
                        flex
                        min-h-0
                        items-center
                        justify-center
                        overflow-y-auto
                        bg-black/70
                        p-3
                        backdrop-blur-sm
                    ">
                        <section
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="lab-exit-title"
                            className={`${PANEL} max-w-md p-5 shadow-2xl sm:p-6`}
                        >
                            <div className="
                                flex
                                h-12
                                w-12
                                items-center
                                justify-center
                                rounded-2xl
                                bg-violet-500/10
                                text-violet-500
                            ">
                                <Save size={24} />
                            </div>

                            <h3
                                id="lab-exit-title"
                                className="mt-4 text-lg font-black"
                            >
                                Leave the laboratory?
                            </h3>

                            <p className="mt-2 text-sm leading-7 text-slate-500">
                                Your practical work will be
                                saved before you leave.
                                You can return and continue
                                from where you stopped.
                            </p>

                            <ErrorMessage
                                message={error}
                            />

                            <div className="
                                mt-5
                                flex
                                flex-wrap
                                gap-3
                            ">
                                <button
                                    type="button"
                                    disabled={
                                        leaving ||
                                        submitting
                                    }
                                    onClick={() => {
                                        setShowExitConfirmation(
                                            false
                                        );
                                    }}
                                    className={`${BUTTON_SECONDARY} flex-1`}
                                >
                                    Continue learning
                                </button>

                                <button
                                    type="button"
                                    disabled={
                                        leaving ||
                                        submitting
                                    }
                                    onClick={
                                        saveAndExit
                                    }
                                    className={`${BUTTON_PRIMARY} flex-1`}
                                >
                                    {leaving ? (
                                        <Loader2
                                            size={16}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <Save
                                            size={16}
                                        />
                                    )}

                                    {leaving
                                        ? "Saving..."
                                        : "Save and leave"}
                                </button>
                            </div>
                        </section>
                    </div>
                )}
            </div>
        );
    }
);

/* ============================================================
   ROUTE WRAPPER

   Supports:
   - Direct laboratory routes
   - Embedded term laboratories
   - Explicit exerciseId props

   A different exercise ID creates a fresh controller,
   preventing one lesson's workspace from leaking into
   another lesson.
============================================================ */

const StudentLabPage = forwardRef(
    function StudentLabPage(
        props,
        forwardedRef
    ) {
        const {
            exerciseId: routeExerciseId,
        } = useParams();

        const exerciseId =
            props.exerciseId ??
            routeExerciseId;

        return (
            <LabSessionController
                {...props}

                key={
                    exerciseId ||
                    "missing-exercise"
                }

                exerciseId={
                    exerciseId
                }

                ref={
                    forwardedRef
                }
            />
        );
    }
);

export default StudentLabPage;
