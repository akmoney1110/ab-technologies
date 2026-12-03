
/**
 * AB Tech Bridge Academy
 * Lesson-driven computer practical lab configuration.
 *
 * The backend lesson configuration determines which activities
 * students are allowed to perform.
 *
 * IMPORTANT:
 * Unsupported or unspecified activities remain disabled.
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
        saveProgress: true,
        allowRetry: true,
    },
};


/**
 * Safely converts a value into a boolean.
 */
function toBoolean(value, fallback = false) {
    return typeof value === "boolean" ? value : fallback;
}


/**
 * Prevents students from accessing activities that
 * the lesson configuration has not explicitly enabled.
 */
export function normalizeComputerLabConfig(rawConfig = {}) {
    const raw = rawConfig || {};

    const rawActivities = raw.activities || {};
    const rawModel = raw.model || {};
    const rawDisplay = raw.display || {};
    const rawAssessment = raw.assessment || {};

    const activities = {};

    Object.keys(COMPUTER_LAB_DEFAULTS.activities).forEach((activity) => {
        activities[activity] = toBoolean(
            rawActivities[activity],
            COMPUTER_LAB_DEFAULTS.activities[activity]
        );
    });

    // A lesson cannot assemble or dismantle a computer
    // unless the relevant activities are explicitly enabled.
    if (!activities.assembly) {
        activities.cableConnection = false;
    }

    if (!activities.disassembly) {
        activities.assembly = false;
    }

    return {
        engine:
            raw.engine || COMPUTER_LAB_DEFAULTS.engine,

        version:
            raw.version || COMPUTER_LAB_DEFAULTS.version,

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
 * Check whether a particular activity is enabled.
 */
export function isLabActivityEnabled(configuration, activity) {
    const config = normalizeComputerLabConfig(configuration);

    return config.activities[activity] === true;
}


/**
 * Lesson 1 example:
 * Introduction to computers.
 *
 * Students explore the computer but cannot open or
 * dismantle the system unit.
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
        saveProgress: true,
        allowRetry: true,
    },
};


/**
 * Lesson 2 example:
 * Understanding internal computer components.
 *
 * Students can open the system unit and inspect
 * internal components, but cannot remove them.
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
        saveProgress: true,
        allowRetry: true,
    },
};


/**
 * Lesson 3 example:
 * Practical computer assembly.
 *
 * Students can remove, position and connect components.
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
        saveProgress: true,
        allowRetry: true,
    },
};


/**
 * Lesson 4 example:
 * Computer troubleshooting.
 *
 * Students investigate faults and diagnose problems.
 * They do not automatically get assembly access.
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
        saveProgress: true,
        allowRetry: true,
    },
};
