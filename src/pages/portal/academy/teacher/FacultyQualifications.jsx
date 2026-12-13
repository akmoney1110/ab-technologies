import { useEffect, useState } from "react";

import {
    ShieldCheck,
    GraduationCap,
    BriefcaseBusiness,
    Award,
    CheckCircle2,
    Clock3,
    RefreshCw,
    Info,
    AlertCircle,
} from "lucide-react";

import { facultyRequest } from "./facultyApi";

import "./facultyQualifications.css";

export default function FacultyQualifications({
    revision = 0,
}) {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [retry, setRetry] = useState(0);

    useEffect(() => {
        let active = true;
        const controller = new AbortController();

        setLoading(true);
        setError("");
        setData(null);

        facultyRequest("qualifications/", {
            signal: controller.signal,
        })
            .then(result => {
                if (active) setData(result);
            })
            .catch(err => {
                if (active && err.name !== "AbortError") {
                    setError(err.message);
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
            controller.abort();
        };
    }, [revision, retry]);

    return (
        <section className="fq-panel">

            <header className="fq-header">
                <div className="fq-heading-icon">
                    <ShieldCheck size={27} />
                </div>

                <div className="fq-heading">
                    <span>FACULTY CREDENTIALS</span>
                    <h2>Faculty qualifications</h2>
                    <p>
                        Your verified teaching eligibility
                        and appointment status.
                    </p>
                </div>

                <button
                    type="button"
                    className="fq-refresh"
                    disabled={loading}
                    onClick={() => setRetry(n => n + 1)}
                    aria-label="Refresh faculty qualifications"
                    title="Refresh qualifications"
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "fq-spin" : ""}
                    />
                </button>
            </header>

            {loading ? (
                <div className="fq-state">
                    Loading your faculty credentials...
                </div>
            ) : error || !data ? (
                <div className="fq-state" role="alert">
                    <AlertCircle size={25} />
                    <strong>
                        Qualifications temporarily unavailable
                    </strong>
                    <p>{error || "Unable to load credentials."}</p>

                    <button
                        type="button"
                        className="fq-retry"
                        onClick={() => setRetry(n => n + 1)}
                    >
                        Try again
                    </button>
                </div>
            ) : data.recruitment_type === "LEGACY" ? (
                <div className="fq-legacy">
                    <div className="fq-legacy-icon">
                        <ShieldCheck size={27} />
                    </div>

                    <div>
                        <h3>Existing faculty member</h3>
                        <p>
                            Your faculty account predates
                            the current recruitment assessment
                            framework. Your official teaching
                            appointments remain available.
                        </p>

                        <span className="fq-legacy-count">
                            {data.appointment_count ?? 0}
                            {" "}active teaching appointments
                        </span>
                    </div>
                </div>
            ) : (
                <>
                    <div className="fq-metrics">

                        <article>
                            <Award size={23} />
                            <span>Qualified teaching areas</span>
                            <strong>
                                {String(
                                    data.qualified_count ?? 0
                                ).padStart(2, "0")}
                            </strong>
                        </article>

                        <article>
                            <BriefcaseBusiness size={23} />
                            <span>Active appointments</span>
                            <strong>
                                {String(
                                    data.appointment_count ?? 0
                                ).padStart(2, "0")}
                            </strong>
                        </article>

                        <article>
                            <ShieldCheck size={23} />
                            <span>Faculty status</span>
                            <strong className="fq-status-value">
                                {data.faculty_status === "APPROVED"
                                    ? "Approved"
                                    : data.faculty_status}
                            </strong>
                        </article>

                    </div>

                    <div className="fq-general">
                        <div className="fq-general-icon">
                            {data.general_passed
                                ? <CheckCircle2 size={24} />
                                : <Clock3 size={24} />}
                        </div>

                        <div>
                            <h3>General Faculty Competency</h3>
                            <p>
                                Institutional teaching,
                                communication, professional
                                ethics and logical reasoning.
                            </p>
                        </div>

                        <span className={
                            data.general_passed
                                ? "fq-pill fq-passed"
                                : "fq-pill fq-pending"
                        }>
                            {data.general_passed
                                ? "Assessment passed"
                                : "Not qualified"}
                        </span>
                    </div>

                    <div className="fq-subheading">
                        <h3>Technical qualifications</h3>
                        <p>
                            Programmes and teaching areas
                            for which you have passed the
                            required assessments.
                        </p>
                    </div>

                    <div className="fq-grid">
                        {(data.qualifications || []).map(area => {
                            const Icon =
                                area.programme === "ACADEMIC"
                                    ? GraduationCap
                                    : BriefcaseBusiness;

                            return (
                                <article
                                    className="fq-qualification"
                                    key={area.id}
                                >
                                    <div className="fq-card-top">

                                        <div className="fq-area-icon">
                                            <Icon size={25} />
                                        </div>

                                        <span className="fq-programme">
                                            {area.programme === "ACADEMIC"
                                                ? "Academic programme"
                                                : "Professional programme"}
                                        </span>

                                        {area.eligible && (
                                            <CheckCircle2
                                                size={21}
                                                className="fq-check"
                                            />
                                        )}

                                    </div>

                                    <h3>{area.title}</h3>
                                    <p>{area.subtitle}</p>

                                    <div className="fq-card-footer">

                                        <span className={
                                            area.eligible
                                                ? "fq-eligible"
                                                : "fq-restricted"
                                        }>
                                            {area.eligible
                                                ? "Qualified to teach"
                                                : "Currently restricted"}
                                        </span>

                                        <span className={
                                            area.appointed
                                                ? "fq-pill fq-passed"
                                                : "fq-pill fq-pending"
                                        }>
                                            {area.appointed
                                                ? "Appointed"
                                                : area.eligible
                                                    ? "Awaiting appointment"
                                                    : "Not authorized"}
                                        </span>

                                    </div>

                                    {!area.eligible && (
                                        <p className="fq-reason">
                                            {area.reason}
                                        </p>
                                    )}

                                </article>
                            );
                        })}
                    </div>

                    {!data.qualifications?.length && (
                        <div className="fq-state">
                            No technical qualifications
                            are currently recorded.
                        </div>
                    )}

                    <div className="fq-notice">
                        <Info size={20} />

                        <div>
                            <strong>
                                Qualification and appointment
                            </strong>

                            <p>
                                A qualification establishes
                                your eligibility to teach.
                                Official teaching responsibilities,
                                student access and classroom
                                schedules become available
                                after an authorized appointment
                                by the academy administration.
                            </p>
                        </div>
                    </div>
                </>
            )}
        </section>
    );
}
