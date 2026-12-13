import TeacherLessonWorkspace from "./TeacherLessonWorkspace";
import { useEffect, useState } from "react";

import {
    GraduationCap,
    Users,
    BookOpen,
    Video,
    Search,
    RefreshCw,
    ChevronDown,
    FileText,
    ArrowLeft,
} from "lucide-react";

import { facultyRequest } from "./facultyApi";

import "./academicWorkspace.css";

export default function TeacherAcademicWorkspace({
    mode = "forms",
}) {
    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [revision, setRevision] = useState(0);
    const [assignmentId, setAssignmentId] = useState("");
    const [search, setSearch] = useState("");
    const [student, setStudent] = useState(null);

    // FTA_TEACHER_LESSON_WORKSPACE_V1
    const [selectedLesson, setSelectedLesson] = useState(null);


    useEffect(() => {
        const controller = new AbortController();

        setLoading(true);
        setError("");
        setData(null);
        setStudent(null);

        facultyRequest("academic/workspace/", {
            signal: controller.signal,
        })
            .then(result => {
                if (!controller.signal.aborted) {
                    setData(result);
                }
            })
            .catch(err => {
                if (!controller.signal.aborted) {
                    setError(err.message);
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            });

        return () => controller.abort();
    }, [revision]);

    useEffect(() => {
        setStudent(null);
        setSelectedLesson(null);
        setSearch("");
    }, [mode, assignmentId]);

    if (loading) {
        return (
            <div className="taw-empty">
                Loading your academic workspace...
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="taw-empty">
                <h2>Academic workspace unavailable</h2>
                <p>{error}</p>
                <button onClick={() => setRevision(n => n + 1)}>
                    Try again
                </button>
            </div>
        );
    }

    if (mode === "curriculum" && selectedLesson) {
        return (
            <TeacherLessonWorkspace
                key={selectedLesson}
                lessonId={selectedLesson}
                onBack={() => setSelectedLesson(null)}
            />
        );
    }

    const assignments = data.assignments || [];

    const visible = assignments.filter(a =>
        !assignmentId || String(a.id) === assignmentId
    );

    const students = visible.flatMap(
        a => a.students
    ).filter(s =>
        `${s.name} ${s.form} ${s.id}`
            .toLowerCase()
            .includes(search.toLowerCase())
    );

    const titles = {
        forms: "My Forms",
        students: "My Students",
        curriculum: "My Curriculum",
    };

    return (
        <div className="taw">

            <header className="taw-hero">
                <div>
                    <small>FIRST TECH ACADEMY</small>
                    <h1>{titles[mode]}</h1>
                    <p>
                        Your officially assigned academic
                        teaching responsibilities.
                    </p>
                </div>

                <img
                    src="/branding/crestfirst.JPG"
                    alt="Academy crest"
                />
            </header>

            <div className="taw-stats">
                {[
                    ["Assigned Forms", data.summary.forms, GraduationCap],
                    ["Assigned Terms", data.summary.terms, BookOpen],
                    ["My Students", data.summary.students, Users],
                    ["Curriculum Lessons", data.summary.lessons, FileText],
                ].map(([label, value, Icon]) => (
                    <article key={label}>
                        <Icon size={23} />
                        <span>{label}</span>
                        <strong>{value}</strong>
                    </article>
                ))}
            </div>

            <div className="taw-toolbar">
                <select
                    value={assignmentId}
                    onChange={e => setAssignmentId(e.target.value)}
                >
                    <option value="">All assigned Forms and terms</option>

                    {assignments.map(a => (
                        <option key={a.id} value={a.id}>
                            {a.form} — Term {a.term}
                        </option>
                    ))}
                </select>

                <button
                    onClick={() => setRevision(n => n + 1)}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {!assignments.length && (
                <div className="taw-empty">
                    <GraduationCap size={36} />
                    <h2>No official academic assignments</h2>
                    <p>
                        Your assigned Forms and terms will
                        appear here automatically.
                    </p>
                </div>
            )}

            {mode === "forms" && (
                <div className="taw-grid">
                    {visible.map(a => (
                        <article className="taw-card" key={a.id}>
                            <small>OFFICIAL APPOINTMENT</small>
                            <h2>{a.form}</h2>
                            <p>Academic Term {a.term}</p>

                            <div className="taw-card-stats">
                                <span><Users size={18} /> {a.student_count} students</span>
                                <span><BookOpen size={18} /> {a.subject_count} subjects</span>
                                <span><FileText size={18} /> {a.lesson_count} lessons</span>
                                <span><Video size={18} /> {a.classroom_count} classrooms</span>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            {mode === "students" && (
                student ? (
                    <article className="taw-card">
                        <button onClick={() => setStudent(null)}>
                            <ArrowLeft size={17} />
                            Back to students
                        </button>

                        <h1>{student.name}</h1>

                        <p>{student.form} · Term {student.term}</p>

                        <dl className="taw-profile">
                            <dt>Student ID</dt>
                            <dd>{student.id}</dd>

                            <dt>Enrollment status</dt>
                            <dd>{student.status.replaceAll("_", " ")}</dd>

                            <dt>Learning mode</dt>
                            <dd>Live Teacher</dd>

                            <dt>Overall Form progress</dt>
                            <dd>{student.form_progress}%</dd>

                            <dt>Last academic activity</dt>
                            <dd>
                                {student.last_activity
                                    ? new Date(student.last_activity).toLocaleString()
                                    : "No activity recorded"}
                            </dd>
                        </dl>
                    </article>
                ) : (
                    <section className="taw-card">

                        <div className="taw-search">
                            <Search size={19} />
                            <input
                                placeholder="Search your students..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>

                        <div className="taw-table-scroll">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Student</th>
                                        <th>Form</th>
                                        <th>Term</th>
                                        <th>Status</th>
                                        <th>Form progress</th>
                                        <th>Profile</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {students.map(s => (
                                        <tr key={s.enrollment_id}>
                                            <td>
                                                <strong>{s.name}</strong>
                                                <small>ID: {s.id}</small>
                                            </td>
                                            <td>{s.form}</td>
                                            <td>{s.term}</td>
                                            <td>{s.status.replaceAll("_", " ")}</td>
                                            <td>{s.form_progress}%</td>
                                            <td>
                                                <button onClick={() => setStudent(s)}>
                                                    View profile
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {!students.length && (
                            <p className="taw-empty">
                                No eligible students found.
                            </p>
                        )}
                    </section>
                )
            )}

            {mode === "curriculum" && visible.map(a => (
                <section className="taw-card" key={a.id}>
                    <h2>{a.form} — Term {a.term}</h2>

                    {a.curriculum.map(term => (
                        <div key={term.id} className="taw-curriculum">
                            <small>
                                Curriculum {term.curriculum_version}
                                {term.active ? " · Active" : " · Earlier version"}
                            </small>

                            {term.subjects.map(subject => (
                                <details key={subject.id} open>
                                    <summary>
                                        <BookOpen size={19} />
                                        {subject.name}
                                        <ChevronDown size={17} />
                                    </summary>

                                    {subject.modules.map(module => (
                                        <details key={module.id}>
                                            <summary>{module.title}</summary>

                                            {module.lessons.map(lesson => (
                                                <details
                                                    className="taw-lesson"
                                                    key={lesson.id}
                                                >
                                                    <summary>
                                                        <FileText size={17} />
                                                        {lesson.title}
                                                    </summary>

                                                    <p>{lesson.description || "No description provided."}</p>

                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedLesson(lesson.id)}
                                                        style={{
                                                            background: "#10254c",
                                                            color: "#ffffff",
                                                            margin: "16px 0",
                                                            padding: "12px 18px",
                                                        }}
                                                    >
                                                        <BookOpen size={17} />
                                                        Open Lesson Workspace
                                                    </button>


                                                    <small>
                                                        {lesson.type}
                                                        {" · "}
                                                        {lesson.published ? "Published" : "Draft"}
                                                        {" · "}
                                                        {lesson.duration} minutes
                                                    </small>

                                                    <p>
                                                        Video: {lesson.has_video ? "Available" : "Not uploaded"}
                                                        {" · "}
                                                        Resource: {lesson.has_resource ? "Available" : "Not uploaded"}
                                                    </p>
                                                </details>
                                            ))}
                                        </details>
                                    ))}
                                </details>
                            ))}
                        </div>
                    ))}
                </section>
            ))}

        </div>
    );
}
