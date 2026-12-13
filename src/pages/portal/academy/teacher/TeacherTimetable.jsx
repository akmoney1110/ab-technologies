import { useCallback, useEffect, useState } from "react";
import {
    CalendarDays,
    Clock,
    GraduationCap,
    BookOpen,
    ClipboardCheck,
    CalendarClock,
    ShieldCheck,
    RefreshCw,
    LockKeyhole,
    ArrowRight,
    AlertCircle,
} from "lucide-react";

import { Link } from "react-router-dom";
import * as facultyApi from "./facultyApi";
import "./teacherTimetable.css";

const ROOT = "/portal/academy/teacher";

const DAYS = [
    "Monday", "Tuesday", "Wednesday",
    "Thursday", "Friday", "Saturday", "Sunday"
];

const FILTERS = [
    ["ALL", "All programmes"],
    ["ACADEMIC", "Academic Forms"],
    ["PROFESSIONAL", "Professional Courses"],
];

function formatDate(value) {
    return new Intl.DateTimeFormat("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Africa/Lagos",
    }).format(new Date(value));
}

function formatTime(value) {
    return new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Africa/Lagos",
    }).format(new Date(value));
}

function Metric({ icon: Icon, label, value, description }) {
    return (
        <article className="ftt-metric">
            <div className="ftt-metric-icon">
                <Icon size={21} />
            </div>
            <span>{label}</span>
            <strong>{value ?? "—"}</strong>
            <small>{description}</small>
        </article>
    );
}

function EmptyState({ title, description }) {
    return (
        <div className="ftt-empty">
            <CalendarDays size={36} />
            <h3>{title}</h3>
            <p>{description}</p>
        </div>
    );
}

export default function TeacherTimetable() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [filter, setFilter] = useState("ALL");
    const [view, setView] = useState("upcoming");
    const [refreshing, setRefreshing] = useState(false);

    const load = useCallback(async () => {
        setRefreshing(true);

        try {
            const request = facultyApi.facultyRequest;

            if (typeof request !== "function") {
                throw new Error(
                    "Faculty API request helper is unavailable."
                );
            }

            const response = await request("timetable/");
            const payload = response?.data ?? response;

            if (!Array.isArray(payload?.occurrences)) {
                throw new Error("Invalid timetable response.");
            }

            setData(payload);
            setError("");
        } catch (err) {
            setError(
                err?.message || "Unable to retrieve your timetable."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        load();

        const timer = window.setInterval(load, 30000);

        return () => window.clearInterval(timer);
    }, [load]);

    const summary = data?.summary || {};

    const matches = item =>
        filter === "ALL" || item.programme === filter;

    const occurrences = (data?.occurrences || [])
        .filter(matches);

    const schedules = (data?.weekly_schedule || [])
        .filter(matches);

    return (
        <div className="ftt-page">

            <section className="ftt-hero">
                <img
                    src="/branding/crestfirst.JPG"
                    alt=""
                    className="ftt-watermark"
                />

                <div className="ftt-hero-content">
                    <div className="ftt-eyebrow">
                        FIRST TECH ACADEMY / FACULTY
                    </div>

                    <h1>Teaching Timetable</h1>

                    <p>
                        Your official teaching schedule,
                        upcoming classrooms and academic
                        responsibilities in one workspace.
                    </p>

                    <div className="ftt-hero-meta">
                        <span>
                            <CalendarDays size={17} />
                            {formatDate(new Date())}
                        </span>

                        <span>
                            <Clock size={17} />
                            West Africa Time · WAT
                        </span>
                    </div>
                </div>
            </section>

            <div className="ftt-metrics">
                <Metric
                    icon={CalendarDays}
                    label="Weekly classes"
                    value={summary.weekly_classes}
                    description="Active recurring schedules"
                />

                <Metric
                    icon={CalendarClock}
                    label="Upcoming sessions"
                    value={summary.upcoming_classes}
                    description="Official scheduled occurrences"
                />

                <Metric
                    icon={ClipboardCheck}
                    label="Prepared classrooms"
                    value={summary.prepared_classes}
                    description="Ready for scheduled teaching"
                />

                <Metric
                    icon={BookOpen}
                    label="Awaiting preparation"
                    value={summary.preparation_required}
                    description="Classroom preparation required"
                />
            </div>

            <section className="ftt-policy">
                <ShieldCheck size={25} />

                <div>
                    <strong>Official institutional timetable</strong>
                    <p>
                        Teaching dates, times and assignments
                        are managed by the academy administration.
                        Teachers cannot modify official schedules.
                    </p>
                </div>
            </section>

            <section className="ftt-workspace">
                <header className="ftt-section-header">
                    <div>
                        <div className="ftt-section-label">
                            FACULTY WORKSPACE
                        </div>
                        <h2>My teaching schedule</h2>
                    </div>

                    <button
                        className="ftt-refresh"
                        onClick={load}
                        disabled={refreshing}
                    >
                        <RefreshCw
                            size={17}
                            className={
                                refreshing ? "ftt-spin" : ""
                            }
                        />
                        Refresh
                    </button>
                </header>

                <div className="ftt-tabs">
                    <button
                        className={
                            view === "upcoming" ? "active" : ""
                        }
                        onClick={() => setView("upcoming")}
                    >
                        Upcoming classrooms
                    </button>

                    <button
                        className={
                            view === "weekly" ? "active" : ""
                        }
                        onClick={() => setView("weekly")}
                    >
                        Weekly timetable
                    </button>
                </div>

                <div className="ftt-filters">
                    {FILTERS.map(([value, label]) => (
                        <button
                            key={value}
                            className={
                                filter === value ? "active" : ""
                            }
                            onClick={() => setFilter(value)}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {error && (
                    <div className="ftt-error" role="alert">
                        <AlertCircle size={20} />
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="ftt-empty">
                        Loading your official timetable...
                    </div>
                ) : !data ? null : view === "upcoming" ? (

                    occurrences.length === 0 ? (
                        <EmptyState
                            title="No upcoming classrooms"
                            description="Published teaching schedules will appear here automatically."
                        />
                    ) : (
                        <div className="ftt-occurrences">
                            {occurrences.map(item => (
                                <article
                                    key={item.id}
                                    className="ftt-class"
                                >
                                    <div className="ftt-class-top">
                                        <div className="ftt-class-icon">
                                            {item.programme === "ACADEMIC"
                                                ? <GraduationCap size={25} />
                                                : <BookOpen size={25} />}
                                        </div>

                                        <div className="ftt-class-heading">
                                            <small>
                                                {item.programme === "ACADEMIC"
                                                    ? "ACADEMIC PROGRAMME"
                                                    : "PROFESSIONAL COURSE"}
                                            </small>

                                            <h3>{item.programme_name}</h3>
                                            <p>{item.title}</p>
                                        </div>

                                        <span className={
                                            "ftt-status " +
                                            item.status.toLowerCase()
                                        }>
                                            {item.status.replaceAll("_", " ")}
                                        </span>
                                    </div>

                                    <div className="ftt-class-meta">
                                        <span>
                                            <CalendarDays size={16} />
                                            {formatDate(item.scheduled_start)}
                                        </span>

                                        <span>
                                            <Clock size={16} />
                                            {formatTime(item.scheduled_start)}
                                            {" – "}
                                            {formatTime(item.scheduled_end)}
                                            {" WAT"}
                                        </span>

                                        <span>
                                            {item.duration_minutes} minutes
                                        </span>
                                    </div>

                                    {item.administrative_note && (
                                        <p className="ftt-note">
                                            {item.administrative_note}
                                        </p>
                                    )}

                                    <div className="ftt-class-footer">
                                        <span>
                                            <LockKeyhole size={15} />
                                            Official schedule
                                        </span>

                                        <span className="ftt-prepared">
                                            {item.is_prepared
                                                ? "Classroom prepared"
                                                : "Preparation required"}
                                        </span>

                                        {item.is_prepared && (
                                            <Link
                                                to={`${ROOT}/live-classes`}
                                                className="ftt-primary"
                                            >
                                                Open classroom centre
                                                <ArrowRight size={16} />
                                            </Link>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )
                ) : (
                    schedules.length === 0 ? (
                        <EmptyState
                            title="No published weekly timetable"
                            description="Your recurring teaching assignments will appear when the administration publishes them."
                        />
                    ) : (
                        <div className="ftt-week">
                            {DAYS.map((day, index) => {
                                const items = schedules.filter(
                                    item => item.day_of_week === index
                                );

                                return (
                                    <div
                                        className="ftt-day"
                                        key={day}
                                    >
                                        <header>
                                            <h3>{day}</h3>
                                            <span>
                                                {items.length} classes
                                            </span>
                                        </header>

                                        {items.length === 0 ? (
                                            <p className="ftt-free">
                                                No scheduled teaching
                                            </p>
                                        ) : items.map(item => (
                                            <div
                                                className="ftt-week-item"
                                                key={item.id}
                                            >
                                                <strong>
                                                    {item.programme_name}
                                                </strong>
                                                <span>
                                                    {item.start_time}
                                                    {" – "}
                                                    {item.end_time} WAT
                                                </span>
                                                <small>
                                                    Effective from{" "}
                                                    {item.effective_from}
                                                    {item.effective_until
                                                        ? ` until ${item.effective_until}`
                                                        : ""}
                                                </small>
                                            </div>
                                        ))}
                                    </div>
                                );
                            })}
                        </div>
                    )
                )}
            </section>

            <footer className="ftt-footer">
                FIRST TECH ACADEMY
                <span>Education. simplified.</span>
            </footer>
        </div>
    );
}
