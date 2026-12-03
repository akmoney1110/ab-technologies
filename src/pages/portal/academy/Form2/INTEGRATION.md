# Form 2 practical examinations — integration

Copy the Form2 directory next to `StudentAssessmentPage.jsx`, `PracticalExamWorkspace.jsx`, `AcademyPracticalExamRegistry.jsx`, and `FormTermPracticalRegistry.js`.

The updated `StudentAssessmentPage.jsx` imports `registerForm2Examinations()` before rendering. Do not register these engines in a second route wrapper unless needed for that separate route.

## Required backend start response

- `assessment.scope = "TERM"`
- `assessment.form_number = 2`
- `assessment.term_number = 1 | 2 | 3`
- `mode = "PRACTICAL_EXAM"`
- `attempt.id`, `attempt.remaining_seconds` or server-time-qualified `expires_at`
- `tasks`: five frozen objects, each with `task_id`, `title`, `instructions`, `max_marks: 10`, `engine`, `configuration`
- `workspace_state`: existing persisted state when resuming

Each term's tasks must all use the matching engine:
- Term 1: `form2_internet` with activities `browser_navigation`, `web_search`, `network_connection`, `file_transfer`, `cloud_storage`
- Term 2: `form2_communication` with activities `professional_email` (or `email_attachment`), `video_meeting`, `team_messaging`, `document_sharing`, `collaborative_document`
- Term 3: `form2_safety` with activities `account_security`, `phishing_investigation`, `threat_response`, `privacy_configuration`, `backup_restore`

Example frozen task (illustrative only):
```json
{
  "task_id": "form2-t1-browser-001",
  "title": "Navigate a website",
  "instructions": "Use the address bar to visit the assigned website.",
  "max_marks": 10,
  "engine": "form2_internet",
  "configuration": {
    "activity": "browser_navigation",
    "sites": [{ "id": "academy", "url": "https://academy.example.test", "title": "Academy Portal", "description": "Practice website" }]
  }
}
```

### Activity scenario inputs
- `browser_navigation`: `sites: [{id,url,title,description}]`
- `web_search`: `search_results: [{id,title,url,snippet,keywords:[]}]`
- `network_connection`: `networks: [{id,name,type,security}]`
- `file_transfer`, `cloud_storage`, `document_sharing`, `backup_restore`: `files: [{id,name,size}]`
- `professional_email`: `files: [{id,name}]`
- `video_meeting`: `participants: [{id,name}]`
- `team_messaging`: `messages: [{sender,text}]`
- `collaborative_document`: `document_title`, `initial_content`
- `phishing_investigation`, `threat_response`: `items: [{id,title,description}]`
- `privacy_configuration`: `settings: [{id,name,description,default_enabled}]`

## Endpoints used by existing PracticalExamWorkspace
- `PUT /academic/practical-exams/{attemptId}/workspace/` with `{workspace_state}`
- `POST /academic/practical-exams/{attemptId}/submit/` with `{workspace_state}`
- `POST /academic/practical-exams/{attemptId}/timeout/`

These endpoints must be implemented and verified against your Django URL configuration. The frontend does not provide or calculate scores. Server-side grading must verify the task snapshot, evidence, permissions, deadlines, and Form cycle. `__reviewed` is only a student checklist flag and must never count as marks. Never put answer keys or grading rubrics in `configuration`.

## Limitations
- This is an interactive simulated laboratory, not a real internet browser, email service, or security scanner.
- These files do not implement Django grading or create assessment records.
- The provided `PracticalExamWorkspace` currently permits an automatic start if `initialExam` is missing; the dedicated wrappers require a provided official attempt, preventing that path.
- The main page's legacy Form 1 hardcoded assessment-ID mapping is untouched; plan a separate backend-metadata migration before reusing those IDs.
- Do not use actual passwords in the practice password field. Only password-characteristics evidence is persisted.
