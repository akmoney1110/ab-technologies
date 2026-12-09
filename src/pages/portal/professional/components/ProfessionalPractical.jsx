import {
    useEffect,
    useState,
    useRef,
    useCallback,
} from "react";

import {
    FlaskConical,
    CheckCircle2,
    Play,
    ArrowLeft,
} from "lucide-react";

import LabEngineRenderer, {
    hasRenderedLabEngine,
} from "../../academy/labs/LabEngineRenderer";

import {
    createLabEngineState,
} from "../../academy/labs/labEngineRegistry";

import {
    request,
} from "../services/professionalApi.js";

import "../styles/activities.css";


function Workspace({ exercise, lessonId, onBack }) {
    const initialState = () =>
        exercise.workspace_state ??
        (
            Object.keys(exercise.starter_data || {}).length
                ? exercise.starter_data
                : createLabEngineState(exercise.engine) || {}
        );

    const [state, setState] = useState(initialState);
    const [completed, setCompleted] = useState(
        exercise.completed
    );
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [saved, setSaved] = useState("");

    const latest = useRef(state);
    const pending = useRef(Promise.resolve());
    const finishing = useRef(false);

    const endpoint =
        `lessons/${lessonId}/labs/${exercise.id}/`;

    const persist = useCallback((next, complete = false) => {
        const operation = pending.current
            .catch(() => {})
            .then(async () => {
                setSaving(true);
                setError("");

                try {
                    const result = await request(endpoint, {
                        method: "PUT",
                        body: JSON.stringify({
                            workspace_state: next,
                            complete,
                        }),
                    });

                    setSaved("Workspace saved");

                    if (result.completed) {
                        setCompleted(true);
                    }

                    return true;
                } catch (err) {
                    setError(
                        err.message || "Unable to save workspace."
                    );

                    return false;
                } finally {
                    setSaving(false);
                }
            });

        pending.current = operation;
        return operation;
    }, [endpoint]);

    const change = useCallback(next => {
        if (finishing.current || completed) {
            return false;
        }

        if (!next || typeof next !== "object") {
            return false;
        }

        latest.current = next;
        setState(next);

        return persist(next);
    }, [persist, completed]);

    async function finish() {
        if (finishing.current || completed) return;

        if (!window.confirm(
            "Mark this ungraded practical as completed?"
        )) return;

        finishing.current = true;

        const ok = await persist(
            latest.current,
            true
        );

        if (!ok) finishing.current = false;
    }

    return (
        <section className="fpa-workspace">
            <header className="fpa-header">
                <button
                    type="button"
                    onClick={async () => {
                        await pending.current;
                        onBack();
                    }}
                    disabled={saving}
                >
                    <ArrowLeft size={16}/>
                    Back to practicals
                </button>

                <small>
                    FIRST TECH ACADEMY
                </small>

                <h2>{exercise.title}</h2>
                <p>{exercise.instructions}</p>
            </header>

            {error && (
                <p className="fpa-error" role="alert">
                    {error}
                </p>
            )}

            {completed && (
                <p className="fpa-success">
                    Practical completed · Read-only review
                </p>
            )}

            <LabEngineRenderer
                engine={exercise.engine}
                state={state}
                configuration={exercise.configuration}
                disabled={completed}
                onChange={change}
                allowBrowserFullscreen={true}
            />

            <footer className="fpa-toolbar">
                <span>
                    {saving ? "Saving..." : saved}
                </span>

                {!completed && <>
                    <button
                        type="button"
                        disabled={saving}
                        onClick={() => persist(latest.current)}
                    >
                        Save workspace
                    </button>

                    <button
                        className="fpa-primary"
                        type="button"
                        disabled={saving}
                        onClick={finish}
                    >
                        Complete practical
                    </button>
                </>}
            </footer>
        </section>
    );
}


export default function ProfessionalPractical({ lessonId }) {
    const [labs, setLabs] = useState([]);
    const [active, setActive] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await request(
                `lessons/${lessonId}/labs/`
            );

            setLabs(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, [lessonId]);

    useEffect(() => {
        load();
    }, [load]);

    if (active) {
        return (
            <Workspace
                key={active.id}
                exercise={active}
                lessonId={lessonId}
                onBack={() => {
                    setActive(null);
                    load();
                }}
            />
        );
    }

    return (
        <section className="fpa-panel">
            <header className="fpa-header">
                <FlaskConical size={28}/>
                <small>HANDS-ON LEARNING</small>
                <h2>Professional Practical Laboratory</h2>
                <p>
                    Develop real skills through interactive
                    exercises and independent practice.
                </p>
            </header>

            {loading && <p>Loading practical exercises...</p>}

            {error && (
                <div className="fpa-error">
                    {error}
                    <button onClick={load}>Retry</button>
                </div>
            )}

            {!loading && !error && labs.length === 0 && (
                <div className="fpa-empty">
                    <FlaskConical size={38}/>
                    <h3>No practical exercises published</h3>
                    <p>
                        Practical activities for this lesson
                        will appear here when available.
                    </p>
                </div>
            )}

            {labs.map(lab => (
                <article className="fpa-card" key={lab.id}>
                    <div>
                        <small>
                            {lab.completed
                                ? "COMPLETED"
                                : lab.workspace_state
                                ? "IN PROGRESS"
                                : "PRACTICE EXERCISE"}
                        </small>

                        <h3>{lab.title}</h3>
                        <p>{lab.instructions}</p>
                    </div>

                    <button
                        className="fpa-primary"
                        disabled={!hasRenderedLabEngine(lab.engine)}
                        onClick={() => setActive(lab)}
                    >
                        {lab.completed
                            ? <CheckCircle2 size={16}/>
                            : <Play size={16}/>}

                        {!hasRenderedLabEngine(lab.engine)
                            ? "Engine unavailable"
                            : lab.completed
                            ? "Review"
                            : lab.workspace_state
                            ? "Resume"
                            : "Start practical"}
                    </button>
                </article>
            ))}
        </section>
    );
}
