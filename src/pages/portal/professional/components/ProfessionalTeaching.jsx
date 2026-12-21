import {
    SectionContent,
    ResourceCard,
    MediaPlayer,
    FactoryLearn,
    factoryLessonSections,
    lessonVideoItems,
} from '../../academy/StudentLessonPage.jsx';

const teachingTypes = [
    'ANIMATION',
    'INTERACTIVE',
    'COMPARISON',
    'EXAMPLE',
    'SUMMARY',
    'KNOWLEDGE_CHECK',
    'MODEL_3D',
];

import LessonDocument from '../../academy/LessonDocument';

import { normalizeMediaUrl } from '../../academy/StudentLessonPage.jsx';

export function hasStudyMaterials(lesson) {
    return Boolean(
        lesson?.content?.trim() ||
        lesson?.sections?.some(section =>
            section.section_type !== 'VIDEO' &&
            (
                section.content?.trim() ||
                section.file ||
                section.external_url ||
                section.configuration?.blocks?.length ||
                teachingTypes.includes(section.section_type)
            )
        )
    );
}

export function ProfessionalObjectives({ lesson }) {
    const objectives = lesson?.objectives || [];

    if (!objectives.length) {
        return <p className="fp-muted">
            Learning objectives have not been published yet.
        </p>;
    }

    return (
        <section className="space-y-4">
            <h3 className="text-lg font-bold text-[#10254C]">
                Learning objectives
            </h3>

            {objectives.map((objective, index) => (
                <div
                    key={objective.id}
                    className="flex gap-4 rounded-xl border border-slate-200 p-4"
                >
                    <span className="font-bold text-[#98753B]">
                        {String(index + 1).padStart(2, '0')}
                    </span>

                    <div>
                        <strong>{objective.title}</strong>

                        {objective.description && (
                            <p className="mt-2 text-sm leading-7">
                                {objective.description}
                            </p>
                        )}
                    </div>
                </div>
            ))}
        </section>
    );
}

// FTA_FACTORY_STUDENT_WORKSPACE_V1
export function ProfessionalStudyMaterials({ lesson }) {
    const published = factoryLessonSections(lesson);
    if (published.length) return <FactoryLearn sections={published} />;
    const sections = (lesson?.sections || []).filter(
        section => section.section_type !== 'VIDEO'
    );

    if (!hasStudyMaterials(lesson)) {
        return <p className="fp-muted">
            Teaching materials have not been published yet.
        </p>;
    }

    return (
        <div className="space-y-8">
            {lesson.content?.trim() && (
                <p className="whitespace-pre-wrap leading-8">
                    {lesson.content}
                </p>
            )}

            {sections.map(section => (
                <section
                    key={section.id}
                    className="space-y-4 border-b border-slate-200 pb-8"
                >
                    {section.title && (
                        <h3 className="text-xl font-bold text-[#10254C]">
                            {section.title}
                        </h3>
                    )}

                    {section.section_type === 'TEXT' &&
                        section.configuration?.template === 'illustrated_document'
                        ? <LessonDocument
                            section={section}
                            normalizeMediaUrl={normalizeMediaUrl}
                        />
                        : teachingTypes.includes(section.section_type)
                            ? <SectionContent section={section} />
                            : <SectionContent section={section} />
                    }
                </section>
            ))}
        </div>
    );
}

export function ProfessionalVideos({ lesson }) {
    const published = factoryLessonSections(lesson);
    const sections = (published.length ? published : lesson?.sections || []).filter(
        section => section.section_type === 'VIDEO'
    );
    const videos = lessonVideoItems(lesson, sections);

    if (!videos.length) {
        return <p className="fp-muted">
            Video lessons have not been published yet.
        </p>;
    }

    return (
        <div className="space-y-8">
            {videos.map((item, index) => (
                <section key={item.id ?? index} className="space-y-4">
                    <h3 className="font-bold">{item.title || "Lesson video"}</h3>
                    <MediaPlayer url={item.url} title={item.title} />
                    {item.content && <p className="whitespace-pre-wrap text-sm leading-7">{item.content}</p>}
                </section>
            ))}
        </div>
    );
}

export function ProfessionalResources({ lesson }) {
    const resources = [...(lesson?.resources || [])];

    if (lesson?.resource_file) {
        resources.unshift({
            id: 'main-resource',
            title: 'Lesson material',
            file: lesson.resource_file,
            is_downloadable: true,
        });
    }

    if (!resources.length) {
        return <p className="fp-muted">
            Additional learning resources have not been published yet.
        </p>;
    }

    return (
        <div className="space-y-4">
            {resources.map(resource =>
                resource.is_downloadable === false ? (
                    <div key={resource.id} className="rounded-xl border p-4">
                        <strong>{resource.title}</strong>
                        <p>{resource.description}</p>
                        <p className="fp-muted">
                            Protected resource viewing is not yet enabled.
                        </p>
                    </div>
                ) : (
                    <ResourceCard
                        key={resource.id}
                        resource={resource}
                    />
                )
            )}
        </div>
    );
}
