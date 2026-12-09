// FTA_GRADUATION_DOCUMENT_DOWNLOADS_V1
import {request} from "../services/professionalApi.js";
import React, { useEffect, useState } from "react";
import {
  GraduationCap,
  ShieldCheck,
  BookOpen,
  ClipboardCheck,
  Award,
  FileText,
  LockKeyhole,
  Clock3,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import "../styles/graduation.css";

const number = (value) =>
  value === null || value === undefined
    ? "—"
    : Number(value).toFixed(2);

function Requirement({ icon: Icon, title, description, complete }) {
  return (
    <div className="pg-requirement">
      <div className={`pg-requirement-icon ${complete ? "complete" : ""}`}>
        <Icon size={21} />
      </div>

      <div className="pg-requirement-text">
        <strong>{title}</strong>
        <span>{description}</span>
      </div>

      {complete ? (
        <CheckCircle2 size={20} className="pg-success" />
      ) : (
        <Clock3 size={20} className="pg-muted" />
      )}
    </div>
  );
}

function ResultCard({ label, value, maximum, description }) {
  const percentage =
    value == null
      ? 0
      : Math.max(0, Math.min(100, Number(value) / maximum * 100));

  return (
    <div className="pg-result-card">
      <span>{label}</span>

      <div className="pg-result-value">
        {number(value)}
        <small> / {maximum}</small>
      </div>

      <div className="pg-progress-track">
        <div style={{ width: `${percentage}%` }} />
      </div>

      <small>{description}</small>
    </div>
  );
}

export default function ProfessionalGraduation({ loadGraduation }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [downloading, setDownloading] = useState("");
  const [documentError, setDocumentError] = useState("");

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError("");
    setData(null);

    Promise.resolve()
      .then(() => loadGraduation())
      .then((result) => {
        if (active) setData(result?.data ?? result);
      })
      .catch((err) => {
        if (active) {
          setError(
            typeof err?.message === "string"
              ? err.message
              : "Unable to retrieve your graduation record."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [loadGraduation, refresh]);

  if (loading) {
    return (
      <section className="pg-centre pg-state">
        <RefreshCw className="pg-spinner" size={28} />
        <h2>Retrieving your academic record</h2>
        <p>Please wait while your qualification is verified.</p>
      </section>
    );
  }

  if (error || !data) {
    return (
      <section className="pg-centre pg-state">
        <AlertCircle size={32} />
        <h2>Graduation record unavailable</h2>
        <p>{error || "No graduation information was returned."}</p>

        <button
          className="pg-primary"
          onClick={() => setRefresh((value) => value + 1)}
        >
          Try again
        </button>
      </section>
    );
  }

  const qualification = data.qualification;
  const result = qualification || data;

  const revoked = qualification?.status === "REVOKED";

  const awarded =
    qualification?.preview_graduation_awarded === true &&
    !revoked;

  const eligible = data.preview_graduation_eligible === true;

  async function downloadDocument(type) {
    if (!awarded || downloading) return;

    setDownloading(type);
    setDocumentError("");

    try {
      const blob = await request(
        `graduation/${qualification.reference}/documents/${type}/`,
        {responseType: "blob"}
      );

      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `FTA-preview-${type}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

    } catch (err) {
      setDocumentError(err.message || "Document download failed.");
    } finally {
      setDownloading("");
    }
  }


  const academicComplete =
    awarded || data.academic_requirements_met === true;

  const projectApproved =
    awarded || data.project_approved === true;

  const headline = revoked
    ? "Qualification revoked"
    : awarded
    ? "Your achievement, recognized."
    : eligible
    ? "Ready for graduation approval"
    : "Your journey to graduation";

  return (
    <section className="pg-centre">

      <header className="pg-hero">
        <div className="pg-hero-top">
          <div className="pg-brand">
            <div className="pg-brand-icon">
              <img
                src={`${import.meta.env.BASE_URL}branding/crestfirst.JPG`}
                alt="First Tech Academy professional crest"
                className="pg-crest"
              />
            </div>

            <div>
              <strong>FIRST TECH ACADEMY</strong>
              <span>PROFESSIONAL EDUCATION</span>
            </div>
          </div>

          <button
            className="pg-refresh"
            aria-label="Refresh graduation record"
            onClick={() => setRefresh((value) => value + 1)}
          >
            <RefreshCw size={19} />
          </button>
        </div>

        <div className="pg-hero-content">
          <span className="pg-eyebrow">
            QUALIFICATION & GRADUATION
          </span>

          <h1>{headline}</h1>

          <p>{result.programme || "Professional Programme"}</p>

          <div className="pg-status">
            {awarded ? (
              <ShieldCheck size={19} />
            ) : (
              <Clock3 size={19} />
            )}

            {revoked
              ? "Qualification is no longer active"
              : awarded
              ? "Preview qualification verified"
              : eligible
              ? "Awaiting authorized approval"
              : "Academic journey in progress"}
          </div>
        </div>

        <div className="pg-watermark">
          <GraduationCap size={250} strokeWidth={0.7} />
        </div>
      </header>

      <div className="pg-preview-notice">
        <ShieldCheck size={20} />
        <div>
          <strong>Academic preview environment</strong>
          <span>
            Official graduation and academic document issuance
            are not enabled in this environment.
          </span>
        </div>
      </div>

      <div className="pg-results-grid">
        <ResultCard
          label="Continuous Assessment"
          value={result.ca_marks}
          maximum={40}
          description="Programme assessment contribution"
        />

        <ResultCard
          label="Final Examination"
          value={result.final_marks}
          maximum={60}
          description="Final examination contribution"
        />

        <ResultCard
          label="Overall Academic Result"
          value={result.overall_score}
          maximum={100}
          description="Academic qualification score"
        />

        <ResultCard
          label="Mandatory Final Project"
          value={result.project_score}
          maximum={100}
          description={
            projectApproved ? "Project approved" : "Project evaluation"
          }
        />
      </div>

      <div className="pg-main-grid">
        <article className="pg-panel">
          <div className="pg-panel-heading">
            <span>ACADEMIC PROGRESSION</span>
            <h2>Graduation requirements</h2>
            <p>
              Complete every required academic and practical milestone.
            </p>
          </div>

          <Requirement
            icon={BookOpen}
            title="Curriculum completion"
            description={
              awarded
                ? "Verified at qualification issuance"
                : `${data.completed_lessons ?? 0} of ${data.required_lessons ?? 0} lessons completed`
            }
            complete={
              awarded ||
              (
                Number(data.required_lessons) > 0 &&
                data.completed_lessons === data.required_lessons
              )
            }
          />

          <Requirement
            icon={ClipboardCheck}
            title="Professional modules"
            description={
              awarded
                ? "All required modules verified"
                : `${data.completed_modules ?? 0} of ${data.required_modules ?? 0} modules completed`
            }
            complete={
              awarded ||
              (
                Number(data.required_modules) > 0 &&
                data.completed_modules === data.required_modules
              )
            }
          />

          <Requirement
            icon={BookOpen}
            title="Academic qualification"
            description={
              academicComplete
                ? "Independent academic verification completed"
                : "Complete the academic examination requirements"
            }
            complete={academicComplete}
          />

          <Requirement
            icon={ClipboardCheck}
            title="Mandatory final project"
            description={
              projectApproved
                ? `Approved · Revision ${result.project_revision ?? 1}`
                : (data.project_status || "Not started").replaceAll("_", " ")
            }
            complete={projectApproved}
          />

          <Requirement
            icon={ShieldCheck}
            title="Graduation authorization"
            description={
              revoked
                ? "Qualification revoked"
                : awarded
                ? "Preview authorization completed"
                : eligible
                ? "Awaiting authorized officer"
                : "Complete all graduation requirements"
            }
            complete={awarded}
          />
        </article>

        <article className="pg-panel">
          <div className="pg-panel-heading">
            <span>ACADEMIC DOCUMENTS</span>
            <h2>Your qualifications</h2>
            {documentError && (
              <p role="alert" style={{color: "#a83232"}}>
                {documentError}
              </p>
            )}
            <p>
              Official documents become available after authorized
              official graduation.
            </p>
          </div>

          <div className="pg-document">
            <div className="pg-document-icon">
              <Award size={34} />
            </div>

            <h3>Professional Certificate</h3>
            <p>Formal recognition of your professional qualification.</p>

            <button
              disabled={!awarded || Boolean(downloading)}
              className={awarded ? "pg-primary" : "pg-document-button"}
              onClick={() => downloadDocument("certificate")}
            >
              {awarded ? <FileText size={16}/> : <LockKeyhole size={16}/>}
              {downloading === "certificate"
                ? "Preparing PDF..."
                : awarded
                  ? "Download preview"
                  : "Not available"}
            </button>
          </div>

          <div className="pg-document">
            <div className="pg-document-icon">
              <FileText size={34} />
            </div>

            <h3>Academic Transcript</h3>
            <p>
              Detailed academic results, assessments and final project.
            </p>

            <button
              disabled={!awarded || Boolean(downloading)}
              className={awarded ? "pg-primary" : "pg-document-button"}
              onClick={() => downloadDocument("transcript")}
            >
              {awarded ? <FileText size={16}/> : <LockKeyhole size={16}/>}
              {downloading === "transcript"
                ? "Preparing PDF..."
                : awarded
                  ? "Download preview"
                  : "Not available"}
            </button>
          </div>
        </article>
      </div>

      {qualification && (
        <article className="pg-panel pg-record">
          <div className="pg-panel-heading">
            <span>QUALIFICATION RECORD</span>
            <h2>Graduation details</h2>
          </div>

          <dl>
            <dt>Recipient</dt>
            <dd>{qualification.recipient_name}</dd>

            <dt>Programme</dt>
            <dd>{qualification.programme}</dd>

            <dt>Qualification reference</dt>
            <dd>{qualification.reference}</dd>

            <dt>Environment</dt>
            <dd>{qualification.environment}</dd>

            <dt>Record status</dt>
            <dd>{qualification.status}</dd>

            <dt>Graduation date</dt>
            <dd>
              {qualification.graduated_at
                ? new Date(qualification.graduated_at)
                    .toLocaleDateString()
                : "—"}
            </dd>
          </dl>
        </article>
      )}

      {!qualification && data.reasons?.length > 0 && (
        <article className="pg-panel pg-outstanding">
          <h2>Outstanding requirements</h2>

          {data.reasons.map((reason, index) => (
            <div key={index}>
              <Clock3 size={17} />
              <span>{reason}</span>
            </div>
          ))}
        </article>
      )}

      <footer className="pg-footer">
        FIRST TECH ACADEMY
        <span>Professional Education & Academic Records</span>
      </footer>
    </section>
  );
}
