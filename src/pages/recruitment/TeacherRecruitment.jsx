import FacultyAssessments from "./FacultyAssessments";
import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight, ArrowLeft, GraduationCap,
  Code2, Cpu, Network, ShieldCheck,
  CheckCircle2, UploadCloud, FileText,
  UserRound, BookOpen, BriefcaseBusiness,
  LockKeyhole, Globe2, Mail, Menu, X,
  ChevronRight, Clock3, Eye, EyeOff
} from "lucide-react";

import {
  API_BASE_URL,
  ACADEMY_PUBLIC_URL
} from "../../config/site.js";

import "./recruitment.css";
import RecruitmentCurriculum from "./RecruitmentCurriculum";

// FTA_RECRUITMENT_CURRICULUM_V2

const CREST = "/branding/crestfirst.JPG";

const API =
  (API_BASE_URL || "").replace(/\/$/, "") +
  "/api/learning/recruitment/";

const STAGES = [
  { title: "Personal information", icon: UserRound },
  { title: "Account security", icon: LockKeyhole },
  { title: "Curriculum & teaching preferences", icon: BookOpen },
  { title: "Professional background", icon: BriefcaseBusiness },
  { title: "Supporting documents", icon: FileText },
  { title: "Review application", icon: ShieldCheck }
];

const INITIAL = {
  first_name: "",
  last_name: "",
  phone: "",
  country: "",
  email: "",
  password: "",
  division: "FORMS",
  teaching_preferences: [],
  expertise: "",
  qualifications: "",
  experience: "",
  consent: false
};

const DISCIPLINES = [
  {
    icon: Code2,
    number: "01",
    title: "Software Development",
    description:
      "Programming, software engineering, web development and modern digital technologies."
  },
  {
    icon: Cpu,
    number: "02",
    title: "Computer Hardware",
    description:
      "Computer architecture, assembly, diagnostics, maintenance and technical support."
  },
  {
    icon: Network,
    number: "03",
    title: "Networking & Infrastructure",
    description:
      "Network engineering, connectivity, infrastructure and information security."
  }
];

async function request(path, body) {
  const multipart = body instanceof FormData;

  const response = await fetch(API + path + "/", {
    method: "POST",
    cache: "no-store",
    headers: multipart
      ? {}
      : { "Content-Type": "application/json" },
    body: multipart ? body : JSON.stringify(body)
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : Object.entries(data)
            .map(([key, value]) => `${key}: ${value}`)
            .join("; ") || "Unable to complete your request."
    );
  }

  return data;
}

function Crest({ className = "" }) {
  return (
    <img
      className={className}
      src={CREST}
      alt="First Tech Academy crest"
    />
  );
}

function Watermark() {
  return (
    <div className="fr-watermark" aria-hidden="true">
      <img src={CREST} alt="" />
    </div>
  );
}

function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fr-header">
      <div className="fr-header-inner">
        <Link className="fr-brand" to="/teacher">
          <Crest />
          <span>
            <strong>First Tech Academy</strong>
            <small>OFFICE OF FACULTY AFFAIRS</small>
          </span>
        </Link>

        <button
          className="fr-mobile-menu"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X /> : <Menu />}
        </button>

        <nav className={`fr-navigation ${open ? "is-open" : ""}`}>
          <Link to="/teacher" onClick={() => setOpen(false)}>
            Faculty recruitment
          </Link>

          <Link
            to="/teacher/application"
            onClick={() => setOpen(false)}
          >
            Track application
          </Link>

          <Link className="fr-nav-login" to="/teacher/login">
            Faculty sign in <ArrowRight size={16} />
          </Link>
        </nav>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="fr-footer">
      <div className="fr-footer-inner">
        <div className="fr-brand">
          <Crest />
          <span>
            <strong>First Tech Academy</strong>
            <small>Education. simplified.</small>
          </span>
        </div>

        <div className="fr-footer-links">
          <a href={ACADEMY_PUBLIC_URL}>Academy website</a>
          <Link to="/teacher/application">Application tracking</Link>
          <Link to="/teacher/login">Faculty access</Link>
        </div>

        <small>
          © {new Date().getFullYear()} First Tech Academy.
          All rights reserved.
        </small>
      </div>
    </footer>
  );
}

function Landing() {
  return (
    <>
      <section className="fr-hero">
        <Watermark />

        <div className="fr-hero-inner">
          <div className="fr-hero-copy">
            <div className="fr-eyebrow">
              <span /> FACULTY RECRUITMENT & APPOINTMENTS
            </div>

            <h1>
              Your expertise.
              <br />
              <em>Their future.</em>
            </h1>

            <p>
              Join a community of technology educators committed
              to transforming knowledge into practical skills
              and preparing the next generation of technology
              professionals.
            </p>

            <div className="fr-actions">
              <Link className="fr-btn fr-btn-gold" to="/teacher/register">
                Begin your application <ArrowRight size={19} />
              </Link>

              <Link className="fr-btn fr-btn-outline" to="/teacher/application">
                Track application
              </Link>
            </div>

            <div className="fr-hero-note">
              <ShieldCheck size={17} />
              Free application · Qualification-based recruitment
            </div>
          </div>

          <div className="fr-hero-emblem">
            <div className="fr-emblem-ring">
              <Crest />
            </div>
            <span>KNOWLEDGE · EXCELLENCE · IMPACT</span>
            <div className="fr-emblem-line" />
            <p>Education. simplified.</p>
          </div>
        </div>
      </section>

      <div className="fr-trust-strip">
        <div><GraduationCap /> Structured academic programmes</div>
        <div><Globe2 /> Digital learning environment</div>
        <div><ShieldCheck /> Professional faculty standards</div>
      </div>

      <section className="fr-section">
        <div className="fr-section-heading">
          <span className="fr-kicker">AREAS OF EXPERTISE</span>
          <h2>Teach what you do best.</h2>
          <p>
            Bring your technical knowledge and professional
            experience into a structured learning environment.
          </p>
        </div>

        <div className="fr-discipline-grid">
          {DISCIPLINES.map(({ icon: Icon, number, title, description }) => (
            <article className="fr-discipline-card" key={title}>
              <div className="fr-card-top">
                <span className="fr-icon-tile"><Icon size={26} /></span>
                <span className="fr-card-number">{number}</span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
              <Link to="/teacher/register">
                Apply to teach <ArrowRight size={16} />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="fr-division-section">
        <div className="fr-section">
          <div className="fr-section-heading">
            <span className="fr-kicker">OUR ACADEMIC DIVISIONS</span>
            <h2>Two pathways. One purpose.</h2>
          </div>

          <div className="fr-division-grid">
            <article>
              <GraduationCap size={32} />
              <small>STRUCTURED ACADEMIC EDUCATION</small>
              <h3>Forms 1–6</h3>
              <p>
                Guide students from foundational computer
                literacy to specialized technical education
                through structured academic programmes.
              </p>
            </article>

            <article>
              <BriefcaseBusiness size={32} />
              <small>CAREER-FOCUSED EDUCATION</small>
              <h3>Professional Courses</h3>
              <p>
                Deliver specialized, industry-focused instruction
                that helps learners develop relevant professional
                and technical capabilities.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="fr-section">
        <div className="fr-section-heading">
          <span className="fr-kicker">THE RECRUITMENT PROCESS</span>
          <h2>Your journey to our faculty.</h2>
        </div>

        <div className="fr-process-grid">
          {[
            ["01", "Application", "Provide your information and professional credentials."],
            ["02", "Verification", "Verify your email and complete your application."],
            ["03", "Assessment", "Your qualifications and experience are reviewed."],
            ["04", "Appointment", "Approved applicants receive faculty access."]
          ].map(([number, title, text]) => (
            <article key={number}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="fr-final-cta">
        <Watermark />
        <GraduationCap size={40} />
        <h2>Make your knowledge matter.</h2>
        <p>Take the first step towards joining our faculty.</p>
        <Link className="fr-btn fr-btn-gold" to="/teacher/register">
          Start your application <ArrowRight size={18} />
        </Link>
      </section>
    </>
  );
}

function Field({ label, children, hint }) {
  return (
    <label className="fr-field">
      <span>{label}</span>
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

function PasswordField({ value, onChange, registration = false }) {
  const [visible, setVisible] = useState(false);

  return (
    <Field
      label="Password"
      hint={registration ? "Use at least 12 characters." : undefined}
    >
      <div className="fr-password">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={registration ? "new-password" : "current-password"}
          minLength={registration ? 12 : undefined}
          maxLength={128}
          required
        />

        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible(!visible)}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </Field>
  );
}

function PageIntro({ title, subtitle }) {
  return (
    <section className="fr-page-intro">
      <Watermark />
      <div>
        <div className="fr-breadcrumb">
          <Link to="/teacher">Faculty recruitment</Link>
          <ChevronRight size={14} />
          <span>{title}</span>
        </div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
    </section>
  );
}

function Application({ onRegistered }) {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState(INITIAL);
  const [cv, setCv] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function change(name, value) {
    setValues(previous => ({
      ...previous,
      [name]: value,
      ...(name === "division" ? {
        teaching_preferences: previous.teaching_preferences.filter(
          item =>
            value === "BOTH" ||
            (value === "FORMS" && item.programme === "ACADEMIC") ||
            (value === "PROFESSIONAL" && item.programme === "PROFESSIONAL")
        )
      } : {})
    }));
    setError("");
  }

  function move(next) {
    setError("");
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submit(event) {
    event.preventDefault();

    if (busy) return;

    const preferences = values.teaching_preferences;

    const academic = preferences.some(
      item => item.programme === "ACADEMIC"
    );

    const professional = preferences.some(
      item => item.programme === "PROFESSIONAL"
    );

    const validPreferences =
      (values.division === "FORMS" && academic) ||
      (values.division === "PROFESSIONAL" && professional) ||
      (values.division === "BOTH" && academic && professional);

    if ((step === 2 || step === STAGES.length - 1) &&
        !validPreferences) {
      setError(
        "Select at least one preferred teaching area from each chosen division."
      );
      return;
    }

    if (step < STAGES.length - 1) {
      if (step === 4 && !cv) {
        setError("Please upload your CV.");
        return;
      }

      move(step + 1);
      return;
    }

    if (!cv || !values.consent) {
      setError("Complete your supporting documents and declaration.");
      return;
    }

    setBusy(true);
    setError("");

    try {
      const data = new FormData();

      Object.entries(values).forEach(([key, value]) => {
        data.append(
          key,
          key === "teaching_preferences"
            ? JSON.stringify(value)
            : String(value)
        );
      });

      data.append("cv", cv);

      const result = await request("register", data);

      onRegistered({
        result,
        email: values.email,
        password: values.password
      });

      setValues(INITIAL);
      setCv(null);

    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  function textInput(name, label, options = {}) {
    return (
      <Field label={label}>
        <input
          {...options}
          value={values[name]}
          onChange={e => change(name, e.target.value)}
          required
        />
      </Field>
    );
  }

  function textArea(name, label, placeholder) {
    return (
      <Field label={label} hint="Maximum 4,000 characters.">
        <textarea
          rows={5}
          maxLength={4000}
          placeholder={placeholder}
          value={values[name]}
          onChange={e => change(name, e.target.value)}
          required
        />
      </Field>
    );
  }

  const CurrentIcon = STAGES[step].icon;

  return (
    <>
      <PageIntro
        title="Faculty application"
        subtitle="Begin your journey with First Tech Academy."
      />

      <div className="fr-application-layout">
        <aside className="fr-sidebar">
          <div className="fr-sidebar-title">
            <small>YOUR APPLICATION</small>
            <h3>Application progress</h3>
          </div>

          <div className="fr-progress-track">
            <span style={{ width: `${((step + 1) / 6) * 100}%` }} />
          </div>

          <p className="fr-progress-label">
            Stage {step + 1} of 6
          </p>

          <div className="fr-stage-list">
            {STAGES.map(({ title, icon: Icon }, index) => (
              <button
                type="button"
                key={title}
                disabled={index > step || busy}
                onClick={() => move(index)}
                className={[
                  "fr-stage",
                  index === step ? "is-active" : "",
                  index < step ? "is-complete" : ""
                ].join(" ")}
                aria-current={index === step ? "step" : undefined}
              >
                <span className="fr-stage-icon">
                  {index < step
                    ? <CheckCircle2 size={19} />
                    : <Icon size={19} />}
                </span>

                <span>
                  <small>STAGE 0{index + 1}</small>
                  <strong>{title}</strong>
                </span>
              </button>
            ))}
          </div>

          <div className="fr-security-note">
            <ShieldCheck size={25} />
            <strong>Confidential application</strong>
            <p>
              Your information is collected for faculty
              recruitment and application review.
            </p>
          </div>
        </aside>

        <section className="fr-form-panel">
          <Watermark />

          <div className="fr-form-content">
            <div className="fr-form-heading">
              <span className="fr-icon-tile">
                <CurrentIcon size={25} />
              </span>
              <small>STAGE 0{step + 1} / 06</small>
              <h2>{STAGES[step].title}</h2>
              <p>
                All fields are required unless otherwise stated.
              </p>
            </div>

            {error && (
              <div className="fr-alert" role="alert">{error}</div>
            )}

            <form className="fr-form" onSubmit={submit}>
              {step === 0 && (
                <div className="fr-field-grid">
                  {textInput("first_name", "First name", {
                    maxLength: 100,
                    autoComplete: "given-name"
                  })}

                  {textInput("last_name", "Last name", {
                    maxLength: 100,
                    autoComplete: "family-name"
                  })}

                  {textInput("phone", "Phone number", {
                    type: "tel",
                    maxLength: 30,
                    autoComplete: "tel",
                    placeholder: "+234"
                  })}

                  {textInput("country", "Country of residence", {
                    maxLength: 100,
                    autoComplete: "country-name"
                  })}
                </div>
              )}

              {step === 1 && (
                <>
                  {textInput("email", "Email address", {
                    type: "email",
                    autoComplete: "email"
                  })}

                  <PasswordField
                    registration
                    value={values.password}
                    onChange={e => change("password", e.target.value)}
                  />

                  <div className="fr-info">
                    <Mail size={21} />
                    <p>
                      Use an email address you can access.
                      Email verification is required before
                      your application can be reviewed.
                    </p>
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <Field label="Preferred teaching division">
                    <select
                      value={values.division}
                      onChange={e => change("division", e.target.value)}
                    >
                      <option value="FORMS">Forms 1–6</option>
                      <option value="PROFESSIONAL">Professional Courses</option>
                      <option value="BOTH">Both divisions</option>
                    </select>
                  </Field>

                  <RecruitmentCurriculum
                    division={values.division}
                    selected={values.teaching_preferences}
                    onChange={items => change("teaching_preferences", items)}
                  />

                  {textArea(
                    "expertise",
                    "Technical expertise",
                    "Describe your technical specializations, skills and subjects you can teach."
                  )}
                </>
              )}

              {step === 3 && (
                <>
                  {textArea(
                    "qualifications",
                    "Academic qualifications and certifications",
                    "List your degrees, diplomas and relevant professional certifications."
                  )}

                  {textArea(
                    "experience",
                    "Teaching and industry experience",
                    "Describe your relevant employment, projects and teaching experience."
                  )}
                </>
              )}

              {step === 4 && (
                <div className="fr-upload">
                  <UploadCloud size={42} />

                  <h3>Upload your curriculum vitae</h3>

                  <p>PDF document · Maximum file size 5 MB</p>

                  <input
                    id="faculty-cv"
                    type="file"
                    accept=".pdf,application/pdf"
                    onChange={e => {
                      const file = e.target.files?.[0];

                      if (!file) return;

                      if (
                        !file.name.toLowerCase().endsWith(".pdf") ||
                        file.size > 5 * 1024 * 1024 ||
                        file.size === 0
                      ) {
                        setError("Choose a valid PDF no larger than 5 MB.");
                        setCv(null);
                        e.target.value = "";
                        return;
                      }

                      setCv(file);
                      setError("");
                    }}
                  />

                  {cv && (
                    <div className="fr-file-selected">
                      <CheckCircle2 size={20} />
                      <span>{cv.name}</span>
                    </div>
                  )}
                </div>
              )}

              {step === 5 && (
                <>
                  <div className="fr-review">
                    {[
                      ["Full name", `${values.first_name} ${values.last_name}`],
                      ["Email", values.email],
                      ["Phone", values.phone],
                      ["Country", values.country],
                      ["Teaching division", {
                        FORMS: "Forms 1–6",
                        PROFESSIONAL: "Professional Courses",
                        BOTH: "Both divisions"
                      }[values.division]],
                      [
                        "Preferred teaching areas",
                        values.teaching_preferences
                          .map(item => item.label)
                          .join("\n")
                      ],
                      ["Technical expertise", values.expertise],
                      ["Qualifications", values.qualifications],
                      ["Experience", values.experience],
                      ["Curriculum vitae", cv?.name || "Not uploaded"]
                    ].map(([label, value]) => (
                      <div key={label}>
                        <small>{label}</small>
                        <strong>{value}</strong>
                      </div>
                    ))}
                  </div>

                  <label className="fr-consent">
                    <input
                      type="checkbox"
                      checked={values.consent}
                      onChange={e => change("consent", e.target.checked)}
                      required
                    />
                    <span>
                      I confirm that the information provided is
                      accurate and consent to its use for faculty
                      recruitment.
                    </span>
                  </label>
                </>
              )}

              <div className="fr-form-actions">
                {step > 0 ? (
                  <button
                    className="fr-btn fr-btn-secondary"
                    type="button"
                    disabled={busy}
                    onClick={() => move(step - 1)}
                  >
                    <ArrowLeft size={18} /> Previous
                  </button>
                ) : (
                  <Link className="fr-btn fr-btn-secondary" to="/teacher">
                    <ArrowLeft size={18} /> Back
                  </Link>
                )}

                <button
                  className="fr-btn fr-btn-primary"
                  type="submit"
                  disabled={busy}
                >
                  {busy
                    ? "Submitting..."
                    : step === 5
                      ? "Submit application"
                      : "Continue"}
                  <ArrowRight size={18} />
                </button>
              </div>
            </form>
          </div>
        </section>
      </div>
    </>
  );
}

function Tracking({ initial }) {
  const [email, setEmail] = useState(initial?.email || "");
  const [password, setPassword] = useState(initial?.password || "");
  const [result, setResult] = useState(initial?.result || null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function track(action) {
    if (busy) return;

    if (!email || !password) {
      setError("Enter your application email and password.");
      return;
    }

    if (action === "verify" && !/^\d{6}$/.test(code)) {
      setError("Enter your six-digit verification code.");
      return;
    }

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const data = await request("track", {
        email,
        password,
        action,
        ...(action === "verify" ? { code } : {})
      });

      setResult(previous => ({ ...previous, ...data }));

      if (action === "send") {
        setMessage("Verification code requested. Check your email.");
      }

      if (action === "verify") {
        setCode("");
        setMessage(
          data.verified
            ? "Email verified. Your application is now ready for review."
            : "Email verification request completed."
        );
      }

    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageIntro
        title="Application tracking"
        subtitle="Stay informed about your faculty application."
      />

      <div className="fr-tracking-layout">
        <section className="fr-form-panel">
          <Watermark />

          <div className="fr-form-content">
            <div className="fr-form-heading">
              <Crest className="fr-tracking-crest" />
              <small>FACULTY RECRUITMENT SERVICES</small>
              <h2>Access your application</h2>
              <p>Sign in using your application credentials.</p>
            </div>

            {error && <div className="fr-alert" role="alert">{error}</div>}
            {message && <div className="fr-info" role="status">{message}</div>}

            <form
              className="fr-form"
              onSubmit={e => {
                e.preventDefault();
                track("status");
              }}
            >
              <Field label="Email address">
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={e => {
                    setEmail(e.target.value);
                    setResult(null);
                    setCode("");
                  }}
                  required
                />
              </Field>

              <PasswordField
                value={password}
                onChange={e => {
                  setPassword(e.target.value);
                  setResult(null);
                  setCode("");
                }}
              />

              <button
                className="fr-btn fr-btn-primary"
                disabled={busy}
              >
                {busy ? "Please wait..." : "Check application"}
                <ArrowRight size={18} />
              </button>
            </form>

            {result && (
              <div className="fr-result">
                <small>APPLICATION REFERENCE</small>
                <h3>{result.reference}</h3>

                <div className="fr-status">
                  <Clock3 size={17} />
                  {result.status_label ||
                    String(result.status || "Submitted").replace(/_/g, " ")}
                </div>

                {result.status === "PENDING" && result.verified ? (
                  <section className="frc-completion">
                    <CheckCircle2 size={44} />

                    <small className="fr-kicker">
                      OFFICE OF FACULTY AFFAIRS
                    </small>

                    <h3>Application successfully submitted.</h3>

                    <p>
                      Thank you for your interest in joining
                      the First Tech Academy faculty.
                    </p>

                    <p>
                      Your application is currently
                      <strong> under administrative review.</strong>
                    </p>

                    <p>
                      Our recruitment team will evaluate your
                      qualifications, professional experience
                      and preferred teaching areas.
                    </p>

                    <strong>What happens next?</strong>

                    <ol>
                      <li>Administrative application screening.</li>
                      <li>Assessment examination invitation, if shortlisted.</li>
                      <li>Faculty assessment and final recruitment review.</li>
                      <li>Official faculty appointment, if successful.</li>
                    </ol>

                    <div className="fr-info">
                      <Mail size={23} />

                      <p>
                        If approved for the assessment stage,
                        you will receive an email notification
                        containing your examination instructions.
                        Please monitor your registered email address.
                      </p>
                    </div>

                    <Link
                      className="fr-btn fr-btn-secondary"
                      to="/teacher"
                    >
                      Return to faculty recruitment
                    </Link>
                  </section>
                ) : (
                  result.message && <p>{result.message}</p>
                )}

                {!!result.teaching_preferences?.length && (
                  <div className="frc-selection">
                    <strong>Submitted teaching preferences</strong>

                    {result.teaching_preferences.map((item, index) => (
                      <div className="frc-selected" key={index}>
                        <CheckCircle2 size={16} />
                        <span>
                          {item.label ||
                            item.course_title ||
                            `${item.level_name} — Term ${item.term_number}`}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {result.decision && <p>{result.decision}</p>}

                {result.interview_at && (
                  <p>
                    Interview: {new Date(result.interview_at).toLocaleString()}
                  </p>
                )}

                {!result.verified && (
                  <div className="fr-verification">
                    <Mail size={26} />
                    <h3>Verify your email address</h3>
                    <p>
                      Complete verification before your application
                      can proceed to review.
                    </p>

                    <button
                      className="fr-btn fr-btn-secondary"
                      disabled={busy}
                      onClick={() => track("send")}
                    >
                      Send verification code
                    </button>

                    <Field label="Six-digit verification code">
                      <input
                        className="fr-otp"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={6}
                        value={code}
                        onChange={e =>
                          setCode(e.target.value.replace(/\D/g, ""))
                        }
                      />
                    </Field>

                    <button
                      className="fr-btn fr-btn-primary"
                      disabled={busy || code.length !== 6}
                      onClick={() => track("verify")}
                    >
                      Verify email <ShieldCheck size={18} />
                    </button>
                  </div>
                )}

                {result.assessment_access && (
                  <FacultyAssessments key={result.reference} request={request} email={email} password={password} />
                )}

                {result.status === "APPROVED" && (
                  <Link className="fr-btn fr-btn-primary" to="/teacher/login">
                    Access faculty workspace <ArrowRight size={18} />
                  </Link>
                )}
              </div>
            )}

            <p className="fr-register-prompt">
              Not yet applied?{" "}
              <Link to="/teacher/register">Begin your application</Link>
            </p>
          </div>
        </section>
      </div>
    </>
  );
}

export default function TeacherRecruitment() {
  const location = useLocation();
  const [registered, setRegistered] = useState(null);

  const path = location.pathname.replace(/\/+$/, "");

  return (
    <main className="fr-portal">
      <Header />

      {path === "/teacher/register" ? (
        registered
          ? <Tracking initial={registered} />
          : <Application onRegistered={setRegistered} />
      ) : path === "/teacher/application" ? (
        <Tracking initial={registered} />
      ) : (
        <Landing />
      )}

      <Footer />
    </main>
  );
}
