import {
    useEffect,
    useRef,
    useState,
} from 'react';

import { Link } from 'react-router-dom';

import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    BookOpenCheck,
    CheckCircle2,
    ChevronDown,
    ChevronRight,
    ClipboardCheck,
    FileText,
    FlaskConical,
    GraduationCap,
    LayoutDashboard,
    List,
    LockKeyhole,
    Maximize,
    Minimize,
    MessageSquare,
    Megaphone,
    NotebookPen,
    PanelLeftClose,
    PanelLeftOpen,
    PlayCircle,
    Star,
    Video,
} from 'lucide-react';

import ProfessionalPractical from './ProfessionalPractical.jsx';
import ProfessionalLiveClassroom from './ProfessionalLiveClassroom.jsx';

import {
    ProfessionalDiscussions,
    ProfessionalReviews,
    ProfessionalAnnouncements,
} from './ProfessionalCommunity.jsx';

import ProfessionalNotes from './ProfessionalNotes.jsx';
import ProfessionalAssessment from './ProfessionalAssessment.jsx';

import {
    ProfessionalObjectives,
    ProfessionalStudyMaterials,
    ProfessionalVideos,
    ProfessionalResources,
    hasStudyMaterials,
} from './ProfessionalTeaching.jsx';

import '../styles/lesson.css';

const root = '/portal/academy/professional';

const primaryTabs = [
    ['Overview', LayoutDashboard],
    ['Learn', BookOpen],
    ['Video', PlayCircle],
    ['Practical', FlaskConical],
    ['Resources', FileText],
    ['Assessment', ClipboardCheck],
];

const secondaryTabs = [
    ['Notes', NotebookPen],
    ['Discussions', MessageSquare],
    ['Live Classroom', Video],
    ['Reviews', Star],
    ['Announcements', Megaphone],
];

const descriptions = {
    Overview: 'Understand the purpose and objectives of this lesson.',
    Learn: 'Explore concepts, illustrations and interactive study materials.',
    Video: 'Develop your understanding through visual demonstrations.',
    Practical: 'Apply your knowledge through hands-on exercises.',
    Resources: 'Access supporting materials for your learning.',
    Assessment: 'Demonstrate your understanding of this lesson.',
    Notes: 'Capture important ideas in your personal notebook.',
    Discussions: 'Exchange ideas and learn with fellow students.',
    'Live Classroom': 'Connect with your instructor in real time.',
    Reviews: 'Share feedback about your learning experience.',
    Announcements: 'Stay informed about important academic updates.',
};

const fullscreenTabs = [
    'Learn',
    'Video',
    'Practical',
];

function percent(value) {
    const number = Number(value);
    return Number.isFinite(number)
        ? Math.min(100, Math.max(0, number))
        : 0;
}

function lessonStatus(item) {
    if (item.completed) return 'Completed';
    if (!item.unlocked) return 'Locked';

    if (item.status === 'ASSESSMENT_REQUIRED') {
        return 'Assessment required';
    }

    if (item.status === 'ASSESSMENT_PENDING') {
        return 'Assessment pending';
    }

    return Number(item.progress) > 0
        ? 'In progress'
        : 'Not started';
}

function Curriculum({
    data,
    lessonId,
    all,
    onClose,
}) {
    const completed = all.filter(l => l.completed).length;

    return (
        <aside className="fls-curriculum">

            <div className="fls-curriculum-header">
                <div>
                    <small>YOUR LEARNING PATH</small>
                    <h2>Course content</h2>
                </div>

                <button
                    type="button"
                    className="fls-icon-button"
                    aria-label="Hide curriculum"
                    onClick={onClose}
                >
                    <PanelLeftClose size={18}/>
                </button>
            </div>

            <div className="fls-course-progress">

                <span>Academic progress</span>

                <strong>
                    {percent(data.academic_progress)}%
                </strong>

                <progress
                    value={percent(data.academic_progress)}
                    max={100}
                />

                <small>
                    {completed} of {all.length} lessons completed
                </small>

            </div>

            <div className="fls-module-list">

                {data.modules.map((module, i) => (
                    <details
                        key={module.id}
                        open={
                            module.lessons.some(
                                l => String(l.id) === lessonId
                            ) || undefined
                        }
                    >
                        <summary>

                            <span className="fls-module-number">
                                {String(i + 1).padStart(2, '0')}
                            </span>

                            <span className="fls-module-title">
                                <strong>{module.title}</strong>

                                <small>
                                    {module.completed_lessons}
                                    /{module.total_lessons} completed
                                </small>
                            </span>

                            {module.unlocked
                                ? <ChevronDown size={15}/>
                                : <LockKeyhole size={14}/>
                            }

                        </summary>

                        <div className="fls-module-lessons">

                            {module.lessons.map(item => {
                                const active =
                                    String(item.id) === lessonId;

                                const Icon = !item.unlocked
                                    ? LockKeyhole
                                    : item.completed
                                        ? CheckCircle2
                                        : PlayCircle;

                                const content = (
                                    <>
                                        <Icon size={17}/>

                                        <span>
                                            <strong>{item.title}</strong>
                                            <small>
                                                {lessonStatus(item)}
                                            </small>
                                        </span>
                                    </>
                                );

                                return item.unlocked ? (
                                    <Link
                                        key={item.id}
                                        to={`${root}/lessons/${item.id}`}
                                        className="fls-lesson-link"
                                        aria-current={
                                            active ? 'page' : undefined
                                        }
                                    >
                                        {content}
                                    </Link>
                                ) : (
                                    <div
                                        key={item.id}
                                        className="fls-lesson-link fls-locked"
                                        aria-disabled="true"
                                    >
                                        {content}
                                    </div>
                                );
                            })}

                        </div>
                    </details>
                ))}

            </div>
        </aside>
    );
}

export default function ProfessionalLesson({
    data,
    lesson,
    lessonId,
    all,
    index,
    busy,
    save,
    refreshProgress,
}) {
    const [tab, setTab] = useState('Learn');
    const [curriculum, setCurriculum] = useState(true);
    const [expanded, setExpanded] = useState(false);
    const [nativeFullscreen, setNativeFullscreen] = useState(false);
    const [fullscreenNotice, setFullscreenNotice] = useState('');

    const studioRef = useRef(null);
    const contentRef = useRef(null);

    const module = data.modules.find(
        m => m.lessons.some(
            l => String(l.id) === lessonId
        )
    );

    const moduleIndex = data.modules.indexOf(module);

    const available = hasStudyMaterials(lesson);

    const readingRecorded =
        lesson?.reading_completed === true ||
        Number(lesson?.progress) === 100;

    const fullscreenAvailable =
        fullscreenTabs.includes(tab);

    const isExpanded = expanded || nativeFullscreen;

    useEffect(() => {
        const studio = studioRef.current;

        function syncFullscreen() {
            const active =
                document.fullscreenElement === studio;

            setNativeFullscreen(active);
        }

        document.addEventListener(
            'fullscreenchange',
            syncFullscreen
        );

        return () => {
            document.removeEventListener(
                'fullscreenchange',
                syncFullscreen
            );

            if (document.fullscreenElement === studio) {
                document.exitFullscreen?.().catch(() => {});
            }
        };
    }, []);

    useEffect(() => {
        if (!expanded) return;

        const previousOverflow =
            document.body.style.overflow;

        document.body.style.overflow = 'hidden';

        function escape(event) {
            if (event.key === 'Escape') {
                setExpanded(false);
            }
        }

        document.addEventListener('keydown', escape);

        return () => {
            document.body.style.overflow = previousOverflow;

            document.removeEventListener(
                'keydown',
                escape
            );
        };
    }, [expanded]);

    async function exitFullscreen() {
        setExpanded(false);
        setFullscreenNotice('');

        if (
            document.fullscreenElement === studioRef.current
        ) {
            try {
                await document.exitFullscreen();
            } catch {
                setFullscreenNotice(
                    'Press Escape to leave browser full screen.'
                );
            }
        }
    }

    async function toggleFullscreen() {
        if (isExpanded) {
            await exitFullscreen();
            return;
        }

        setFullscreenNotice('');

        const studio = studioRef.current;

        if (studio?.requestFullscreen) {
            try {
                await studio.requestFullscreen();
                return;
            } catch {
                // Use the expanded viewport fallback.
            }
        }

        setExpanded(true);
    }

    async function selectTab(next) {
        if (!fullscreenTabs.includes(next) && isExpanded) {
            await exitFullscreen();
        }

        setTab(next);
    }

    const previous =
        index > 0 && all[index - 1]?.unlocked
            ? all[index - 1]
            : null;

    const next =
        index >= 0 && all[index + 1]?.unlocked
            ? all[index + 1]
            : null;

    function renderContent() {
        switch (tab) {
            case 'Overview':
                return (
                    <>
                        <p className="fls-introduction">
                            {lesson.description ||
                                'Lesson introduction has not been prepared yet.'}
                        </p>

                        <ProfessionalObjectives lesson={lesson}/>
                    </>
                );

            case 'Learn':
                return (
                    <>
                        <div className="fls-reading-document">
                            <ProfessionalStudyMaterials lesson={lesson}/>
                        </div>

                        <div className="fls-reading-completion">
                            <div className="fls-completion-icon">
                                <BookOpenCheck size={26}/>
                            </div>

                            <div className="fls-completion-copy">
                                <h3>
                                    {readingRecorded
                                        ? 'Reading progress recorded'
                                        : 'Finished studying this lesson?'}
                                </h3>

                                <p>
                                    Reading progress is separate from
                                    academic completion.
                                </p>
                            </div>

                            <button
                                type="button"
                                className="fls-primary"
                                disabled={
                                    busy ||
                                    !available ||
                                    readingRecorded
                                }
                                onClick={save}
                            >
                                {busy
                                    ? 'Saving...'
                                    : readingRecorded
                                        ? 'Reading recorded'
                                        : 'Record reading progress'}

                                <CheckCircle2 size={17}/>
                            </button>
                        </div>
                    </>
                );

            case 'Video':
                return <ProfessionalVideos lesson={lesson}/>;

            case 'Practical':
                return (
                    <ProfessionalPractical
                        key={lessonId}
                        lessonId={lessonId}
                    />
                );

            case 'Resources':
                return <ProfessionalResources lesson={lesson}/>;

            case 'Assessment':
                return (
                    <ProfessionalAssessment
                        key={lessonId}
                        lessonId={lessonId}
                        onCompleted={refreshProgress}
                    />
                );

            case 'Notes':
                return (
                    <ProfessionalNotes
                        key={lessonId}
                        lessonId={lessonId}
                    />
                );

            case 'Discussions':
                return (
                    <ProfessionalDiscussions
                        key={lessonId}
                        lessonId={lessonId}
                    />
                );

            case 'Reviews':
                return (
                    <ProfessionalReviews
                        key={lessonId}
                        lessonId={lessonId}
                    />
                );

            case 'Announcements':
                return (
                    <ProfessionalAnnouncements
                        key={lessonId}
                        lessonId={lessonId}
                    />
                );

            case 'Live Classroom':
                return (
                    <ProfessionalLiveClassroom
                        key={lessonId}
                        lessonId={lessonId}
                    />
                );

            default:
                return null;
        }
    }

    if (!lesson) {
        return (
            <div className="fls-loading" role="status">
                Loading your lesson...
            </div>
        );
    }

    return (
        <div
            ref={studioRef}
            className={[
                'fls-studio',
                curriculum ? '' : 'fls-curriculum-hidden',
                expanded ? 'fls-expanded' : '',
                isExpanded ? 'fls-immersive' : '',
            ].join(' ')}
            data-section={tab}
        >

            <header className="fls-toolbar">

                <div className="fls-toolbar-left">

                    {!isExpanded && (
                        <Link
                            to={root}
                            className="fls-back"
                        >
                            <ArrowLeft size={17}/>
                            <span>Dashboard</span>
                        </Link>
                    )}

                    {!isExpanded && (
                        <button
                            type="button"
                            className="fls-icon-button"
                            onClick={() => setCurriculum(v => !v)}
                            aria-label={
                                curriculum
                                    ? 'Hide curriculum'
                                    : 'Show curriculum'
                            }
                            aria-expanded={curriculum}
                        >
                            {curriculum
                                ? <PanelLeftClose size={19}/>
                                : <PanelLeftOpen size={19}/>}
                        </button>
                    )}

                </div>

                <div className="fls-studio-brand">
                    <GraduationCap size={21}/>

                    <div>
                        <strong>Learning Studio</strong>
                        <small>FIRST TECH ACADEMY</small>
                    </div>
                </div>

                <div className="fls-toolbar-right">

                    {(fullscreenAvailable || isExpanded) && (
                        <button
                            type="button"
                            className="fls-fullscreen-button"
                            onClick={toggleFullscreen}
                        >
                            {isExpanded
                                ? <Minimize size={17}/>
                                : <Maximize size={17}/>}

                            <span>
                                {isExpanded
                                    ? 'Exit full screen'
                                    : 'Full screen'}
                            </span>
                        </button>
                    )}

                </div>

            </header>

            {fullscreenNotice && (
                <p className="fls-notice" role="status">
                    {fullscreenNotice}
                </p>
            )}

            <div className="fls-layout">

                <div className="fls-curriculum-container">
                    <Curriculum
                        data={data}
                        lessonId={lessonId}
                        all={all}
                        onClose={() => setCurriculum(false)}
                    />
                </div>

                <main className="fls-main">

                    <section className="fls-lesson-hero">

                        <div className="fls-breadcrumb">
                            <span>{data.title}</span>
                            <ChevronRight size={13}/>
                            <span>{module?.title}</span>
                        </div>

                        <div className="fls-lesson-meta">
                            {moduleIndex >= 0 && (
                                <span>
                                    MODULE {
                                        String(moduleIndex + 1)
                                            .padStart(2, '0')
                                    }
                                </span>
                            )}

                            {index >= 0 && (
                                <span>
                                    LESSON {index + 1} OF {all.length}
                                </span>
                            )}
                        </div>

                        <h1>{lesson.title}</h1>

                        {lesson.description && (
                            <p>{lesson.description}</p>
                        )}

                        <div className="fls-lesson-state">

                            <span className={
                                lesson.completed
                                    ? 'fls-state-done'
                                    : ''
                            }>
                                {lesson.completed
                                    ? <CheckCircle2 size={15}/>
                                    : <BookOpen size={15}/>}

                                {lesson.completed
                                    ? 'Lesson completed'
                                    : readingRecorded
                                        ? 'Reading recorded'
                                        : 'Reading not completed'}
                            </span>

                            {!lesson.completed && readingRecorded && (
                                <span>
                                    <ClipboardCheck size={15}/>

                                    {lesson.academic_status ===
                                        'ASSESSMENT_PENDING'
                                        ? 'Assessment pending publication'
                                        : 'Assessment required'}
                                </span>
                            )}

                        </div>

                    </section>

                    <div className="fls-navigation">

                        <nav
                            className="fls-primary-tabs"
                            aria-label="Learning sections"
                        >
                            {primaryTabs.map(([name, Icon]) => (
                                <button
                                    type="button"
                                    key={name}
                                    aria-pressed={tab === name}
                                    onClick={() => selectTab(name)}
                                >
                                    <Icon size={18}/>
                                    {name}
                                </button>
                            ))}
                        </nav>

                        <nav
                            className="fls-secondary-tabs"
                            aria-label="Learning support"
                        >
                            {secondaryTabs.map(([name, Icon]) => (
                                <button
                                    type="button"
                                    key={name}
                                    aria-pressed={tab === name}
                                    onClick={() => selectTab(name)}
                                >
                                    <Icon size={16}/>
                                    {name}
                                </button>
                            ))}
                        </nav>

                    </div>

                    <section
                        ref={contentRef}
                        className="fls-content"
                        aria-label={tab}
                    >

                        <header className="fls-content-heading">
                            <div>
                                <small>LEARNING EXPERIENCE</small>
                                <h2>{tab}</h2>
                                <p>{descriptions[tab]}</p>
                            </div>

                            {fullscreenAvailable && (
                                <button
                                    type="button"
                                    className="fls-icon-button"
                                    onClick={toggleFullscreen}
                                    aria-label={
                                        isExpanded
                                            ? 'Exit full screen'
                                            : `Expand ${tab}`
                                    }
                                >
                                    {isExpanded
                                        ? <Minimize size={20}/>
                                        : <Maximize size={20}/>}
                                </button>
                            )}
                        </header>

                        <div className="fls-content-body">
                            {renderContent()}
                        </div>

                    </section>

                    {!isExpanded && (
                        <nav
                            className="fls-lesson-navigation"
                            aria-label="Lesson navigation"
                        >
                            {previous ? (
                                <Link to={`${root}/lessons/${previous.id}`}>
                                    <ArrowLeft size={19}/>

                                    <span>
                                        <small>PREVIOUS LESSON</small>
                                        <strong>{previous.title}</strong>
                                    </span>
                                </Link>
                            ) : <span/>}

                            {next ? (
                                <Link
                                    className="fls-next"
                                    to={`${root}/lessons/${next.id}`}
                                >
                                    <span>
                                        <small>NEXT LESSON</small>
                                        <strong>{next.title}</strong>
                                    </span>

                                    <ArrowRight size={19}/>
                                </Link>
                            ) : index >= 0 && index < all.length - 1 ? (
                                <span className="fls-next-locked">
                                    <LockKeyhole size={17}/>
                                    Next lesson locked
                                </span>
                            ) : null}
                        </nav>
                    )}

                </main>

            </div>

        </div>
    );
}
