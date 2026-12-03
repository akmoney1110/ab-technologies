import React from 'react';
import PracticalExamWorkspace from '../PracticalExamWorkspace';
import { renderPracticalExamTask, inspectPracticalExamTasks } from '../AcademyPracticalExamRegistry';
import { getPracticalIdentity } from '../FormTermPracticalRegistry';

const TERM_NAMES = { 1: 'Internet Foundations', 2: 'Digital Communication', 3: 'Digital Safety' };
const TERM_ENGINES = { 1: 'form2_internet', 2: 'form2_communication', 3: 'form2_safety' };

function TermExam({ term, initialExam, renderTask, ...props }) {
  const identity = getPracticalIdentity(initialExam);
  const tasks = initialExam?.tasks;
  const inspection = inspectPracticalExamTasks(tasks);
  const wrongIdentity = identity.form !== 2 || identity.term !== term || !identity.isPractical;
  const wrongEngines = Array.isArray(tasks) && tasks.some(task => task.engine !== TERM_ENGINES[term]);
  if (wrongIdentity || wrongEngines || !inspection.ready) {
    const errors = [
      ...(wrongIdentity ? ['The server did not identify this attempt as the requested Form 2 term.'] : []),
      ...(wrongEngines ? ['One or more frozen tasks use the wrong term engine.'] : []),
      ...inspection.missing,
    ];
    return <div role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-950">
      <h2 className="text-lg font-bold">Examination configuration requires attention</h2>
      <p className="mt-2 text-sm">No replacement tasks or marks will be generated. Please contact the academy administrator.</p>
      <ul className="mt-3 list-disc pl-5 text-sm">{errors.map((e, i) => <li key={i}>{e}</li>)}</ul>
    </div>;
  }
  return <PracticalExamWorkspace {...props} initialExam={initialExam} renderTask={renderTask || renderPracticalExamTask}/>;
}
export function Form2Term1PracticalExam(props) { return <TermExam {...props} term={1}/>; }
export function Form2Term2PracticalExam(props) { return <TermExam {...props} term={2}/>; }
export function Form2Term3PracticalExam(props) { return <TermExam {...props} term={3}/>; }
export { TERM_NAMES, TERM_ENGINES };
