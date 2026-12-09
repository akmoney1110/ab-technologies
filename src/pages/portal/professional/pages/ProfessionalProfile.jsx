// FTA_COMPLETE_ACCOUNT_CENTRE_V1
import ProfessionalAccountSettings from
    "./ProfessionalAccountSettings.jsx";

import useAccountPhoto from
    "../services/useAccountPhoto.js";

import { Settings2, Camera } from "lucide-react";

import { useState } from "react";
import { Link } from "react-router-dom";

import {
  UserRound,
  GraduationCap,
  ShieldCheck,
  MapPin,
  Mail,
  Phone,
  CalendarDays,
  Fingerprint,
  BookOpen,
  ArrowRight,
  LockKeyhole,
  LogOut,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  HeartHandshake,
} from "lucide-react";

import useStudentIdentity from "../services/useStudentIdentity.js";
import "../styles/profile.css";

const root = "/portal/academy/professional";

function formatDate(value) {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? null
    : date.toLocaleDateString(undefined, {
        day: "numeric",
        month: "long",
        year: "numeric",
        ...(value.length === 10 ? { timeZone: "UTC" } : {}),
      });
}

function Information({ label, value }) {
  return (
    <div className="sprofile-field">
      <span>{label}</span>
      <strong>{value || "Not provided"}</strong>
    </div>
  );
}

function Panel({ icon: Icon, title, description, children }) {
  return (
    <section className="sprofile-panel">
      <header>
        <div className="sprofile-icon">
          <Icon size={23} strokeWidth={1.6} />
        </div>

        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </header>

      <div className="sprofile-fields">
        {children}
      </div>
    </section>
  );
}

export default function ProfessionalProfile({
  data,
  security,
}) {
  const {
    identity,
    loading,
    error,
    refresh,
  } = useStudentIdentity(security?.state === "active");

  const photo = useAccountPhoto(
        security?.state === "active"
    );

    const [tab, setTab] = useState("personal");
  const [actionError, setActionError] = useState("");

  if (loading) {
    return (
      <div className="sprofile-loading" role="status">
        <RefreshCw size={28} />
        <h2>Retrieving your student profile</h2>
        <p>Connecting to your official academy records.</p>
      </div>
    );
  }

  if (!identity || error) {
    return (
      <div className="sprofile-loading" role="alert">
        <AlertCircle size={28} />
        <h2>Student identity unavailable</h2>
        <p>{error || "Your profile could not be loaded."}</p>
        <button onClick={refresh}>Try again</button>
      </div>
    );
  }

  const p = identity.personal || {};

  const initials = [
    identity.first_name,
    identity.last_name,
  ]
    .filter(Boolean)
    .map(value => value.charAt(0).toUpperCase())
    .join("") || "S";

  const name = identity.full_name || identity.email;

  const tabs = [
    ["personal", UserRound, "Personal information"],
    ["academic", GraduationCap, "Academic identity"],
    ["security", ShieldCheck, "Account overview"],
       ["settings", Settings2, "Account settings"],
  ];

  return (
    <div className="sprofile">

      <div className="sprofile-heading">
        <span>STUDENT SERVICES / MY ACCOUNT</span>
        <h1>My profile</h1>
        <p>
          Your personal identity, academic records
          and account information.
        </p>
      </div>

      <section className="sprofile-hero">

        <div className="sprofile-hero-decoration">
          <GraduationCap size={260} strokeWidth={0.45} />
        </div>

        <div className="sprofile-hero-top">
          <span>OFFICIAL STUDENT PROFILE</span>
          <span>FIRST TECH ACADEMY</span>
        </div>

        <div className="sprofile-identity">

          <div className="sprofile-avatar">
            {photo
                ? <img src={photo} alt="Student profile" />
                : initials}
            <button
                className="sprofile-photo-button"
                title="Manage profile photograph"
                aria-label="Manage profile photograph"
                onClick={() => setTab("settings")}
            >
                <Camera size={17} />
            </button>
          </div>

          <div>
            <span className="sprofile-category">
              PROFESSIONAL EDUCATION
            </span>

            <h2>{name}</h2>

            <p>{identity.email}</p>

            <div className="sprofile-status">
              <span>
                <CheckCircle2 size={14} />
                {identity.is_active
                  ? "Active account"
                  : "Inactive account"}
              </span>

              <span>
                {identity.is_email_verified
                  ? <ShieldCheck size={14} />
                  : <AlertCircle size={14} />}

                {identity.is_email_verified
                  ? "Email verified"
                  : "Email not verified"}
              </span>
            </div>
          </div>
        </div>

        <div className="sprofile-hero-meta">
          <div>
            <Fingerprint size={20} />
            <span>Student number</span>
            <strong>
              {identity.student_number || "Not yet issued"}
            </strong>
          </div>

          <div>
            <GraduationCap size={20} />
            <span>Current programme</span>
            <strong>{data?.title || "Not available"}</strong>
          </div>

          <div>
            <CalendarDays size={20} />
            <span>Member since</span>
            <strong>
              {formatDate(identity.date_joined) || "Not available"}
            </strong>
          </div>
        </div>

      </section>

      <nav
        className="sprofile-tabs"
        aria-label="Profile sections"
      >
        {tabs.map(([key, Icon, label]) => (
          <button
            key={key}
            aria-pressed={tab === key}
            onClick={() => setTab(key)}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </nav>

      {tab === "personal" && (
        <div className="sprofile-grid">

          <Panel
            icon={UserRound}
            title="Personal information"
            description="Your registered student identity."
          >
            <Information
              label="First name"
              value={identity.first_name}
            />
            <Information
              label="Last name"
              value={identity.last_name}
            />
            <Information
              label="Date of birth"
              value={formatDate(p.date_of_birth)}
            />
            <Information label="Gender" value={p.gender} />
            <Information
              label="Nationality"
              value={p.nationality}
            />
            <Information
              label="Country of residence"
              value={p.country}
            />
          </Panel>

          <Panel
            icon={Mail}
            title="Contact information"
            description="Your registered contact details."
          >
            <Information
              label="Email address"
              value={identity.email}
            />
            <Information
              label="Telephone"
              value={identity.phone}
            />
          </Panel>

          <Panel
            icon={MapPin}
            title="Residential information"
            description="Your registered residential address."
          >
            <Information
              label="Address"
              value={p.address_line}
            />
            <Information label="City" value={p.city} />
            <Information
              label="State or province"
              value={p.state_province}
            />
            <Information
              label="Postal code"
              value={p.postal_code}
            />
          </Panel>

          <Panel
            icon={HeartHandshake}
            title="Emergency contact"
            description="Your designated emergency contact."
          >
            <Information
              label="Contact name"
              value={p.emergency_name}
            />
            <Information
              label="Relationship"
              value={p.emergency_relationship}
            />
            <Information
              label="Telephone"
              value={p.emergency_phone}
            />
          </Panel>

        </div>
      )}

      {tab === "academic" && (
        <div className="sprofile-grid">

          <Panel
            icon={GraduationCap}
            title="Institutional identity"
            description="Your official academic information."
          >
            <Information
              label="Student number"
              value={identity.student_number}
            />
            <Information
              label="Identity issued"
              value={formatDate(identity.identity_issued_at)}
            />
            <Information
              label="Student category"
              value="Professional education"
            />
            <Information
              label="Institution"
              value="First Tech Academy"
            />
          </Panel>

          <Panel
            icon={BookOpen}
            title="Educational background"
            description="Information supplied during admission."
          >
            <Information
              label="Education"
              value={p.education}
            />
            <Information
              label="Technology experience"
              value={p.technology_experience}
            />
          </Panel>

          <Panel
            icon={GraduationCap}
            title="Current programme"
            description="Your current professional studies."
          >
            <Information
              label="Programme"
              value={data?.title}
            />
            <Information
              label="Department"
              value={data?.department}
            />

            <Link
              className="sprofile-link"
              to={`${root}?view=programme`}
            >
              Open learning workspace
              <ArrowRight size={16} />
            </Link>

            <Link
              className="sprofile-link"
              to={`${root}/results`}
            >
              Academic results
              <ArrowRight size={16} />
            </Link>
          </Panel>

          <Panel
            icon={Fingerprint}
            title="Academic documents"
            description="Access your eligible qualifications."
          >
            <Link
              className="sprofile-link"
              to={`${root}/graduation`}
            >
              Graduation and certification
              <ArrowRight size={16} />
            </Link>
          </Panel>

        </div>
      )}

      {tab === "security" && (
        <div className="sprofile-grid">

          <Panel
            icon={ShieldCheck}
            title="Account verification"
            description="Your account identity and verification status."
          >
            <Information
              label="Email address"
              value={identity.email}
            />
            <Information
              label="Email verification"
              value={
                identity.is_email_verified
                  ? "Verified"
                  : "Not verified"
              }
            />
            <Information
              label="Verified on"
              value={
                formatDate(identity.email_verified_at)
                || "Not yet verified"
              }
            />
            <Information
              label="Account status"
              value={
                identity.is_active
                  ? "Active"
                  : "Inactive"
              }
            />
          </Panel>

          <Panel
            icon={LockKeyhole}
            title="Workspace protection"
            description="Manage access to your current session."
          >
            <button
              className="sprofile-action"
              onClick={() => security.lock()}
            >
              <LockKeyhole size={19} />
              Lock workspace
              <ArrowRight size={16} />
            </button>

            <button
              className="sprofile-action sprofile-danger"
              onClick={async () => {
                setActionError("");

                try {
                  await security.logout();
                } catch (err) {
                  setActionError(err.message);
                }
              }}
            >
              <LogOut size={19} />
              Sign out
              <ArrowRight size={16} />
            </button>

            {actionError && (
              <p role="alert">{actionError}</p>
            )}
          </Panel>

        </div>
      )}

      {tab === "settings" && (
        <ProfessionalAccountSettings />
      )}

      <footer className="sprofile-footer">
        <ShieldCheck size={19} />
        <div>
          <strong>Protected student information</strong>
          <p>
            Your profile is retrieved from your authenticated
            academy account.
          </p>
        </div>
      </footer>

    </div>
  );
}
