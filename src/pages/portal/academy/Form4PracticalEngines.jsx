
import React, {
  useId,
  useMemo,
  useState,
} from "react";

import {
  Code2,
  FileCode2,
  FileText,
  Globe2,
  HardDrive,
  Network,
  ShieldCheck,
  Wrench,
  CircuitBoard,
  CheckCircle2,
  AlertTriangle,
  LockKeyhole,
  Terminal,
  RotateCcw,
} from "lucide-react";
import Form4TaskAssessment from "./practical-exams/Form4TaskAssessment";
// Use the file containing your existing uploaded components.
// Adjust this import path only if your file has another name.
import {
  HardwareBench,
  NetworkWorkbench,
} from "./Form4InteractiveWorkbenches";

// ============================================================
// 1. ENGINE REGISTRY
// ============================================================

const SPECS = Object.freeze({
  form4a_python: {
    name: "Python Programming",
    category: "Software Development",
    kind: "code",
    icon: Code2,
    files: ["main.py"],
    help: "Write, organize and submit Python source code.",
  },

  form4a_web: {
    name: "Web Development",
    category: "Software Development",
    kind: "web",
    icon: Globe2,
    files: ["index.html", "styles.css", "script.js"],
    help: "Build a web application using HTML, CSS and JavaScript.",
  },

  form4a_tools: {
    name: "Programming Logic & Development Tools",
    category: "Software Development",
    kind: "code",
    icon: Terminal,
    files: ["main.py", "schema.sql", "README.md"],
    help: "Develop programs, database schemas and technical documentation.",
  },

  form4b_hardware: {
    name: "Computer Hardware Fundamentals",
    category: "Computer Engineering",
    kind: "hardware",
    icon: CircuitBoard,
    fields: [
      "component_ids",
      "connections",
      "diagram_notes",
      "diagnosis",
    ],
    help: "Inspect computer hardware and complete the assigned practical tasks.",
  },

  form4b_maintenance: {
    name: "Operating Systems & Maintenance",
    category: "Computer Engineering",
    kind: "structured",
    icon: Wrench,
    fields: [
      "boot_mode",
      "partition_plan",
      "drivers",
      "maintenance_steps",
      "diagnosis",
    ],
    help: "Plan installation, maintenance and troubleshooting procedures.",
  },

  form4b_electronics: {
    name: "Electronics & Basic Repair",
    category: "Computer Engineering",
    kind: "structured",
    icon: HardDrive,
    fields: [
      "components",
      "circuit_connections",
      "measurements",
      "safety_checks",
      "diagnosis",
    ],
    help: "Inspect circuit components and document simulated measurements.",
  },

  form4c_network: {
    name: "Networking Fundamentals",
    category: "Networking",
    kind: "network",
    icon: Network,
    fields: [
      "devices",
      "links",
      "topology",
      "protocols",
      "notes",
    ],
    help: "Design network layouts, connect devices and analyze networking concepts.",
  },

  form4c_ip: {
    name: "IP Addressing & Communication",
    category: "Networking",
    kind: "structured",
    icon: Network,
    fields: [
      "hosts",
      "subnets",
      "gateways",
      "dhcp",
      "dns",
      "tests",
    ],
    help: "Configure IP addressing and examine connectivity.",
  },

  form4c_admin: {
    name: "Network Systems & Administration",
    category: "Networking",
    kind: "structured",
    icon: ShieldCheck,
    fields: [
      "interfaces",
      "services",
      "firewall",
      "commands",
      "logs",
      "diagnosis",
    ],
    help: "Configure network services and investigate administrative faults.",
  },
});

export const FORM4_ENGINES = Object.freeze(
  Object.keys(SPECS)
);

// ============================================================
// 2. UTILITIES
// ============================================================

const asObject = (value) =>
  value &&
    typeof value === "object" &&
    !Array.isArray(value)
    ? value
    : {};

const asText = (value) =>
  typeof value === "string" ? value : "";

const humanize = (value) =>
  String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) =>
      character.toUpperCase()
    );

const fieldPattern = /^[a-zA-Z][a-zA-Z0-9_]{0,63}$/;

function getTaskFields(task, spec) {
  const configured =
    task?.configuration?.student?.fields;

  if (Array.isArray(configured)) {
    return [
      ...new Set(
        configured.filter(
          (field) =>
            typeof field === "string" &&
            fieldPattern.test(field)
        )
      ),
    ];
  }

  return spec.fields || [];
}

function getTaskFiles(task, spec) {
  const configured =
    task?.configuration?.student?.files;

  if (
    Array.isArray(configured) &&
    configured.length
  ) {
    return [
      ...new Set(
        configured.filter(
          (file) =>
            typeof file === "string" &&
            /^[\w.-]{1,80}$/.test(file) &&
            file !== "." &&
            file !== ".."
        )
      ),
    ];
  }

  return spec.files || [];
}

function getFieldValue(state, field) {
  const value = state[field];

  if (typeof value === "string") {
    return value;
  }

  if (value == null) {
    return "";
  }

  return JSON.stringify(value, null, 2);
}

function countCompleted(fields, state) {
  return fields.filter((field) => {
    const value = state[field];

    if (typeof value === "string") {
      return value.trim().length > 0;
    }

    if (Array.isArray(value)) {
      return value.length > 0;
    }

    if (value && typeof value === "object") {
      return Object.keys(value).length > 0;
    }

    return value !== null &&
      value !== undefined &&
      value !== "";
  }).length;
}

// ============================================================
// 3. REUSABLE UI
// ============================================================

function SectionCard({
  title,
  description,
  children,
  className = "",
}) {
  return (
    <section
      className={`overflow-hidden rounded-2xl border border-slate-700/80 bg-slate-900/80 ${className}`}
    >
      {(title || description) && (
        <div className="border-b border-slate-700/70 px-5 py-4">
          {title && (
            <h4 className="font-semibold text-slate-100">
              {title}
            </h4>
          )}

          {description && (
            <p className="mt-1 text-xs leading-5 text-slate-400">
              {description}
            </p>
          )}
        </div>
      )}

      <div className="p-5">{children}</div>
    </section>
  );
}

function TaskNotice({ children, tone = "info" }) {
  const warning = tone === "warning";

  return (
    <div
      className={`flex items-start gap-3 rounded-xl border p-4 text-xs leading-6 ${warning
        ? "border-amber-700/40 bg-amber-950/20 text-amber-200"
        : "border-slate-700 bg-slate-900/60 text-slate-400"
        }`}
    >
      {warning ? (
        <AlertTriangle
          size={17}
          className="mt-1 shrink-0"
        />
      ) : (
        <ShieldCheck
          size={17}
          className="mt-1 shrink-0 text-cyan-400"
        />
      )}

      <div>{children}</div>
    </div>
  );
}

// ============================================================
// 4. CODE EDITOR
// ============================================================

function CodeEditor({
  filename,
  value,
  onChange,
  readOnly,
}) {
  const id = useId();

  const lineCount = Math.max(
    16,
    asText(value).split("\n").length
  );

  const lineNumbers = useMemo(
    () =>
      Array.from(
        { length: lineCount },
        (_, index) => index + 1
      ),
    [lineCount]
  );

  const handleKeyDown = (event) => {
    if (readOnly || event.key !== "Tab") {
      return;
    }

    event.preventDefault();

    const element = event.currentTarget;
    const start = element.selectionStart;
    const end = element.selectionEnd;

    const next =
      value.slice(0, start) +
      "    " +
      value.slice(end);

    onChange(next);

    requestAnimationFrame(() => {
      element.selectionStart = start + 4;
      element.selectionEnd = start + 4;
    });
  };

  return (
    <div className="overflow-hidden rounded-xl border border-slate-700 bg-[#080f1e]">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-4 py-3">
        <div className="flex items-center gap-2">
          <FileCode2
            size={16}
            className="text-cyan-400"
          />
          <span className="font-mono text-xs text-slate-200">
            {filename}
          </span>
        </div>

        <span className="text-xs text-slate-500">
          {readOnly ? "Read only" : "Editable"}
        </span>
      </div>

      <div className="flex max-h-[650px] min-h-[360px] overflow-auto">
        <div
          aria-hidden="true"
          className="min-w-[52px] select-none border-r border-slate-800 bg-slate-950 px-3 py-4 text-right font-mono text-[13px] leading-6 text-slate-600"
        >
          {lineNumbers.map((number) => (
            <div key={number}>{number}</div>
          ))}
        </div>

        <label
          htmlFor={id}
          className="min-w-0 flex-1"
        >
          <span className="sr-only">
            Source code for {filename}
          </span>

          <textarea
            id={id}
            spellCheck={false}
            readOnly={readOnly}
            value={value}
            onChange={(event) =>
              onChange(event.target.value)
            }
            onKeyDown={handleKeyDown}
            wrap="off"
            className="min-h-[360px] w-full min-w-[500px] resize-y bg-transparent p-4 font-mono text-[13px] leading-6 text-cyan-100 outline-none placeholder:text-slate-600"
            placeholder={`Start writing ${filename}...`}
          />
        </label>
      </div>
    </div>
  );
}

function CodeWorkspace({
  task,
  spec,
  state,
  update,
  readOnly,
}) {
  const files = useMemo(
    () => getTaskFiles(task, spec),
    [task, spec]
  );

  const [activeFile, setActiveFile] = useState(
    files[0] || null
  );

  const currentFile = files.includes(activeFile)
    ? activeFile
    : files[0];

  const storedFiles = asObject(state.files);

  // Compatibility with the Python grader:
  // The first Python file is also saved as state.code.
  const fileValue =
    typeof storedFiles[currentFile] === "string"
      ? storedFiles[currentFile]
      : currentFile === "main.py"
        ? asText(state.code)
        : "";

  const updateFile = (nextValue) => {
    const next = {
      files: {
        ...storedFiles,
        [currentFile]: nextValue,
      },
    };

    if (currentFile === "main.py") {
      next.code = nextValue;
    }

    update(next);
  };

  const completedFiles = files.filter((file) => {
    const content =
      storedFiles[file] ??
      (file === "main.py" ? state.code : "");

    return asText(content).trim().length > 0;
  }).length;

  return (
    <div className="space-y-5">
      <SectionCard
        title="Development workspace"
        description="Write and organize the source files required by this examination task."
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Source files"
            className="flex flex-wrap gap-2"
          >
            {files.map((file) => (
              <button
                key={file}
                type="button"
                role="tab"
                aria-selected={currentFile === file}
                onClick={() => setActiveFile(file)}
                className={`rounded-lg border px-3 py-2 font-mono text-xs transition ${currentFile === file
                  ? "border-cyan-400 bg-cyan-400/15 text-cyan-200"
                  : "border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-500"
                  }`}
              >
                {file}
              </button>
            ))}
          </div>

          <span className="text-xs text-slate-400">
            {completedFiles}/{files.length} files edited
          </span>
        </div>

        <CodeEditor
          filename={currentFile}
          value={fileValue}
          onChange={updateFile}
          readOnly={readOnly}
        />

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <span>
            {fileValue.length.toLocaleString()} characters
          </span>

          <span>
            {fileValue.split("\n").length} lines
          </span>
        </div>
      </SectionCard>

      <TaskNotice tone="warning">
        Code is stored as examination evidence. It is not
        executed inside this browser. Any automated testing
        must use the academy's separately isolated execution
        service.
      </TaskNotice>
    </div>
  );
}

// ============================================================
// 5. STRUCTURED ANSWER WORKSPACE
// ============================================================

function AnswerField({
  field,
  value,
  onChange,
  readOnly,
}) {
  const id = useId();
  const text = getFieldValue(value, field);

  return (
    <div className="space-y-2">
      <label
        htmlFor={id}
        className="block text-sm font-semibold text-slate-200"
      >
        {humanize(field)}
      </label>

      <textarea
        id={id}
        rows={3}
        readOnly={readOnly}
        value={text}
        onChange={(event) =>
          onChange(field, event.target.value)
        }
        placeholder={`Enter ${humanize(field).toLowerCase()}...`}
        className="w-full resize-y rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm leading-6 text-slate-100 outline-none transition focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/10"
      />
    </div>
  );
}

function StructuredWorkspace({
  task,
  spec,
  state,
  update,
  readOnly,
}) {
  const fields = useMemo(
    () => getTaskFields(task, spec),
    [task, spec]
  );

  const completed = countCompleted(fields, state);

  if (!fields.length) {
    return (
      <TaskNotice tone="warning">
        This task has no configured response fields.
        The examination administrator must configure
        the task before it can be completed.
      </TaskNotice>
    );
  }

  return (
    <SectionCard
      title="Practical response sheet"
      description="Complete the required fields for this specific task."
    >
      <div className="mb-6 flex items-center justify-between gap-4">
        <p className="text-xs text-slate-400">
          Required response fields
        </p>

        <span className="rounded-full bg-slate-800 px-3 py-1 text-xs font-semibold text-cyan-200">
          {completed}/{fields.length} filled
        </span>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {fields.map((field) => (
          <AnswerField
            key={field}
            field={field}
            value={state}
            readOnly={readOnly}
            onChange={(name, nextValue) =>
              update({ [name]: nextValue })
            }
          />
        ))}
      </div>

      <p className="mt-5 text-xs leading-5 text-slate-500">
        A completed field is not necessarily a correct
        answer. Examination marks are determined by
        the server-side grader.
      </p>
    </SectionCard>
  );
}

// ============================================================
// 6. INTERACTIVE HARDWARE / NETWORK WORKSPACES
// ============================================================

function InteractiveWorkspace({
  engine,
  task,
  spec,
  state,
  update,
  readOnly,
}) {
  const isHardware = engine === "form4b_hardware";
  const isNetwork = engine === "form4c_network";

  const activity =
    task?.configuration?.student?.activity || "topology";

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-700 bg-slate-900/60 p-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-slate-100">
              Interactive Practical Laboratory
            </h3>
            <p className="mt-1 text-xs text-slate-400">
              Explore the equipment and complete the
              examination activity.
            </p>
          </div>

          <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
            Task {task.order} of 5
          </span>
        </div>

        {isHardware && (
          <HardwareBench
            task={task}
            value={state}
            readOnly={readOnly}
            onChange={(nextState) => {
              update(nextState);
            }}
          />
        )}

        {isNetwork && (
          <NetworkWorkbench
            task={task}
            value={state}
            mode={activity}
            readOnly={readOnly}
            onChange={(nextState) => {
              update(nextState);
            }}
          />
        )}
      </div>

      <Form4TaskAssessment
        engine={engine}
        task={task}
        value={state}
        readOnly={readOnly}
        onChange={(nextState) => {
          update(nextState);
        }}
      />

      <TaskNotice>
        The laboratory and assessment share one task
        workspace. Your responses are submitted to
        the academy's examination grading service.
      </TaskNotice>
    </div>
  );
}

// ============================================================
// 7. MAIN ENGINE
// ============================================================

export function Form4PracticalEngine({
  engine,
  task,
  value = {},
  onChange,
  readOnly = false,
}) {
  const spec = SPECS[engine];

  const state = asObject(value);

  if (!spec) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-rose-800 bg-rose-950/30 p-6 text-rose-200"
      >
        Unsupported Form 4 practical engine.
      </div>
    );
  }

  const Icon = spec.icon;

  const update = (patch, replace = false) => {
    if (
      readOnly ||
      typeof onChange !== "function"
    ) {
      return;
    }

    onChange(
      replace
        ? { ...state, ...patch }
        : { ...state, ...patch }
    );
  };

  const isCode =
    spec.kind === "code" ||
    spec.kind === "web";

  const isInteractive =
    spec.kind === "hardware" ||
    spec.kind === "network";

  return (
    <div className="space-y-6 text-slate-100">
      <header className="overflow-hidden rounded-2xl border border-slate-700 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/40">
        <div className="p-5 sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-cyan-300">
              {spec.category}
            </span>

            <span className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-950/60 px-3 py-1.5 text-xs text-slate-300">
              {readOnly ? (
                <LockKeyhole size={13} />
              ) : (
                <CheckCircle2 size={13} />
              )}

              {readOnly
                ? "Review mode"
                : "Practical workspace"}
            </span>
          </div>

          <div className="flex items-start gap-4">
            <div className="rounded-2xl border border-cyan-700/40 bg-cyan-500/10 p-3 text-cyan-300">
              <Icon size={27} />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                {spec.name}
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                {spec.help}
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-700/70 bg-slate-950/40 px-5 py-5 sm:px-7">
          <div className="mb-2 flex flex-wrap justify-between gap-3">
            <h3 className="font-semibold text-slate-100">
              {task?.title || "Practical task"}
            </h3>

            <span className="text-sm font-bold text-cyan-300">
              {task?.max_marks ?? 10} marks
            </span>
          </div>

          <p className="whitespace-pre-wrap text-sm leading-7 text-slate-300">
            {task?.instructions ||
              "Follow the examination instructions and complete the assigned activity."}
          </p>
        </div>
      </header>

      {isCode ? (
        <CodeWorkspace
          task={task}
          spec={spec}
          state={state}
          update={update}
          readOnly={readOnly}
        />
      ) : isInteractive ? (
        <InteractiveWorkspace
          engine={engine}
          task={task}
          spec={spec}
          state={state}
          update={update}
          readOnly={readOnly}
        />
      ) : (
        <StructuredWorkspace
          task={task}
          spec={spec}
          state={state}
          update={update}
          readOnly={readOnly}
        />
      )}

      <footer className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck
            size={15}
            className="text-cyan-400"
          />
          Examination evidence
        </div>

        <span className="text-xs text-slate-500">
          Saved by the parent examination session
        </span>
      </footer>
    </div>
  );
}

// ============================================================
// 8. COMPATIBILITY EXPORT
// ============================================================

export function renderForm4Task({
  task,
  value,
  onChange,
  readOnly = false,
  sessionEngine,
}) {
  const frozenEngine =
    task?.engine ||
    task?.configuration?.student?.engine ||
    task?.configuration?.engine;

  if (
    !FORM4_ENGINES.includes(sessionEngine) ||
    frozenEngine !== sessionEngine ||
    task?.task_id == null
  ) {
    return (
      <div role="alert" className="p-5 text-rose-300">
        Invalid or mismatched Form 4 practical task.
      </div>
    );
  }

  return (
    <Form4PracticalEngine
      key={String(task.task_id)}
      engine={sessionEngine}
      task={task}
      value={value}
      onChange={readOnly ? undefined : onChange}
      readOnly={readOnly}
    />
  );
}

export default Form4PracticalEngine;

/**
 * Form 4 practical examination adapters.
 *
 * Each adapter connects the universal examination registry
 * to the existing Form4PracticalEngine.
 */

function createForm4EngineAdapter(engineId) {
  function Form4EngineAdapter({
    task,
    configuration,
    value = {},
    onChange,
    readOnly = false,
  }) {
    // The universal registry supplies student configuration
    // separately, while the existing Form 4 engine expects
    // it inside task.configuration.student.
    const adaptedTask = {
      ...task,
      engine: engineId,
      configuration: {
        ...asObject(task?.configuration),
        student: asObject(configuration?.student || configuration || task?.configuration?.student),
      },
    };

    return (
      <Form4PracticalEngine
        engine={engineId}
        task={adaptedTask}
        value={value}
        onChange={onChange}
        readOnly={readOnly}
      />
    );
  }

  Form4EngineAdapter.displayName =
    `Form4Engine_${engineId}`;

  return Form4EngineAdapter;
}

export const Form4PythonEngine =
  createForm4EngineAdapter("form4a_python");

export const Form4HardwareEngine =
  createForm4EngineAdapter("form4b_hardware");

export const Form4NetworkEngine =
  createForm4EngineAdapter("form4c_network");
