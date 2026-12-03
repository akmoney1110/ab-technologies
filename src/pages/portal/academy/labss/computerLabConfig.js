
/**
 * AB Tech Bridge Academy
 * Lesson-driven computer practical laboratory.
 *
 * Each lesson controls the activities available to students.
 * Unspecified activities remain disabled unless defaults allow them.
 */

export const COMPUTER_LAB_DEFAULTS = {
    engine: "computer_lab",
    version: 1,

    model: {
        device: "desktop",
        showExternalView: true,
        showInternalView: false,
    },

    display: {
        theme: "educational",
        showInstructions: true,
        showProgress: true,
        showFeedback: true,
        showPartsList: true,
    },

    activities: {
        rotation: true,
        zoom: true,
        exploration: true,
        identification: false,
        componentInspection: false,
        matching: false,
        openingCase: false,
        closingCase: false,
        disassembly: false,
        assembly: false,
        cableConnection: false,
        troubleshooting: false,
        simulation: false,
    },

    assessment: {
        enabled: false,
        required: false,
        saveProgress: true,
        allowRetry: true,
    },
};

function toObject(value) {
    return value &&
        typeof value === "object" &&
        !Array.isArray(value)
        ? value
        : {};
}

function toBoolean(value, fallback) {
    return typeof value === "boolean" ? value : fallback;
}

/**
 * Normalize backend lesson configuration.
 */
export function normalizeComputerLabConfig(rawConfig = {}) {
    const raw = toObject(rawConfig);

    const rawModel = toObject(raw.model);
    const rawDisplay = toObject(raw.display);
    const rawActivities = toObject(raw.activities);
    const rawAssessment = toObject(raw.assessment);

    const activities = {};

    Object.keys(COMPUTER_LAB_DEFAULTS.activities).forEach(
        (activity) => {
            activities[activity] = toBoolean(
                rawActivities[activity],
                COMPUTER_LAB_DEFAULTS.activities[activity]
            );
        }
    );

    return {
        engine: raw.engine || COMPUTER_LAB_DEFAULTS.engine,

        version: Number.isFinite(Number(raw.version))
            ? Number(raw.version)
            : COMPUTER_LAB_DEFAULTS.version,

        model: {
            device:
                rawModel.device ||
                COMPUTER_LAB_DEFAULTS.model.device,

            showExternalView: toBoolean(
                rawModel.showExternalView,
                COMPUTER_LAB_DEFAULTS.model.showExternalView
            ),

            showInternalView: toBoolean(
                rawModel.showInternalView,
                COMPUTER_LAB_DEFAULTS.model.showInternalView
            ),
        },

        display: {
            theme:
                rawDisplay.theme ||
                COMPUTER_LAB_DEFAULTS.display.theme,

            showInstructions: toBoolean(
                rawDisplay.showInstructions,
                COMPUTER_LAB_DEFAULTS.display.showInstructions
            ),

            showProgress: toBoolean(
                rawDisplay.showProgress,
                COMPUTER_LAB_DEFAULTS.display.showProgress
            ),

            showFeedback: toBoolean(
                rawDisplay.showFeedback,
                COMPUTER_LAB_DEFAULTS.display.showFeedback
            ),

            showPartsList: toBoolean(
                rawDisplay.showPartsList,
                COMPUTER_LAB_DEFAULTS.display.showPartsList
            ),
        },

        activities,

        assessment: {
            enabled: toBoolean(
                rawAssessment.enabled,
                COMPUTER_LAB_DEFAULTS.assessment.enabled
            ),

            required: toBoolean(
                rawAssessment.required,
                COMPUTER_LAB_DEFAULTS.assessment.required
            ),

            saveProgress: toBoolean(
                rawAssessment.saveProgress,
                COMPUTER_LAB_DEFAULTS.assessment.saveProgress
            ),

            allowRetry: toBoolean(
                rawAssessment.allowRetry,
                COMPUTER_LAB_DEFAULTS.assessment.allowRetry
            ),
        },
    };
}

/**
 * Check whether an activity is enabled.
 */
export function isLabActivityEnabled(configuration, activity) {
    if (
        !Object.prototype.hasOwnProperty.call(
            COMPUTER_LAB_DEFAULTS.activities,
            activity
        )
    ) {
        return false;
    }

    return normalizeComputerLabConfig(configuration)
        .activities[activity] === true;
}

/**
 * LESSON 1: Introduction to Computers.
 *
 * External exploration, identification and matching.
 * No opening, removal or assembly of internal components.
 */
export const COMPUTER_INTRODUCTION_LESSON = {
    engine: "computer_lab",
    version: 1,

    model: {
        device: "desktop",
        showExternalView: true,
        showInternalView: false,
    },

    activities: {
        rotation: true,
        zoom: true,
        exploration: true,
        identification: true,
        componentInspection: true,
        matching: true,

        openingCase: false,
        closingCase: false,
        disassembly: false,
        assembly: false,
        cableConnection: false,

        troubleshooting: false,
        simulation: false,
    },

    assessment: {
        enabled: true,
        required: true,
        saveProgress: true,
        allowRetry: true,
    },
};

/**
 * LESSON 2: Understanding Internal Components.
 *
 * Open the system unit and inspect internal components.
 * Students cannot remove or install components.
 */
export const COMPUTER_INTERNAL_COMPONENTS_LESSON = {
    engine: "computer_lab",
    version: 1,

    model: {
        device: "desktop",
        showExternalView: true,
        showInternalView: true,
    },

    activities: {
        rotation: true,
        zoom: true,
        exploration: true,
        identification: true,
        componentInspection: true,
        matching: true,

        openingCase: true,
        closingCase: true,
        disassembly: false,
        assembly: false,
        cableConnection: false,

        troubleshooting: false,
        simulation: false,
    },

    assessment: {
        enabled: true,
        required: true,
        saveProgress: true,
        allowRetry: true,
    },
};

/**
 * LESSON 3: Practical Computer Assembly.
 *
 * Students can remove, position, install and connect components.
 */
export const COMPUTER_ASSEMBLY_LESSON = {
    engine: "computer_lab",
    version: 1,

    model: {
        device: "desktop",
        showExternalView: true,
        showInternalView: true,
    },

    activities: {
        rotation: true,
        zoom: true,
        exploration: true,
        identification: true,
        componentInspection: true,
        matching: true,

        openingCase: true,
        closingCase: true,
        disassembly: true,
        assembly: true,
        cableConnection: true,

        troubleshooting: false,
        simulation: false,
    },

    assessment: {
        enabled: true,
        required: true,
        saveProgress: true,
        allowRetry: true,
    },
};

/**
 * LESSON 4: Computer Troubleshooting.
 *
 * Students investigate faults and diagnose problems.
 * Assembly and disassembly remain disabled.
 */
export const COMPUTER_TROUBLESHOOTING_LESSON = {
    engine: "computer_lab",
    version: 1,

    model: {
        device: "desktop",
        showExternalView: true,
        showInternalView: true,
    },

    activities: {
        rotation: true,
        zoom: true,
        exploration: true,
        identification: true,
        componentInspection: true,
        matching: false,

        openingCase: true,
        closingCase: true,
        disassembly: false,
        assembly: false,
        cableConnection: false,

        troubleshooting: true,
        simulation: true,
    },

    assessment: {
        enabled: true,
        required: true,
        saveProgress: true,
        allowRetry: true,
    },
};
