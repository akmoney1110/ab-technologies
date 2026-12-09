import { useSearchParams } from "react-router-dom";

import {
    GraduationCap,
    BriefcaseBusiness,
} from "lucide-react";

import TeacherLiveClasses from "./TeacherLiveClasses";

import TeacherProfessionalLiveClasses
    from "./TeacherProfessionalLiveClasses";

import "./faculty-live.css";

export default function UnifiedTeacherLiveClasses() {
    const [params, setParams] = useSearchParams();

    const programme =
        params.get("programme") === "professional"
            ? "professional"
            : "academic";

    function changeProgramme(next) {
        if (next === programme) return;

        if (!window.confirm(
            "Switch teaching programme? Any open classroom connection will be left."
        )) return;

        setParams({programme: next});
    }

    return (
        <div className="unified-faculty-live">

            <header className="faculty-live-banner">
                <small>FIRST TECH ACADEMY</small>

                <h1>Live Classroom</h1>

                <p>
                    One teaching workspace for academic
                    and professional programmes.
                </p>
            </header>

            <div className="faculty-live-programmes">

                <button
                    className={
                        programme === "academic" ? "active" : ""
                    }
                    onClick={() =>
                        changeProgramme("academic")
                    }
                >
                    <GraduationCap size={30} />

                    <div>
                        <strong>Forms 1–6</strong>
                        <small>Academic classrooms</small>
                    </div>
                </button>

                <button
                    className={
                        programme === "professional" ? "active" : ""
                    }
                    onClick={() =>
                        changeProgramme("professional")
                    }
                >
                    <BriefcaseBusiness size={28} />

                    <div>
                        <strong>Professional Courses</strong>
                        <small>Professional classrooms</small>
                    </div>
                </button>

            </div>

            {programme === "academic"
                ? <TeacherLiveClasses />
                : <TeacherProfessionalLiveClasses />}

        </div>
    );
}
