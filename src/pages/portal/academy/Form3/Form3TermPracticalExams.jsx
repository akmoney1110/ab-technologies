import React from 'react';
import PracticalExamWorkspace from '../PracticalExamWorkspace';
import {renderPracticalExamTask,inspectPracticalExamTasks} from '../AcademyPracticalExamRegistry';
import {getPracticalIdentity} from '../FormTermPracticalRegistry';
export const TERM_NAMES={1:'Computer Architecture & Hardware',2:'Networking & Infrastructure',3:'Python Programming & Software Development'};
export const TERM_ENGINES={1:'form3_hardware',2:'form3_networking',3:'form3_python'};
function TermExam({term,initialExam,renderTask,...props}) {
 const identity=getPracticalIdentity(initialExam); const tasks=initialExam?.tasks;
 const inspection=inspectPracticalExamTasks(tasks);
 const wrong=identity.form!==3||identity.term!==term||!identity.isPractical;
 const wrongEngines=Array.isArray(tasks)&&tasks.some(t=>t.engine!==TERM_ENGINES[term]);
 if(wrong||wrongEngines||!inspection.ready) return <div role="alert" className="rounded-2xl border border-amber-300 bg-amber-50 p-6 text-amber-950"><h2 className="font-bold">Examination configuration requires attention</h2><p className="mt-2 text-sm">No substitute tasks or marks will be generated. Contact the administrator.</p><ul className="mt-3 list-disc pl-5 text-sm">{[...(wrong?['Incorrect Form 3 examination identity.']:[]),...(wrongEngines?['Unexpected term engine.']:[]),...inspection.missing].map((x,i)=><li key={i}>{x}</li>)}</ul></div>;
 return <PracticalExamWorkspace {...props} initialExam={initialExam} renderTask={renderTask||renderPracticalExamTask}/>;
}
export function Form3Term1PracticalExam(props){return <TermExam {...props} term={1}/>;}
export function Form3Term2PracticalExam(props){return <TermExam {...props} term={2}/>;}
export function Form3Term3PracticalExam(props){return <TermExam {...props} term={3}/>;}
