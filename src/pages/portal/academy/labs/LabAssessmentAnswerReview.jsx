
import {
    useMemo,
    useState,
} from "react";

import {
    CheckCircle2,
    XCircle,
    BookOpen,
    ChevronDown,
    ChevronUp,
    Lightbulb,
    GraduationCap,
} from "lucide-react";

import "./LabAssessmentAnswerReview.css";

function parseFeedback(value) {

    if (!value) return {};

    if (typeof value === "object") {
        return value;
    }

    if (typeof value === "string") {

        try {

            const parsed = JSON.parse(value);

            return parsed &&
                typeof parsed === "object"
                ? parsed
                : {};

        } catch {

            return {};
        }
    }

    return {};
}

export default function LabAssessmentAnswerReview({
    result,
}) {

    const [expanded, setExpanded] = useState(true);

    const [filter, setFilter] = useState("all");

    const feedback = useMemo(
        () => parseFeedback(result?.feedback),
        [result?.feedback]
    );

    const review = Array.isArray(
        feedback.answer_review
    )
        ? feedback.answer_review
        : [];

    if (!result || review.length === 0) {
        return null;
    }

    const correctCount = review.filter(
        item => item.correct === true
    ).length;

    const incorrectCount =
        review.length - correctCount;

    const visibleQuestions = review.filter(item => {

        if (filter === "correct") {
            return item.correct === true;
        }

        if (filter === "incorrect") {
            return item.correct !== true;
        }

        return true;
    });

    return (

        <section className="lar-review">

            <button
                type="button"
                className="lar-heading"
                onClick={() =>
                    setExpanded(value => !value)
                }
                aria-expanded={expanded}
            >

                <div className="lar-heading-icon">

                    <GraduationCap size={27} />

                </div>

                <div className="lar-heading-content">

                    <h3>Assessment answer review</h3>

                    <p>
                        Review your answers, correct solutions
                        and explanations.
                    </p>

                </div>

                {expanded
                    ? <ChevronUp size={22} />
                    : <ChevronDown size={22} />}

            </button>

            {expanded && (

                <div className="lar-content">

                    <div className="lar-summary">

                        <div>

                            <BookOpen size={21} />

                            <strong>{review.length}</strong>

                            <span>Total questions</span>

                        </div>

                        <div className="lar-summary-correct">

                            <CheckCircle2 size={21} />

                            <strong>{correctCount}</strong>

                            <span>Correct answers</span>

                        </div>

                        <div className="lar-summary-incorrect">

                            <XCircle size={21} />

                            <strong>{incorrectCount}</strong>

                            <span>Incorrect answers</span>

                        </div>

                    </div>

                    <div className="lar-filters">

                        {[
                            ["all", "All answers"],
                            ["correct", "Correct"],
                            ["incorrect", "Incorrect"],
                        ].map(([id, label]) => (

                            <button
                                type="button"
                                key={id}
                                className={
                                    filter === id
                                        ? "active"
                                        : ""
                                }
                                onClick={() => setFilter(id)}
                            >
                                {label}
                            </button>

                        ))}

                    </div>

                    {visibleQuestions.length === 0 && (

                        <div className="lar-empty">

                            No questions in this category.

                        </div>

                    )}

                    {visibleQuestions.map((item, index) => {

                        const correct =
                            item.correct === true;

                        return (

                            <article
                                className="lar-question-card"
                                key={item.id || index}
                            >

                                <div className="lar-question-header">

                                    <span>

                                        Question{" "}
                                        {item.number || index + 1}

                                    </span>

                                    <div
                                        className={
                                            correct
                                                ? "lar-correct"
                                                : "lar-incorrect"
                                        }
                                    >

                                        {correct
                                            ? <CheckCircle2 size={17} />
                                            : <XCircle size={17} />}

                                        {correct
                                            ? "Correct"
                                            : "Incorrect"}

                                        <strong>

                                            {item.points_earned ?? 0}
                                            /
                                            {item.points_possible ?? 0}

                                        </strong>

                                    </div>

                                </div>

                                <h4>{item.question}</h4>

                                <div className="lar-answer-grid">

                                    <div
                                        className={
                                            `lar-answer ${correct
                                                ? "correct"
                                                : "incorrect"
                                            }`
                                        }
                                    >

                                        <small>Your answer</small>

                                        <div>

                                            {correct
                                                ? <CheckCircle2 size={19} />
                                                : <XCircle size={19} />}

                                            <strong>

                                                {item.student_answer_text ||
                                                    "Not answered"}

                                            </strong>

                                        </div>

                                    </div>

                                    {/* ALWAYS SHOW CORRECT ANSWER */}

                                    <div className="lar-answer correct">

                                        <small>Correct answer</small>

                                        <div>

                                            <CheckCircle2 size={19} />

                                            <strong>

                                                {item.correct_answer_text ||
                                                    "Not available"}

                                            </strong>

                                        </div>

                                    </div>

                                </div>

                                {item.explanation && (

                                    <div className="lar-explanation">

                                        <Lightbulb size={21} />

                                        <div>

                                            <strong>Explanation</strong>

                                            <p>{item.explanation}</p>

                                        </div>

                                    </div>

                                )}

                            </article>

                        );

                    })}

                </div>

            )}

        </section>
    );
}
