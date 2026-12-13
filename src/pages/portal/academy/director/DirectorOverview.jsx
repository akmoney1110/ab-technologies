import { useEffect, useState } from "react";

import {
    Users,
    GraduationCap,
    BookOpen,
    BriefcaseBusiness,
    CalendarDays,
    Video,
    Handshake,
    ClipboardCheck,
    RefreshCw,
    AlertCircle,
    CheckCircle2,
    ArrowUpRight,
    Landmark,
    Award,
    ShieldCheck,
} from "lucide-react";

import { Link } from "react-router-dom";
import { financeRequest } from "../finance/financeApi";

import "./director-overview.css";

const ROOT = "/portal/academy/director";

function Metric({ icon: Icon, label, value, detail }) {
    return (
        <article className="do-metric">
            <div className="do-metric-icon">
                <Icon size={21} />
            </div>

            <span>{label}</span>
            <strong>{value ?? "—"}</strong>
            <small>{detail}</small>
        </article>
    );
}

function StatusDistribution({ title, values = {} }) {
    const total = Object.values(values).reduce(
        (sum, value) => sum + Number(value),
        0
    );

    return (
        <section className="do-panel">
            <div className="do-panel-heading">
                <h3>{title}</h3>
                <span>{total} records</span>
            </div>

            {!total && (
                <p className="do-muted">
                    No records available.
                </p>
            )}

            {Object.entries(values).map(([name, value]) => (
                <div className="do-distribution" key={name}>
                    <div>
                        <span>
                            {name.replaceAll("_", " ")}
                        </span>
                        <strong>{value}</strong>
                    </div>

                    <div className="do-track">
                        <div
                            style={{
                                width: `${
                                    total ? value / total * 100 : 0
                                }%`,
                            }}
                        />
                    </div>
                </div>
            ))}
        </section>
    );
}

export default function DirectorOverview({ revision = 0 }) {

    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [refresh, setRefresh] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        setLoading(true);
        setError("");

        financeRequest("director/overview/", {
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

    }, [revision, refresh]);

    if (loading) {
        return (
            <section className="do-panel" role="status">
                Loading institutional intelligence…
            </section>
        );
    }

    if (error || !data) {
        return (
            <section className="do-panel" role="alert">
                <h3>Institutional data unavailable</h3>
                <p>{error || "No response received."}</p>

                <button
                    className="do-button"
                    onClick={() => setRefresh(v => v + 1)}
                >
                    Retry
                </button>
            </section>
        );
    }

    const {
        students,
        faculty,
        recruitment,
        timetable,
        classrooms,
        partners,
        documents,
        faculty_assessments: assessments,
        alerts,
    } = data;

    const attention = [
        [
            "Expired classrooms marked live",
            alerts.expired_live_classrooms,
        ],
        [
            "Unprepared classrooms",
            alerts.unprepared_classrooms,
        ],
        [
            "Unpublished faculty assessments",
            alerts.unpublished_faculty_assessments,
        ],
        [
            "Applications awaiting review",
            alerts.recruitment_pending,
        ],
        [
            "Qualified applicants awaiting approval",
            alerts.recruitment_qualified,
        ],
        [
            "Withdrawal requests",
            alerts.withdrawals_requested,
        ],
    ].filter(([, value]) => value > 0);

    return (
        <div className="do-overview">

            <div className="do-section-heading">
                <div>
                    <span className="do-eyebrow">
                        INSTITUTIONAL INTELLIGENCE
                    </span>

                    <h2>Academy at a glance</h2>

                    <p>
                        Updated{" "}
                        {new Date(
                            data.server_time
                        ).toLocaleString()}
                    </p>
                </div>

                <button
                    className="do-button"
                    onClick={() => setRefresh(v => v + 1)}
                >
                    <RefreshCw size={16} />
                    Refresh overview
                </button>
            </div>

            <div className="do-metrics">

                <Metric
                    icon={Users}
                    label="Registered students"
                    value={students.registered}
                    detail={`${students.active_accounts} active accounts`}
                />

                <Metric
                    icon={GraduationCap}
                    label="Faculty members"
                    value={faculty.registered}
                    detail={`${faculty.active_accounts} active accounts`}
                />

                <Metric
                    icon={BookOpen}
                    label="Academic enrollments"
                    value={students.academic_enrollments}
                    detail={`${students.academic_active_enrollments} enrolled or in progress`}
                />

                <Metric
                    icon={BriefcaseBusiness}
                    label="Professional enrollments"
                    value={students.professional_enrollments}
                    detail={`${students.professional_active_enrollments} enrolled or in progress`}
                />

                <Metric
                    icon={CalendarDays}
                    label="Upcoming classrooms"
                    value={timetable.upcoming}
                    detail={`${timetable.upcoming - timetable.unprepared} prepared`}
                />

                <Metric
                    icon={Video}
                    label="Currently live"
                    value={
                        classrooms.academic_live
                        + classrooms.professional_live
                    }
                    detail="Within scheduled classroom hours"
                />

                <Metric
                    icon={Handshake}
                    label="Referral partners"
                    value={partners.registered}
                    detail="Registered partner records"
                />

                <Metric
                    icon={ClipboardCheck}
                    label="Teaching appointments"
                    value={
                        faculty.academic_appointments
                        + faculty.professional_appointments
                    }
                    detail="Active academic and professional appointments"
                />

            </div>

            <div className="do-two-columns">

                <StatusDistribution
                    title="Academic enrollment"
                    values={students.academic_status}
                />

                <StatusDistribution
                    title="Professional enrollment"
                    values={students.professional_status}
                />

            </div>

            <div className="do-two-columns">

                <section className="do-panel">
                    <div className="do-panel-heading">
                        <h3>Administrative attention</h3>
                        <AlertCircle size={20} />
                    </div>

                    {!attention.length && (
                        <p className="do-clear">
                            <CheckCircle2 size={18} />
                            No outstanding alerts in this overview.
                        </p>
                    )}

                    {attention.map(([label, value]) => (
                        <div className="do-alert" key={label}>
                            <span>{label}</span>
                            <strong>{value}</strong>
                        </div>
                    ))}
                </section>

                <section className="do-panel">
                    <div className="do-panel-heading">
                        <h3>Institutional operations</h3>
                        <ShieldCheck size={20} />
                    </div>

                    {[
                        ["Published timetables", timetable.published],
                        ["Academic appointments", faculty.academic_appointments],
                        ["Professional appointments", faculty.professional_appointments],
                        ["Teacher applications", recruitment.total],
                        ["Published faculty assessments", assessments.published],
                        ["Active faculty questions", assessments.active_questions],
                    ].map(([label, value]) => (
                        <div className="do-record" key={label}>
                            <span>{label}</span>
                            <strong>{value}</strong>
                        </div>
                    ))}
                </section>

            </div>

            <div className="do-two-columns">

                <section className="do-panel">
                    <div className="do-panel-heading">
                        <h3>Official academic records</h3>
                        <Award size={20} />
                    </div>

                    {[
                        ["Certificates", documents.academic_certificates],
                        ["Transcripts", documents.academic_transcripts],
                        ["Institutional documents", documents.institutional_documents],
                    ].map(([label, value]) => (
                        <div className="do-record" key={label}>
                            <span>{label}</span>
                            <strong>{value}</strong>
                        </div>
                    ))}
                </section>

                <section className="do-panel">
                    <div className="do-panel-heading">
                        <h3>Financial administration</h3>
                        <Landmark size={20} />
                    </div>

                    <p className="do-muted">
                        Manage academy revenue, financial
                        allocations, teaching entitlements,
                        wallets and withdrawal approvals.
                    </p>

                    <Link
                        className="do-finance-link"
                        to={`${ROOT}/finance`}
                    >
                        Open financial centre
                        <ArrowUpRight size={17} />
                    </Link>
                </section>

            </div>

            <p className="do-footnote">
                Institutional counts include all database
                records within their respective categories.
                Enrollment counts are not unique student counts.
            </p>

        </div>
    );
}
