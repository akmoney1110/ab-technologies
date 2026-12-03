"""Form 1 term practical examination drafts. Safe and idempotent.
Run: python manage.py shell < seed_form1_practical_exams.py
Default: dry-run. To write: FORM1_PRACTICAL_APPLY=1 python manage.py shell < seed_form1_practical_exams.py
NEVER publishes automatically. Existing student attempts and grades are untouched.
"""
import os
from django.db import transaction
from learning.models import AcademicAssessment, TermPracticalExam, PracticalExamTask, PracticalExamSession

CATEGORIES = ['Input device', 'Output device', 'Storage device', 'Processing component']
def task(title, instructions, activity, config, expected, lessons):
    return dict(title=title, instructions=instructions, engine='form1_practical', max_marks=10,
                configuration={'student':dict(activity=activity, heading=title, prompt=instructions, lesson_ids=lessons, **config)},
                expected_outcome=expected)

EXAMS = {
2: [
 task('Identify a computer workstation', 'Inspect the illustrated workstation and identify its four numbered components.', 'hardware', {'parts':[{'id':'display','number':1},{'id':'tower','number':2},{'id':'keys','number':3},{'id':'pointer','number':4}], 'options':['Monitor','System unit','Keyboard','Mouse','Printer','Router']}, {'identifications':{'display':'Monitor','tower':'System unit','keys':'Keyboard','pointer':'Mouse'}}, [1,4,6,11,12]),
 task('Classify computer hardware', 'Place each named device in the correct functional category.', 'classify', {'categories':CATEGORIES,'items':[{'id':'keyboard','label':'Keyboard'},{'id':'monitor','label':'Monitor'},{'id':'ssd','label':'SSD'},{'id':'cpu','label':'CPU'},{'id':'mouse','label':'Mouse'}]}, {'answers':{'keyboard':'Input device','monitor':'Output device','ssd':'Storage device','cpu':'Processing component','mouse':'Input device'}}, [3,6,7,8,11,12]),
 task('Recognise computer types', 'Classify each computer by its form factor.', 'classify', {'categories':['Desktop','Laptop','Tablet','Smartphone'],'items':[{'id':'tower_pc','label':'Computer with a separate tower and monitor'},{'id':'notebook','label':'Portable clamshell computer with built-in keyboard'},{'id':'touch_slate','label':'Handheld touch-screen slate'},{'id':'pocket_phone','label':'Pocket-sized touchscreen phone'}]}, {'answers':{'tower_pc':'Desktop','notebook':'Laptop','touch_slate':'Tablet','pocket_phone':'Smartphone'}}, [4,5]),
 task('Demonstrate the IPO cycle', 'Arrange the steps of a computer processing cycle in their correct order.', 'sequence', {'items':[{'id':'output','label':'Display or play the result'},{'id':'input','label':'Enter data with an input device'},{'id':'store','label':'Save the result for future use'},{'id':'process','label':'Process data using the CPU'}]}, {'sequence':['input','process','output','store']}, [1,2,3]),
 task('Distinguish software types', 'Classify each software example correctly.', 'classify', {'categories':['System software','Application software'],'items':[{'id':'os','label':'Operating system'},{'id':'word','label':'Word processor'},{'id':'driver','label':'Device driver'},{'id':'browser','label':'Web browser'},{'id':'spreadsheet','label':'Spreadsheet program'}]}, {'answers':{'os':'System software','word':'Application software','driver':'System software','browser':'Application software','spreadsheet':'Application software'}}, [9,10]),
],
3: [
 task('Operate the desktop', 'Open Files and Settings, use a desktop command, then close an application. Double-click icons to open them.', 'desktop', {'desktopIcons':['Files','Settings','Browser'],'commands':['View','Open','Properties','Help']}, {'required_actions':['open:Files','open:Settings','close:Files']}, [13,14,15,16]),
 task('Organise files and folders', 'Create a folder called Academy, rename it to Form1, and move it to Documents.', 'files', {'initialFiles':[{'id':'readme','name':'Readme.txt','kind':'file','location':'Desktop'}]}, {'required_history':['create:Academy','rename:','move:']}, [17,18,19]),
 task('Practice safe computer startup', 'Put these actions in the correct order for a safe computer session.', 'sequence', {'items':[{'id':'shutdown','label':'Save work and shut down safely'},{'id':'power','label':'Turn on the computer'},{'id':'login','label':'Sign in to your account'},{'id':'work','label':'Open the needed application'}]}, {'sequence':['power','login','work','shutdown']}, [13,14,23]),
 task('Use settings and account security', 'Use the virtual desktop Settings app to inspect basic options and then lock the computer.', 'desktop', {'desktopIcons':['Settings','Files'],'commands':['Display','Sound','Accounts','Security']}, {'required_actions':['open:Settings','Settings:Accounts','Settings:Security','system:Lock']}, [21,22,23]),
 task('Troubleshoot a basic computer issue', 'Arrange the safest troubleshooting actions from first to last.', 'sequence', {'items':[{'id':'describe','label':'Identify and describe the problem'},{'id':'check','label':'Check simple connections and settings'},{'id':'restart','label':'Restart safely if appropriate'},{'id':'report','label':'Report the issue if it persists'}]}, {'sequence':['describe','check','restart','report']}, [20,24]),
],
4: [
 task('Typing and keyboard accuracy', 'Type the following sentence accurately in the document editor: Technology helps us learn, create and solve problems. Save it as TypingPractice.docx.', 'document', {}, {'required_text':'Technology helps us learn, create and solve problems.','filename':'TypingPractice.docx'}, [25,26,27]),
 task('Create and format a document', 'Create a document titled My Digital Skills. Include a short paragraph, apply bold formatting, and name the document MyDigitalSkills.docx.', 'document', {}, {'required_title':'My Digital Skills','style':{'bold':True},'filename':'MyDigitalSkills.docx'}, [27,28]),
 task('Enter spreadsheet data and formulas', 'Enter Item in A1, Cost in B1, and numeric costs in B2 and B3. Calculate the total in B4 using =SUM(B2:B3).', 'spreadsheet', {}, {'cells':{'A1':'Item','B1':'Cost','B4':'=SUM(B2:B3)'},'numeric_cells':['B2','B3']}, [29,30,31]),
 task('Design a two-slide presentation', 'Create at least two slides explaining safe computer use. Give both slides meaningful titles and content.', 'slides', {}, {'minimum_slides':2,'require_titles':True,'require_content':True}, [32,33,34]),
 task('Practice web research and email', 'Use the simulated browser to search for computer safety and draft a polite email explaining one safety tip. No email will actually be sent.', 'browser', {}, {'required_search':'computer safety','require_email':True}, [35,36]),
]
}

def inspect():
    for assessment_id, specs in EXAMS.items():
        a=AcademicAssessment.objects.select_related('subject__term__level').get(pk=assessment_id)
        assert a.scope=='TERM' and a.assessment_type=='FINAL_EXAM' and int(a.total_marks)==50, f'Unexpected assessment {a.pk}'
        assert a.subject.term.level.code=='FORM-1', f'Not Form 1: {a.pk}'
        assert sum(x['max_marks'] for x in specs)==50
        existing=TermPracticalExam.objects.filter(assessment=a).first()
        print(f'{a.pk}: {a.title} | term={a.subject.term.term_number} | tasks={len(specs)} | total=50 | existing={bool(existing)} | published={getattr(existing,"is_published",False)}')
        if existing and (existing.is_published or PracticalExamSession.objects.filter(exam=existing).exists()):
            raise RuntimeError(f'Assessment {a.pk} already has a published or attempted practical exam; refusing to modify it.')
        if existing and PracticalExamTask.objects.filter(exam=existing).count():
            raise RuntimeError(f'Assessment {a.pk} already has tasks; refusing to overwrite them.')

inspect()
if os.environ.get('FORM1_PRACTICAL_APPLY')=='1':
    with transaction.atomic():
        for assessment_id, specs in EXAMS.items():
            a=AcademicAssessment.objects.get(pk=assessment_id)
            exam,created=TermPracticalExam.objects.get_or_create(assessment=a,defaults={
                'engine':'term_practical', 'configuration':{'student':{'form':'FORM-1','term':a.subject.term.term_number,'mode':'PRACTICAL_EXAM'}},
                'instructions':'Complete five interactive practical activities. Your work is saved as evidence. Official marks are awarded by the academy.',
                'is_published':False,'version':1})
            if not created and PracticalExamTask.objects.filter(exam=exam).exists():
                continue
            for order,spec in enumerate(specs,1):
                PracticalExamTask.objects.create(exam=exam,order=order,**spec)
            print(f'CREATED DRAFT: assessment {assessment_id} / practical exam {exam.pk} / 5 tasks / 50 marks')
    print('DRAFTS CREATED. NOT PUBLISHED. No official results modified.')
else:
    print('DRY RUN ONLY. Set FORM1_PRACTICAL_APPLY=1 to create unpublished drafts.')
