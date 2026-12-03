import catalog from './catalog.json';
export { catalog };
export const EMPTY_TERM2 = { events: [], answers: {} };
export function replay(lab, events) {
    if (!Array.isArray(events) || events.length > 250) throw new Error('Invalid activity history.');
    let state = { ...lab.initial };
    const done = new Set();
    for (const event of events) {
        const action = lab.actions.find(a => a.id === event?.id);
        if (!action || !available(action, state, done)) throw new Error('Invalid activity sequence.');
        if (action.input && event.value !== action.input.expected) throw new Error('Incorrect activity input.');
        state = { ...state, ...action.changes };
        if (action.task) done.add(action.id);
    }
    return { state, done };
}
export function available(action, state, done) {
    return Object.entries(action.requires).every(([k, v]) => state[k] === v) && (action.after || []).every(id => done.has(id));
}
export function ready(lab, workspace) {
    try {
        const { done } = replay(lab, workspace?.events);
        const answers = workspace?.answers;
        return lab.actions.filter(a => a.task).every(a => done.has(a.id)) && answers && Object.keys(answers).length === lab.questions.length && lab.questions.every(q => Object.hasOwn(q.options, answers[q.id]));
    } catch { return false; }
}
