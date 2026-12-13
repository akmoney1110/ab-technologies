import FacultyQualifications from "./FacultyQualifications";
import TeacherAcademicWorkspace from "./TeacherAcademicWorkspace";
import { useEffect, useState } from "react";

import {
    GraduationCap,
    BriefcaseBusiness,
    Users,
    BookOpen,
    Video,
    ArrowRight,
    RefreshCw,
    ShieldCheck,
    ClipboardList,
} from "lucide-react";

import {
    Link,
    useSearchParams,
} from "react-router-dom";

import { facultyRequest } from "./facultyApi";

import "./faculty.css";

const root = "/portal/academy/teacher";

export default function TeacherAcademyDashboard() {
    const [params, setParams] = useSearchParams();

    const view = params.get("programme") || "all";

    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [revision, setRevision] = useState(0);

    useEffect(() => {
        let active = true;

        setLoading(true);
        setError("");

        facultyRequest()
            .then(result => {
                if (active) setData(result);
            })
            .catch(err => {
                if (active) {
                    setData(null);
                    setError(err.message);
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [revision]);

    // FTA_ACADEMIC_WORKSPACE_V1

    const workspaceModes = {
        academic: "forms",
        students: "students",
        curriculum: "curriculum",
    };

    if (workspaceModes[view]) {
        return (
            <TeacherAcademicWorkspace
                mode={workspaceModes[view]}
            />
        );
    }

    if (loading) {
        return (
            <div className="faculty-empty">
                Loading your faculty workspace...
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="faculty-empty">
                <ShieldCheck size={32} />
                <h2>Faculty access</h2>
                <p>{error || "Unable to load assignments."}</p>

                <button
                    className="faculty-button"
                    onClick={() => setRevision(n => n + 1)}
                >
                    Try again
                </button>
            </div>
        );
    }

    const stats = [
        {
            label: "Academic Forms",
            value: data.summary.academic_classes,
            icon: Users,
        },
        {
            label: "Assigned terms",
            value: data.summary.academic_subjects,
            icon: BookOpen,
        },
        {
            label: "Professional courses",
            value: data.summary.professional_courses,
            icon: BriefcaseBusiness,
        },
        {
            label: "Teaching assignments",
            value: data.summary.total_assignments,
            icon: ClipboardList,
        },
    ];

    return (
        <div className="faculty-dashboard">

            <section className="faculty-hero">
                <div>
                    <span>FIRST TECH ACADEMY</span>

                    <h1>
                        Welcome, {data.teacher.name}
                    </h1>

                    <p>
                        Your academic and professional
                        teaching responsibilities,
                        together in one workspace.
                    </p>
                    <div className="fp-quick-actions"><Link className="faculty-button" to={`${root}/live-classes`}><Video size={17} /> Live classroom <ArrowRight size={16} /></Link><Link className="faculty-secondary" to={`${root}/earnings`}>Earnings centre <ArrowRight size={16} /></Link></div>
                </div>

                <img className="fp-hero-crest" src="/branding/crestfirst.JPG" alt="First Tech Academy crest" />
            </section>

            <section className="faculty-stats">
                {stats.map(({label, value, icon: Icon}) => (
                    <article
                        className="faculty-stat"
                        key={label}
                    >
                        <Icon size={22} />
                        <span>{label}</span>
                        <strong>{value ?? "—"}</strong>
                    </article>
                ))}
            </section>

            {/* FTA_FACULTY_QUALIFICATIONS_V1 */}
            <FacultyQualifications revision={revision} />

            <div className="faculty-section-heading">
                <div>
                    <h2>Teaching workspace</h2>
                    <p>Your authorized teaching assignments.</p>
                </div>

                <button
                    className="faculty-secondary"
                    onClick={() => setRevision(n => n + 1)}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            <div className="faculty-switch">
                {[
                    ["all", "All programmes"],
                    ["academic", "Forms 1–6"],
                    ["professional", "Professional Courses"],
                ].map(([key, label]) => (
                    <button
                        key={key}
                        className={view === key ? "active" : ""}
                        onClick={() => setParams(
                            key === "all"
                                ? {}
                                : {programme: key}
                        )}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {view !== "professional" && (
                <section className="faculty-programme">

                    <div className="faculty-programme-title">
                        <GraduationCap size={27} />

                        <div>
                            <h2>Academic programme</h2>
                            <p>Forms 1–6</p>
                        </div>
                    </div>

                    {data.academic.length === 0 ? (
                        <div className="faculty-empty-inline">
                            No academic teaching assignments.
                            Contact the academy administration.
                        </div>
                    ) : (
                        <div className="faculty-assignment-grid">
                            {data.academic.map(item => (
                                <article
                                    key={item.id}
                                    className="faculty-assignment"
                                >
                                    <span>ACADEMIC ASSIGNMENT</span>

                                    <h3>{item.subject_name}</h3>

                                    <p>{item.class_name}</p>
                                </article>
                            ))}
                        </div>
                    )}

                    {data.academic.length > 0 && (
                        <Link
                            className="faculty-button"
                            to={`${root}/live-classes`}
                        >
                            <Video size={17} />
                            Academic live classroom
                            <ArrowRight size={16} />
                        </Link>
                    )}
                </section>
            )}

            {view !== "academic" && (
                <section className="faculty-programme">

                    <div className="faculty-programme-title">
                        <BriefcaseBusiness size={27} />

                        <div>
                            <h2>Professional programme</h2>
                            <p>Professional Courses</p>
                        </div>
                    </div>

                    {data.professional.length === 0 ? (
                        <div className="faculty-empty-inline">
                            No professional teaching assignments.
                            Contact the academy administration.
                        </div>
                    ) : (
                        <div className="faculty-assignment-grid">
                            {data.professional.map(item => (
                                <article
                                    className="faculty-assignment"
                                    key={item.id}
                                >
                                    <span>PROFESSIONAL COURSE</span>

                                    <h3>{item.course_name}</h3>

                                    <div className="faculty-permissions">
                                        {Object.entries(item.permissions || {})
                                            .filter(([, allowed]) => allowed)
                                            .map(([name]) => (
                                                <small key={name}>
                                                    {name
                                                        .replace(/^can_/, "")
                                                        .replaceAll("_", " ")}
                                                </small>
                                            ))}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                </section>
            )}

        </div>
    );
}
