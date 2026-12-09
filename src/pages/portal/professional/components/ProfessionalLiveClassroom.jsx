import ClassroomCentre from "./ClassroomCentre.jsx";

export default function ProfessionalLiveClassroom({
    lessonId,
}) {
    return (
        <ClassroomCentre
            key={`lesson-${lessonId}`}
            lessonId={lessonId}
        />
    );
}
