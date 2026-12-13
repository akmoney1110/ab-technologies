// FTA_FACULTY_ACCOUNT_CENTRE_V1
import ProfessionalAccountSettings from
    "../../professional/pages/ProfessionalAccountSettings.jsx";

// FTA_FACULTY_ACCOUNT_PHOTO_V1
import useAccountPhoto from
    "../../professional/services/useAccountPhoto.js";

import { Camera } from "lucide-react";

import { useState, useEffect, useCallback } from "react";

import { Link } from "react-router-dom";

import {
    UserRound,
    ShieldCheck,
    GraduationCap,
    BookOpen,
    Users,
    BriefcaseBusiness,
    Mail,
    Phone,
    MapPin,
    CalendarDays,
    Fingerprint,
    Pencil,
    Save,
    X,
    RefreshCw,
    Video,
    MessageSquare,
    ArrowUpRight,
    Wallet,
    History,
    LockKeyhole,
    CheckCircle2,
} from "lucide-react";

import { facultyRequest } from "./facultyApi";

import "./teacherProfile.css";

const ROOT = "/portal/academy/teacher";

function date(value) {
    if (!value) return "Not recorded";

    const parsed = new Date(value);

    return Number.isNaN(parsed.getTime())
        ? "Not recorded"
        : parsed.toLocaleDateString(undefined, {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
}

function Detail({ icon: Icon, label, value }) {
    return (
        <div className="tfp-detail">
            <div className="tfp-detail-icon">
                <Icon size={18} />
            </div>
            <div>
                <small>{label}</small>
                <strong>{value || "Not provided"}</strong>
            </div>
        </div>
    );
}

function Metric({ icon: Icon, label, value }) {
    return (
        <article className="tfp-metric">
            <Icon size={21} />
            <strong>{value ?? "—"}</strong>
            <small>{label}</small>
        </article>
    );
}

function Panel({ title, subtitle, children }) {
    return (
        <section className="tfp-panel">
            <header className="tfp-panel-heading">
                <h2>{title}</h2>
                {subtitle && <p>{subtitle}</p>}
            </header>
            {children}
        </section>
    );
}

export default function TeacherProfile() {

    const photo = useAccountPhoto();

    const [data, setData] = useState(null);
    const [tab, setTab] = useState("overview");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [editing, setEditing] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [form, setForm] = useState({
        phone: "",
        address: "",
    });

    const load = useCallback(async () => {

        setLoading(true);
        setError("");

        try {
            const result = await facultyRequest("profile/");
            setData(result);
            setForm({
                phone: result.identity.phone || "",
                address: result.identity.address || "",
            });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }

    }, []);

    useEffect(() => {
        load();
    }, [load]);

    // FTA_FACULTY_PROFILE_SYNC_V1
    useEffect(() => {
        window.addEventListener(
            "fta:profile-updated",
            load
        );

        return () => window.removeEventListener(
            "fta:profile-updated",
            load
        );
    }, [load]);

    async function save(event) {

        event.preventDefault();

        if (saving) return;

        setSaving(true);
        setError("");
        setNotice("");

        try {

            const result = await facultyRequest(
                "profile/",
                {
                    method: "PATCH",
                    body: JSON.stringify(form),
                }
            );

            setData(result);
            setEditing(false);
            setNotice("Your contact information has been updated.");

        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    }

    function cancelEdit() {

        setForm({
            phone: data.identity.phone || "",
            address: data.identity.address || "",
        });

        setEditing(false);
    }

    if (loading && !data) {
        return (
            <div className="tfp tfp-panel">
                Loading your faculty profile...
            </div>
        );
    }

    if (!data) {
        return (
            <div className="tfp tfp-panel">
                <h2>Unable to load faculty profile</h2>
                <p role="alert">{error}</p>
                <button onClick={load}>Try again</button>
            </div>
        );
    }

    const identity = data.identity;
    const stats = data.statistics;

    const initials = [
        identity.first_name,
        identity.last_name,
    ].map(value => value?.[0] || "").join("").toUpperCase();

    const tabs = [
        ["overview", "Overview", UserRound],
        ["personal", "Personal information", Fingerprint],
        ["appointments", "Appointments", GraduationCap],
        ["activity", "Teaching activity", History],
        ["account", "Account & Security", ShieldCheck],
    ];

    return (
        <main className="tfp">

            <div className="tfp-page-heading">
                <div>
                    <small>FACULTY PORTAL / MY PROFILE</small>
                    <h1>Faculty profile</h1>
                    <p>
                        Your professional identity and
                        institutional responsibilities.
                    </p>
                </div>

                <button
                    className="tfp-button"
                    onClick={load}
                    disabled={loading || saving}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            <section className="tfp-hero">

                <img
                    className="tfp-watermark"
                    src="/branding/crestfirst.JPG"
                    alt=""
                    aria-hidden="true"
                />

                <div className="tfp-hero-brand">
                    <img
                        src="/branding/crestfirst.JPG"
                        alt="First Tech Academy"
                    />
                    <div>
                        <strong>FIRST TECH ACADEMY</strong>
                        <small>Office of Academic Affairs</small>
                    </div>
                </div>

                <div className="tfp-identity">

                    <div className="tfp-avatar">
                        {photo
                            ? <img
                                src={photo}
                                alt="Faculty profile photograph"
                                className="tfp-profile-photo"
                              />
                            : initials || <UserRound size={42} />
                        }

                        <button
                            type="button"
                            className="tfp-photo-button"
                            aria-label="Manage profile photograph"
                            title="Manage profile photograph"
                            onClick={() => setTab("account")}
                        >
                            <Camera size={16} />
                        </button>
                    </div>

                    <div className="tfp-identity-copy">
                        <small>ACADEMIC FACULTY</small>
                        <h2>{identity.full_name}</h2>
                        <p>Academy Teacher</p>

                        <div className="tfp-active">
                            <ShieldCheck size={16} />
                            {identity.active
                                ? "Active faculty member"
                                : "Inactive account"}
                        </div>
                    </div>

                    <div className="tfp-reference">
                        <small>FACULTY REFERENCE</small>
                        <strong>
                            {identity.faculty_reference}
                        </strong>
                        <span>Institutional account</span>
                    </div>

                </div>

                <div className="tfp-hero-footer">

                    <span>
                        <CalendarDays size={16} />
                        Member since {date(identity.joined_at)}
                    </span>

                    <button
                        onClick={() => {
                            setTab("personal");
                            setEditing(true);
                        }}
                    >
                        <Pencil size={15} />
                        Edit contact information
                    </button>

                </div>

            </section>

            <div className="tfp-metrics">

                <Metric
                    icon={GraduationCap}
                    label="Assigned Forms"
                    value={stats.forms}
                />

                <Metric
                    icon={BookOpen}
                    label="Term appointments"
                    value={stats.terms}
                />

                <Metric
                    icon={Users}
                    label="Assigned students"
                    value={stats.students}
                />

                <Metric
                    icon={BriefcaseBusiness}
                    label="Professional courses"
                    value={stats.professional_courses}
                />

            </div>

            <nav
                className="tfp-tabs"
                aria-label="Faculty profile sections"
            >
                {tabs.map(([id, label, Icon]) => (
                    <button
                        key={id}
                        className={tab === id ? "active" : ""}
                        aria-current={tab === id ? "page" : undefined}
                        onClick={() => setTab(id)}
                    >
                        <Icon size={17} />
                        {label}
                    </button>
                ))}
            </nav>

            {error && (
                <div className="tfp-error" role="alert">
                    {error}
                </div>
            )}

            {notice && (
                <div className="tfp-notice" role="status">
                    <CheckCircle2 size={18} />
                    {notice}
                </div>
            )}

            {tab === "overview" && (

                <div className="tfp-columns">

                    <Panel
                        title="Professional identity"
                        subtitle="Your registered faculty information."
                    >

                        <Detail
                            icon={UserRound}
                            label="Full name"
                            value={identity.full_name}
                        />

                        <Detail
                            icon={Mail}
                            label="Institutional account email"
                            value={identity.email}
                        />

                        <Detail
                            icon={Phone}
                            label="Contact number"
                            value={identity.phone}
                        />

                        <Detail
                            icon={GraduationCap}
                            label="Institution"
                            value={identity.institution}
                        />

                        <Detail
                            icon={Fingerprint}
                            label="Faculty reference"
                            value={identity.faculty_reference}
                        />

                    </Panel>

                    <Panel
                        title="Current responsibilities"
                        subtitle="Your official teaching appointments."
                    >

                        {!data.academic.length &&
                            !data.professional.length && (
                            <p>No active teaching appointments.</p>
                        )}

                        {data.academic.map(item => (
                            <article
                                className="tfp-appointment"
                                key={`academic-${item.id}`}
                            >
                                <BookOpen size={22} />
                                <div>
                                    <strong>
                                        {item.form} · Term {item.term}
                                    </strong>
                                    <small>
                                        {item.student_count} assigned students
                                    </small>
                                </div>
                                <span className="tfp-status">
                                    Active
                                </span>
                            </article>
                        ))}

                        {data.professional.map(item => (
                            <article
                                className="tfp-appointment"
                                key={`professional-${item.id}`}
                            >
                                <BriefcaseBusiness size={22} />
                                <div>
                                    <strong>{item.course_name}</strong>
                                    <small>Professional programme</small>
                                </div>
                            </article>
                        ))}

                        <Link
                            className="tfp-text-link"
                            to={`${ROOT}?programme=academic`}
                        >
                            Open assigned Forms
                            <ArrowUpRight size={16} />
                        </Link>

                    </Panel>

                </div>
            )}

            {tab === "personal" && (

                <div className="tfp-columns">

                    <Panel
                        title="Registered identity"
                        subtitle="Official information managed by the Academy."
                    >

                        <Detail
                            icon={UserRound}
                            label="First name"
                            value={identity.first_name}
                        />

                        <Detail
                            icon={UserRound}
                            label="Last name"
                            value={identity.last_name}
                        />

                        <Detail
                            icon={Mail}
                            label="Email address"
                            value={identity.email}
                        />

                        <Detail
                            icon={CalendarDays}
                            label="Account registration"
                            value={date(identity.joined_at)}
                        />

                        <div className="tfp-protected">
                            <LockKeyhole size={17} />
                            Official identity changes require
                            Academy Administration.
                        </div>

                    </Panel>

                    <Panel
                        title="Contact information"
                        subtitle="Keep your contact details up to date."
                    >

                        {editing ? (

                            <form
                                className="tfp-form"
                                onSubmit={save}
                            >

                                <label>
                                    Phone number
                                    <input
                                        type="tel"
                                        maxLength={30}
                                        value={form.phone}
                                        onChange={event =>
                                            setForm(previous => ({
                                                ...previous,
                                                phone: event.target.value,
                                            }))
                                        }
                                    />
                                </label>

                                <label>
                                    Residential address
                                    <textarea
                                        rows={5}
                                        maxLength={2000}
                                        value={form.address}
                                        onChange={event =>
                                            setForm(previous => ({
                                                ...previous,
                                                address: event.target.value,
                                            }))
                                        }
                                    />
                                </label>

                                <div className="tfp-actions">

                                    <button
                                        className="tfp-primary"
                                        disabled={saving}
                                        type="submit"
                                    >
                                        <Save size={16} />
                                        {saving
                                            ? "Saving..."
                                            : "Save changes"}
                                    </button>

                                    <button
                                        className="tfp-button"
                                        type="button"
                                        disabled={saving}
                                        onClick={cancelEdit}
                                    >
                                        <X size={16} />
                                        Cancel
                                    </button>

                                </div>

                            </form>

                        ) : (

                            <>

                                <Detail
                                    icon={Phone}
                                    label="Phone number"
                                    value={identity.phone}
                                />

                                <Detail
                                    icon={MapPin}
                                    label="Residential address"
                                    value={identity.address}
                                />

                                <button
                                    className="tfp-button"
                                    onClick={() => setEditing(true)}
                                >
                                    <Pencil size={16} />
                                    Edit contact details
                                </button>

                            </>

                        )}

                    </Panel>

                </div>
            )}

            {tab === "appointments" && (

                <>

                    <Panel
                        title="Academic appointment history"
                        subtitle="Official Form and term teaching records."
                    >

                        <div className="tfp-table-scroll">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Form</th>
                                        <th>Term</th>
                                        <th>Appointed</th>
                                        <th>Ended</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {data.appointment_history.map(item => (
                                        <tr key={item.id}>
                                            <td>{item.form}</td>
                                            <td>Term {item.term}</td>
                                            <td>{date(item.assigned_at)}</td>
                                            <td>
                                                {item.ended_at
                                                    ? date(item.ended_at)
                                                    : "—"}
                                            </td>
                                            <td>
                                                <span className={
                                                    item.active
                                                        ? "tfp-status"
                                                        : "tfp-ended"
                                                }>
                                                    {item.active
                                                        ? "Active"
                                                        : "Ended"}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {!data.appointment_history.length && (
                            <p>No academic appointments recorded.</p>
                        )}

                    </Panel>

                    <Panel
                        title="Professional teaching appointments"
                        subtitle="Assigned professional programmes and permissions."
                    >

                        {!data.professional.length && (
                            <p>No professional courses assigned.</p>
                        )}

                        {data.professional.map(item => (

                            <article
                                className="tfp-course"
                                key={item.id}
                            >
                                <h3>{item.course_name}</h3>

                                <div className="tfp-permissions">

                                    {Object.entries(
                                        item.permissions
                                    ).filter(
                                        ([, allowed]) => allowed
                                    ).map(([permission]) => (

                                        <span key={permission}>
                                            <CheckCircle2 size={14} />
                                            {permission
                                                .replace(/^can_/, "")
                                                .replaceAll("_", " ")}
                                        </span>

                                    ))}

                                </div>

                            </article>

                        ))}

                    </Panel>

                </>
            )}

            {tab === "activity" && (

                <>

                    <Panel
                        title="Teaching activity"
                        subtitle="Recorded faculty contributions."
                    >

                        <div className="tfp-metrics">

                            <Metric
                                icon={Video}
                                label="Completed academic classrooms"
                                value={stats.completed_classrooms}
                            />

                            <Metric
                                icon={MessageSquare}
                                label="Lesson discussion responses"
                                value={stats.discussion_responses}
                            />

                        </div>

                    </Panel>

                    <Panel
                        title="Academic performance workspace"
                        subtitle="Review your students' learning activities and practical results."
                    >

                        <div className="tfp-shortcuts">

                            <Link to={`${ROOT}?programme=students`}>
                                <Users size={25} />
                                <strong>My Students</strong>
                                <small>Student information and progress</small>
                                <ArrowUpRight size={17} />
                            </Link>

                            <Link to={`${ROOT}?programme=curriculum`}>
                                <BookOpen size={25} />
                                <strong>My Curriculum</strong>
                                <small>Lessons, resources and practical grades</small>
                                <ArrowUpRight size={17} />
                            </Link>

                            <Link to={`${ROOT}/live-classes`}>
                                <Video size={25} />
                                <strong>Live Classrooms</strong>
                                <small>Teaching and classroom management</small>
                                <ArrowUpRight size={17} />
                            </Link>

                        </div>

                    </Panel>

                </>
            )}

            {tab === "account" && (
                <>
                    <div className="tfp-account-centre">
                        <ProfessionalAccountSettings />
                    </div>

                    <div className="tfp-columns">

                    <Panel
                        title="Account status"
                        subtitle="Your institutional account information."
                    >

                        <Detail
                            icon={ShieldCheck}
                            label="Account role"
                            value="Academy Teacher"
                        />

                        <Detail
                            icon={Mail}
                            label="Email verification"
                            value={identity.email_verified
                                ? "Verified"
                                : "Not verified"}
                        />

                        <Detail
                            icon={CheckCircle2}
                            label="Account status"
                            value={identity.active
                                ? "Active"
                                : "Inactive"}
                        />

                        <Detail
                            icon={CalendarDays}
                            label="Member since"
                            value={date(identity.joined_at)}
                        />

                    </Panel>

                    <Panel
                        title="Institutional membership"
                        subtitle="Authorized Academy affiliations."
                    >

                        {data.memberships.map(item => (

                            <Detail
                                key={item.id}
                                icon={GraduationCap}
                                label={`Member since ${date(item.joined_at)}`}
                                value={item.organization}
                            />

                        ))}

                        {!data.memberships.length && (
                            <p>No active institutional membership recorded.</p>
                        )}

                        <Link
                            className="tfp-primary"
                            to={`${ROOT}/earnings`}
                        >
                            <Wallet size={17} />
                            Earnings and withdrawal settings
                        </Link>

                    </Panel>

                    </div>
                </>
            )}

            <footer className="tfp-footer">
                <img src="/branding/crestfirst.JPG" alt="" />
                <div>
                    <strong>First Tech Academy</strong>
                    <small>
                        Faculty Services · Education. simplified.
                    </small>
                </div>
            </footer>

        </main>
    );
}
