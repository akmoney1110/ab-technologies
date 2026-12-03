import { registerFormTermPractical } from '../FormTermPracticalRegistry';
import { registerPracticalExamEngine } from '../AcademyPracticalExamRegistry';
import { Form2InternetEngine, Form2CommunicationEngine, Form2SafetyEngine } from './Form2PracticalEngines';
import { Form2Term1PracticalExam, Form2Term2PracticalExam, Form2Term3PracticalExam } from './Form2TermExaminations';

let registered = false;
export function registerForm2Examinations() {
  if (registered) return;
  registerPracticalExamEngine('form2_internet', Form2InternetEngine);
  registerPracticalExamEngine('form2_communication', Form2CommunicationEngine);
  registerPracticalExamEngine('form2_safety', Form2SafetyEngine);
  registerFormTermPractical(2, 1, Form2Term1PracticalExam);
  registerFormTermPractical(2, 2, Form2Term2PracticalExam);
  registerFormTermPractical(2, 3, Form2Term3PracticalExam);
  registered = true;
}
