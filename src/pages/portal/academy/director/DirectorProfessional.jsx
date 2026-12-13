import DirectorResourceManager from "./DirectorResourceManager";
import { useEffect, useState } from "react";
import {
  GraduationCap, BookOpen, Users, Layers,
  Search, RefreshCw, ArrowLeft, ChevronRight,
  ChevronLeft, Wallet, ShieldCheck, Video,
  FileText, CheckCircle2, BriefcaseBusiness,
  Code2, Cpu, Network, X, Save
} from "lucide-react";

import { financeRequest } from "../finance/financeApi";
import "./director-professional.css";

const ROOT = "director/professional/";

const label = value =>
  String(value || "").replaceAll("_", " ");

const person = value =>
  value?.name ||
  value?.full_name ||
  [value?.first_name, value?.last_name]
    .filter(Boolean).join(" ") ||
  value?.email ||
  "Unknown";

function Status({ value }) {
  return (
    <span className={`dpc-status dpc-${String(value).toLowerCase()}`}>
      {label(value)}
    </span>
  );
}

function Metric({ icon: Icon, title, value }) {
  return (
    <article className="dpc-metric">
      <Icon size={23}/>
      <strong>{Number(value || 0).toLocaleString()}</strong>
      <small>{title}</small>
    </article>
  );
}

function Pagination({ page, pages, onChange }) {
  return (
    <div className="dpc-pagination">
      <button
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft size={16}/> Previous
      </button>
      <span>Page {page} of {pages || 1}</span>
      <button
        disabled={page >= (pages || 1)}
        onClick={() => onChange(page + 1)}
      >
        Next <ChevronRight size={16}/>
      </button>
    </div>
  );
}

export default function DirectorProfessional() {

  const [overview, setOverview] = useState(null);
  const [directory, setDirectory] = useState(null);
  const [course, setCourse] = useState(null);
  const [courseId, setCourseId] = useState(null);
  const [lesson, setLesson] = useState(null);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("ALL");
  const [mode, setMode] = useState("ALL");
  const [page, setPage] = useState(1);
  const [revision, refresh] = useState(0);

  const [tab, setTab] = useState("overview");
  const [lessonFilter, setLessonFilter] = useState("ALL");
  const [lessonSearch, setLessonSearch] = useState("");

  const [students, setStudents] = useState(null);
  const [studentPage, setStudentPage] = useState(1);

  const [editor, setEditor] = useState("");
  const [draft, setDraft] = useState({});
  const [reason, setReason] = useState("");
  const [pin, setPin] = useState("");
  const [saving, setSaving] = useState(false);

  const [loading, setLoading] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {

    const controller = new AbortController();

    financeRequest(`${ROOT}overview/`, {
      signal: controller.signal
    })
      .then(setOverview)
      .catch(err => {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      });

    return () => controller.abort();

  }, [revision]);

  useEffect(() => {

    const controller = new AbortController();

    setLoading(true);
    setError("");

    const timer = setTimeout(() => {

      const params = new URLSearchParams({
        page: String(page),
        page_size: "25",
        search,
        status,
        course_type: mode
      });

      if (category) {
        params.set("category_id", category);
      }

      financeRequest(
        `${ROOT}courses/?${params}`,
        { signal: controller.signal }
      )
        .then(setDirectory)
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

    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };

  }, [search, category, status, mode, page, revision]);

  useEffect(() => {

    if (!courseId) return;

    const controller = new AbortController();

    setDetailLoading(true);
    setError("");

    financeRequest(
      `${ROOT}courses/${courseId}/`,
      { signal: controller.signal }
    )
      .then(setCourse)
      .catch(err => {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setDetailLoading(false);
        }
      });

    return () => controller.abort();

  }, [courseId, revision]);

  useEffect(() => {

    if (!courseId || tab !== "students") return;

    const controller = new AbortController();

    setStudents(null);

    financeRequest(
      `${ROOT}courses/${courseId}/students/?page=${studentPage}&page_size=25`,
      { signal: controller.signal }
    )
      .then(setStudents)
      .catch(err => {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      });

    return () => controller.abort();

  }, [courseId, tab, studentPage, revision]);

  function filter(setter, value) {
    setter(value);
    setPage(1);
  }

  function openCourse(id) {

    setCourse(null);
    setCourseId(id);
    setTab("overview");
    setStudentPage(1);
    setLessonSearch("");
    setLessonFilter("ALL");
    setError("");
    setSuccess("");

  }

  function beginEditor(type, values) {

    setEditor(type);
    setDraft(values);
    setReason("");
    setPin("");
    setError("");
    setSuccess("");

  }

  function editCourse() {

    beginEditor("course", {
      short_description: course.short_description || "",
      description: course.description || "",
      is_featured: Boolean(course.is_featured)
    });

  }

  async function openLesson(id) {

    setError("");

    try {

      const data = await financeRequest(
        `${ROOT}lessons/${id}/`
      );

      setLesson(data);

      beginEditor("lesson", {
        description: data.description || "",
        content: data.content || ""
      });

    } catch (err) {
      setError(err.message);
    }

  }

  function closeEditor() {

    if (saving) return;

    setEditor("");
    setLesson(null);
    setPin("");
    setReason("");
    setDraft({});

  }

  function update(field, value) {

    setDraft(previous => ({
      ...previous,
      [field]: value
    }));

  }

  async function save(event) {

    event.preventDefault();

    if (
      saving ||
      !/^\d{6}$/.test(pin) ||
      reason.trim().length < 10
    ) return;

    const editingLesson = editor === "lesson";

    const endpoint = editingLesson
      ? `${ROOT}lessons/${lesson.id}/decision/`
      : `${ROOT}courses/${course.id}/decision/`;

    const body = {
      action: editingLesson
        ? "UPDATE_CONTENT"
        : "UPDATE_METADATA",
      reason: reason.trim(),
      pin,
      [editingLesson ? "lesson" : "course"]: draft
    };

    setSaving(true);
    setError("");

    try {

      const result = await financeRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(body)
      });

      setSuccess(result.message || "Changes saved.");
      setEditor("");
      setLesson(null);
      setDraft({});
      setReason("");

      refresh(value => value + 1);

    } catch (err) {

      setError(err.message);

    } finally {

      setSaving(false);
      setPin("");

    }

  }

  function visibleLessons(module) {

    return module.lessons.filter(item => {

      if (
        lessonSearch &&
        !item.title.toLowerCase().includes(
          lessonSearch.toLowerCase()
        )
      ) return false;

      if (lessonFilter === "NO_VIDEO") return !item.has_video;
      if (lessonFilter === "NO_CONTENT") return !item.has_content;
      if (lessonFilter === "NO_RESOURCE") return !item.has_resource;
      if (lessonFilter === "DRAFT") return !item.is_published;

      return true;

    });

  }

  const summary = overview?.summary || {};

  const records = directory?.results ||
    directory?.records || directory?.items || [];

  const studentRecords = students?.results ||
    students?.records || students?.items || [];

  return (

    <main className="dpc">

      <header className="dpc-hero">
        <div>
          <small>FIRST TECH ACADEMY · OFFICE OF THE DIRECTOR</small>
          <h1>Professional Education Centre</h1>
          <p>
            Institutional oversight of professional programmes,
            curriculum, faculty and student success.
          </p>
        </div>
        <GraduationCap size={100} strokeWidth={1}/>
      </header>

      {error && !editor && (
        <div className="dpc-error">{error}</div>
      )}

      {success && (
        <div className="dpc-success">
          <CheckCircle2 size={19}/> {success}
        </div>
      )}

      {!courseId ? (

        <>

          <section className="dpc-metrics">
            <Metric icon={GraduationCap} title="Professional courses" value={summary.courses}/>
            <Metric icon={CheckCircle2} title="Published courses" value={summary.published}/>
            <Metric icon={FileText} title="Draft courses" value={summary.draft}/>
            <Metric icon={Layers} title="Curriculum modules" value={summary.modules}/>
            <Metric icon={BookOpen} title="Total lessons" value={summary.lessons}/>
            <Metric icon={Users} title="Active enrollments" value={summary.active_enrollments}/>
          </section>

          <section className="dpc-departments">

            {(overview?.categories || []).map(item => {

              const Icon = /hardware/i.test(item.name)
                ? Cpu
                : /network/i.test(item.name)
                  ? Network
                  : Code2;

              return (
                <button
                  key={item.id}
                  className={
                    String(category) === String(item.id)
                      ? "dpc-department selected"
                      : "dpc-department"
                  }
                  onClick={() => filter(
                    setCategory,
                    String(category) === String(item.id)
                      ? ""
                      : String(item.id)
                  )}
                >
                  <Icon size={32}/>
                  <strong>{item.name}</strong>
                  <span>{item.courses} professional courses</span>
                  <ChevronRight size={18}/>
                </button>
              );

            })}

          </section>

          <section className="dpc-panel">

            <div className="dpc-heading">
              <div>
                <small>PROGRAMME ADMINISTRATION</small>
                <h2>Professional course directory</h2>
              </div>

              <button onClick={() => refresh(v => v + 1)}>
                <RefreshCw size={17}/> Refresh
              </button>
            </div>

            <div className="dpc-filters">

              <label className="dpc-search">
                <Search size={18}/>
                <input
                  placeholder="Search professional courses..."
                  value={search}
                  onChange={e => filter(setSearch, e.target.value)}
                />
              </label>

              <select
                value={category}
                onChange={e => filter(setCategory, e.target.value)}
              >
                <option value="">All departments</option>
                {(overview?.categories || []).map(item => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>

              <select
                value={status}
                onChange={e => filter(setStatus, e.target.value)}
              >
                <option value="ALL">All statuses</option>
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
                <option value="ARCHIVED">Archived</option>
              </select>

              <select
                value={mode}
                onChange={e => filter(setMode, e.target.value)}
              >
                <option value="ALL">All learning modes</option>
                <option value="SELF_PACED">Self-paced</option>
                <option value="LIVE">Live teacher</option>
                <option value="HYBRID">Hybrid</option>
              </select>

            </div>

            {loading ? <p>Loading professional courses...</p> : (

              <div className="dpc-course-grid">

                {records.map(item => (

                  <article className="dpc-course" key={item.id}>

                    <div className="dpc-course-top">
                      <BriefcaseBusiness size={26}/>
                      <Status value={item.status}/>
                    </div>

                    <small>{item.category}</small>
                    <h3>{item.title}</h3>

                    <p>
                      {item.short_description ||
                        "Professional technology programme."}
                    </p>

                    <div className="dpc-course-stats">
                      <span><Layers size={15}/> {item.modules} modules</span>
                      <span><BookOpen size={15}/> {item.lessons} lessons</span>
                      <span><Users size={15}/> {item.enrollments} students</span>
                      <span><GraduationCap size={15}/> {item.teachers} teachers</span>
                    </div>

                    <div className="dpc-coverage">
                      <span>Video coverage</span>
                      <strong>{item.videos}/{item.lessons}</strong>
                    </div>

                    <progress
                      value={item.videos || 0}
                      max={item.lessons || 1}
                    />

                    <button
                      className="dpc-primary"
                      onClick={() => openCourse(item.id)}
                    >
                      Manage course <ChevronRight size={17}/>
                    </button>

                  </article>

                ))}

                {!records.length && <p>No matching courses found.</p>}

              </div>

            )}

            <Pagination
              page={page}
              pages={directory?.pages || directory?.total_pages}
              onChange={setPage}
            />

          </section>

        </>

      ) : (

        <>

          <button
            className="dpc-back"
            onClick={() => {
              setCourseId(null);
              setCourse(null);
              setError("");
            }}
          >
            <ArrowLeft size={18}/> Back to professional courses
          </button>

          {detailLoading && !course && <p>Loading course workspace...</p>}

          {course && (

            <>

              <section className="dpc-course-banner">
                <div>
                  <small>{course.category}</small>
                  <h2>{course.title}</h2>
                  <p>{label(course.course_type)} · {label(course.difficulty)}</p>
                </div>
                <Status value={course.status}/>
              </section>

              <section className="dpc-metrics">
                <Metric icon={Layers} title="Modules" value={course.modules}/>
                <Metric icon={BookOpen} title="Lessons" value={course.lessons}/>
                <Metric icon={Video} title="Video lessons" value={course.videos}/>
                <Metric icon={Users} title="Enrollments" value={course.enrollments}/>
                <Metric icon={GraduationCap} title="Active faculty" value={course.teachers}/>
                <Metric icon={CheckCircle2} title="Completed enrollments" value={course.completed_enrollments}/>
              </section>

              <nav className="dpc-tabs">
                {[
                  ["overview", "Overview"],
                  ["curriculum", "Curriculum"],
                  ["students", "Students"],
                  ["faculty", "Faculty"],
                  ["pricing", "Tuition & admissions"]
                ].map(([key, title]) => (
                  <button
                    key={key}
                    className={tab === key ? "active" : ""}
                    onClick={() => setTab(key)}
                  >
                    {title}
                  </button>
                ))}
              </nav>

              {tab === "overview" && (

                <section className="dpc-panel">

                  <div className="dpc-heading">
                    <h2>Course information</h2>
                    <button
                      className="dpc-primary"
                      disabled={course.status === "ARCHIVED"}
                      onClick={editCourse}
                    >
                      Edit information
                    </button>
                  </div>

                  <div className="dpc-information">
                    <div><small>Department</small><strong>{course.category}</strong></div>
                    <div><small>Learning mode</small><strong>{label(course.course_type)}</strong></div>
                    <div><small>Difficulty</small><strong>{label(course.difficulty)}</strong></div>
                    <div><small>Duration</small><strong>{course.duration_hours} hours</strong></div>
                    <div><small>Featured course</small><strong>{course.is_featured ? "Yes" : "No"}</strong></div>
                    <div><small>Publication</small><Status value={course.status}/></div>
                  </div>

                  <h3>Short description</h3>
                  <p className="dpc-content">{course.short_description || "Not provided."}</p>

                  <h3>Course description</h3>
                  <p className="dpc-content">{course.description || "Not provided."}</p>

                </section>

              )}

              {tab === "curriculum" && (

                <section className="dpc-panel">

                  <div className="dpc-heading">
                    <h2>Professional curriculum</h2>
                    <span>{course.lessons} lessons</span>
                  </div>

                  <div className="dpc-filters">

                    <label className="dpc-search">
                      <Search size={18}/>
                      <input
                        value={lessonSearch}
                        placeholder="Search lessons..."
                        onChange={e => setLessonSearch(e.target.value)}
                      />
                    </label>

                    <select
                      value={lessonFilter}
                      onChange={e => setLessonFilter(e.target.value)}
                    >
                      <option value="ALL">All lessons</option>
                      <option value="NO_VIDEO">Missing video</option>
                      <option value="NO_CONTENT">Missing written content</option>
                      <option value="NO_RESOURCE">Missing resource</option>
                      <option value="DRAFT">Unpublished lessons</option>
                    </select>

                  </div>

                  {(course.curriculum || []).map(module => {

                    const lessons = visibleLessons(module);

                    if (
                      !lessons.length &&
                      (lessonSearch || lessonFilter !== "ALL")
                    ) return null;

                    return (

                      <details key={module.id} className="dpc-module">

                        <summary>
                          <Layers size={21}/>
                          <div>
                            <small>MODULE {module.order}</small>
                            <strong>{module.title}</strong>
                          </div>
                          <span>{lessons.length} lessons</span>
                          <ChevronRight size={18}/>
                        </summary>

                        <div className="dpc-module-body">

                          {module.description && <p>{module.description}</p>}

                          {lessons.map(item => (

                            <button
                              className="dpc-lesson"
                              key={item.id}
                              onClick={() => openLesson(item.id)}
                            >
                              <BookOpen size={19}/>

                              <div className="dpc-lesson-name">
                                <strong>{item.title}</strong>
                                <small>
                                  {label(item.lesson_type)} · {item.duration_minutes} min
                                </small>
                              </div>

                              <div className="dpc-indicators">
                                <FileText
                                  size={17}
                                  className={item.has_content ? "ready" : ""}
                                  aria-label={item.has_content ? "Content available" : "Missing content"}
                                />
                                <Video
                                  size={17}
                                  className={item.has_video ? "ready" : ""}
                                  aria-label={item.has_video ? "Video available" : "Missing video"}
                                />
                                <BookOpen
                                  size={17}
                                  className={item.has_resource ? "ready" : ""}
                                  aria-label={item.has_resource ? "Resource available" : "Missing resource"}
                                />
                              </div>

                              <Status value={item.is_published ? "PUBLISHED" : "DRAFT"}/>
                              <ChevronRight size={17}/>

                            </button>

                          ))}

                        </div>

                      </details>

                    );

                  })}

                </section>

              )}

              {tab === "students" && (

                <section className="dpc-panel">

                  <h2>Enrolled students</h2>

                  {!students ? <p>Loading enrollments...</p> : (

                    <>

                      <div className="dpc-table-wrap">
                        <table>
                          <thead>
                            <tr>
                              <th>Student</th>
                              <th>Status</th>
                              <th>Progress</th>
                              <th>Enrolled</th>
                            </tr>
                          </thead>
                          <tbody>
                            {studentRecords.map(item => (
                              <tr key={item.id}>
                                <td>
                                  <strong>{person(item.student)}</strong>
                                  <small>{item.student?.email}</small>
                                </td>
                                <td><Status value={item.status}/></td>
                                <td>
                                  <progress value={Number(item.progress || 0)} max={100}/>
                                  {item.progress}%
                                </td>
                                <td>
                                  {item.enrolled_at
                                    ? new Date(item.enrolled_at).toLocaleDateString()
                                    : "—"}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {!studentRecords.length && <p>No students enrolled.</p>}

                      <Pagination
                        page={studentPage}
                        pages={students.pages || students.total_pages}
                        onChange={setStudentPage}
                      />

                    </>

                  )}

                </section>

              )}

              {tab === "faculty" && (

                <section className="dpc-panel">

                  <h2>Assigned faculty</h2>

                  {(course.faculty || []).map(item => (

                    <article key={item.id} className="dpc-faculty">

                      <div className="dpc-heading">
                        <div>
                          <h3>{person(item.teacher)}</h3>
                          <small>{item.teacher?.email}</small>
                        </div>
                        <Status value={item.is_active ? "ACTIVE" : "INACTIVE"}/>
                      </div>

                      <div className="dpc-permissions">
                        {Object.entries(item)
                          .filter(([key]) => key.startsWith("can_"))
                          .map(([key, allowed]) => (
                            <span key={key}>
                              {allowed
                                ? <CheckCircle2 size={17} className="ready"/>
                                : <X size={17}/>}
                              {label(key.replace(/^can_/, ""))}
                            </span>
                          ))}
                      </div>

                    </article>

                  ))}

                  {!course.faculty?.length && <p>No faculty assigned.</p>}

                </section>

              )}

              {tab === "pricing" && (

                <section className="dpc-panel">

                  <div className="dpc-heading">
                    <h2>Regional tuition & admission policies</h2>
                    <Wallet size={23}/>
                  </div>

                  <p className="dpc-notice">
                    Official checkout prices are maintained separately
                    from the legacy course price.
                  </p>

                  {(course.admission_policies || []).map(policy => (

                    <article className="dpc-faculty" key={policy.id}>

                      <div className="dpc-heading">
                        <h3>Admission policy #{policy.id}</h3>
                        <Status value={policy.is_open ? "OPEN" : "CLOSED"}/>
                      </div>

                      <div className="dpc-price-grid">

                        {policy.prices.map(price => (

                          <div className="dpc-price" key={price.id}>
                            <small>{label(price.region)}</small>
                            <strong>
                              {price.currency} {Number(price.amount).toLocaleString()}
                            </strong>
                            <Status value={price.is_active ? "ACTIVE" : "INACTIVE"}/>
                          </div>

                        ))}

                      </div>

                      {!policy.prices.length && <p>No regional prices configured.</p>}

                    </article>

                  ))}

                  {!course.admission_policies?.length && (
                    <p>No admission policy configured.</p>
                  )}

                </section>

              )}

            </>

          )}

        </>

      )}

      {editor && (

        <div className="dpc-overlay">

          <section className="dpc-editor" role="dialog" aria-modal="true">

            <div className="dpc-heading">

              <div>
                <small>DIRECTOR CONTENT MANAGEMENT</small>
                <h2>{editor === "lesson" ? lesson?.title : course?.title}</h2>
              </div>

              <button disabled={saving} onClick={closeEditor}>
                <X size={22}/>
              </button>

            </div>

            <form onSubmit={save}>

              {editor === "course" && (
                <label>
                  Short description
                  <textarea
                    rows={3}
                    value={draft.short_description}
                    onChange={e => update("short_description", e.target.value)}
                  />
                </label>
              )}

              <label>
                Description
                <textarea
                  rows={5}
                  value={draft.description}
                  onChange={e => update("description", e.target.value)}
                />
              </label>

              {editor === "lesson" && (

                <>

                  <label>
                    Written lesson content
                    <textarea
                      rows={16}
                      value={draft.content}
                      onChange={e => update("content", e.target.value)}
                    />
                  </label>

                  <div className="dpc-notice">
                    <strong>Existing learning media</strong>
                    <p>Video: {lesson.video_url || "Not attached"}</p>
                    <p>Resource: {lesson.resource_name || "Not attached"}</p>
                  </div>

                </>

              )}

              {editor === "course" && (
                <label className="dpc-checkbox">
                  <input
                    type="checkbox"
                    checked={draft.is_featured}
                    onChange={e => update("is_featured", e.target.checked)}
                  />
                  Feature this course
                </label>
              )}

              <div className="dpc-notice">
                <ShieldCheck size={19}/>
                Content changes affect the current course.
                Student progress and official pricing are not edited here.
              </div>

              <label>
                Administrative reason
                <textarea
                  required
                  rows={3}
                  minLength={10}
                  maxLength={4000}
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                />
              </label>

              <label>
                Director security PIN
                <input
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  required
                  maxLength={6}
                  pattern="[0-9]{6}"
                  value={pin}
                  onChange={e => setPin(
                    e.target.value.replace(/\D/g, "").slice(0, 6)
                  )}
                />
              </label>

              {error && <div className="dpc-error">{error}</div>}

              <button
                className="dpc-primary"
                disabled={
                  saving ||
                  pin.length !== 6 ||
                  reason.trim().length < 10 ||
                  course?.status === "ARCHIVED"
                }
                type="submit"
              >
                <Save size={18}/>
                {saving ? "Saving changes..." : "Authorize and save"}
              </button>

            </form>

        {/* FTA_SHARED_RESOURCE_MANAGER_V1 */}

        {editor === "lesson" && lesson?.id && (
          <DirectorResourceManager
            key={`professional-${lesson.id}`}
            programme="professional"
            lessonId={lesson.id}
          />
        )}


          </section>

        </div>

      )}

    </main>

  );

}
