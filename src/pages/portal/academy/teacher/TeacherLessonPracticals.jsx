import {
    useState,
    useEffect,
} from "react";

import {
    FlaskConical,
    Play,
    RotateCcw,
    ArrowLeft,
    GraduationCap,
    ClipboardList,
    RefreshCw,
    Eye,
    ShieldCheck,
} from "lucide-react";

import { facultyRequest } from "./facultyApi";

import LabEngineRenderer, {
    hasRenderedLabEngine,
} from "../labs/LabEngineRenderer";

import {
    getLabEngine,
} from "../labs/labEngineRegistry";

import LabAssessmentAnswerReview
    from "../labs/LabAssessmentAnswerReview";

import "./teacherPracticals.css";


function clone(value) {
    return JSON.parse(JSON.stringify(value || {}));
}


function TeachingEngine({
    exercise,
    record,
    onBack,
}) {

    const starter = exercise.starter_data || {};

    const engine = String(
        starter.engine || ""
    ).trim().toLowerCase();

    const definition = getLabEngine(engine);

    const initialState = () => ({
        ...clone(definition?.initialState),

        ...(record
            ? clone(
                record.workspace_state?.[
                    definition?.workspaceKey
                ]
            )
            : {}),
    });

    const [state, setState] = useState(initialState);

    const [revision, setRevision] = useState(0);

    const readOnly = Boolean(record);

    function reset() {

        setState(initialState());

        setRevision(previous => previous + 1);
    }

    return (
        <section className="ftp-workspace">

            <div className="ftp-toolbar">

                <button onClick={onBack}>
                    <ArrowLeft size={17} />
                    Back to practicals
                </button>

                {!readOnly && (
                    <button onClick={reset}>
                        <RotateCcw size={17} />
                        Reset demonstration
                    </button>
                )}

            </div>

            <header className="ftp-banner">

                <small>
                    FIRST TECH ACADEMY
                </small>

                <h2>{exercise.title}</h2>

                <p>
                    {readOnly
                        ? `Student attempt review · ${record.student_name}`
                        : "Faculty teaching and demonstration mode"}
                </p>

            </header>

            <div className="ftp-safety">
                <ShieldCheck size={21} />

                {readOnly
                    ? "Read-only student workspace. Original records are protected."
                    : "Demonstration only. No student attempts or academic marks are created."}
            </div>

            <section className="ftp-card">
                <h3>Practical instructions</h3>
                <p className="ftp-instructions">
                    {exercise.instructions}
                </p>
            </section>

            {definition && hasRenderedLabEngine(engine) ? (

                <LabEngineRenderer
                    key={`${engine}-${revision}`}
                    engine={engine}
                    state={state}
                    configuration={
                        starter.configuration || {}
                    }
                    disabled={readOnly}
                    onChange={next => {
                        if (!readOnly) {
                            setState(previous => ({
                                ...previous,
                                ...(typeof next === "function"
                                    ? next(previous)
                                    : next),
                            }));
                        }
                    }}
                />

            ) : (

                <div className="ftp-card">
                    <h3>Laboratory engine unavailable</h3>
                    <p>
                        Engine: {engine || "Not configured"}
                    </p>
                </div>

            )}

            {readOnly &&
                (record.submissions || []).map(result => (

                    <section
                        className="ftp-card"
                        key={result.id}
                    >
                        <h3>
                            Submission #{result.id}
                        </h3>

                        <p>
                            Score: {result.score ?? "Not graded"}
                            {result.total_points != null
                                ? ` / ${result.total_points}`
                                : ""}
                        </p>

                        <LabAssessmentAnswerReview
                            result={result}
                        />
                    </section>

                ))}

        </section>
    );
}


export default function TeacherLessonPracticals({
    lessonId,
}) {

    const [data, setData] = useState(null);
    const [results, setResults] = useState(null);
    const [examResults, setExamResults] = useState(null);

    const [active, setActive] = useState(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const endpoint =
        `academic/lessons/${lessonId}/`;

    async function load() {

        setLoading(true);
        setError("");

        try {

            const response = await facultyRequest(
                `${endpoint}practicals/`
            );

            setData(response);

        } catch (err) {

            setError(err.message);

        } finally {

            setLoading(false);
        }
    }

    useEffect(() => {

        setData(null);
        setActive(null);
        setResults(null);
        setExamResults(null);

        load();

    }, [lessonId]);


    async function openResults(exercise) {

        setLoading(true);
        setError("");

        try {

            const response = await facultyRequest(
                `${endpoint}practicals/${exercise.id}/results/`
            );

            setResults(response);
            setExamResults(null);

        } catch (err) {

            setError(err.message);

        } finally {

            setLoading(false);
        }
    }


    async function openExamResults() {

        setLoading(true);
        setError("");

        try {

            const response = await facultyRequest(
                `${endpoint}practical-exam-results/`
            );

            setExamResults(response);
            setResults(null);

        } catch (err) {

            setError(err.message);

        } finally {

            setLoading(false);
        }
    }


    if (active) {

        return (
            <TeachingEngine
                key={`${active.exercise.id}-${active.record?.id || "demo"}`}
                exercise={active.exercise}
                record={active.record}
                onBack={() => setActive(null)}
            />
        );
    }


    return (
        <div className="ftp">

            <header className="ftp-banner">

                <small>
                    FACULTY PRACTICAL CENTRE
                </small>

                <h2>Practical laboratories</h2>

                <p>
                    Demonstrate practical exercises
                    and monitor student performance.
                </p>

            </header>

            <div className="ftp-toolbar">

                <button onClick={load} disabled={loading}>
                    <RefreshCw size={17} />
                    Refresh laboratories
                </button>

                <button
                    onClick={openExamResults}
                    disabled={loading}
                >
                    <GraduationCap size={18} />
                    Term practical exam grades
                </button>

            </div>

            {error && (
                <div className="tlw-error" role="alert">
                    {error}
                </div>
            )}

            {loading && (
                <section className="ftp-card">
                    Loading practical records...
                </section>
            )}

            {!loading && data && (

                <>

                    <div className="ftp-stats">

                        <div>
                            <small>Lesson laboratories</small>
                            <strong>{data.exercises.length}</strong>
                        </div>

                        <div>
                            <small>Assigned students</small>
                            <strong>{data.assigned_students}</strong>
                        </div>

                    </div>

                    {!data.exercises.length && (
                        <section className="ftp-card">
                            No published practical exercises
                            are attached to this lesson.
                        </section>
                    )}

                    <div className="ftp-grid">

                        {data.exercises.map(exercise => (

                            <article
                                className="ftp-card"
                                key={exercise.id}
                            >

                                <FlaskConical
                                    size={30}
                                    color="#b58b43"
                                />

                                <small>{exercise.environment}</small>

                                <h3>{exercise.title}</h3>

                                <p className="ftp-summary">
                                    {exercise.instructions}
                                </p>

                                <div className="ftp-actions">

                                    <button
                                        className="ftp-primary"
                                        onClick={() =>
                                            setActive({ exercise })
                                        }
                                    >
                                        <Play size={17} />
                                        Launch teaching mode
                                    </button>

                                    <button
                                        onClick={() =>
                                            openResults(exercise)
                                        }
                                    >
                                        <ClipboardList size={17} />
                                        Student practical grades
                                    </button>

                                </div>

                            </article>

                        ))}

                    </div>

                </>

            )}

            {!loading && results && (

                <section className="ftp-card">

                    <h2>{results.exercise.title}</h2>

                    <p>Student practice results</p>

                    <div className="ftp-stats">

                        <div>
                            <small>Assigned students</small>
                            <strong>
                                {results.assigned_students}
                            </strong>
                        </div>

                        <div>
                            <small>Completed students</small>
                            <strong>
                                {results.completed_students}
                            </strong>
                        </div>

                        <div>
                            <small>Recorded attempts</small>
                            <strong>
                                {results.attempt_count}
                            </strong>
                        </div>

                    </div>

                    <div className="ftp-table-scroll">

                        <table>

                            <thead>
                                <tr>
                                    <th>Student</th>
                                    <th>Attempt</th>
                                    <th>Status</th>
                                    <th>Score</th>
                                    <th>Percentage</th>
                                    <th>Review</th>
                                </tr>
                            </thead>

                            <tbody>

                                {results.records.map(record => {

                                    const grade =
                                        record.submissions?.[0];

                                    return (
                                        <tr key={record.id}>

                                            <td>
                                                {record.student_name}
                                            </td>

                                            <td>#{record.id}</td>

                                            <td>{record.status}</td>

                                            <td>
                                                {grade?.score ?? "—"}
                                                {grade?.total_points != null
                                                    ? ` / ${grade.total_points}`
                                                    : ""}
                                            </td>

                                            <td>
                                                {grade?.percentage != null
                                                    ? `${grade.percentage}%`
                                                    : "—"}
                                            </td>

                                            <td>
                                                <button
                                                    onClick={() =>
                                                        setActive({
                                                            exercise:
                                                                results.exercise,
                                                            record,
                                                        })
                                                    }
                                                >
                                                    <Eye size={16} />
                                                    Review
                                                </button>
                                            </td>

                                        </tr>
                                    );
                                })}

                            </tbody>

                        </table>

                    </div>

                    {!results.records.length && (
                        <p>No student attempts recorded.</p>
                    )}

                    <p className="ftp-note">
                        Lesson practice scores do not contribute
                        to official academic marks.
                    </p>

                </section>

            )}

            {!loading && examResults && (

                <section className="ftp-card">

                    <h2>Official practical examination grades</h2>

                    <p>
                        {examResults.form} · Term {examResults.term}
                    </p>

                    <div className="ftp-table-scroll">

                        <table>

                            <thead>
                                <tr>
                                    <th>Student</th>
                                    <th>Examination</th>
                                    <th>Attempt</th>
                                    <th>Status</th>
                                    <th>Official score</th>
                                </tr>
                            </thead>

                            <tbody>

                                {examResults.records.map(record => (

                                    <tr key={record.id}>

                                        <td>{record.student_name}</td>
                                        <td>{record.exam_title}</td>
                                        <td>#{record.attempt_id}</td>
                                        <td>{record.status}</td>

                                        <td>
                                            {record.score != null
                                                ? `${record.score} / ${record.maximum_marks}`
                                                : "Awaiting result"}
                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                    {!examResults.records.length && (
                        <p>No practical examination attempts found.</p>
                    )}

                </section>

            )}

        </div>
    );
}
