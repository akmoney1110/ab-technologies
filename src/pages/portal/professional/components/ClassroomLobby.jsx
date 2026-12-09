import { useState } from "react";

import {
    Video,
    CalendarDays,
    Clock,
    UserRound,
    Radio,
    RefreshCw,
    LockKeyhole,
    PlayCircle,
    ArrowUpRight,
    GraduationCap,
} from "lucide-react";

import "../styles/virtual-classroom.css";

function statusOf(item) {
    if (item.can_join) return "LIVE";

    if (item.display_status) {
        return item.display_status;
    }

    if (
        ["LIVE", "SCHEDULED"].includes(item.status) &&
        Date.parse(item.scheduled_end) <= Date.now()
    ) {
        return "EXPIRED";
    }

    return item.status || "UNKNOWN";
}

function formatDate(value) {
    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? "Date unavailable"
        : date.toLocaleDateString(undefined, {
            weekday: "short",
            day: "numeric",
            month: "long",
            year: "numeric",
        });
}

function formatTime(value) {
    const date = new Date(value);

    return Number.isNaN(date.getTime())
        ? "—"
        : date.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
        });
}

const filters = [
    ["ALL", "All classrooms"],
    ["LIVE", "Live now"],
    ["SCHEDULED", "Upcoming"],
    ["COMPLETED", "Completed"],
    ["EXPIRED", "Expired"],
    ["CANCELLED", "Cancelled"],
];

export default function ClassroomLobby({
    sessions = [],
    courseName,
    loading,
    error,
    joining,
    onRefresh,
    onSelect,
}) {
    const [filter, setFilter] = useState("ALL");

    const counts = {
        LIVE: sessions.filter(s => statusOf(s) === "LIVE").length,
        SCHEDULED: sessions.filter(
            s => statusOf(s) === "SCHEDULED"
        ).length,
        COMPLETED: sessions.filter(
            s => statusOf(s) === "COMPLETED"
        ).length,
    };

    const visible = sessions.filter(
        s => filter === "ALL" || statusOf(s) === filter
    );

    return (
        <section className="fvc-lobby">

            <header className="fvc-lobby-hero">
                <div className="fvc-hero-copy">
                    <small>
                        FIRST TECH ACADEMY · PROFESSIONAL STUDIES
                    </small>

                    <h1>Live Classroom</h1>

                    <p>
                        Learn together. Connect with your instructors.
                        Experience professional education in real time.
                    </p>

                    {courseName && (
                        <div className="fvc-course-name">
                            <GraduationCap size={17}/>
                            {courseName}
                        </div>
                    )}
                </div>

                <div className="fvc-hero-art" aria-hidden="true">
                    <div className="fvc-art-ring"/>
                    <div className="fvc-art-screen">
                        <Video size={48} strokeWidth={1.2}/>
                        <div className="fvc-art-line"/>
                        <div className="fvc-art-line short"/>
                    </div>
                    <div className="fvc-art-tile">
                        <UserRound size={24}/>
                    </div>
                </div>
            </header>

            <div className="fvc-stat-grid">
                {[
                    ["LIVE", "Live sessions", Radio],
                    ["SCHEDULED", "Upcoming classes", CalendarDays],
                    ["COMPLETED", "Completed classes", Video],
                ].map(([key, label, Icon]) => (
                    <button
                        key={key}
                        className="fvc-stat"
                        onClick={() => setFilter(key)}
                    >
                        <div className="fvc-stat-icon">
                            <Icon size={21}/>
                        </div>

                        <div>
                            <span>{label}</span>
                            <strong>
                                {loading ? "—" : counts[key]}
                            </strong>
                        </div>

                        <ArrowUpRight
                            size={16}
                            className="fvc-stat-arrow"
                        />
                    </button>
                ))}
            </div>

            <div className="fvc-schedule">

                <header className="fvc-schedule-heading">
                    <div>
                        <small>ACADEMIC SCHEDULE</small>
                        <h2>Your classrooms</h2>
                        <p>All session times are shown in your local time.</p>
                    </div>

                    <button
                        className="fvc-secondary"
                        onClick={onRefresh}
                    >
                        <RefreshCw size={16}/>
                        Refresh
                    </button>
                </header>

                <nav
                    className="fvc-filters"
                    aria-label="Classroom filters"
                >
                    {filters.map(([key, label]) => (
                        <button
                            key={key}
                            aria-pressed={filter === key}
                            onClick={() => setFilter(key)}
                        >
                            {label}
                        </button>
                    ))}
                </nav>

                {error && (
                    <div className="fvc-error" role="alert">
                        {error}
                    </div>
                )}

                {loading && (
                    <div className="fvc-empty" role="status">
                        Loading classroom schedule...
                    </div>
                )}

                {!loading && !error && !visible.length && (
                    <div className="fvc-empty">
                        <CalendarDays size={39} strokeWidth={1.3}/>
                        <h3>No classrooms in this category</h3>
                        <p>
                            Available teaching sessions will appear here.
                        </p>

                        {filter !== "ALL" && (
                            <button
                                className="fvc-secondary"
                                onClick={() => setFilter("ALL")}
                            >
                                View all classrooms
                            </button>
                        )}
                    </div>
                )}

                <div className="fvc-session-grid">
                    {visible.map(item => {
                        const status = statusOf(item);

                        return (
                            <article
                                key={item.id}
                                className="fvc-session-card"
                            >
                                <div className="fvc-card-top">
                                    <div className="fvc-session-icon">
                                        <Video size={23}/>
                                    </div>

                                    <span
                                        className="fvc-status"
                                        data-status={status}
                                    >
                                        <i/>
                                        {status === "LIVE"
                                            ? "Live now"
                                            : status === "SCHEDULED"
                                            ? "Upcoming"
                                            : status.toLowerCase()}
                                    </span>
                                </div>

                                <div className="fvc-card-title">
                                    <small>
                                        {item.course_name ||
                                            courseName ||
                                            "Professional studies"}
                                    </small>

                                    <h3>{item.title}</h3>

                                    {item.lesson_name && (
                                        <p>{item.lesson_name}</p>
                                    )}
                                </div>

                                {item.description && (
                                    <p className="fvc-description">
                                        {item.description}
                                    </p>
                                )}

                                <div className="fvc-card-meta">
                                    {item.teacher_name && (
                                        <span>
                                            <UserRound size={17}/>
                                            {item.teacher_name}
                                        </span>
                                    )}

                                    <span>
                                        <CalendarDays size={17}/>
                                        {formatDate(item.scheduled_start)}
                                    </span>

                                    <span>
                                        <Clock size={17}/>
                                        {formatTime(item.scheduled_start)}
                                        {" – "}
                                        {formatTime(item.scheduled_end)}
                                    </span>
                                </div>

                                <footer className="fvc-card-footer">
                                    {item.can_join ? (
                                        <button
                                            className="fvc-primary"
                                            disabled={joining !== null}
                                            onClick={() => onSelect(item)}
                                        >
                                            <Video size={17}/>
                                            Join classroom
                                            <ArrowUpRight size={15}/>
                                        </button>
                                    ) : item.lesson_accessible === false ? (
                                        <span className="fvc-locked">
                                            <LockKeyhole size={16}/>
                                            Required lesson not unlocked
                                        </span>
                                    ) : status === "COMPLETED" &&
                                        /^https?:\/\//i.test(
                                            item.recording_url || ""
                                        ) ? (
                                        <a
                                            className="fvc-secondary"
                                            href={item.recording_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                        >
                                            <PlayCircle size={17}/>
                                            Watch recording
                                        </a>
                                    ) : (
                                        <span className="fvc-locked">
                                            {status === "SCHEDULED"
                                                ? "Waiting for scheduled session"
                                                : status === "LIVE"
                                                ? "Joining unavailable"
                                                : "Session unavailable"}
                                        </span>
                                    )}
                                </footer>
                            </article>
                        );
                    })}
                </div>
            </div>

            <footer className="fvc-lobby-footer">
                First Tech Academy · Professional Learning
            </footer>

        </section>
    );
}
