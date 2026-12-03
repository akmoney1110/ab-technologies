
import React from "react";

import {
  Form4PracticalEngine,
  FORM4_ENGINES,
} from "./Form4PracticalEngines";

const SUPPORTED_ENGINES = new Set(FORM4_ENGINES);

const isObject = (value) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value);

function InvalidTask({ message }) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-rose-800/60 bg-rose-950/30 p-6 text-rose-200"
    >
      <h3 className="font-semibold">
        Examination workspace unavailable
      </h3>

      <p className="mt-2 text-sm leading-6">
        {message}
      </p>
    </div>
  );
}

export function renderForm4FrozenTask({
  task,
  value = {},
  onChange,
  readOnly = false,
  sessionEngine,
}) {
  if (!isObject(task)) {
    return (
      <InvalidTask message="The frozen examination task is invalid." />
    );
  }

  if (!SUPPORTED_ENGINES.has(sessionEngine)) {
    return (
      <InvalidTask message="The examination engine is not supported." />
    );
  }

  const configuredEngine =
    task.configuration?.student?.engine ||
    task.configuration?.engine;

  const frozenEngine = task.engine;

  if (!frozenEngine) {
    return (
      <InvalidTask message="The frozen task does not declare an examination engine." />
    );
  }

  if (
    frozenEngine !== sessionEngine ||
    (configuredEngine &&
      configuredEngine !== sessionEngine)
  ) {
    return (
      <InvalidTask message="This task does not belong to the active examination." />
    );
  }

  const taskId = task.task_id;

  if (
    taskId === null ||
    taskId === undefined ||
    String(taskId).trim() === ""
  ) {
    return (
      <InvalidTask message="The frozen examination task has no valid identifier." />
    );
  }

  const maxMarks = Number(task.max_marks);

  if (
    !Number.isFinite(maxMarks) ||
    maxMarks !== 10
  ) {
    return (
      <InvalidTask message="The examination task has an invalid marking allocation." />
    );
  }

  return (
    <Form4PracticalEngine
      key={`${sessionEngine}:${taskId}`}
      engine={sessionEngine}
      task={task}
      value={isObject(value) ? value : {}}
      onChange={
        !readOnly && typeof onChange === "function"
          ? onChange
          : undefined
      }
      readOnly={readOnly}
    />
  );
}

export { FORM4_ENGINES };

export default renderForm4FrozenTask;
