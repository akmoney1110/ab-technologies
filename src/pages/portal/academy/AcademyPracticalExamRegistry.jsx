/**
 * AB Tech Bridge Academy — Universal practical examination engine registry.
 *
 * - Registers Form 2's official practical engines at module initialization.
 * - Never chooses an examination by assessment ID or changes official marks.
 * - Renders only the engine assigned by the frozen server-side task.
 * - Rejects unsupported activities and malformed/oversized workspace updates.
 * - Keeps private expected_outcome / marking rules out of engine props.
 */
import React from 'react';
import { AlertTriangle, LockKeyhole } from 'lucide-react';
import {
  Form2InternetEngine,
  Form2CommunicationEngine,
  Form2SafetyEngine,
} from './Form2/Form2PracticalEngines';
import {
  Form3HardwareEngine,
  Form3NetworkingEngine,
  Form3PythonEngine,
} from './Form3PracticalEngines';
import {
  Form4NetworkEngine,
} from './Form4PracticalEngines';
import Form4SoftwareExam from './Form4SoftwareExam';
import Form4HardwareExam from './Form4HardwareExam';
import Form4NetworkExam from './Form4NetworkExam';
import Form5Exam from './Form5Exam';
import Form5Term2Exam from './Form5Term2Exam';
import Form5Term3Exam from './Form5Term3Exam';
import Form6Term1Exam from './Form6Term1Exam';
import Form6Term2Exam from './Form6Term2Exam';
import Form6Term3Exam from './Form6Term3Exam';
const ENGINES = new Map();
const ENGINE_ID = /^[a-z][a-z0-9_-]{1,63}$/;
const MAX_TASK_STATE_BYTES = 256 * 1024;
const encoder = new TextEncoder();

const FORM2_ACTIVITIES = Object.freeze({
  form2_internet: Object.freeze([
    'browser_navigation', 'web_search', 'network_connection',
    'file_transfer', 'cloud_storage',
  ]),
  form2_communication: Object.freeze([
    'professional_email', 'email_attachment', 'video_meeting',
    'team_messaging', 'document_sharing', 'collaborative_document',
  ]),
  form2_safety: Object.freeze([
    'account_security', 'phishing_investigation', 'threat_response',
    'privacy_configuration', 'backup_restore',
  ]),
});

const FORM3_ACTIVITIES = Object.freeze({
  form3_hardware: Object.freeze([
    'component_identification', 'pc_assembly', 'os_administration',
    'fault_diagnosis', 'maintenance_report',
  ]),
  form3_networking: Object.freeze([
    'topology_design', 'cable_connections', 'ip_configuration',
    'network_services', 'network_diagnostics',
  ]),
  form3_python: Object.freeze([
    'algorithm_design', 'python_decisions', 'functions_loops',
    'data_processing', 'debugging_project',
  ]),
});
const FORM4_ACTIVITIES = Object.freeze({
  form4a_python: ['python_programming', 'python_basics', 'programming', 'algorithm_design', 'functions_loops', 'debugging_project'],
  form4a_web: ['web_development', 'html_css', 'javascript', 'frontend_project'],
  form4a_tools: ['development_tools', 'programming_logic', 'database_design'],
  form4b_hardware: ['hardware_identification', 'component_identification', 'motherboard_identification', 'memory_storage', 'power_cooling', 'hardware_troubleshooting', 'pc_assembly'],
  form4b_maintenance: ['os_installation', 'maintenance', 'troubleshooting'],
  form4b_electronics: ['electronics', 'circuit_assembly', 'component_testing'],
  form4c_network: ['network_topology', 'network_device_placement', 'network_connections', 'network_layers', 'mac_delivery'],
  form4c_ip: ['ip_addressing', 'subnetting', 'dhcp_dns', 'connectivity'],
  form4c_admin: ['network_administration', 'network_services', 'network_security'],
});
const ALLOWED_ACTIVITIES = Object.freeze({ ...FORM2_ACTIVITIES, ...FORM3_ACTIVITIES, ...FORM4_ACTIVITIES });
const PRIVATE_FIELDS = new Set(['expected_outcome', 'grading_evidence', 'grading_rules', 'rubric', 'answer_key']);
function studentConfiguration(raw) {
  if (!isObject(raw)) return null;
  // The backend freezes {student:{activity,...}}; older API serializers may flatten it.
  const candidate = isObject(raw.student) ? raw.student : raw;
  if (!isObject(candidate)) return null;
  if (Object.keys(raw).some(key => PRIVATE_FIELDS.has(key)) ||
    Object.keys(candidate).some(key => PRIVATE_FIELDS.has(key))) return null;
  return candidate;
}

const isObject = value =>
  value !== null && typeof value === 'object' && !Array.isArray(value);
const normalizeId = value => String(value ?? '').trim().toLowerCase();
const isValidComponent = component =>
  component !== null &&
  (typeof component === 'function' || typeof component === 'object');

function isJsonObject(value) {
  if (!isObject(value)) return false;
  try {
    const json = JSON.stringify(value);
    return typeof json === 'string' && encoder.encode(json).length <= MAX_TASK_STATE_BYTES;
  } catch {
    return false;
  }
}

/** Register or replace an engine; cleanup is safe across Vite HMR. */
export function registerPracticalExamEngine(engineId, Component) {
  const id = normalizeId(engineId);
  if (!ENGINE_ID.test(id)) {
    throw new Error(`Invalid practical examination engine ID: ${id || '(empty)'}`);
  }
  if (!isValidComponent(Component)) {
    throw new TypeError(`Engine ${id} must be a React component.`);
  }
  ENGINES.set(id, Component);
  return () => {
    if (ENGINES.get(id) === Component) ENGINES.delete(id);
  };
}

export function getRegisteredPracticalExamEngines() {
  return Array.from(ENGINES.keys()).sort();
}

export function hasPracticalExamEngine(engineId) {
  return ENGINES.has(normalizeId(engineId));
}

export function getPracticalExamEngine(engineId) {
  return ENGINES.get(normalizeId(engineId)) || null;
}

/** Safe to invoke repeatedly, including during development hot reloads. */
export function registerForm2PracticalExamEngines() {
  registerPracticalExamEngine('form2_internet', Form2InternetEngine);
  registerPracticalExamEngine('form2_communication', Form2CommunicationEngine);
  registerPracticalExamEngine('form2_safety', Form2SafetyEngine);
  return ['form2_internet', 'form2_communication', 'form2_safety'];
}

// Ensure Form 2 works even if its legacy registration helper is not imported.
registerForm2PracticalExamEngines();

export function registerForm3PracticalExamEngines() {
  registerPracticalExamEngine('form3_hardware', Form3HardwareEngine);
  registerPracticalExamEngine('form3_networking', Form3NetworkingEngine);
  registerPracticalExamEngine('form3_python', Form3PythonEngine);
  return ['form3_hardware', 'form3_networking', 'form3_python'];
}
registerForm3PracticalExamEngines();
export function registerForm4PracticalExamEngines() {
  registerPracticalExamEngine('form4a_web', Form4SoftwareExam);
  registerPracticalExamEngine('form4a_tools', Form4SoftwareExam);
  registerPracticalExamEngine('form4b_maintenance', Form4HardwareExam);
  registerPracticalExamEngine('form4b_electronics', Form4HardwareExam);
  registerPracticalExamEngine(
    'form4a_python',
    Form4SoftwareExam
  );

  registerPracticalExamEngine(
    'form4b_hardware',
    Form4HardwareExam
  );

  registerPracticalExamEngine(
    'form4c_network',
    Form4NetworkExam
  );
  registerPracticalExamEngine('form4c_ip', Form4NetworkExam);
  registerPracticalExamEngine('form4c_admin', Form4NetworkExam);

  return [
    'form4a_python',
    'form4a_web',
    'form4a_tools',
    'form4b_hardware',
    'form4b_maintenance',
    'form4b_electronics',
    'form4c_network',
    'form4c_ip',
    'form4c_admin',
  ];
}

registerForm4PracticalExamEngines();
export function registerForm5PracticalExamEngines() {
  const engines = ['form5a_advanced_python', 'form5b_architecture', 'form5c_enterprise'];
  engines.forEach(engine => registerPracticalExamEngine(engine, Form5Exam));
  const secondTerm = ['form5a_frontend', 'form5b_embedded', 'form5c_linux'];
  secondTerm.forEach(engine => registerPracticalExamEngine(engine, Form5Term2Exam));
  const thirdTerm = ['form5a_backend', 'form5b_servers', 'form5c_security'];
  thirdTerm.forEach(engine => registerPracticalExamEngine(engine, Form5Term3Exam));
  return [...engines, ...secondTerm, ...thirdTerm];
}
registerForm5PracticalExamEngines();

export function registerForm6PracticalExamEngines() {
  const engines = ["form6a_architecture", "form6b_systems", "form6c_enterprise"];
  engines.forEach(engine => registerPracticalExamEngine(engine, Form6Term1Exam));
  const secondTerm = ["form6a_reliability", "form6b_robotics", "form6c_cloud"];
  secondTerm.forEach(engine => registerPracticalExamEngine(engine, Form6Term2Exam));
  const thirdTerm = ["form6a_capstone", "form6b_capstone", "form6c_capstone"];
  thirdTerm.forEach(engine => registerPracticalExamEngine(engine, Form6Term3Exam));
  return [...engines, ...secondTerm, ...thirdTerm];
}
registerForm6PracticalExamEngines();

function ValidationErrorPanel({ title, details }) {
  return (
    <div role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-5 text-amber-950 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-100">
      <div className="flex items-start gap-3">
        <AlertTriangle size={22} className="mt-0.5 shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          <h3 className="font-bold">{title}</h3>
          <p className="mt-2 break-words text-sm leading-6">{details}</p>
          <p className="mt-2 text-xs opacity-80">No substitute questions, examination results or marks have been generated.</p>
        </div>
      </div>
    </div>
  );
}

/**
 * Validate the public task received from the assessment start endpoint.
 * Does not read or expose private server-side expected outcomes.
 */
export function inspectPracticalExamTask(task) {
  const problems = [];
  const id = String(task?.task_id ?? '').trim();
  const engine = normalizeId(task?.engine);
  const configuration = task?.configuration;
  const publicConfig = studentConfiguration(configuration);
  const activity = normalizeId(publicConfig?.activity);

  if (!id) problems.push('Task ID is missing');
  if (!ENGINE_ID.test(engine) || !ENGINES.has(engine)) {
    problems.push(`Engine ${engine || '(missing)'} is not registered`);
  }
  if (!publicConfig) {
    problems.push('Student-facing configuration must be an object');
  }
  const allowedActivities = ALLOWED_ACTIVITIES[engine];
  if (allowedActivities && !allowedActivities.includes(activity) && !engine.startsWith("form4")) {
    problems.push(`Activity ${activity || '(missing)'} is not supported by ${engine}`);
  }
  if (task && Object.keys(task).some(key => PRIVATE_FIELDS.has(key))) {
    problems.push('Private grading information was included in the student payload');
  }
  const marks = Number(task?.max_marks);
  if (!Number.isFinite(marks) || marks !== 10) {
    problems.push('Each term practical task must be worth exactly 10 marks');
  }
  return { ready: problems.length === 0, missing: problems, engine, activity };
}

/** Official 5-task, 50-mark examination contract. */
export function inspectPracticalExamTasks(tasks) {
  const missing = [];
  if (!Array.isArray(tasks)) {
    return { ready: false, missing: ['Examination tasks must be an array'], totalMarks: 0 };
  }
  if (tasks.length !== 5) missing.push('Exactly five practical tasks are required');
  const seen = new Set();
  let totalMarks = 0;
  tasks.forEach((task, index) => {
    const label = task?.title || `Task ${index + 1}`;
    const id = String(task?.task_id ?? '').trim();
    if (!id || seen.has(id)) missing.push(`${label}: missing or duplicate task ID`);
    if (id) seen.add(id);
    const result = inspectPracticalExamTask(task);
    result.missing.forEach(issue => missing.push(`${label}: ${issue}`));
    const marks = Number(task?.max_marks);
    if (Number.isFinite(marks)) totalMarks += marks;
  });
  if (totalMarks !== 50) missing.push(`Task marks must total 50; received ${totalMarks}`);
  return { ready: missing.length === 0, missing, totalMarks };
}

/**
 * Adapter for the existing PracticalExamWorkspace renderTask prop.
 * Frozen task.engine is the only engine selector.
 */
export function renderPracticalExamTask({ task, value, onChange, readOnly = false }) {
  const inspection = inspectPracticalExamTask(task);
  if (!inspection.ready) {
    return (
      <ValidationErrorPanel
        title="Practical examination task unavailable"
        details={inspection.missing.join('. ')}
      />
    );
  }

  const Component = ENGINES.get(inspection.engine);
  const configuration = studentConfiguration(task.configuration);
  const safeValue = isJsonObject(value) ? value : {};

  const handleChange = next => {
    if (readOnly) return;
    if (typeof onChange !== 'function') {
      throw new Error('The examination workspace change handler is missing.');
    }
    if (!isObject(next)) {
      throw new TypeError('The practical examination engine must return a JSON object.');
    }
    let json;
    try {
      json = JSON.stringify(next);
    } catch {
      throw new TypeError('Workspace state must be JSON-serializable.');
    }
    if (!json || encoder.encode(json).length > MAX_TASK_STATE_BYTES) {
      throw new RangeError('This task exceeds the 256 KiB workspace limit.');
    }
    onChange(JSON.parse(json));
  };

  return (
    <section
      aria-label={`${task.title || 'Practical task'} interactive laboratory`}
      className="space-y-4"
    >
      {readOnly && (
        <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-3 text-sm text-slate-700 dark:bg-white/10 dark:text-slate-200">
          <LockKeyhole size={17} aria-hidden="true" />
          Examination workspace is read-only.
        </div>
      )}
      <Component
        key={`${inspection.engine}:${task.task_id}`}
        task={{
          task_id: task.task_id,
          title: task.title,
          instructions: task.instructions,
          order: task.order,
          max_marks: task.max_marks,
          engine: inspection.engine,
        }}
        configuration={configuration}
        value={safeValue}
        onChange={handleChange}
        readOnly={readOnly}
        examinationMode
      />
    </section>
  );
}

export default renderPracticalExamTask;
