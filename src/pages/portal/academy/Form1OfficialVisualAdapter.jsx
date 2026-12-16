import Form1Term3VisualExam from './Form1Term3VisualExam';
import Form1Term2VisualExam from './Form1Term2VisualExam';
import React from 'react';
import { useParams } from 'react-router-dom';
import Form1PracticalLab from './Form1PracticalLab';
import Form1Term1VisualExam from './Form1Term1VisualExam';

export default function Form1OfficialVisualAdapter(props) {
    const { assessmentId } = useParams();

    const config =
        props.configuration?.student ||
        props.configuration ||
        {};

    const activity = String(config.activity || '').toLowerCase();

    const supported =
        (activity === 'hardware' &&
            Array.isArray(config.parts) &&
            Array.isArray(config.options)) ||

        (activity === 'classify' &&
            Array.isArray(config.items) &&
            Array.isArray(config.categories)) ||

        (activity === 'sequence' &&
            Array.isArray(config.items));

    const useVisual =
        String(assessmentId) === '2' &&
        supported;

    console.info('[FTA OFFICIAL VISUAL ENGINE]', {
        assessmentId,
        taskId: props.task?.task_id,
        activity,
        renderer: useVisual ? 'VISUAL' : 'ORIGINAL'
    });

    if (String(assessmentId) === '3' && ['desktop', 'files', 'sequence'].includes(activity)) {
        return <Form1Term2VisualExam {...props} configuration={config} />;
    }

    if (String(assessmentId) === '4' && ['document', 'spreadsheet', 'slides', 'browser'].includes(activity)) {
        return <Form1Term3VisualExam {...props} configuration={config} />;
    }

    if (!useVisual) {
        return <Form1PracticalLab {...props} />;
    }

    return (
        <div data-fta-visual-exam="term-1">
            <Form1Term1VisualExam
                {...props}
                configuration={config}
            />
        </div>
    );
}
