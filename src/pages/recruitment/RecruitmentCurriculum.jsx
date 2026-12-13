import React, { useEffect, useState } from "react";

import {
  BookOpen,
  GraduationCap,
  BriefcaseBusiness,
  CheckCircle2,
  RefreshCw,
  Plus,
  X,
  Layers
} from "lucide-react";

import { API_BASE_URL } from "../../config/site.js";

import "./recruitmentCurriculum.css";

const API =
  (API_BASE_URL || "").replace(/\/$/, "") +
  "/api/learning/recruitment/curriculum/";

function preferenceKey(item) {
  return item.programme === "ACADEMIC"
    ? `academic-${item.term_id}`
    : `professional-${item.course_id}`;
}

function CurriculumModules({ modules = [] }) {
  if (!modules.length) {
    return (
      <p className="frc-empty">
        Curriculum modules are being prepared.
      </p>
    );
  }

  return (
    <div className="frc-modules">
      {modules.map((module, index) => (
        <section className="frc-module-expanded" key={module.id}>
          <div className="frc-module-heading">
            <Layers size={19} />

            <div>
              <small>MODULE {index + 1}</small>
              <h4>{module.title}</h4>
            </div>

            <span>{module.lessons.length} lessons</span>
          </div>

          <div className="frc-lessons">
            {module.lessons.map((lesson, number) => (
              <div key={lesson.id}>
                <span>
                  {String(number + 1).padStart(2, "0")}
                </span>

                <BookOpen size={15} />

                <p>{lesson.title}</p>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

export default function RecruitmentCurriculum({
  division,
  selected = [],
  onChange
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);

  const [formId, setFormId] = useState("");
  const [termId, setTermId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [courseId, setCourseId] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError("");

    async function load() {
      try {
        const response = await fetch(API, {
          cache: "no-store",
          signal: controller.signal,
          headers: {
            Accept: "application/json"
          }
        });

        if (!response.ok) {
          throw new Error(
            `Curriculum request failed (HTTP ${response.status}).`
          );
        }

        const result = await response.json();

        if (!Array.isArray(result.forms) ||
            !Array.isArray(result.professional)) {
          throw new Error(
            "The curriculum response is incomplete."
          );
        }

        if (!controller.signal.aborted) {
          setData(result);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => controller.abort();
  }, [reload]);

  const forms = data?.forms || [];
  const categories = data?.professional || [];

  const currentForm = forms.find(
    item => String(item.id) === formId
  );

  const terms = currentForm?.terms || [];

  const currentTerm = terms.find(
    item => String(item.id) === termId
  );

  const currentCategory = categories.find(
    item => String(item.id) === categoryId
  );

  const courses = currentCategory?.courses || [];

  const currentCourse = courses.find(
    item => String(item.id) === courseId
  );

  const academicPreference = currentForm && currentTerm
    ? {
        programme: "ACADEMIC",
        term_id: currentTerm.id,
        label: `${currentForm.name} — Term ${currentTerm.term_number}`
      }
    : null;

  const professionalPreference = currentCourse
    ? {
        programme: "PROFESSIONAL",
        course_id: currentCourse.id,
        label: currentCourse.title
      }
    : null;

  function isSelected(item) {
    return Boolean(item) && selected.some(
      existing =>
        preferenceKey(existing) === preferenceKey(item)
    );
  }

  function addPreference(item) {
    if (!item || isSelected(item)) return;

    onChange([...selected, item]);
  }

  function removePreference(item) {
    onChange(
      selected.filter(
        existing =>
          preferenceKey(existing) !== preferenceKey(item)
      )
    );
  }

  function changeForm(event) {
    setFormId(event.target.value);
    setTermId("");
  }

  function changeCategory(event) {
    setCategoryId(event.target.value);
    setCourseId("");
  }

  const academicCount = selected.filter(
    item => item.programme === "ACADEMIC"
  ).length;

  const professionalCount = selected.filter(
    item => item.programme === "PROFESSIONAL"
  ).length;

  return (
    <section className="frc-explorer">

      <header className="frc-header">
        <small>OFFICIAL ACADEMY CURRICULUM</small>

        <h3>Discover your teaching strengths.</h3>

        <p>
          Review the curriculum and select the academic
          terms or professional courses that match your
          qualifications and technical expertise.
        </p>
      </header>

      {loading && (
        <p className="frc-empty" role="status">
          Loading academy curriculum...
        </p>
      )}

      {error && (
        <div className="fr-alert" role="alert">
          <p>{error}</p>

          <button
            type="button"
            className="fr-btn fr-btn-secondary"
            onClick={() => setReload(value => value + 1)}
          >
            <RefreshCw size={16} /> Try again
          </button>
        </div>
      )}

      {!loading && !error && data && (
        <>
          <div className="frc-stats">
            <div>
              <strong>{data.summary.forms}</strong>
              <span>Academic Forms</span>
            </div>

            <div>
              <strong>{data.summary.terms}</strong>
              <span>Academic terms</span>
            </div>

            <div>
              <strong>{data.summary.lessons}</strong>
              <span>Academic lessons</span>
            </div>

            <div>
              <strong>
                {categories.reduce(
                  (total, category) =>
                    total + category.courses.length, 0
                )}
              </strong>
              <span>Professional courses</span>
            </div>
          </div>

          {division !== "PROFESSIONAL" && (
            <section className="frc-dropdown-panel">

              <div className="frc-panel-heading">
                <GraduationCap size={27} />

                <div>
                  <small>ACADEMIC DIVISION</small>
                  <h3>Forms 1–6</h3>
                </div>
              </div>

              <div className="frc-dropdown-grid">
                <label className="fr-field">
                  <span>Select academic Form</span>

                  <select
                    value={formId}
                    onChange={changeForm}
                  >
                    <option value="">
                      Choose a Form
                    </option>

                    {forms.map(form => (
                      <option
                        key={form.id}
                        value={String(form.id)}
                      >
                        {form.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="fr-field">
                  <span>Select academic term</span>

                  <select
                    value={termId}
                    onChange={event =>
                      setTermId(event.target.value)
                    }
                    disabled={!currentForm}
                  >
                    <option value="">
                      {currentForm
                        ? "Choose a term"
                        : "Select a Form first"}
                    </option>

                    {terms.map(term => (
                      <option
                        key={term.id}
                        value={String(term.id)}
                      >
                        Term {term.term_number}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {currentForm && (
                <p className="frc-description">
                  {currentForm.description}
                </p>
              )}

              {currentTerm && (
                <div className="frc-curriculum-preview">

                  <div className="frc-preview-heading">
                    <BookOpen size={23} />

                    <div>
                      <small>COMPLETE TERM CURRICULUM</small>

                      <h3>
                        {currentForm.name} — Term{" "}
                        {currentTerm.term_number}
                      </h3>
                    </div>
                  </div>

                  {currentTerm.subjects.map(subject => (
                    <section
                      className="frc-subject-expanded"
                      key={subject.id}
                    >
                      <small>ACADEMIC SUBJECT</small>
                      <h3>{subject.name}</h3>

                      <CurriculumModules
                        modules={subject.modules}
                      />
                    </section>
                  ))}

                  <button
                    type="button"
                    className="fr-btn fr-btn-primary frc-add"
                    disabled={isSelected(academicPreference)}
                    onClick={() =>
                      addPreference(academicPreference)
                    }
                  >
                    {isSelected(academicPreference) ? (
                      <>
                        <CheckCircle2 size={18} />
                        Preference already selected
                      </>
                    ) : (
                      <>
                        <Plus size={18} />
                        Add this teaching preference
                      </>
                    )}
                  </button>
                </div>
              )}
            </section>
          )}

          {division !== "FORMS" && (
            <section className="frc-dropdown-panel">

              <div className="frc-panel-heading">
                <BriefcaseBusiness size={27} />

                <div>
                  <small>PROFESSIONAL DIVISION</small>
                  <h3>Professional Courses</h3>
                </div>
              </div>

              <div className="frc-dropdown-grid">

                <label className="fr-field">
                  <span>Training category</span>

                  <select
                    value={categoryId}
                    onChange={changeCategory}
                  >
                    <option value="">
                      Choose a category
                    </option>

                    {categories.map(category => (
                      <option
                        key={category.id}
                        value={String(category.id)}
                      >
                        {category.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="fr-field">
                  <span>Professional course</span>

                  <select
                    value={courseId}
                    disabled={!currentCategory}
                    onChange={event =>
                      setCourseId(event.target.value)
                    }
                  >
                    <option value="">
                      {currentCategory
                        ? "Choose a course"
                        : "Select a category first"}
                    </option>

                    {courses.map(course => (
                      <option
                        key={course.id}
                        value={String(course.id)}
                      >
                        {course.title}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {!categories.length && (
                <p className="frc-empty">
                  No professional courses are currently
                  available for recruitment.
                </p>
              )}

              {currentCourse && (
                <div className="frc-curriculum-preview">

                  <div className="frc-preview-heading">
                    <BookOpen size={23} />

                    <div>
                      <small>PROFESSIONAL CURRICULUM</small>
                      <h3>{currentCourse.title}</h3>
                    </div>
                  </div>

                  <p className="frc-description">
                    {currentCourse.description}
                  </p>

                  <CurriculumModules
                    modules={currentCourse.modules}
                  />

                  <button
                    type="button"
                    className="fr-btn fr-btn-primary frc-add"
                    disabled={isSelected(professionalPreference)}
                    onClick={() =>
                      addPreference(professionalPreference)
                    }
                  >
                    {isSelected(professionalPreference) ? (
                      <>
                        <CheckCircle2 size={18} />
                        Preference already selected
                      </>
                    ) : (
                      <>
                        <Plus size={18} />
                        Add this teaching preference
                      </>
                    )}
                  </button>
                </div>
              )}
            </section>
          )}
        </>
      )}

      <section className="frc-selection">

        <div className="frc-selection-heading">
          <CheckCircle2 size={24} />

          <div>
            <h4>Your preferred teaching areas</h4>

            <p>
              {academicCount} academic terms ·{" "}
              {professionalCount} professional courses
            </p>
          </div>
        </div>

        {!selected.length && (
          <p className="frc-empty">
            Select a Form and term or professional course,
            review its curriculum and add your preference.
          </p>
        )}

        {selected.map(item => (
          <div
            className="frc-selected"
            key={preferenceKey(item)}
          >
            <CheckCircle2 size={17} />

            <span>{item.label}</span>

            <button
              type="button"
              aria-label={`Remove ${item.label}`}
              onClick={() => removePreference(item)}
            >
              <X size={18} />
            </button>
          </div>
        ))}

        <p className="frc-disclaimer">
          You may select multiple teaching areas.
          All preferences are subject to administrative
          review, assessment and official faculty appointment.
        </p>
      </section>
    </section>
  );
}
