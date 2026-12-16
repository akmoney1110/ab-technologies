import Form1OfficialVisualAdapter from './Form1OfficialVisualAdapter';
/**
 * AB Tech Bridge Academy — universal assessment route adapter.
 * Route: /portal/academy/assessments/:assessmentId
 *
 * This file only registers installed lab engines and passes the renderer to
 * StudentAssessmentPage. The parent page must independently route TERM exams
 * to the correct Form/Term component using assessment/enrollment metadata.
 */
import React from 'react';
import StudentAssessmentPage from './StudentAssessmentPage';
import Form1PracticalLab from './Form1PracticalLab';
import ComputerLabExamAdapter from './ComputerLabExamAdapter';
import {
  registerPracticalExamEngine,
  renderPracticalExamTask,
} from './AcademyPracticalExamRegistry';

registerPracticalExamEngine('form1_practical', Form1OfficialVisualAdapter);
registerPracticalExamEngine('computer_lab', ComputerLabExamAdapter);

export default function StudentAssessmentPageUniversalPractical() {
  return <StudentAssessmentPage renderPracticalTask={renderPracticalExamTask} />;
}
