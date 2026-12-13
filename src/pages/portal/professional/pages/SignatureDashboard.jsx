import DashboardAnnouncements from "../../academy/director/DashboardAnnouncements";
// FTA_COURSE_ENROLLMENT_V1\n// FTA_HEADER_SEARCH_V1
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  GraduationCap,
  Layers,
  Video,
  Award,
  Compass,
  Search,
  Clock,
  CodeXml,
  Cpu,
  Network,
  CheckCircle2,
  ChartNoAxesColumn,
  ClipboardCheck,
  FolderKanban,
  Globe,
  RefreshCw,
  LockKeyhole,
} from "lucide-react";

import { request } from "../services/professionalApi.js";
import "../styles/signature.css";

const root = "/portal/academy/professional";

function CourseIcon({ department, size = 42 }) {
  const value = (department || "").toLowerCase();

  const Icon = value.includes("network")
    ? Network
    : value.includes("hardware")
      ? Cpu
      : value.includes("software")
        ? CodeXml
        : GraduationCap;

  return <Icon size={size} strokeWidth={1.3} />;
}

function CourseCard({ course }) {
  return (
    <article className="sig-course">
      <div className="sig-course-cover">
        <CourseIcon department={course.department} />

        {course.thumbnail && (
          <img
            src={course.thumbnail}
            alt=""
            loading="lazy"
            onError={e => {
              e.currentTarget.hidden = true;
            }}
          />
        )}

        <span className="sig-course-label">
          {course.current
            ? "Current programme"
            : "Professional programme"}
        </span>
      </div>

      <div className="sig-course-body">
        <small className="sig-kicker">
          {course.department}
        </small>

        <h3>{course.title}</h3>

        <p>
          {course.description ||
            "Explore this professional technology programme."}
        </p>

        <div className="sig-course-meta">
          <span>
            <Layers size={14} />
            {course.difficulty || "Professional"}
          </span>

          {course.duration_hours > 0 && (
            <span>
              <Clock size={14} />
              {course.duration_hours} hours
            </span>
          )}
        </div>

        {course.current ? (
          <Link
            className="sig-button sig-navy"
            to={`${root}?view=programme`}
          >
            Open programme
            <ArrowRight size={16} />
          </Link>
        ) : (
          <details className="sig-course-details">
            <summary>
              Programme information
              <ArrowUpRight size={16} />
            </summary>

            <p>
              {course.description ||
                "Detailed programme information is being prepared."}
            </p>

            <small>
              {course.status === "DRAFT"
                ? "Programme under development. Not open for admission."
                : "Separate admission and enrollment required."}
            </small>
          </details>
          
        )}

        {!course.current && (
          <Link
            className="sig-course-enroll"
            to={`/academy/enroll?division=PROFESSIONAL&course_id=${encodeURIComponent(course.id)}`}
          >
            <span>Enrol now</span>
            <ArrowRight size={17} />
          </Link>
        )}

      </div>
    </article>
  );
}

export default function SignatureDashboard({
  data,
  next,
  all = [],
  view = "overview",
}) {
  const location = useLocation();
  const [discovery, setDiscovery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [query, setQuery] = useState(
    () => new URLSearchParams(window.location.search)
        .get("q") || ""
  );

  useEffect(() => {
    function syncSearch() {
      setQuery(
        new URLSearchParams(window.location.search)
          .get("q") || ""
      );
    }

    syncSearch();

    

    }, [location.search]);
  const [department, setDepartment] = useState("All");

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    request("discovery/", {
      signal: controller.signal,
    })
      .then(result => {
        if (!controller.signal.aborted) {
          setDiscovery(result);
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
  }, [retry]);

  const progress = Number(data.academic_progress || 0);
  const reading = Number(data.reading_progress || 0);
  const completed = data.completed_lessons || 0;
  const modules = data.modules || [];

  const catalogue = discovery?.catalogue || [];

  const filtered = catalogue.filter(course => {
    const text = [
      course.title,
      course.department,
      course.description,
    ].join(" ").toLowerCase();

    return (
      (department === "All" ||
        course.department === department) &&
      text.includes(query.toLowerCase().trim())
    );
  });

  const isExplore = view === "explore";

  return (
    <div className="sig-dashboard">
<DashboardAnnouncements />

      <header className="sig-page-heading">
        <div>
          <span className="sig-kicker">
            PROFESSIONAL EDUCATION / STUDENT EXPERIENCE
          </span>

          <h1>
            {isExplore
              ? "Discover your next opportunity"
              : `Welcome back, ${data.name || "Student"}`}
          </h1>

          <p>
            {isExplore
              ? "Explore technology programmes and expand your expertise."
              : "Your education, achievements and professional future."}
          </p>
        </div>

        <div className="sig-identity">
          <GraduationCap size={23} />
          <div>
            <strong>Professional student</strong>
            <small>{data.department}</small>
          </div>
        </div>
      </header>

      {!isExplore && (
        <>
          <section className="sig-hero">
            <div className="sig-hero-copy">
              <span className="sig-kicker">
                EDUCATION. SIMPLIFIED.
              </span>

              <h2>
                Your ambition.<br />
                Your future.
              </h2>

              <p>
                Transform knowledge into expertise.
                Develop practical skills and build a
                professional future in technology.
              </p>

              <div className="sig-actions">
                {next && (
                  <Link
                    className="sig-button sig-gold"
                    to={`${root}/lessons/${next.id}`}
                  >
                    Continue learning
                    <ArrowRight size={18} />
                  </Link>
                )}

                <Link
                  className="sig-button sig-glass"
                  to={`${root}?view=explore`}
                >
                  Explore programmes
                  <ArrowUpRight size={17} />
                </Link>
              </div>
            </div>

            <div className="sig-hero-art" aria-hidden="true">
              <div className="sig-orbit sig-orbit-one" />
              <div className="sig-orbit sig-orbit-two" />
              <div className="sig-orbit sig-orbit-three" />
              <Globe size={180} strokeWidth={0.65} />
            </div>

            <div className="sig-hero-footer">
              <span>KNOWLEDGE</span>
              <span>EXPERTISE</span>
              <span>OPPORTUNITY</span>
            </div>
          </section>

          <section className="sig-stats">
            {[
              [BookOpen, all.length, "Total lessons"],
              [CheckCircle2, completed, "Lessons completed"],
              [Layers, `${data.completed_modules || 0}/${modules.length}`, "Modules completed"],
              [ChartNoAxesColumn, `${progress}%`, "Academic progress"],
            ].map(([Icon, value, label]) => (
              <article key={label}>
                <div className="sig-stat-icon">
                  <Icon size={21} />
                </div>

                <strong>{value}</strong>
                <span>{label}</span>
              </article>
            ))}
          </section>

          <div className="sig-learning-grid">

            <section className="sig-panel sig-current">
              <div className="sig-section-heading">
                <div>
                  <span className="sig-kicker">
                    YOUR CURRENT PROGRAMME
                  </span>
                  <h2>Continue your education</h2>
                </div>
              </div>

              <div className="sig-current-cover">
                <CourseIcon
                  department={data.department}
                  size={85}
                />

                <div>
                  <small>{data.department}</small>
                  <h3>{data.title}</h3>
                  <span>Professional programme</span>
                </div>
              </div>

              <div className="sig-progress-label">
                <span>Academic completion</span>
                <strong>{progress}%</strong>
              </div>

              <progress value={progress} max={100} />

              <div className="sig-next">
                <small>NEXT LEARNING ACTIVITY</small>
                <strong>
                  {next?.title || "Review your curriculum"}
                </strong>
              </div>

              <div className="sig-actions">
                <Link
                  className="sig-button sig-navy"
                  to={
                    next
                      ? `${root}/lessons/${next.id}`
                      : `${root}?view=programme`
                  }
                >
                  Resume programme
                  <ArrowRight size={17} />
                </Link>

                <Link
                  className="sig-button sig-outline"
                  to={`${root}?view=programme`}
                >
                  Curriculum
                </Link>
              </div>
            </section>

            <section className="sig-panel sig-insights">
              <span className="sig-kicker">
                ACADEMIC INTELLIGENCE
              </span>

              <h2>Your performance</h2>

              <div
                className="sig-ring"
                style={{
                  "--progress": `${progress}%`,
                }}
              >
                <div>
                  <strong>{progress}%</strong>
                  <small>Academic progress</small>
                </div>
              </div>

              <div className="sig-insight-row">
                <span>Reading progress</span>
                <strong>{reading}%</strong>
              </div>

              <progress value={reading} max={100} />

              <div className="sig-insight-row">
                <span>Final examination</span>
                <strong>
                  {data.final_exam_academic_eligible
                    ? "Eligible"
                    : "Locked"}
                </strong>
              </div>

              <Link
                className="sig-text-link"
                to={`${root}/results`}
              >
                Detailed academic results
                <ArrowRight size={16} />
              </Link>
            </section>
          </div>

          <section>
            <div className="sig-section-heading">
              <div>
                <span className="sig-kicker">
                  ACADEMIC SERVICES
                </span>
                <h2>Your learning environment</h2>
              </div>
            </div>

            <div className="sig-services">
              {[
                [
                  Video,
                  "Live classroom",
                  "Connect with your instructors",
                  `${root}?view=classrooms`,
                ],
                [
                  ClipboardCheck,
                  "Final examination",
                  "Eligibility and examination access",
                  `${root}/final-examination`,
                ],
                [
                  FolderKanban,
                  "Professional project",
                  "Apply your practical knowledge",
                  `${root}/project`,
                ],
                [
                  Award,
                  "Qualifications",
                  "Graduation and certification",
                  `${root}/graduation`,
                ],
              ].map(([Icon, title, desc, url]) => (
                <Link
                  className="sig-service"
                  to={url}
                  key={title}
                >
                  <div className="sig-stat-icon">
                    <Icon size={23} />
                  </div>

                  <h3>{title}</h3>
                  <p>{desc}</p>
                  <ArrowUpRight size={17} />
                </Link>
              ))}
            </div>
          </section>
        </>
      )}

      <section className="sig-discovery">
        <div className="sig-section-heading">
          <div>
            <span className="sig-kicker">
              EXPAND YOUR EXPERTISE
            </span>

            <h2>
              {isExplore
                ? "Professional course catalogue"
                : "Recommended for your career"}
            </h2>

            <p>
              Discover complementary skills and new
              professional learning opportunities.
            </p>
          </div>

          {!isExplore && (
            <Link
              className="sig-text-link"
              to={`${root}?view=explore`}
            >
              Explore all courses
              <ArrowRight size={17} />
            </Link>
          )}
        </div>

        {discovery?.preview && (
          <div className="sig-preview-notice">
            <LockKeyhole size={16} />
            Development catalogue — unpublished programmes
            are visible for testing only.
          </div>
        )}

        {error && (
          <div className="sig-preview-notice" role="alert">
            Course discovery unavailable: {error}

            <button onClick={() => setRetry(v => v + 1)}>
              <RefreshCw size={15} /> Retry
            </button>
          </div>
        )}

        {loading && (
          <p role="status">Loading available programmes...</p>
        )}

        {isExplore && discovery && (
          <>
            <div className="sig-departments">
              {discovery.departments.map(name => (
                <button
                  key={name}
                  aria-pressed={department === name}
                  onClick={() => {
                    setDepartment(
                      department === name ? "All" : name
                    );
                  }}
                >
                  <CourseIcon department={name} size={30} />
                  <strong>{name}</strong>
                  <small>
                    {
                      catalogue.filter(
                        c => c.department === name
                      ).length
                    } programmes
                  </small>
                </button>
              ))}
            </div>

            <div className="sig-filters">
              <label>
                <Search size={19} />

                <input
                  aria-label="Search courses"
                  placeholder="Find your next professional course"
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </label>

              <select
                aria-label="Department"
                value={department}
                onChange={e => setDepartment(e.target.value)}
              >
                {["All", ...discovery.departments].map(name => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </div>

            <p className="sig-muted">
              Showing {filtered.length} of {catalogue.length}
              {" "}programmes
            </p>
          </>
        )}

        <div className="sig-course-grid">
          {(isExplore
            ? filtered
            : discovery?.recommended || []
          ).map(course => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>

        {isExplore && discovery && !filtered.length && (
          <p>No programmes match your search.</p>
        )}
      </section>

      <footer className="sig-footer">
        <GraduationCap size={22} />

        <div>
          <strong>FIRST TECH ACADEMY</strong>
          <small>
            Professional Education · Education. simplified.
          </small>
        </div>
      </footer>

    </div>
  );
}
