// FTA_OFFICIAL_CLASSROOM_START_WINDOW_V1
import useOfficialClassroomAvailability from "./useOfficialClassroomAvailability";
import "./officialClassroomAvailability.css";
import { useEffect, useState } from "react";

import {
    LiveKitRoom,
    VideoConference,
} from "@livekit/components-react";

import {
    Video,
    CalendarDays,
    Clock,
    Plus,
    RefreshCw,
    Radio,
    X,
} from "lucide-react";

import { facultyRequest } from "./facultyApi";

import "@livekit/components-styles";
import "./faculty-live.css";

const base = "professional/";

function initialForm() {
    return {
        course_id: "",
        lesson_id: "",
        title: "",
        description: "",
        scheduled_start: "",
        scheduled_end: "",
        allow_student_microphone: true,
        allow_student_camera: true,
        allow_student_screen_share: false,
        chat_enabled: true,
    };
}

function dateLabel(value) {
    return new Date(value).toLocaleString();
}

export default function TeacherProfessionalLiveClasses() {
    const { availability: officialAvailability, refresh: refreshOfficialAvailability } = useOfficialClassroomAvailability("PROFESSIONAL");

    const [courses, setCourses] = useState([]);
    const [lessons, setLessons] = useState([]);
    const [sessions, setSessions] = useState([]);

    const [form, setForm] = useState(initialForm);
    const [showForm, setShowForm] = useState(false);

    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [connection, setConnection] = useState(null);

    const update = (key, value) => {
        setForm(previous => ({
            ...previous,
            [key]: value,
        }));
    };

    async function load() {
        setLoading(true);
        setError("");

        try {
            const [courseData, sessionData] =
                await Promise.all([
                    facultyRequest(`${base}courses/`),
                    facultyRequest(`${base}classrooms/`),
                ]);

            setCourses(courseData);
            setSessions(sessionData);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        load();
    }, []);

    useEffect(() => {
        let active = true;

        setLessons([]);

        if (!form.course_id) return;

        facultyRequest(
            `${base}courses/${form.course_id}/lessons/`
        )
            .then(data => {
                if (active) setLessons(data);
            })
            .catch(err => {
                if (active) setError(err.message);
            });

        return () => {
            active = false;
        };
    }, [form.course_id]);

    async function schedule(event) {
        event.preventDefault();

        setBusy(true);
        setError("");
        setMessage("");

        try {
            const payload = {
                ...form,
                course_id: Number(form.course_id),
                lesson_id: form.lesson_id
                    ? Number(form.lesson_id)
                    : null,
                scheduled_start: new Date(
                    form.scheduled_start
                ).toISOString(),
                scheduled_end: new Date(
                    form.scheduled_end
                ).toISOString(),
            };

            await facultyRequest(
                `${base}classrooms/`,
                {
                    method: "POST",
                    body: JSON.stringify(payload),
                }
            );

            setForm(initialForm());
            setShowForm(false);
            setMessage("Classroom scheduled successfully.");

            await load();

        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    async function action(session, operation) {
        if (busy) return;

        if (
            operation === "end" &&
            !window.confirm(
                "End this classroom for all participants?"
            )
        ) return;

        setBusy(true);
        setError("");
        setMessage("");

        try {
            const result = await facultyRequest(
                `${base}classrooms/${session.id}/${operation}/`,
                { method: "POST" }
            );

            if (operation === "join") {
                setConnection(result);
            } else {
                if (operation === "end") {
                    setConnection(null);
                }

                setMessage(
                    operation === "start"
                        ? "Classroom started successfully."
                        : "Classroom ended successfully."
                );

                await load();
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setBusy(false);
        }
    }

    if (connection) {
        return (
            <section className="faculty-live-room">

                <header className="faculty-room-header">
                    <div>
                        <small>PROFESSIONAL LIVE CLASSROOM</small>
                        <h2>{connection.session.title}</h2>
                    </div>

                    <div className="faculty-live-actions">
                        <button
                            disabled={busy}
                            onClick={() =>
                                action(connection.session, "end")
                            }
                            className="faculty-danger"
                        >
                            End classroom
                        </button>

                        <button
                            className="faculty-secondary"
                            disabled={busy}
                            onClick={() => setConnection(null)}
                        >
                            <X size={16} />
                            Leave
                        </button>
                    </div>
                </header>

                {error && (
                    <div role="alert" className="faculty-live-error">
                        {error}
                    </div>
                )}

                <LiveKitRoom
                    serverUrl={connection.connection.server_url}
                    token={connection.connection.token}
                    connect={true}
                    audio={false}
                    video={false}
                    data-lk-theme="default"
                    onDisconnected={() => setConnection(null)}
                    onError={err => setError(err.message)}
                    style={{height: "70vh"}}
                >
                    <VideoConference
                        chat={connection.permissions.chat}
                    />
                </LiveKitRoom>

            </section>
        );
    }

    return (
        <div className="faculty-live">

            <div className="faculty-live-heading">
                <div>
                    <h2>Professional live classrooms</h2>
                    <p>
                        Schedule and conduct classes for
                        your assigned professional courses.
                    </p>
                </div>

                <div className="faculty-live-actions">
                    <button
                        className="faculty-secondary"
                        onClick={load}
                        disabled={loading || busy}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                    <button
                        className="faculty-button"
                        disabled={!courses.length || busy}
                        onClick={() => setShowForm(v => !v)}
                    >
                        <Plus size={18} />
                        Schedule classroom
                    </button>
                </div>
            </div>

            {error && (
                <div role="alert" className="faculty-live-error">
                    {error}
                </div>
            )}

            {message && (
                <div role="status" className="faculty-live-success">
                    {message}
                </div>
            )}

            {showForm && (
                <form
                    className="faculty-live-form"
                    onSubmit={schedule}
                >
                    <h3>Schedule a professional classroom</h3>

                    <label>
                        Professional course

                        <select
                            required
                            value={form.course_id}
                            onChange={e => setForm(previous => ({
                                ...previous,
                                course_id: e.target.value,
                                lesson_id: "",
                            }))}
                        >
                            <option value="">
                                Select course
                            </option>

                            {courses.map(course => (
                                <option
                                    key={course.id}
                                    value={course.id}
                                >
                                    {course.name}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label>
                        Lesson

                        <select
                            value={form.lesson_id}
                            onChange={e =>
                                update("lesson_id", e.target.value)
                            }
                        >
                            <option value="">
                                Course-wide classroom
                            </option>

                            {lessons.map(lesson => (
                                <option
                                    key={lesson.id}
                                    value={lesson.id}
                                >
                                    {lesson.title}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label>
                        Classroom title

                        <input
                            required
                            maxLength={255}
                            value={form.title}
                            onChange={e =>
                                update("title", e.target.value)
                            }
                        />
                    </label>

                    <label>
                        Description

                        <textarea
                            rows={4}
                            value={form.description}
                            onChange={e =>
                                update("description", e.target.value)
                            }
                        />
                    </label>

                    <div className="faculty-live-dates">
                        <label>
                            Start date and time

                            <input
                                type="datetime-local"
                                required
                                value={form.scheduled_start}
                                onChange={e =>
                                    update(
                                        "scheduled_start",
                                        e.target.value
                                    )
                                }
                            />
                        </label>

                        <label>
                            End date and time

                            <input
                                type="datetime-local"
                                required
                                value={form.scheduled_end}
                                onChange={e =>
                                    update(
                                        "scheduled_end",
                                        e.target.value
                                    )
                                }
                            />
                        </label>
                    </div>

                    <h3>Student permissions</h3>

                    {[
                        [
                            "allow_student_microphone",
                            "Allow microphone",
                        ],
                        [
                            "allow_student_camera",
                            "Allow camera",
                        ],
                        [
                            "allow_student_screen_share",
                            "Allow screen sharing",
                        ],
                        [
                            "chat_enabled",
                            "Enable classroom chat",
                        ],
                    ].map(([key, label]) => (
                        <label
                            key={key}
                            className="faculty-live-checkbox"
                        >
                            <input
                                type="checkbox"
                                checked={form[key]}
                                onChange={e =>
                                    update(key, e.target.checked)
                                }
                            />

                            {label}
                        </label>
                    ))}

                    <div className="faculty-live-actions">
                        <button
                            type="submit"
                            disabled={busy}
                            className="faculty-button"
                        >
                            {busy
                                ? "Please wait..."
                                : "Schedule classroom"}
                        </button>

                        <button
                            type="button"
                            disabled={busy}
                            className="faculty-secondary"
                            onClick={() => setShowForm(false)}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {loading ? (
                <div className="faculty-empty-inline">
                    Loading classrooms...
                </div>
            ) : sessions.length === 0 ? (
                <div className="faculty-empty">
                    <Video size={40} />
                    <h3>No professional classrooms yet</h3>
                    <p>
                        {courses.length
                            ? "Schedule your first classroom."
                            : "No authorized course assignments."}
                    </p>
                </div>
            ) : (
                <div className="faculty-live-grid">
                    {sessions.map(session => (
                        <article
                            className="faculty-live-card"
                            key={session.id}
                        >
                            <div className="faculty-live-card-top">
                                <Video size={24} />

                                <span
                                    className={
                                        `faculty-status ${session.status.toLowerCase()}`
                                    }
                                >
                                    {session.status}
                                </span>
                            </div>

                            <h3>{session.title}</h3>

                            <strong>{session.course_name}</strong>

                            <p>
                                {session.lesson_name ||
                                    "Course-wide classroom"}
                            </p>

                            <div className="faculty-live-time">
                                <CalendarDays size={16} />
                                {dateLabel(session.scheduled_start)}
                            </div>

                            <div className="faculty-live-time">
                                <Clock size={16} />
                                {dateLabel(session.scheduled_end)}
                            </div>

                            <div className="faculty-live-actions">

                                {session.status === "SCHEDULED" && (
                                    <>

        <div className={
            "fta-classroom-availability" +
            (officialAvailability(session).canStart
                ? " ready"
                : "")
        }>
            <strong>
                {officialAvailability(session).label}
            </strong>

            {officialAvailability(session).countdown && (
                <small>
                    Opens in{" "}
                    {officialAvailability(session).countdown}
                </small>
            )}

            <small>
                Official academy timetable
            </small>
        </div>
    
<button
title={officialAvailability(session).label}
                                        disabled={busy || !officialAvailability(session).canStart}
                                        className="fta-official-start-button faculty-button"
                                        onClick={() =>
                                            action(session, "start")
                                        }
                                    >
                                        <Radio size={16} />
                                        {officialAvailability(session).canStart
    ? "Start Classroom"
    : officialAvailability(session).label}
                                    </button>
</>
                                )}

                                {session.status === "LIVE" && (
                                    <>
                                        <button
                                            disabled={busy}
                                            className="faculty-button"
                                            onClick={() =>
                                                action(session, "join")
                                            }
                                        >
                                            <Video size={16} />
                                            Host classroom
                                        </button>

                                        <button
                                            disabled={busy}
                                            className="faculty-danger"
                                            onClick={() =>
                                                action(session, "end")
                                            }
                                        >
                                            End
                                        </button>
                                    </>
                                )}

                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
}
