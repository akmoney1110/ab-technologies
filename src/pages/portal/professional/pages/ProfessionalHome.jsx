import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  GraduationCap,
  CodeXml,
  Cpu,
  Network,
  Search,
  Clock,
  Layers,
  Video,
  Award,
  Compass,
  RefreshCw,
  CheckCircle2,
  X,
} from "lucide-react";

import { portalRequest } from "../services/portalApi.js";
import "../styles/premium.css";

const root = "/portal/academy/professional";

function DepartmentIcon({ department, size = 42 }) {
  const value = (department || "").toLowerCase();

  const Icon = value.includes("network")
    ? Network
    : value.includes("hardware")
      ? Cpu
      : value.includes("software")
        ? CodeXml
        : GraduationCap;

  return <Icon size={size} strokeWidth={1.4} />;
}

function CourseCard({ course, onSelect, activeTitle }) {
  const active = course.title === activeTitle;

  return (
    <article className="pp-course-card">
      <div className="pp-course-cover">
        {course.thumbnail ? (
          <img
            src={course.thumbnail}
            alt=""
            loading="lazy"
            onError={e => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : null}

        <DepartmentIcon department={course.department} />

        {course.enrolled || course.enrollment_id ? (
          <span className="pp-enrolled">
            <CheckCircle2 size={13} /> Enrolled
          </span>
        ) : null}
      </div>

      <div className="pp-course-body">
        <span className="pp-eyebrow">
          {course.department}
        </span>

        <h3>{course.title}</h3>

        <p>
          {course.description ||
            "Professional technology programme."}
        </p>

        <div className="pp-course-meta">
          <span>
            <Layers size={15} />
            {course.difficulty || "Professional"}
          </span>

          {course.duration_hours > 0 && (
            <span>
              <Clock size={15} />
              {course.duration_hours} hours
            </span>
          )}
        </div>

        {course.enrollment_id && (
          <div className="pp-course-progress">
            <div>
              <span>Recorded progress</span>
              <strong>{course.progress}%</strong>
            </div>
            <progress
              value={course.progress}
              max={100}
            />
          </div>
        )}

        {active && course.enrollment_id ? (
          <Link
            className="pp-button pp-primary"
            to={`${root}?view=programme`}
          >
            Open learning workspace
            <ArrowRight size={17} />
          </Link>
        ) : (
          <button
            className="pp-button pp-outline"
            onClick={() => onSelect(course)}
          >
            View programme
            <ArrowUpRight size={17} />
          </button>
        )}
      </div>
    </article>
  );
}

export default function ProfessionalHome({
  workspace,
  next,
  view = "overview",
}) {
  const [portal, setPortal] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);

  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("All");

  const [selected, setSelected] = useState(null);
  const [curriculum, setCurriculum] = useState(null);
  const [detailError, setDetailError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    portalRequest("portal/", {
      signal: controller.signal,
    })
      .then(result => {
        if (!controller.signal.aborted) {
          setPortal(result);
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

  useEffect(() => {
    if (!selected?.enrollment_id) return;

    const controller = new AbortController();

    portalRequest(
      `learning/enrollments/${selected.enrollment_id}/curriculum/`,
      { signal: controller.signal }
    )
      .then(result => {
        if (!controller.signal.aborted) {
          setCurriculum(result);
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setDetailError(err.message);
        }
      });

    return () => controller.abort();
  }, [selected]);

  useEffect(() => {
    if (!selected) return;

    function close(event) {
      if (event.key === "Escape") {
        setSelected(null);
      }
    }

    window.addEventListener("keydown", close);

    return () =>
      window.removeEventListener("keydown", close);
  }, [selected]);

  function select(course) {
    setCurriculum(null);
    setDetailError("");
    setSelected(course);
  }

  const myCourses = portal?.my_courses || [];
  const catalogue = portal?.catalogue || [];

  const filtered = catalogue.filter(course => {
    const matchesDepartment =
      department === "All" ||
      course.department === department;

    const text = [
      course.title,
      course.description,
      course.department,
    ].join(" ").toLowerCase();

    return (
      matchesDepartment &&
      text.includes(query.trim().toLowerCase())
    );
  });

  const title =
    view === "courses"
      ? "My courses"
      : view === "explore"
        ? "Explore programmes"
        : `Welcome back, ${
            portal?.student?.name ||
            workspace?.name ||
            "Student"
          }`;

  return (
    <div className="pp-home">
      <header className="pp-page-heading">
        <div>
          <span className="pp-eyebrow">
            FIRST TECH ACADEMY / PROFESSIONAL
          </span>

          <h1>{title}</h1>

          <p>
            {view === "explore"
              ? "Discover your next professional qualification."
              : "Your professional learning journey, all in one place."}
          </p>
        </div>

        <button
          className="pp-icon-button"
          aria-label="Refresh courses"
          onClick={() => setRetry(v => v + 1)}
        >
          <RefreshCw size={19} />
        </button>
      </header>

      {error && (
        <div role="alert" className="fp-error">
          {error}
          <button onClick={() => setRetry(v => v + 1)}>
            Retry
          </button>
        </div>
      )}

      {view === "overview" && (
        <>
          <section className="pp-hero">
            <div className="pp-hero-content">
              <span className="pp-eyebrow">
                YOUR FUTURE. YOUR EXPERTISE.
              </span>

              <h2>Learn. Build. Advance.</h2>

              <p>
                Build practical skills, master technology
                and take the next step in your professional
                journey.
              </p>

              <div className="pp-actions">
                {next && (
                  <Link
                    className="pp-button pp-gold"
                    to={`${root}/lessons/${next.id}`}
                  >
                    Continue learning
                    <ArrowRight size={17} />
                  </Link>
                )}

                <Link
                  className="pp-button pp-hero-outline"
                  to={`${root}?view=explore`}
                >
                  Explore courses
                </Link>
              </div>
            </div>

            <div className="pp-hero-art" aria-hidden="true">
              <GraduationCap size={120} strokeWidth={0.8} />
            </div>
          </section>

          <div className="pp-stats">
            {[
              [
                BookOpen,
                portal?.summary?.enrolled_courses,
                "Enrolled courses",
              ],
              [
                Layers,
                workspace?.completed_lessons,
                "Lessons completed",
              ],
              [
                Award,
                portal?.summary?.completed_courses,
                "Completed courses",
              ],
              [
                Compass,
                portal?.summary?.available_courses,
                "Available programmes",
              ],
            ].map(([Icon, number, label]) => (
              <article key={label}>
                <div className="pp-stat-icon">
                  <Icon size={20} />
                </div>
                <strong>{number ?? "—"}</strong>
                <span>{label}</span>
              </article>
            ))}
          </div>

          <section className="pp-quick-links">
            <Link to={`${root}?view=classrooms`}>
              <Video size={25} />
              <div>
                <strong>Live classroom</strong>
                <span>Connect with your instructors</span>
              </div>
              <ArrowRight size={18} />
            </Link>

            <Link to={`${root}/results`}>
              <Award size={25} />
              <div>
                <strong>Academic results</strong>
                <span>Review your performance</span>
              </div>
              <ArrowRight size={18} />
            </Link>
          </section>
        </>
      )}

      {loading && (
        <div className="pp-skeleton-grid" role="status">
          {[1, 2, 3].map(i => (
            <div className="pp-skeleton" key={i} />
          ))}
          <span className="pp-sr-only">
            Loading professional programmes
          </span>
        </div>
      )}

      {!loading && !error && view !== "explore" && (
        <section>
          <div className="pp-section-heading">
            <h2>My learning</h2>

            {view !== "courses" && (
              <Link to={`${root}?view=courses`}>
                View all <ArrowRight size={16} />
              </Link>
            )}
          </div>

          <div className="pp-course-grid">
            {myCourses.map(course => (
              <CourseCard
                key={course.enrollment_id}
                course={course}
                activeTitle={workspace?.title}
                onSelect={select}
              />
            ))}
          </div>

          {!myCourses.length && (
            <div className="pp-empty">
              <BookOpen size={32} />
              <h3>No authorized enrollments</h3>
              <p>Explore available professional programmes.</p>
              <Link
                className="pp-button pp-primary"
                to={`${root}?view=explore`}
              >
                Explore courses
              </Link>
            </div>
          )}
        </section>
      )}

      {!loading && !error && view !== "courses" && (
        <section>
          <div className="pp-section-heading">
            <h2>Discover programmes</h2>

            {view !== "explore" && (
              <Link to={`${root}?view=explore`}>
                Explore all <ArrowRight size={16} />
              </Link>
            )}
          </div>

          {view === "explore" && (
            <div className="pp-filters">
              <label className="pp-search">
                <Search size={20} />
                <input
                  aria-label="Search programmes"
                  placeholder="Search professional courses..."
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                />
              </label>

              <select
                aria-label="Filter by department"
                value={department}
                onChange={e => setDepartment(e.target.value)}
              >
                {[
                  "All",
                  ...(portal?.departments || []),
                ].map(name => (
                  <option key={name} value={name}>
                    {name === "All"
                      ? "All departments"
                      : name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="pp-course-grid">
            {(view === "explore"
              ? filtered
              : catalogue.slice(0, 3)
            ).map(course => (
              <CourseCard
                key={course.id}
                course={
                  myCourses.find(c => c.id === course.id)
                  || course
                }
                activeTitle={workspace?.title}
                onSelect={select}
              />
            ))}
          </div>

          {!filtered.length && (
            <div className="pp-empty">
              <Search size={30} />
              <h3>No programmes found</h3>
              <p>Try another search or department.</p>
            </div>
          )}
        </section>
      )}

      {selected && (
        <div
          className="pp-modal-backdrop"
          onClick={() => setSelected(null)}
        >
          <section
            className="pp-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pp-course-title"
            onClick={e => e.stopPropagation()}
          >
            <button
              autoFocus
              className="pp-modal-close"
              aria-label="Close programme details"
              onClick={() => setSelected(null)}
            >
              <X size={22} />
            </button>

            <div className="pp-detail-cover">
              <DepartmentIcon
                department={selected.department}
                size={65}
              />
            </div>

            <span className="pp-eyebrow">
              {selected.department}
            </span>

            <h2 id="pp-course-title">
              {selected.title}
            </h2>

            <p>{selected.description}</p>

            <div className="pp-course-meta">
              <span>{selected.difficulty}</span>
              <span>{selected.duration_hours} hours</span>
            </div>

            {selected.enrollment_id ? (
              <>
                <h3>Programme curriculum</h3>

                {detailError && (
                  <p role="alert">{detailError}</p>
                )}

                {!curriculum && !detailError && (
                  <p>Loading curriculum...</p>
                )}

                {curriculum?.map(module => (
                  <details key={module.id}>
                    <summary>{module.title}</summary>
                    <p>{module.description}</p>

                    {module.lessons.map(lesson => (
                      <p key={lesson.id}>
                        {lesson.title}
                      </p>
                    ))}
                  </details>
                ))}

                <p className="fp-muted">
                  Full learning access for additional
                  enrollments is pending workspace migration.
                </p>
              </>
            ) : (
              <p className="fp-muted">
                Admission is required before accessing
                this programme.
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
