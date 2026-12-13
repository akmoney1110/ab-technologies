import DirectorResourceManager from "./DirectorResourceManager";
import DirectorLessonMedia from "./DirectorLessonMedia";
import { useEffect, useState } from "react";

import {
  GraduationCap,
  BookOpen,
  Layers,
  Video,
  FileText,
  FolderOpen,
  ChevronRight,
  ArrowLeft,
  RefreshCw,
  Search,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Save,
  Eye,
} from "lucide-react";

import { financeRequest } from "../finance/financeApi";

import "./director-curriculum.css";

// Enable after the backend content mutation tests pass.
const WRITE_ENABLED = false;

const METRICS = [
  ["forms", "Academic Forms", GraduationCap],
  ["terms", "Academic terms", Layers],
  ["subjects", "Subjects", BookOpen],
  ["lessons", "Total lessons", FileText],
  ["published_lessons", "Published lessons", CheckCircle2],
  ["lessons_with_content", "Written content", FileText],
  ["lessons_with_video", "Video lessons", Video],
  ["lessons_with_resources", "Learning resources", FolderOpen],
];

function ContentStatus({ available, label }) {
  return (
    <span className={`dcc-content-status ${available ? "ready" : "missing"}`}>
      {available
        ? <CheckCircle2 size={13}/>
        : <AlertCircle size={13}/>
      }
      {label}
    </span>
  );
}

export default function DirectorCurriculum() {

  const [overview, setOverview] = useState(null);
  const [formId, setFormId] = useState(null);
  const [curriculumId, setCurriculumId] = useState("");
  const [formData, setFormData] = useState(null);
  const [termId, setTermId] = useState(null);
  const [lessonId, setLessonId] = useState(null);
  const [lesson, setLesson] = useState(null);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [tab, setTab] = useState("learn");
  const [revision, refresh] = useState(0);

  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [lessonLoading, setLessonLoading] = useState(false);

  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [lessonError, setLessonError] = useState("");

  const [draft, setDraft] = useState({
    description: "",
    content: "",
    video_url: "",
  });

  const [reason, setReason] = useState("");
  const [pin, setPin] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {

    const controller = new AbortController();

    setLoading(true);
    setError("");

    financeRequest(
      "director/curriculum/",
      { signal: controller.signal }
    )
      .then(data => {
        if (!controller.signal.aborted) {
          setOverview(data);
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

  }, [revision]);


  useEffect(() => {

    if (!formId) return;

    const controller = new AbortController();

    setFormLoading(true);
    setFormError("");

    const query = curriculumId
      ? `?curriculum_id=${encodeURIComponent(curriculumId)}`
      : "";

    financeRequest(
      `director/curriculum/forms/${formId}/${query}`,
      { signal: controller.signal }
    )
      .then(data => {

        if (controller.signal.aborted) return;

        setFormData(data);

        setTermId(previous =>
          data.terms.some(term => term.id === previous)
            ? previous
            : data.terms[0]?.id || null
        );

      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setFormError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setFormLoading(false);
        }
      });

    return () => controller.abort();

  }, [formId, curriculumId, revision]);


  useEffect(() => {

    if (!lessonId) return;

    const controller = new AbortController();

    setLessonLoading(true);
    setLessonError("");
    setLesson(null);
    setSuccess("");
    setSaveError("");
    setPin("");
    setReason("");

    financeRequest(
      `director/curriculum/lessons/${lessonId}/`,
      { signal: controller.signal }
    )
      .then(data => {

        if (controller.signal.aborted) return;

        setLesson(data);

        setDraft({
          description: data.description || "",
          content: data.content || "",
          video_url: data.video_url || "",
        });

      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setLessonError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLessonLoading(false);
        }
      });

    return () => controller.abort();

  }, [lessonId]);


  function openForm(id) {
    setFormId(id);
    setCurriculumId("");
    setFormData(null);
    setTermId(null);
    setLessonId(null);
    setSearch("");
    setFilter("ALL");
  }


  function openLesson(id) {
    setLessonId(id);
    setLesson(null);
    setTab("learn");
  }


  function update(field, value) {
    setDraft(previous => ({
      ...previous,
      [field]: value,
    }));
  }


  const dirty = lesson && (
    draft.description !== (lesson.description || "") ||
    draft.content !== (lesson.content || "") ||
    draft.video_url !== (lesson.video_url || "")
  );


  function closeLesson() {

    if (
      dirty &&
      !window.confirm("Discard unsaved lesson changes?")
    ) {
      return;
    }

    setLessonId(null);
    setLesson(null);
    setPin("");
    setReason("");
  }


  async function saveLesson(event) {

    event.preventDefault();

    if (
      !WRITE_ENABLED ||
      !lesson?.curriculum.is_active ||
      !dirty ||
      saving
    ) return;

    setSaving(true);
    setSaveError("");
    setSuccess("");

    try {

      const changes = {};

      for (const key of Object.keys(draft)) {
        if (draft[key] !== (lesson[key] || "")) {
          changes[key] = draft[key];
        }
      }

      const result = await financeRequest(
        `director/curriculum/lessons/${lesson.id}/decision/`,
        {
          method: "POST",
          body: JSON.stringify({
            action: "UPDATE_CONTENT",
            reason: reason.trim(),
            pin,
            lesson: changes,
          }),
        }
      );

      setLesson(result.lesson);

      setDraft({
        description: result.lesson.description || "",
        content: result.lesson.content || "",
        video_url: result.lesson.video_url || "",
      });

      setSuccess(result.message);
      setReason("");

      refresh(value => value + 1);

    } catch (err) {

      setSaveError(err.message);

    } finally {

      setSaving(false);
      setPin("");

    }
  }


  const term = formData?.terms.find(
    item => item.id === termId
  );


  function matches(item) {

    const titleMatches = item.title
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    if (!titleMatches) return false;

    switch (filter) {

      case "NO_VIDEO":
        return !item.has_video;

      case "NO_CONTENT":
        return !item.has_content;

      case "NO_RESOURCE":
        return !item.has_resource;

      case "DRAFT":
        return !item.is_published;

      case "PUBLISHED":
        return item.is_published;

      default:
        return true;
    }
  }


  const visibleForms = (overview?.forms || []).filter(
    form =>
      `${form.name} ${form.code}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );


  return (
    <div className="dcc">

      <section className="dcc-hero">

        <div>
          <small>OFFICE OF THE DIRECTOR</small>
          <h1>Curriculum & Learning Centre</h1>
          <p>
            Academic standards, educational content,
            curriculum versions and learning resources.
          </p>
        </div>

        <GraduationCap size={76} strokeWidth={1.1}/>

      </section>

      {error && (
        <div className="dcc-error">{error}</div>
      )}

      {!formId && (

        <>

          <section className="dcc-metrics">

            {METRICS.map(([key, label, Icon]) => (

              <article key={key}>

                <Icon size={20}/>

                <strong>
                  {loading
                    ? "—"
                    : overview?.summary[key] ?? "—"}
                </strong>

                <span>{label}</span>

              </article>

            ))}

          </section>

          <section className="dcc-panel">

            <header className="dcc-heading">

              <div>
                <h2>Academic programmes</h2>
                <p>
                  Select a Form to inspect its complete curriculum.
                </p>
              </div>

              <button
                disabled={loading}
                onClick={() => refresh(value => value + 1)}
              >
                <RefreshCw size={16}/>
                Refresh
              </button>

            </header>

            <div className="dcc-search">

              <Search size={18}/>

              <input
                value={search}
                placeholder="Search academic Forms..."
                onChange={event => setSearch(event.target.value)}
              />

            </div>

            {loading && <p>Loading curriculum...</p>}

            <div className="dcc-form-cards">

              {visibleForms.map(form => {

                const coverage = form.lessons
                  ? Math.round(
                      form.videos / form.lessons * 100
                    )
                  : 0;

                return (

                  <article
                    className="dcc-form-card"
                    key={form.id}
                  >

                    <header>

                      <span className="dcc-form-icon">
                        <GraduationCap size={24}/>
                      </span>

                      <span className="dcc-code">
                        {form.code}
                      </span>

                    </header>

                    <h3>{form.name}</h3>

                    <p>{form.description}</p>

                    <div className="dcc-card-stats">

                      <div>
                        <strong>{form.terms}</strong>
                        <small>Terms</small>
                      </div>

                      <div>
                        <strong>{form.subjects}</strong>
                        <small>Subjects</small>
                      </div>

                      <div>
                        <strong>{form.lessons}</strong>
                        <small>Lessons</small>
                      </div>

                    </div>

                    <div className="dcc-progress-label">
                      <span>Video coverage</span>
                      <strong>{coverage}%</strong>
                    </div>

                    <div className="dcc-progress">

                      <span style={{ width: `${coverage}%` }}/>

                    </div>

                    <small>
                      {form.videos} of {form.lessons} lessons
                      have video links
                    </small>

                    <button
                      className="dcc-primary"
                      onClick={() => openForm(form.id)}
                    >
                      Open curriculum
                      <ChevronRight size={17}/>
                    </button>

                  </article>

                );
              })}

            </div>

          </section>

        </>

      )}


      {formId && (

        <section className="dcc-panel">

          <header className="dcc-heading">

            <button onClick={() => {
              setFormId(null);
              setFormData(null);
              setSearch("");
            }}>
              <ArrowLeft size={17}/>
              All Forms
            </button>

            <button
              onClick={() => refresh(value => value + 1)}
            >
              <RefreshCw size={16}/>
              Refresh
            </button>

          </header>

          {formLoading && <p>Loading Form curriculum...</p>}

          {formError && (
            <div className="dcc-error">{formError}</div>
          )}

          {!formLoading && formData && (

            <>

              <div className="dcc-form-title">

                <GraduationCap size={36}/>

                <div>
                  <h2>{formData.form.name}</h2>
                  <p>{formData.form.description}</p>
                </div>

              </div>

              <label className="dcc-field">

                Curriculum version

                <select
                  value={curriculumId}
                  onChange={event => {

                    setCurriculumId(event.target.value);
                    setTermId(null);

                  }}
                >

                  <option value="">Active curriculum</option>

                  {formData.versions.map(version => (

                    <option key={version.id} value={version.id}>

                      {version.name}
                      {version.is_active ? " — Active" : " — Historical"}
                      {" · "}
                      {version.enrollments} enrollments

                    </option>

                  ))}

                </select>

              </label>

              <div className="dcc-term-tabs">

                {formData.terms.map(item => (

                  <button
                    key={item.id}
                    className={item.id === termId ? "active" : ""}
                    onClick={() => setTermId(item.id)}
                  >
                    <Layers size={17}/>
                    {item.name}
                  </button>

                ))}

              </div>

              <div className="dcc-filters">

                <div className="dcc-search">

                  <Search size={17}/>

                  <input
                    value={search}
                    placeholder="Search lessons..."
                    onChange={event =>
                      setSearch(event.target.value)
                    }
                  />

                </div>

                <select
                  value={filter}
                  onChange={event =>
                    setFilter(event.target.value)
                  }
                >

                  <option value="ALL">All lessons</option>
                  <option value="NO_VIDEO">Missing video</option>
                  <option value="NO_CONTENT">Missing written content</option>
                  <option value="NO_RESOURCE">Missing resources</option>
                  <option value="DRAFT">Draft lessons</option>
                  <option value="PUBLISHED">Published lessons</option>

                </select>

              </div>

              {term?.subjects.map(subject => (

                <section
                  key={subject.id}
                  className="dcc-subject"
                >

                  <header>

                    <BookOpen size={22}/>

                    <div>
                      <h3>{subject.name}</h3>
                      <p>{subject.description}</p>
                    </div>

                  </header>

                  {subject.modules.map(module => (

                    <div
                      className="dcc-module"
                      key={module.id}
                    >

                      <div className="dcc-module-title">

                        <Layers size={17}/>

                        <strong>{module.title}</strong>

                        <small>
                          {module.is_published
                            ? "Published module"
                            : "Draft module"}
                        </small>

                      </div>

                      {module.lessons.filter(matches).map(item => (

                        <button
                          key={item.id}
                          className="dcc-lesson-row"
                          onClick={() => openLesson(item.id)}
                        >

                          <span className="dcc-lesson-number">
                            {item.order}
                          </span>

                          <div className="dcc-lesson-info">

                            <strong>{item.title}</strong>

                            <small>
                              {item.lesson_type}
                              {" · "}
                              {item.duration_minutes} min
                              {" · "}
                              {item.is_published
                                ? "Published"
                                : "Draft"}
                            </small>

                            <div className="dcc-content-indicators">

                              <ContentStatus
                                available={item.has_content}
                                label="Learn"
                              />

                              <ContentStatus
                                available={item.has_video}
                                label="Video"
                              />

                              <ContentStatus
                                available={item.has_resource}
                                label="Resource"
                              />

                            </div>

                          </div>

                          <ChevronRight size={18}/>

                        </button>

                      ))}

                      {!module.lessons.filter(matches).length && (
                        <p className="dcc-empty">
                          No matching lessons in this module.
                        </p>
                      )}

                    </div>

                  ))}

                </section>

              ))}

            </>

          )}

        </section>

      )}


      {lessonId && (

        <div className="dcc-overlay">

          <section
            className="dcc-editor"
            role="dialog"
            aria-modal="true"
            aria-label="Lesson management"
          >

            <header className="dcc-heading">

              <button
                disabled={saving}
                onClick={closeLesson}
              >
                <ArrowLeft size={17}/>
                Back to curriculum
              </button>

              <span>Lesson #{lessonId}</span>

            </header>

            {lessonLoading && <p>Loading lesson...</p>}

            {lessonError && (
              <div className="dcc-error">{lessonError}</div>
            )}

            {lesson && (

              <>

                <div className="dcc-editor-banner">

                  <small>
                    {lesson.form.name}
                    {" / "}
                    {lesson.term.name}
                    {" / "}
                    {lesson.subject.name}
                  </small>

                  <h2>{lesson.title}</h2>

                  <p>
                    {lesson.enrollment_count} enrollments
                    associated with this Form and curriculum version.
                  </p>

                </div>

                <div className="dcc-editor-tabs">

                  {[
                    ["learn", "Learn", BookOpen],
                    ["video", "Video", Video],
                    ["resources", "Resources", FolderOpen],
["media", "Media management", Video],
                    ["preview", "Preview", Eye],
                  ].map(([key, label, Icon]) => (

                    <button
                      key={key}
                      className={tab === key ? "active" : ""}
                      onClick={() => setTab(key)}
                    >
                      <Icon size={17}/>
                      {label}
                    </button>

                  ))}

                </div>

                
    {/* FTA_DIRECTOR_LESSON_MEDIA_V1 */}

    {tab === "media" && (
      <DirectorLessonMedia
        key={lesson.id}
        lessonId={lesson.id}
        readOnly={!lesson.curriculum.is_active}
        onUpdated={(media) => {

          setLesson(previous => ({
            ...previous,
            video_url: media.video_url || "",
            resource_name: media.resource_name || "",
            has_video: media.has_video,
            has_resource: media.has_resource,
            updated_at: media.updated_at,
          }));

          setDraft(previous => ({
            ...previous,
            video_url: media.video_url || "",
          }));

          refresh(value => value + 1);

        }}
      />
    )}

    <form
      onSubmit={saveLesson}
      style={tab === "media" ? {display:"none"} : undefined}
    >


                  {tab === "learn" && (

                    <>

                      <label className="dcc-field">

                        Lesson description

                        <textarea
                          rows={4}
                          value={draft.description}
                          onChange={event =>
                            update("description", event.target.value)
                          }
                        />

                      </label>

                      <label className="dcc-field">

                        Written lesson content

                        <textarea
                          className="dcc-content-editor"
                          rows={18}
                          value={draft.content}
                          onChange={event =>
                            update("content", event.target.value)
                          }
                        />

                      </label>

                    </>

                  )}

                  {tab === "video" && (

                    <>

                      <label className="dcc-field">

                        Educational video URL

                        <input
                          type="url"
                          value={draft.video_url}
                          placeholder="https://..."
                          onChange={event =>
                            update("video_url", event.target.value)
                          }
                        />

                      </label>

                      <div className="dcc-resource-box">

                        <Video size={36}/>

                        <strong>
                          {draft.video_url
                            ? "Video link provided"
                            : "No video attached"}
                        </strong>

                        <p>
                          Attach an authorized educational
                          video for this lesson.
                        </p>

                        {/^https?:\/\//i.test(draft.video_url) && (

                          <a
                            href={draft.video_url}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Open video in new tab
                          </a>

                        )}

                      </div>

                    </>

                  )}

                  {tab === "resources" && (

                    <div className="dcc-resource-box">

                      <FolderOpen size={38}/>

                      <strong>
                        {lesson.resource_name
                          ? "Existing learning resource"
                          : "No resource attached"}
                      </strong>

                      <p>
                        {lesson.resource_name || "No file available"}
                      </p>

                      <small>
                        Secure resource uploads will be
                        connected in the next module.
                      </small>

                    </div>

                  )}

                  {tab === "preview" && (

                    <article className="dcc-preview">

                      <small>LESSON CONTENT PREVIEW</small>

                      <h2>{lesson.title}</h2>

                      <p>{draft.description}</p>

                      <hr/>

                      <div>
                        {draft.content || "No written content available."}
                      </div>

                    </article>

                  )}

                  <div className="dcc-notice">

                    <ShieldCheck size={21}/>

                    <div>

                      <strong>Academic record protection</strong>

                      <p>
                        {lesson.curriculum.is_active
                          ? "Content changes retain the existing lesson identity."
                          : "Historical curriculum. Editing is restricted."}
                      </p>

                      {!WRITE_ENABLED && (
                        <p>
                          Saving is disabled pending backend
                          verification.
                        </p>
                      )}

                    </div>

                  </div>

                  <label className="dcc-field">

                    Reason for content revision

                    <textarea
                      required
                      minLength={10}
                      maxLength={4000}
                      rows={3}
                      value={reason}
                      onChange={event =>
                        setReason(event.target.value)
                      }
                    />

                  </label>

                  <label className="dcc-field">

                    Director security PIN

                    <input
                      required
                      disabled={!WRITE_ENABLED}
                      type="password"
                      inputMode="numeric"
                      autoComplete="off"
                      pattern="[0-9]{6}"
                      maxLength={6}
                      value={pin}
                      onChange={event =>
                        setPin(
                          event.target.value
                            .replace(/\D/g, "")
                            .slice(0, 6)
                        )
                      }
                    />

                  </label>

                  {saveError && (
                    <div className="dcc-error">{saveError}</div>
                  )}

                  {success && (
                    <div className="dcc-success">{success}</div>
                  )}

                  <button
                    type="submit"
                    className="dcc-primary"
                    disabled={
                      !WRITE_ENABLED ||
                      !lesson.curriculum.is_active ||
                      !dirty ||
                      saving ||
                      pin.length !== 6 ||
                      reason.trim().length < 10
                    }
                  >

                    <Save size={18}/>

                    {!WRITE_ENABLED
                      ? "Awaiting backend verification"
                      : saving
                        ? "Saving lesson..."
                        : "Authorize and save content"}

                  </button>

                </form>

        {/* FTA_SHARED_RESOURCE_MANAGER_V1 */}

        {lesson?.id && (
          <DirectorResourceManager
            key={`academic-${lesson.id}`}
            programme="academic"
            lessonId={lesson.id}
          />
        )}


              </>

            )}

          </section>

        </div>

      )}

    </div>
  );
}
