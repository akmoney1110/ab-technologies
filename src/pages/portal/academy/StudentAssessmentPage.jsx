import ExamFullscreen from "./ExamFullscreen";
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
} from "react-router-dom";

import {
    AlertCircle,
    ArrowLeft,
    ArrowRight,
    BookOpen,
    Check,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    ClipboardCheck,
    Clock3,
    GraduationCap,
    Loader2,
    LockKeyhole,
    Play,
    RefreshCw,
    ShieldCheck,
    Trophy,
} from "lucide-react";

import PracticalExamWorkspace from "./PracticalExamWorkspace";
import { getForm1TermPractical } from "./Form1TermPracticalExams";

// Explicit mapping for the current Form 1 term examination assessment IDs.
// Replace with your backend's stable level/term metadata for future cohorts.
const FORM1_TERM_ASSESSMENTS = Object.freeze({ "2": 1, "3": 2, "4": 3 });
function form1TermForAssessment(assessmentId, assessment) {
    console.info("[FTA EXAM ROUTING]", {
        assessmentId,
        scope: assessment?.scope,
        title: assessment?.title,
        mappedTerm: FORM1_TERM_ASSESSMENTS[String(assessmentId)]
    });

    if (assessment?.scope !== "TERM") return null;
    const known = FORM1_TERM_ASSESSMENTS[String(assessmentId)];
    if (!known) return null;
    return known;
}

import {
    renderPracticalExamTask,
    inspectPracticalExamTasks,
    registerPracticalExamEngine,
} from "./AcademyPracticalExamRegistry";
import ComputerLabExamAdapter from "./ComputerLabExamAdapter";
import { getPracticalIdentity, resolveFormTermPractical } from "./FormTermPracticalRegistry";
import { registerForm2Examinations } from "./Form2/registerForm2Examinations";
registerForm2Examinations();

// Register a genuine interactive hardware simulator, not a text fallback.
registerPracticalExamEngine("computer_lab", ComputerLabExamAdapter);


// ============================================================
// API CONFIGURATION
// ============================================================

const API_BASE = (
    API_BASE_URL
    || "http://localhost:8000"
).replace(/\/+$/, "");

const LEARNING_API = `${API_BASE}/api/learning`;

const EXAMINATIONS_ROUTE =
    "/portal/academy/examinations";

const LESSONS_ROUTE =
    "/portal/academy/lessons";

const DASHBOARD_ROUTE =
    "/portal/academy";


// ============================================================
// API REQUEST
// ============================================================

async function academyRequest(
    path,
    options = {},
) {
    const token =
        localStorage.getItem("access_token")
        || localStorage.getItem("access");

    const response = await fetch(
        `${LEARNING_API}${path}`,
        {
            ...options,

            headers: {
                Accept: "application/json",

                ...(options.body
                    ? {
                        "Content-Type":
                            "application/json",
                    }
                    : {}),

                ...(token
                    ? {
                        Authorization:
                            `Bearer ${token}`,
                    }
                    : {}),

                ...(options.headers || {}),
            },
        },
    );

    const text = await response.text();

    let data = {};

    try {
        data = text
            ? JSON.parse(text)
            : {};
    } catch {
        data = {
            detail:
                "The server returned an invalid response.",
        };
    }

    if (!response.ok) {
        const detail =
            data.detail
            || data.message
            || `Request failed (${response.status})`;

        const error = new Error(
            typeof detail === "string"
                ? detail
                : JSON.stringify(detail),
        );

        error.data = data;
        error.status = response.status;

        throw error;
    }

    return data;
}


// ============================================================
// GENERAL HELPERS
// ============================================================

function getQuestionType(question) {
    return String(
        question.question_type
        || question.type
        || "SINGLE",
    ).toUpperCase();
}


function getQuestionText(question) {
    return (
        question.question
        || question.question_text
        || question.text
        || ""
    );
}


function formatScore(value) {
    if (
        value === null
        || value === undefined
        || value === ""
    ) {
        return "—";
    }

    const number = Number(value);

    if (!Number.isFinite(number)) {
        return "—";
    }

    return number.toFixed(2);
}


function formatDate(value) {
    if (!value) {
        return "Not available";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return date.toLocaleString();
}


function formatDuration(seconds) {
    const total = Math.max(
        0,
        Math.ceil(Number(seconds) || 0),
    );

    const hours = Math.floor(total / 3600);

    const minutes = Math.floor(
        (total % 3600) / 60,
    );

    const remainingSeconds = total % 60;

    if (hours > 0) {
        return [
            hours,
            minutes,
            remainingSeconds,
        ]
            .map(
                value =>
                    String(value).padStart(2, "0"),
            )
            .join(":");
    }

    return [
        minutes,
        remainingSeconds,
    ]
        .map(
            value =>
                String(value).padStart(2, "0"),
        )
        .join(":");
}


function getResitDuration(seconds) {
    const total = Math.max(
        0,
        Math.ceil(Number(seconds) || 0),
    );

    const days = Math.floor(total / 86400);

    const hours = Math.floor(
        (total % 86400) / 3600,
    );

    const minutes = Math.floor(
        (total % 3600) / 60,
    );

    return {
        days,
        hours,
        minutes,
    };
}


function getDraftKey(attemptId) {
    return `academy_assessment_draft_${attemptId}`;
}


function loadDraft(attemptId) {
    if (!attemptId) {
        return {};
    }

    try {
        return JSON.parse(
            sessionStorage.getItem(
                getDraftKey(attemptId),
            ) || "{}",
        );
    } catch {
        return {};
    }
}


function saveDraft(
    attemptId,
    answers,
) {
    if (!attemptId) {
        return;
    }

    try {
        sessionStorage.setItem(
            getDraftKey(attemptId),
            JSON.stringify(answers),
        );
    } catch {
        // Draft storage is optional.
    }
}


function removeDraft(attemptId) {
    if (!attemptId) {
        return;
    }

    try {
        sessionStorage.removeItem(
            getDraftKey(attemptId),
        );
    } catch {
        // Draft storage is optional.
    }
}


function getAssessmentState(data) {
    if (!data) {
        return "UNKNOWN";
    }

    if (
        data.state
        && data.state !== "UNKNOWN"
    ) {
        return data.state;
    }

    if (
        data.attempt?.status === "SUBMITTED"
    ) {
        return "AWAITING_GRADING";
    }

    if (
        data.attempt?.status === "GRADED"
    ) {
        if (
            data.assessment?.scope === "FORM"
        ) {
            const formResult =
                data.form_result
                || data.academic_result
                || {};

            if (formResult.passed) {
                return "FORM_PASSED";
            }

            return "RESIT_LOCKED";
        }

        return "COMPLETED";
    }

    if (
        data.attempt?.status === "IN_PROGRESS"
    ) {
        return "IN_PROGRESS";
    }

    if (data.completed) {
        return "COMPLETED";
    }

    return "UNKNOWN";
}


// ============================================================
// SHARED UI
// ============================================================

function PrimaryButton({
    children,
    onClick,
    disabled = false,
    className = "",
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className={`
                inline-flex items-center justify-center
                gap-2 rounded-xl bg-blue-600 px-5 py-3
                text-sm font-semibold text-white
                transition hover:bg-blue-700
                disabled:cursor-not-allowed
                disabled:opacity-50
                ${className}
            `}
        >
            {children}
        </button>
    );
}


function SecondaryButton({
    children,
    onClick,
    disabled = false,
    className = "",
}) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className={`
                inline-flex items-center justify-center
                gap-2 rounded-xl border border-slate-200
                bg-white px-5 py-3 text-sm font-semibold
                text-slate-700 transition
                hover:bg-slate-50
                disabled:cursor-not-allowed
                disabled:opacity-50
                ${className}
            `}
        >
            {children}
        </button>
    );
}


function LoadingScreen() {
    return (
        <div className="flex min-h-[420px] items-center justify-center">
            <div className="text-center">
                <Loader2
                    size={36}
                    className="mx-auto animate-spin text-blue-600"
                />

                <p className="mt-4 text-sm font-medium text-slate-600">
                    Loading your assessment...
                </p>
            </div>
        </div>
    );
}


function ErrorMessage({
    message,
    onRetry,
}) {
    const navigate = useNavigate();

    if (!message) {
        return null;
    }

    // FTA_EXAM_FINANCIAL_CLEARANCE_V1
    const financialRestriction =
        /financial clearance required|settle your outstanding (?:form )?tuition/i
            .test(String(message));

    if (financialRestriction) {
        return (
            <section
                role="alert"
                className="mx-auto max-w-3xl overflow-hidden rounded-3xl border border-[#E4D8C0] bg-white shadow-sm dark:border-white/10 dark:bg-[#10254C]"
            >
                <header className="relative overflow-hidden bg-[#10254C] px-6 py-7 text-white sm:px-9">
                    <div className="flex items-center gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-[#C4A265]">
                            <GraduationCap size={30} />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#C4A265]">
                                First Tech Academy
                            </p>
                            <h2 className="mt-1 text-xl font-bold sm:text-2xl">
                                Examination clearance
                            </h2>
                            <p className="mt-1 text-xs text-slate-300">
                                Student financial services
                            </p>
                        </div>
                    </div>
                </header>

                <div className="space-y-6 p-6 sm:p-9">
                    <div className="flex flex-col items-center text-center">
                        <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#E8DDC7] bg-[#F8F3E9] text-[#A27B38]">
                            <LockKeyhole size={34} />
                        </div>

                        <span className="mt-5 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                            Financial clearance pending
                        </span>

                        <h3 className="mt-4 text-2xl font-bold text-[#10254C] dark:text-white">
                            Financial clearance required
                        </h3>

                        <p className="mt-3 max-w-lg text-sm leading-7 text-slate-600 dark:text-slate-300">
                            {message}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-[#F6F8FB] p-5 dark:border-white/10 dark:bg-[#091831]">
                        <h4 className="font-bold text-[#10254C] dark:text-white">
                            Complete your financial clearance
                        </h4>

                        <div className="mt-4 space-y-4">
                            {[
                                "Open your Tuition & Payments portal.",
                                "Review your outstanding tuition and existing transactions.",
                                "Settle the outstanding balance or verify an existing payment.",
                                "Return to your examination and check your clearance.",
                            ].map((step, index) => (
                                <div key={step} className="flex items-start gap-3">
                                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#10254C] text-xs font-bold text-white">
                                        {index + 1}
                                    </span>
                                    <p className="pt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">
                                        {step}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/portal/academy/tuition")}
                        className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#10254C] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#203B63] dark:bg-[#C4A265] dark:text-[#091831]"
                    >
                        Proceed to Tuition & Payments
                        <ArrowRight size={19} />
                    </button>

                    {onRetry && (
                        <button
                            type="button"
                            onClick={onRetry}
                            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 py-3.5 text-sm font-semibold text-[#10254C] transition hover:bg-slate-50 dark:border-white/20 dark:text-white dark:hover:bg-white/5"
                        >
                            <RefreshCw size={17} />
                            Recheck financial clearance
                        </button>
                    )}

                    <div className="flex items-start gap-3 rounded-xl border border-[#E8DDC7] bg-[#FBF8F1] p-4 text-[#80632F]">
                        <ShieldCheck size={22} className="shrink-0" />
                        <div>
                            <p className="text-sm font-bold">
                                Already made your payment?
                            </p>
                            <p className="mt-1 text-xs leading-6">
                                Verify your existing transaction in the tuition
                                portal before attempting another payment.
                                Do not pay twice.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate("/portal/academy/examinations")}
                        className="flex w-full items-center justify-center gap-2 text-sm font-semibold text-slate-500 hover:text-[#C4A265]"
                    >
                        <ArrowLeft size={16} />
                        Back to examinations
                    </button>
                </div>

                <footer className="border-t border-slate-100 px-6 py-4 text-center text-[11px] text-slate-500 dark:border-white/10">
                    Office of Student Financial Services · First Tech Academy
                </footer>
            </section>
        );
    }

    return (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
            <div className="flex items-start gap-3">
                <AlertCircle
                    size={21}
                    className="mt-0.5 shrink-0 text-red-600"
                />

                <div className="flex-1">
                    <p className="font-semibold text-red-900">
                        Unable to complete request
                    </p>

                    <p className="mt-1 text-sm leading-relaxed text-red-700">
                        {message}
                    </p>

                    {onRetry && (
                        <button
                            type="button"
                            onClick={onRetry}
                            className="mt-3 text-sm font-semibold text-red-800 underline"
                        >
                            Try again
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}


// ============================================================
// ASSESSMENT INTRODUCTION
// ============================================================

function AssessmentIntroduction({
    data,
    busy,
    onStart,
    onBack,
}) {
    const assessment =
        data.assessment || {};

    const state =
        getAssessmentState(data);

    const isForm =
        assessment.scope === "FORM";

    const isResit =
        state === "RESIT_AVAILABLE";

    const isResume =
        state === "IN_PROGRESS";

    const practical = getPracticalIdentity(data).isPractical ||
        (assessment.scope === "TERM" && [2, 3, 4].includes(Number(assessment.id))); // Legacy Form 1 records only.

    return (
        <div className="mx-auto max-w-3xl">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

                <div className="bg-gradient-to-br from-slate-950 via-blue-950 to-blue-800 p-8 text-white sm:p-10">

                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
                        {isForm ? (
                            <GraduationCap size={29} />
                        ) : (
                            <BookOpen size={28} />
                        )}
                    </div>

                    <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-blue-200">
                        AB Tech Bridge Academy
                    </p>

                    <h1 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">
                        {assessment.title}
                    </h1>

                    <p className="mt-3 text-sm leading-relaxed text-blue-100">
                        {data.detail
                            || assessment.description
                            || "Complete your academic assessment."}
                    </p>
                </div>

                <div className="space-y-6 p-6 sm:p-8">

                    <div className="grid grid-cols-2 gap-4">
                        <div className="rounded-2xl bg-slate-50 p-4">
                            <p className="text-xs font-medium text-slate-500">
                                Official marks
                            </p>

                            <p className="mt-2 text-2xl font-bold text-slate-900">
                                {formatScore(
                                    assessment.total_marks,
                                )}
                            </p>
                        </div>

                        <div className="rounded-2xl bg-slate-50 p-4">
                            <p className="text-xs font-medium text-slate-500">
                                Assessment type
                            </p>

                            <p className="mt-2 text-lg font-bold text-slate-900">
                                {isForm
                                    ? "Overall exam"
                                    : assessment.scope === "TERM"
                                        ? "Term exam"
                                        : "Assessment"}
                            </p>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-blue-100 bg-blue-50 p-5">
                        <div className="flex gap-3">
                            <ShieldCheck
                                size={23}
                                className="shrink-0 text-blue-600"
                            />

                            <div>
                                <h3 className="font-semibold text-blue-950">
                                    Assessment instructions
                                </h3>

                                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-blue-900">
                                    <li>
                                        {practical
                                            ? "Your interactive practical tasks are frozen when you begin."
                                            : "Your questions are selected and saved when you begin."}
                                    </li>

                                    <li>
                                        {practical
                                            ? "Your task assignments remain unchanged when you resume. Save your laboratory work before leaving."
                                            : "Resuming an assessment will not change your questions."}
                                    </li>

                                    <li>
                                        Submit only when you are
                                        ready to complete the assessment.
                                    </li>

                                    <li>
                                        {isForm
                                            ? "If you do not pass the Overall Form result, you must repeat all three terms in a new Form cycle before another Overall Form examination."
                                            : "This assessment can be completed only once. Your recorded score contributes to your academic results."}
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <PrimaryButton
                            onClick={onStart}
                            disabled={busy}
                            className="flex-1"
                        >
                            {busy ? (
                                <Loader2
                                    size={18}
                                    className="animate-spin"
                                />
                            ) : isResit ? (
                                <RefreshCw size={18} />
                            ) : (
                                <Play size={18} />
                            )}

                            {isResume
                                ? "Resume Assessment"
                                : isResit
                                    ? "Start New Form Cycle Assessment"
                                    : practical ? "Start Practical Examination" : "Start Assessment"}
                        </PrimaryButton>

                        <SecondaryButton
                            onClick={onBack}
                            disabled={busy}
                        >
                            <ArrowLeft size={17} />
                            Back
                        </SecondaryButton>
                    </div>

                </div>
            </div>
        </div>
    );
}


// ============================================================
// QUESTION COMPONENT
// ============================================================

function AssessmentQuestion({
    question,
    index,
    total,
    answer,
    onAnswer,
    disabled,
}) {
    const type =
        getQuestionType(question);

    const selected =
        answer?.selected_option_ids || [];

    const answerText =
        answer?.answer_text || "";

    const isMultiple =
        type === "MULTIPLE";

    const isWritten = [
        "SHORT_ANSWER",
        "ESSAY",
    ].includes(type);

    function selectOption(optionId) {
        const id = String(optionId);

        if (isMultiple) {
            const next = selected.includes(id)
                ? selected.filter(
                    item => item !== id,
                )
                : [...selected, id];

            onAnswer({
                selected_option_ids: next,
                answer_text: "",
            });

            return;
        }

        onAnswer({
            selected_option_ids: [id],
            answer_text: "",
        });
    }

    return (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

            <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
                    Question {index + 1} of {total}
                </span>

                <span className="text-sm font-medium text-slate-500">
                    {question.points || 1} raw mark(s)
                </span>
            </div>

            <h2 className="mt-6 text-xl font-bold leading-relaxed text-slate-900">
                {getQuestionText(question)}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
                {isWritten
                    ? "Enter your answer below."
                    : isMultiple
                        ? "Select all correct answers."
                        : "Select one answer."}
            </p>

            {isWritten ? (
                <textarea
                    value={answerText}
                    disabled={disabled}
                    onChange={event =>
                        onAnswer({
                            selected_option_ids: [],
                            answer_text:
                                event.target.value,
                        })
                    }
                    rows={
                        type === "ESSAY"
                            ? 10
                            : 5
                    }
                    maxLength={50000}
                    placeholder="Write your answer here..."
                    className="mt-6 w-full resize-y rounded-2xl border border-slate-200 p-4 text-sm leading-relaxed outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                />
            ) : (
                <div className="mt-6 space-y-3">
                    {(question.options || []).map(
                        (option, optionIndex) => {
                            const optionId =
                                String(option.id);

                            const checked =
                                selected.includes(
                                    optionId,
                                );

                            return (
                                <button
                                    type="button"
                                    key={optionId}
                                    disabled={disabled}
                                    onClick={() =>
                                        selectOption(
                                            optionId,
                                        )
                                    }
                                    className={`
                                        flex w-full items-center
                                        gap-4 rounded-2xl border
                                        p-4 text-left transition
                                        ${checked
                                            ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500"
                                            : "border-slate-200 hover:border-blue-300 hover:bg-slate-50"
                                        }
                                    `}
                                >
                                    <div
                                        className={`
                                            flex h-9 w-9 shrink-0
                                            items-center justify-center
                                            text-sm font-bold
                                            ${isMultiple
                                                ? "rounded-lg"
                                                : "rounded-full"
                                            }
                                            ${checked
                                                ? "bg-blue-600 text-white"
                                                : "bg-slate-100 text-slate-600"
                                            }
                                        `}
                                    >
                                        {checked ? (
                                            <Check size={17} />
                                        ) : (
                                            String.fromCharCode(
                                                65 + optionIndex,
                                            )
                                        )}
                                    </div>

                                    <span className="flex-1 text-sm font-medium leading-relaxed text-slate-800">
                                        {option.text}
                                    </span>
                                </button>
                            );
                        },
                    )}
                </div>
            )}
        </div>
    );
}


// ============================================================
// COMPLETED RESULT SCREEN
// ============================================================

function AssessmentCompleted({
    data,
    onContinue,
    onDashboard,
    onRefresh,
    onExaminations,
}) {
    const assessment =
        data.assessment || {};

    const attempt =
        data.attempt || {};

    const state =
        getAssessmentState(data);

    const formResult =
        data.form_result
        || data.academic_result
        || {};

    const isForm =
        assessment.scope === "FORM";

    const awaitingGrading =
        state === "AWAITING_GRADING"
        || attempt.status === "SUBMITTED";

    const formPassed =
        state === "FORM_PASSED";

    const formFailed =
        isForm
        && state === "RESIT_LOCKED";

    const score =
        attempt.normalized_score
        ?? attempt.score;

    const maximum =
        attempt.normalized_maximum_marks
        ?? attempt.total_marks
        ?? assessment.total_marks;

    const percentage =
        Number(attempt.percentage);

    const progress = Number.isFinite(
        percentage,
    )
        ? Math.max(
            0,
            Math.min(100, percentage),
        )
        : (
            Number(maximum) > 0
                ? Math.max(
                    0,
                    Math.min(
                        100,
                        Number(score)
                        / Number(maximum)
                        * 100,
                    ),
                )
                : 0
        );

    const resitSeconds =
        data.resit_remaining_seconds
        ?? formResult.resit_remaining_seconds
        ?? 0;

    const resit =
        getResitDuration(resitSeconds);

    return (
        <div className="mx-auto max-w-4xl space-y-6">

            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

                <div
                    className={`
                        px-6 py-10 text-center sm:px-10
                        ${awaitingGrading
                            ? "bg-gradient-to-br from-blue-950 to-blue-700"
                            : formFailed
                                ? "bg-gradient-to-br from-slate-950 to-slate-700"
                                : "bg-gradient-to-br from-emerald-950 to-emerald-700"
                        }
                        text-white
                    `}
                >
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-white/15 ring-8 ring-white/10">

                        {awaitingGrading ? (
                            <ClipboardCheck size={40} />
                        ) : formPassed ? (
                            <Trophy size={40} />
                        ) : formFailed ? (
                            <Clock3 size={40} />
                        ) : (
                            <CheckCircle2 size={40} />
                        )}

                    </div>

                    <h1 className="mt-7 text-3xl font-bold sm:text-4xl">
                        {awaitingGrading
                            ? "Assessment Submitted"
                            : formPassed
                                ? "Congratulations!"
                                : formFailed
                                    ? "Form Result Recorded"
                                    : "Assessment Completed"}
                    </h1>

                    <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/85">
                        {awaitingGrading
                            ? "Your answers have been saved. Your final marks will be available after teacher grading."
                            : formPassed
                                ? "You have successfully completed this Form and met the promotion requirement."
                                : formFailed
                                    ? "Your Form result has been recorded. If you did not pass, you must complete all three terms again in a new Form cycle before another Overall Form examination."
                                    : "Your assessment is complete. Your score has been recorded in your academic results."}
                    </p>
                </div>

                <div className="space-y-6 p-6 sm:p-8">

                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                            Completed assessment
                        </p>

                        <h2 className="mt-2 text-xl font-bold text-slate-900">
                            {assessment.title}
                        </h2>
                    </div>

                    {!awaitingGrading && (
                        <div className="rounded-2xl border border-slate-200 p-6">

                            <p className="text-sm font-medium text-slate-500">
                                Recorded academic score
                            </p>

                            <div className="mt-3 flex items-baseline gap-2">
                                <span className="text-5xl font-bold tracking-tight text-slate-950">
                                    {formatScore(score)}
                                </span>

                                <span className="text-xl font-medium text-slate-400">
                                    / {formatScore(maximum)}
                                </span>
                            </div>

                            <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
                                <div
                                    className="h-full rounded-full bg-emerald-500 transition-all"
                                    style={{
                                        width: `${progress}%`,
                                    }}
                                />
                            </div>

                            <div className="mt-3 flex justify-between text-sm">
                                <span className="text-slate-500">
                                    Percentage
                                </span>

                                <span className="font-semibold text-slate-900">
                                    {progress.toFixed(2)}%
                                </span>
                            </div>

                            <div className="mt-5 grid grid-cols-2 gap-3">
                                <div className="rounded-xl bg-slate-50 p-3">
                                    <p className="text-xs text-slate-500">
                                        Raw score
                                    </p>

                                    <p className="mt-1 font-bold text-slate-900">
                                        {formatScore(
                                            attempt.raw_score,
                                        )}
                                        {" / "}
                                        {formatScore(
                                            attempt.raw_maximum_marks,
                                        )}
                                    </p>
                                </div>

                                <div className="rounded-xl bg-slate-50 p-3">
                                    <p className="text-xs text-slate-500">
                                        Attempt
                                    </p>

                                    <p className="mt-1 font-bold text-slate-900">
                                        #{attempt.attempt_number || 1}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {isForm
                        && formResult.overall_score != null
                        && (
                            <div className="rounded-2xl border border-blue-100 bg-blue-50 p-6">

                                <h3 className="font-bold text-blue-950">
                                    Overall Form Result
                                </h3>

                                <div className="mt-5 grid gap-3 sm:grid-cols-3">

                                    <div className="rounded-xl bg-white p-4">
                                        <p className="text-xs text-slate-500">
                                            Continuous assessment
                                        </p>

                                        <p className="mt-2 text-xl font-bold text-slate-900">
                                            {formatScore(
                                                formResult.continuous_assessment_score,
                                            )} / 50
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-white p-4">
                                        <p className="text-xs text-slate-500">
                                            Overall examination
                                        </p>

                                        <p className="mt-2 text-xl font-bold text-slate-900">
                                            {formatScore(
                                                formResult.final_examination_score,
                                            )} / 50
                                        </p>
                                    </div>

                                    <div className="rounded-xl bg-white p-4">
                                        <p className="text-xs text-slate-500">
                                            Final Form score
                                        </p>

                                        <p className="mt-2 text-xl font-bold text-blue-700">
                                            {formatScore(
                                                formResult.overall_score,
                                            )} / 100
                                        </p>
                                    </div>

                                </div>
                            </div>
                        )}

                    {formFailed && (
                        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">

                            <div className="flex gap-3">
                                <LockKeyhole
                                    size={23}
                                    className="shrink-0 text-amber-700"
                                />

                                <div>
                                    <h3 className="font-bold text-amber-950">
                                        New Form cycle required
                                    </h3>

                                    <p className="mt-2 text-sm leading-relaxed text-amber-900">
                                        Your previous results remain in your academic history.
                                        You must complete all three terms in a new Form cycle
                                        before attempting another Overall Form examination.
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 grid grid-cols-3 gap-3">
                                {[
                                    {
                                        label: "Days",
                                        value: resit.days,
                                    },
                                    {
                                        label: "Hours",
                                        value: resit.hours,
                                    },
                                    {
                                        label: "Minutes",
                                        value: resit.minutes,
                                    },
                                ].map(item => (
                                    <div
                                        key={item.label}
                                        className="rounded-xl bg-white p-3 text-center"
                                    >
                                        <p className="text-2xl font-bold text-slate-900">
                                            {item.value}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {item.label}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <p className="mt-4 text-sm text-amber-900">
                                Server eligibility date (if applicable):{" "}
                                {formatDate(
                                    data.next_resit_at
                                    || formResult.next_resit_at,
                                )}
                            </p>

                            <SecondaryButton
                                onClick={onRefresh}
                                className="mt-4"
                            >
                                <RefreshCw size={16} />
                                Check Form Cycle Eligibility
                            </SecondaryButton>
                        </div>
                    )}

                    {!isForm && !awaitingGrading && (
                        <div className="flex items-start gap-3 rounded-2xl bg-emerald-50 p-4">
                            <ShieldCheck
                                size={23}
                                className="shrink-0 text-emerald-700"
                            />

                            <div>
                                <p className="font-semibold text-emerald-950">
                                    Academic record saved
                                </p>

                                <p className="mt-1 text-sm leading-relaxed text-emerald-800">
                                    This assessment cannot be taken
                                    again. Your result will contribute
                                    to your academic performance.
                                </p>
                            </div>
                        </div>
                    )}

                    <div className="flex flex-wrap gap-3">

                        <PrimaryButton
                            onClick={onContinue}
                            className="flex-1"
                        >
                            {formPassed
                                ? "Continue to Academic Dashboard"
                                : "Continue Learning"}

                            <ArrowRight size={18} />
                        </PrimaryButton>

                        <SecondaryButton
                            onClick={onDashboard}
                        >
                            Academic Dashboard
                        </SecondaryButton>

                    </div>

                    {!isForm && (
                        <SecondaryButton onClick={onExaminations}>
                            <GraduationCap size={18} /> Examination Center
                        </SecondaryButton>
                    )}

                    {awaitingGrading && (
                        <SecondaryButton
                            onClick={onRefresh}
                            className="w-full"
                        >
                            <RefreshCw size={16} />
                            Check Grading Status
                        </SecondaryButton>
                    )}

                </div>
            </div>

            {!isForm
                && assessment.assessment_type !== "MID_TERM"
                && assessment.scope === "LESSON"
                && Array.isArray(data.question_feedback)
                && data.question_feedback.length > 0
                && (
                    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">

                        <h3 className="text-xl font-bold text-slate-900">
                            Assessment Feedback
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            Review your answers and learn from
                            the correct solutions.
                        </p>

                        <div className="mt-5 space-y-4">
                            {data.question_feedback.map(
                                (feedback, index) => (
                                    <div
                                        key={
                                            feedback.question_id
                                            || index
                                        }
                                        className="rounded-2xl border border-slate-200 p-4"
                                    >
                                        <div className="flex items-start gap-3">
                                            {feedback.is_correct ? (
                                                <CheckCircle2
                                                    size={20}
                                                    className="shrink-0 text-emerald-600"
                                                />
                                            ) : (
                                                <AlertCircle
                                                    size={20}
                                                    className="shrink-0 text-amber-600"
                                                />
                                            )}

                                            <div className="flex-1">
                                                <p className="font-semibold text-slate-900">
                                                    {index + 1}.{" "}
                                                    {
                                                        feedback.question
                                                        || feedback.question_text
                                                        || "Question"
                                                    }
                                                </p>

                                                {Array.isArray(
                                                    feedback.options,
                                                ) && (
                                                        <div className="mt-3 space-y-2">
                                                            {feedback.options.map(
                                                                option => (
                                                                    <div
                                                                        key={option.id}
                                                                        className={`
                                                                        rounded-lg px-3 py-2 text-sm
                                                                        ${option.is_correct
                                                                                ? "bg-emerald-50 font-semibold text-emerald-800"
                                                                                : "bg-slate-50 text-slate-600"
                                                                            }
                                                                    `}
                                                                    >
                                                                        {option.text}

                                                                        {option.is_correct
                                                                            && " — Correct answer"}
                                                                    </div>
                                                                ),
                                                            )}
                                                        </div>
                                                    )}

                                                {feedback.explanation && (
                                                    <p className="mt-3 text-sm leading-relaxed text-slate-600">
                                                        {feedback.explanation}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ),
                            )}
                        </div>
                    </div>
                )}

        </div>
    );
}


// ============================================================
// LOCKED ASSESSMENT
// ============================================================

function LockedAssessment({
    data,
    onBack,
    onRefresh,
}) {
    return (
        <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
                <LockKeyhole
                    size={30}
                    className="text-slate-500"
                />
            </div>

            <h1 className="mt-6 text-2xl font-bold text-slate-900">
                Assessment Unavailable
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {data.detail
                    || "This assessment is currently locked."}
            </p>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
                <SecondaryButton
                    onClick={onBack}
                >
                    <ArrowLeft size={17} />
                    Go Back
                </SecondaryButton>

                <PrimaryButton
                    onClick={onRefresh}
                >
                    <RefreshCw size={17} />
                    Check Status
                </PrimaryButton>
            </div>
        </div>
    );
}


// ============================================================
// MAIN ASSESSMENT PAGE
// ============================================================

export default function StudentAssessmentPage({
    renderPracticalTask = renderPracticalExamTask,
}) {

    const { assessmentId } =
        useParams();

    const navigate =
        useNavigate();

    const [loading, setLoading] =
        useState(true);

    const [busy, setBusy] =
        useState(false);

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] =
        useState("");

    const [lifecycle, setLifecycle] =
        useState(null);

    const [session, setSession] =
        useState(null);

    const [practicalSession, setPracticalSession] = useState(null);
    const [frontendTerm, setFrontendTerm] = useState(null);

    const DedicatedPracticalExam = useMemo(
        () => practicalSession ? resolveFormTermPractical(practicalSession) : null,
        [practicalSession],
    );

    const [result, setResult] =
        useState(null);

    const [answers, setAnswers] =
        useState({});

    const [currentIndex, setCurrentIndex] =
        useState(0);

    const [remainingSeconds, setRemainingSeconds] =
        useState(null);

    const [showConfirmation, setShowConfirmation] =
        useState(false);

    const submissionLock =
        useRef(false);

    const startLock =
        useRef(false);

    const requestVersion =
        useRef(0);

    const questions = useMemo(
        () => session?.questions || [],
        [session],
    );

    const currentQuestion =
        questions[currentIndex];

    const attemptId =
        session?.attempt?.id;

    const practicalReadiness = useMemo(() =>
        practicalSession
            ? inspectPracticalExamTasks(practicalSession.tasks)
            : null,
        [practicalSession],
    );

    const activeAssessment =
        session?.assessment
        || result?.assessment
        || lifecycle?.assessment
        || {};

    const answeredCount = useMemo(
        () =>
            questions.filter(question => {
                const answer =
                    answers[String(question.id)];

                return (
                    (
                        answer?.selected_option_ids
                        || []
                    ).length > 0
                    || Boolean(
                        answer?.answer_text?.trim(),
                    )
                );
            }).length,
        [questions, answers],
    );

    const progress =
        questions.length > 0
            ? answeredCount
            / questions.length
            * 100
            : 0;

    // ========================================================
    // NAVIGATION
    // ========================================================

    const goBack = useCallback(
        () => {
            if (
                activeAssessment.scope === "TERM"
                || activeAssessment.scope === "FORM"
                || activeAssessment.assessment_type === "MID_TERM"
            ) {
                navigate(EXAMINATIONS_ROUTE);
                return;
            }

            navigate(LESSONS_ROUTE);
        },
        [
            activeAssessment.scope,
            activeAssessment.assessment_type,
            navigate,
        ],
    );

    const goDashboard = useCallback(
        () => {
            navigate(DASHBOARD_ROUTE);
        },
        [navigate],
    );

    // ========================================================
    // READ-ONLY STATUS CHECK
    // ========================================================

    const loadAssessmentStatus =
        useCallback(async () => {

            if (!assessmentId) {
                setError(
                    "Assessment ID is missing.",
                );

                setLoading(false);

                return;
            }

            const version =
                ++requestVersion.current;

            setLoading(true);
            setError("");

            try {
                const data =
                    await academyRequest(
                        `/student/assessments/${assessmentId}/status/`,
                    );

                if (
                    version !== requestVersion.current
                ) {
                    return;
                }

                setLifecycle(data);

                const state =
                    getAssessmentState(data);

                const completedStates = [
                    "COMPLETED",
                    "AWAITING_GRADING",
                    "FORM_PASSED",
                    "RESIT_LOCKED",
                ];

                if (
                    completedStates.includes(state)
                ) {
                    setResult(data);

                    setSession(null);
                    setPracticalSession(null);
                    setFrontendTerm(null);

                    setRemainingSeconds(null);

                    if (data.attempt?.id) {
                        removeDraft(
                            data.attempt.id,
                        );
                    }
                } else {
                    setResult(null);

                    setSession(null);
                    setPracticalSession(null);
                    setFrontendTerm(null);
                }

            } catch (err) {
                if (
                    version === requestVersion.current
                ) {
                    setError(
                        err.message
                        || "Unable to load assessment.",
                    );
                }
            } finally {
                if (
                    version === requestVersion.current
                ) {
                    setLoading(false);
                }
            }

        }, [assessmentId]);

    // ========================================================
    // INITIAL PAGE LOAD
    //
    // IMPORTANT:
    // Never automatically POST to the start endpoint.
    // ========================================================

    useEffect(() => {

        setSession(null);
        setPracticalSession(null);
        setFrontendTerm(null);
        setResult(null);
        setLifecycle(null);
        setAnswers({});
        setCurrentIndex(0);
        setRemainingSeconds(null);

        loadAssessmentStatus();

        return () => {
            requestVersion.current += 1;
        };

    }, [
        assessmentId,
        loadAssessmentStatus,
    ]);

    // ========================================================
    // EXPLICIT START / RESUME
    // ========================================================

    const startAssessment =
        useCallback(async () => {

            if (
                startLock.current
                || busy
            ) {
                return;
            }

            startLock.current = true;

            setBusy(true);
            setError("");

            try {
                const data =
                    await academyRequest(
                        `/student/assessments/${assessmentId}/start/`,
                        {
                            method: "POST",
                            body: JSON.stringify({}),
                        },
                    );

                const state =
                    getAssessmentState(data);

                if (
                    data.already_completed
                    || data.completed
                    || [
                        "COMPLETED",
                        "AWAITING_GRADING",
                        "FORM_PASSED",
                        "RESIT_LOCKED",
                    ].includes(state)
                ) {
                    setResult(data);
                    setSession(null);
                    setLifecycle(data);

                    if (data.attempt?.id) {
                        removeDraft(
                            data.attempt.id,
                        );
                    }

                    return;
                }

                if (!data.attempt?.id) {
                    throw new Error(
                        "The server did not return an assessment attempt.",
                    );
                }

                // FRONTEND-OWNED Form 1 TERM practicals take precedence over objective questions.
                // Keep the official attempt returned by the existing start endpoint.
                const identity = getPracticalIdentity(data);
                const selectedTerm = identity.isPractical && identity.form === 1 && identity.term
                    ? identity.term
                    : (!identity.form && !identity.term && !identity.isPractical
                        ? form1TermForAssessment(assessmentId, data.assessment || lifecycle?.assessment)
                        : null);
                if (selectedTerm) {
                    setFrontendTerm(selectedTerm);
                    setPracticalSession({ ...data, mode: "FRONTEND_TERM_PRACTICAL" });
                    setSession(null);
                    setResult(null);
                    setLifecycle({ ...data, state: "IN_PROGRESS" });
                    return;
                }

                // Official TERM practical exams have tasks, not MCQ questions.
                // Keep the original start response; never POST start a second time.
                const deliveryMode = String(
                    data.mode || data.delivery_mode ||
                    data.attempt?.grading_snapshot?.delivery_mode || ""
                ).toUpperCase();
                if (["PRACTICAL_EXAM", "FRONTEND_PRACTICAL_EXAM"].includes(deliveryMode) || identity.isPractical) {
                    if (data.assessment?.scope !== "TERM" || !Array.isArray(data.tasks)) {
                        throw new Error("Invalid practical examination response.");
                    }
                    setFrontendTerm(null);
                    setPracticalSession({ ...data, mode: deliveryMode || "PRACTICAL_EXAM" });
                    setSession(null);
                    setResult(null);
                    setLifecycle({ ...data, state: "IN_PROGRESS" });
                    return;
                }

                if (
                    !Array.isArray(data.questions)
                    || data.questions.length === 0
                ) {
                    throw new Error(
                        "No assigned questions were returned.",
                    );
                }

                const draft =
                    loadDraft(
                        data.attempt.id,
                    );

                const allowedQuestionIds =
                    new Set(
                        data.questions.map(
                            question =>
                                String(question.id),
                        ),
                    );

                const validDraft =
                    Object.fromEntries(
                        Object.entries(draft)
                            .filter(
                                ([questionId]) =>
                                    allowedQuestionIds.has(
                                        questionId,
                                    ),
                            ),
                    );

                setAnswers(validDraft);

                setCurrentIndex(0);

                setResult(null);

                setSession(data);
                setPracticalSession(null);
                setFrontendTerm(null);

                setLifecycle({
                    ...data,
                    state: "IN_PROGRESS",
                });

                const seconds =
                    data.attempt.remaining_seconds;

                if (
                    seconds !== null
                    && seconds !== undefined
                ) {
                    setRemainingSeconds(
                        Math.max(
                            0,
                            Number(seconds),
                        ),
                    );
                } else if (
                    data.attempt.expires_at
                ) {
                    const deadline =
                        new Date(
                            data.attempt.expires_at,
                        ).getTime();

                    setRemainingSeconds(
                        Math.max(
                            0,
                            Math.ceil(
                                (
                                    deadline - Date.now()
                                ) / 1000,
                            ),
                        ),
                    );
                } else {
                    setRemainingSeconds(null);
                }

            } catch (err) {

                setError(
                    err.message
                    || "Unable to start assessment.",
                );

                if (
                    err.data?.code
                    === "ATTEMPT_EXPIRED"
                ) {
                    setSession(null);
                }

            } finally {

                startLock.current = false;

                setBusy(false);
            }

        }, [
            assessmentId,
            busy,
        ]);

    // ========================================================
    // SAVE ANSWER DRAFT
    // ========================================================

    useEffect(() => {

        if (
            attemptId
            && !result
        ) {
            saveDraft(
                attemptId,
                answers,
            );
        }

    }, [
        attemptId,
        answers,
        result,
    ]);

    // ========================================================
    // UPDATE ANSWER
    // ========================================================

    function updateAnswer(
        questionId,
        answer,
    ) {
        setAnswers(previous => ({
            ...previous,

            [String(questionId)]: {
                selected_option_ids:
                    answer.selected_option_ids || [],

                answer_text:
                    answer.answer_text || "",
            },
        }));
    }

    // ========================================================
    // SUBMIT ASSESSMENT
    // ========================================================

    const submitAssessment =
        useCallback(async () => {

            if (
                !attemptId
                || submissionLock.current
                || result
            ) {
                return;
            }

            submissionLock.current = true;

            setSubmitting(true);
            setShowConfirmation(false);
            setError("");

            const submittedAttemptId =
                attemptId;

            try {

                const payload = {
                    answers: questions.map(
                        question => {

                            const answer =
                                answers[
                                String(question.id)
                                ] || {};

                            return {
                                question_id:
                                    question.id,

                                selected_option_ids:
                                    answer.selected_option_ids
                                    || [],

                                answer_text:
                                    answer.answer_text
                                    || "",
                            };
                        },
                    ),
                };

                const response =
                    await academyRequest(
                        `/student/assessments/attempts/${submittedAttemptId}/submit/`,
                        {
                            method: "POST",

                            body: JSON.stringify(
                                payload,
                            ),
                        },
                    );

                const completedAttempt =
                    response.attempt || {};

                const recorded = (
                    response.completed === true
                    || [
                        "GRADED",
                        "SUBMITTED",
                    ].includes(
                        completedAttempt.status,
                    )
                );

                if (!recorded) {
                    throw new Error(
                        "The server did not confirm that your assessment was recorded.",
                    );
                }

                const completedData = {
                    ...response,

                    assessment: (
                        response.assessment
                        || session.assessment
                    ),

                    completed: true,

                    can_start: false,

                    can_resume: false,
                };

                if (!completedData.state) {
                    completedData.state =
                        getAssessmentState(
                            completedData,
                        );
                }

                removeDraft(
                    submittedAttemptId,
                );

                // CRITICAL:
                // Switch permanently to the result screen.
                // Do not start another assessment.

                setResult(completedData);
                setPracticalSession(null);

                setLifecycle(completedData);

                setSession(null);

                setAnswers({});

                setRemainingSeconds(null);

                setCurrentIndex(0);

                window.dispatchEvent(new CustomEvent("academy:assessment-completed", {
                    detail: { assessmentId, attemptId: submittedAttemptId },
                }));

            } catch (err) {

                setError(
                    err.message
                    || "Unable to submit assessment.",
                );

            } finally {

                submissionLock.current = false;

                setSubmitting(false);
            }

        }, [
            assessmentId,
            attemptId,
            questions,
            answers,
            session,
            result,
        ]);

    // ========================================================
    // ASSESSMENT TIMER
    // ========================================================

    useEffect(() => {
        if (!session || result) return undefined;
        const seconds = session.attempt?.remaining_seconds;
        const expires = session.attempt?.expires_at;
        const deadline = seconds != null ? Date.now() + Number(seconds) * 1000 : expires ? Date.parse(expires) : null;
        if (deadline == null || !Number.isFinite(deadline)) return undefined;
        const tick = () => setRemainingSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
        tick();
        const interval = window.setInterval(tick, 1000);
        return () => window.clearInterval(interval);
    }, [session, result]);

    const timeExpired = (
        remainingSeconds !== null
        && remainingSeconds <= 0
    );

    // ========================================================
    // QUESTION NAVIGATION
    // ========================================================

    function previousQuestion() {
        setCurrentIndex(
            previous =>
                Math.max(
                    0,
                    previous - 1,
                ),
        );
    }

    function nextQuestion() {
        setCurrentIndex(
            previous =>
                Math.min(
                    questions.length - 1,
                    previous + 1,
                ),
        );
    }

    // ========================================================
    // RENDER
    // ========================================================

    if (loading) {
        return <LoadingScreen />;
    }

    const state =
        getAssessmentState(lifecycle);

    return (
        <main className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">

            <div className="mx-auto max-w-6xl">

                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

                    <button
                        type="button"
                        onClick={goBack}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700"
                    >
                        <ArrowLeft size={18} />
                        Back to Academy
                    </button>

                    <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                        <ShieldCheck
                            size={16}
                            className="text-blue-600"
                        />

                        Secure Academic Assessment
                    </div>

                </div>

                {error && (
                    <div className="mb-6">
                        <ErrorMessage
                            message={error}
                            onRetry={
                                session
                                    ? undefined
                                    : loadAssessmentStatus
                            }
                        />
                    </div>
                )}

                {/* COMPLETED RESULT */}

                {result && (
                    <AssessmentCompleted
                        data={result}
                        onContinue={
                            result.state === "FORM_PASSED"
                                ? goDashboard
                                : goBack
                        }
                        onDashboard={goDashboard}
                        onExaminations={() => navigate(EXAMINATIONS_ROUTE)}
                        onRefresh={loadAssessmentStatus}
                    />
                )}

                {/* AVAILABLE OR RESUMABLE */}

                {!result
                    && !session
                    && !practicalSession
                    && lifecycle
                    && [
                        "AVAILABLE",
                        "IN_PROGRESS",
                        "RESIT_AVAILABLE",
                    ].includes(state)
                    && (
                        <AssessmentIntroduction
                            data={lifecycle}
                            busy={busy}
                            onStart={startAssessment}
                            onBack={goBack}
                        />
                    )}

                {/* LOCKED STATE */}

                {!result
                    && !session
                    && !practicalSession
                    && lifecycle
                    && ![
                        "AVAILABLE",
                        "IN_PROGRESS",
                        "RESIT_AVAILABLE",
                    ].includes(state)
                    && (
                        <LockedAssessment
                            data={lifecycle}
                            onBack={goBack}
                            onRefresh={
                                loadAssessmentStatus
                            }
                        />
                    )}

                {/* FORM 1 — THREE DISTINCT FRONTEND-OWNED TERM PRACTICAL SCREENS */}
                {!result && practicalSession && frontendTerm && (() => {
                    const TermExam = getForm1TermPractical(frontendTerm);
                    if (!TermExam) return null;
                    return (
                        <TermExam
                            key={`form1-term-${frontendTerm}-${practicalSession.attempt.id}`}
                            assessmentId={assessmentId}
                            initialExam={practicalSession}
                            onExit={goBack}
                            submitResult={async (payload) => {
                                // Compatibility for existing Form 1 exams. Server MUST independently
                                // calculate marks from evidence and ignore client score fields.
                                const response = await academyRequest(
                                    `/student/assessments/attempts/${payload.attemptId}/submit/`,
                                    {
                                        method: "POST",
                                        body: JSON.stringify({
                                            practical: true,
                                            term: payload.term,
                                            score: payload.score,
                                            total_marks: payload.maximum_marks,
                                            task_marks: payload.task_marks,
                                            evidence: payload.evidence,
                                            timed_out: payload.timed_out,
                                        }),
                                    },
                                );
                                // A 2xx response alone is not proof that the official marks were recorded.
                                const attempt = response?.attempt || {};
                                if (!response?.completed && !["SUBMITTED", "GRADED"].includes(attempt.status)) {
                                    throw new Error("The backend did not confirm that the practical examination was recorded.");
                                }
                                return response;
                            }}
                            onSubmitted={(submission) => {
                                setPracticalSession(null);
                                setFrontendTerm(null);
                                const completedData = {
                                    ...practicalSession,
                                    ...submission,
                                    assessment: submission?.assessment || practicalSession.assessment,
                                    attempt: { ...practicalSession.attempt, ...submission?.attempt },
                                    state: submission?.state || "COMPLETED",
                                    completed: true,
                                };
                                setLifecycle(completedData);
                                setResult(completedData);
                                window.dispatchEvent(new CustomEvent("academy:assessment-completed", {
                                    detail: { assessmentId, attemptId: practicalSession.attempt.id, practical: true },
                                }));
                            }}
                        />
                    );
                })()}

                {/* OFFICIAL INTERACTIVE TERM PRACTICAL EXAMINATION */}
                {!result && practicalSession && !frontendTerm && (
                    DedicatedPracticalExam ? (
                        <DedicatedPracticalExam
                            key={`dedicated-${practicalSession.attempt.id}`}
                            assessmentId={assessmentId}
                            initialExam={practicalSession}
                            apiRequest={academyRequest}
                            apiPrefix="/academic"
                            renderTask={renderPracticalTask}
                            onExit={goBack}
                            onSubmitted={(submission) => {
                                const completedData = {
                                    ...practicalSession, ...submission,
                                    assessment: submission?.assessment || practicalSession.assessment,
                                    attempt: { ...practicalSession.attempt, ...submission?.attempt },
                                    state: submission?.state || (submission?.attempt?.status === "GRADED" ? "COMPLETED" : "AWAITING_GRADING"),
                                };
                                setPracticalSession(null);
                                setLifecycle(completedData);
                                setResult(completedData);
                                window.dispatchEvent(new CustomEvent("academy:assessment-completed", {
                                    detail: { assessmentId, attemptId: practicalSession.attempt.id, practical: true },
                                }));
                            }}
                        />
                    ) : practicalReadiness?.ready && typeof renderPracticalTask === "function" ? (
                        <ExamFullscreen>
<PracticalExamWorkspace
                            key={`practical-${practicalSession.attempt.id}`}
                            assessmentId={assessmentId}
                            initialExam={practicalSession}
                            apiRequest={academyRequest}
                            apiPrefix="/academic"
                            renderTask={renderPracticalTask}
                            onExit={goBack}
                            onSubmitted={(submission) => {
                                window.dispatchEvent(new CustomEvent(
                                    "academy:assessment-completed",
                                    {
                                        detail: {
                                            assessmentId,
                                            attemptId: practicalSession.attempt?.id,
                                            practical: true,
                                        }
                                    },
                                ));
                                // The official score is not available until the
                                // server has graded and finalized this attempt.
                                setPracticalSession(null);
                                setResult(null);
                                setLifecycle({
                                    ...practicalSession,
                                    ...submission,
                                    state: "AWAITING_GRADING",
                                    attempt: {
                                        ...practicalSession.attempt,
                                        ...submission?.attempt,
                                        status: "SUBMITTED",
                                    },
                                });
                                setResult({
                                    ...practicalSession,
                                    ...submission,
                                    state: "AWAITING_GRADING",
                                    attempt: {
                                        ...practicalSession.attempt,
                                        ...submission?.attempt,
                                        status: "SUBMITTED",
                                    },
                                });
                            }}
                        />
</ExamFullscreen>
                    ) : (
                        <div role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-950">
                            <h2 className="text-lg font-bold">Practical examination cannot be opened yet</h2>
                            <p className="mt-2 text-sm leading-6">
                                The official task configuration is incomplete or one or more real
                                interactive laboratory engines have not been registered.
                                No substitute activities or marks will be generated.
                            </p>
                            {practicalReadiness?.missing?.length > 0 && (
                                <ul className="mt-4 list-disc space-y-1 pl-5 text-sm">
                                    {practicalReadiness.missing.map((issue, index) => (
                                        <li key={`${index}-${issue}`}>{issue}</li>
                                    ))}
                                </ul>
                            )}
                            <button type="button" onClick={goBack}
                                className="mt-5 rounded-xl bg-amber-900 px-4 py-3 font-semibold text-white">
                                Return to Examination Center
                            </button>
                        </div>
                    )
                )}

                {/* ACTIVE ASSESSMENT */}

                {!result
                    && session
                    && currentQuestion
                    && (
                        <div className="space-y-6">

                            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                                <div className="flex flex-wrap items-center justify-between gap-4">

                                    <div>
                                        <h1 className="text-xl font-bold text-slate-900">
                                            {activeAssessment.title}
                                        </h1>

                                        <p className="mt-1 text-sm text-slate-500">
                                            Attempt{" "}
                                            {session.attempt.attempt_number}
                                            {" · "}
                                            {questions.length} questions
                                        </p>
                                    </div>

                                    {remainingSeconds !== null && (
                                        <div
                                            className={`
                                                flex items-center gap-2
                                                rounded-xl px-4 py-3
                                                font-mono text-lg font-bold
                                                ${remainingSeconds < 60
                                                    ? "bg-red-50 text-red-700"
                                                    : "bg-blue-50 text-blue-700"
                                                }
                                            `}
                                        >
                                            <Clock3 size={20} />

                                            {formatDuration(
                                                remainingSeconds,
                                            )}
                                        </div>
                                    )}

                                </div>

                                <div className="mt-5">

                                    <div className="flex justify-between text-sm">
                                        <span className="text-slate-500">
                                            Assessment progress
                                        </span>

                                        <span className="font-semibold text-slate-800">
                                            {answeredCount} /{" "}
                                            {questions.length} answered
                                        </span>
                                    </div>

                                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                                        <div
                                            className="h-full rounded-full bg-blue-600 transition-all"
                                            style={{
                                                width: `${progress}%`,
                                            }}
                                        />
                                    </div>

                                </div>
                            </div>

                            {timeExpired && (
                                <ErrorMessage
                                    message="Your assessment time has ended. Check your assessment status or submit your saved answers if the server still permits submission."
                                />
                            )}

                            <div className="grid gap-6 lg:grid-cols-[1fr_280px]">

                                <div className="space-y-5">

                                    <AssessmentQuestion
                                        question={currentQuestion}
                                        index={currentIndex}
                                        total={questions.length}
                                        answer={
                                            answers[
                                            String(
                                                currentQuestion.id,
                                            )
                                            ]
                                        }
                                        disabled={
                                            submitting
                                            || timeExpired
                                        }
                                        onAnswer={answer =>
                                            updateAnswer(
                                                currentQuestion.id,
                                                answer,
                                            )
                                        }
                                    />

                                    <div className="flex flex-wrap justify-between gap-3">

                                        <SecondaryButton
                                            onClick={
                                                previousQuestion
                                            }
                                            disabled={
                                                currentIndex === 0
                                                || submitting
                                            }
                                        >
                                            <ChevronLeft size={18} />
                                            Previous
                                        </SecondaryButton>

                                        {currentIndex
                                            < questions.length - 1 ? (
                                            <PrimaryButton
                                                onClick={
                                                    nextQuestion
                                                }
                                                disabled={
                                                    submitting
                                                }
                                            >
                                                Next Question
                                                <ChevronRight size={18} />
                                            </PrimaryButton>
                                        ) : (
                                            <PrimaryButton
                                                onClick={() =>
                                                    setShowConfirmation(
                                                        true,
                                                    )
                                                }
                                                disabled={
                                                    submitting
                                                }
                                            >
                                                <ClipboardCheck size={18} />
                                                Finish Assessment
                                            </PrimaryButton>
                                        )}

                                    </div>

                                </div>

                                <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

                                    <h3 className="font-bold text-slate-900">
                                        Question Navigator
                                    </h3>

                                    <div className="mt-4 grid grid-cols-5 gap-2">

                                        {questions.map(
                                            (question, index) => {

                                                const answer =
                                                    answers[
                                                    String(question.id)
                                                    ];

                                                const answered = (
                                                    (
                                                        answer?.selected_option_ids
                                                        || []
                                                    ).length > 0
                                                    || Boolean(
                                                        answer?.answer_text?.trim(),
                                                    )
                                                );

                                                return (
                                                    <button
                                                        type="button"
                                                        key={question.id}
                                                        disabled={
                                                            submitting
                                                        }
                                                        onClick={() =>
                                                            setCurrentIndex(
                                                                index,
                                                            )
                                                        }
                                                        className={`
                                                            flex aspect-square
                                                            items-center justify-center
                                                            rounded-lg text-sm
                                                            font-semibold transition
                                                            ${index === currentIndex
                                                                ? "bg-blue-600 text-white"
                                                                : answered
                                                                    ? "bg-emerald-100 text-emerald-800"
                                                                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                                            }
                                                        `}
                                                    >
                                                        {index + 1}
                                                    </button>
                                                );
                                            },
                                        )}

                                    </div>

                                    <div className="mt-5 space-y-2 text-xs text-slate-500">
                                        <div className="flex items-center gap-2">
                                            <span className="h-3 w-3 rounded bg-blue-600" />
                                            Current question
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span className="h-3 w-3 rounded bg-emerald-100" />
                                            Answered
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <span className="h-3 w-3 rounded bg-slate-100" />
                                            Not answered
                                        </div>
                                    </div>

                                    <PrimaryButton
                                        onClick={() =>
                                            setShowConfirmation(
                                                true,
                                            )
                                        }
                                        disabled={submitting}
                                        className="mt-6 w-full"
                                    >
                                        {submitting ? (
                                            <Loader2
                                                size={17}
                                                className="animate-spin"
                                            />
                                        ) : (
                                            <ClipboardCheck size={17} />
                                        )}

                                        Submit Assessment
                                    </PrimaryButton>

                                    <p className="mt-3 text-center text-xs leading-relaxed text-slate-400">
                                        Your submission is final.
                                        Review your answers before
                                        submitting.
                                    </p>

                                </aside>

                            </div>

                        </div>
                    )}

                {/* SUBMISSION CONFIRMATION */}

                {showConfirmation
                    && session
                    && !result
                    && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">

                            <div className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">

                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                                    <ClipboardCheck size={28} />
                                </div>

                                <h2 className="mt-5 text-xl font-bold text-slate-900">
                                    Submit your assessment?
                                </h2>

                                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                                    You have answered{" "}
                                    <strong>
                                        {answeredCount} of{" "}
                                        {questions.length}
                                    </strong>{" "}
                                    questions.
                                </p>

                                {answeredCount < questions.length && (
                                    <div className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                                        Unanswered questions will
                                        receive zero marks.
                                    </div>
                                )}

                                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                                    Your answers will be recorded
                                    permanently. You cannot change
                                    them after submission.
                                </p>

                                <div className="mt-6 flex gap-3">
                                    <SecondaryButton
                                        onClick={() =>
                                            setShowConfirmation(
                                                false,
                                            )
                                        }
                                        className="flex-1"
                                    >
                                        Review Answers
                                    </SecondaryButton>

                                    <PrimaryButton
                                        onClick={
                                            submitAssessment
                                        }
                                        disabled={submitting}
                                        className="flex-1"
                                    >
                                        Confirm Submission
                                    </PrimaryButton>
                                </div>

                            </div>
                        </div>
                    )}

            </div>
        </main>
    );
}
