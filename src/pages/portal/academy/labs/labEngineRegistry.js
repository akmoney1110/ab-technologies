import {fta6aDefinitions} from "./form6a/Workspace";
import {fta5ct3Definitions} from "./form5c/term3/Workspace";
import {fta5ct2Definitions} from "./form5c/term2/Workspace";
import {fta5ct1Definitions} from "./form5c/term1/Workspace";
import {fta5bt3Definitions} from "./form5b/term3/Workspace";
import {fta5bt2Definitions} from "./form5b/term2/Workspace";
import {fta5bt1Definitions} from "./form5b/term1/Workspace";
import {fta5at3Definitions} from "./form5a/term3/Workspace";
import {fta5at2Definitions} from "./form5a/term2/Workspace";
import {fta5at1Definitions} from "./form5a/term1/Workspace";
import {fta4ct3Definitions} from "./form4c/term3/Workspace";
import {fta4ct2Definitions} from "./form4c/term2/Workspace";
import {fta4ct1Definitions} from "./form4c/term1/Workspace";
import {fta4bt3Definitions} from "./form4b/term3/Workspace";
import {fta4bt2Definitions} from "./form4b/term2/Workspace";
import {fta4bt1Definitions} from "./form4b/term1/Workspace";
import {fta4at3Definitions} from "./form4a/term3/Workspace";
import {fta4at2Definitions} from "./form4a/term2/Workspace";
import {fta4at1Definitions} from "./form4a/term1/Workspace";
import {fta3t3Definitions} from "./form3/term3/Workspace";
import {fta3t2Definitions} from "./form3/term2/Workspace";
import {fta3t1Definitions} from "./form3/term1/Workspace";
import {fta2t3Definitions} from "./form2/term3/Workspace";
import {fta2t2Definitions} from "./form2/term2/Workspace";
import {ftaAcademyCloudReady} from "./form2/term1/AcademyCloudLab";
import {ftaFileTransferReady} from "./form2/term1/FileTransferLab";
import {mobileDataReady} from "./form2/term1/MobileDataLab";
import {wifiReady} from "./form2/term1/WifiLab";
import {ipReady} from "./form2/term1/IPLab";
import {domainReady} from "./form2/term1/DomainLab";
import {urlReady} from "./form2/term1/UrlLab";
import {searchReady} from "./form2/term1/SearchLab";
import {browserReady} from "./form2/term1/BrowserLab";
import {websiteReady} from "./form2/term1/WebsiteLab";
import {internetReady} from "./form2/term1/InternetLab";

/* ============================================================
   AB TECH BRIDGE ACADEMY
   DEDICATED PRACTICAL LABORATORY ENGINE REGISTRY

   Central registry for all interactive laboratory engines.

   Responsibilities:
   - Register laboratory engines
   - Resolve exercise engine identifiers
   - Initialize student workspaces
   - Restore saved laboratory progress
   - Validate laboratory completion
   - Provide laboratory metadata
   - Support future engine versions

   FORM 1 · TERM 1
   Lesson 1: Computer Discovery
   Lesson 2: Computer Applications
   Lesson 3: Computer Processing
   Lesson 4: Computer Comparison
============================================================ */

/* ============================================================
   ENGINE IMPORTS
============================================================ */

import {
    EMPTY_DISCOVERY,
    discoveryReady,
} from "./engines/ComputerDiscoveryLab";
import {
    createTerm3Definitions
} from "./term3";
import {
    EMPTY_SOFTWARE,
    softwareReady,
} from "./engines/SoftwareClassificationLab";
import {
    EMPTY_PERIPHERALS,
    peripheralsReady,
} from "./engines/PeripheralsLab";
import {
    EMPTY_INPUT,
    inputReady,
} from "./engines/InputDevicesLab";
import {
    EMPTY_STORAGE,
    storageReady,
} from "./engines/StorageLab";
import {
    createTerm2Definitions,
} from "./term2";
import {
    EMPTY_VIRTUAL_DESKTOP,
    virtualDesktopReady,
} from "./engines/VirtualDesktopLab";
import {
    EMPTY_MOBILE,
    mobileReady,
} from "./engines/MobileDeviceLab";
import {
    EMPTY_ARCHITECTURE,
    architectureReady,
} from "./engines/ComputerArchitectureLab";
import {
    EMPTY_APPLICATIONS,
    applicationsReady,
} from "./engines/ComputerApplicationsLab";
import {
    EMPTY_HARDWARE,
    hardwareReady,
} from "./engines/HardwareInspectionLab";
import {
    EMPTY_PROCESSING,
    processingReady,
} from "./engines/ComputerProcessingLab";
import {
    EMPTY_ASSEMBLY,
    assemblyReady,
} from "./engines/HardwareAssemblyLab";
import {
    EMPTY_COMPARISON,
    comparisonReady,
} from "./engines/ComputerComparisonLab";

/* ============================================================
   CONSTANTS
============================================================ */

export const LAB_ENGINE_IDS = Object.freeze({
    COMPUTER_DISCOVERY: "computer_discovery",
    HARDWARE_ASSEMBLY: "hardware_assembly",

    COMPUTER_APPLICATIONS: "computer_applications",

    COMPUTER_PROCESSING: "computer_processing",

    COMPUTER_COMPARISON: "computer_comparison",
    MOBILE_DEVICE: "mobile_device",
    COMPUTER_ARCHITECTURE: "computer_architecture",
    STORAGE: "storage",
    VIRTUAL_DESKTOP: "virtual_desktop",
    SOFTWARE_CLASSIFICATION: "software_classification",
    INPUT_DEVICES: "input_devices",
    PERIPHERALS: "peripherals",
});

export const LAB_ENGINE_CATEGORIES = Object.freeze({
    DISCOVERY: "discovery",

    APPLICATIONS: "applications",

    PROCESSING: "processing",

    HARDWARE: "hardware",

    SOFTWARE: "software",

    STORAGE: "storage",

    NETWORKING: "networking",

    PROGRAMMING: "programming",

    SECURITY: "security",
});

/* ============================================================
   INTERNAL HELPERS
============================================================ */

/**
 * Normalize an engine identifier.
 *
 * Example:
 * " Computer_Discovery "
 * becomes:
 * "computer_discovery"
 */

function normalizeEngine(value) {
    if (typeof value !== "string") {
        return "";
    }

    return value.trim().toLowerCase();
}

/**
 * Determine whether a value is a plain object.
 */

function isPlainObject(value) {
    if (
        value === null ||
        typeof value !== "object" ||
        Array.isArray(value)
    ) {
        return false;
    }

    const prototype = Object.getPrototypeOf(value);

    return (
        prototype === Object.prototype ||
        prototype === null
    );
}

/**
 * Safely return an object.
 */

function safeObject(value) {
    return isPlainObject(value)
        ? value
        : {};
}

/**
 * Check whether an object owns a property.
 */

function hasOwn(object, key) {
    return Object.prototype.hasOwnProperty.call(
        object,
        key
    );
}

/**
 * Prevent unsafe property names from entering
 * workspace merge operations.
 */

function isSafeKey(key) {
    return (
        key !== "__proto__" &&
        key !== "prototype" &&
        key !== "constructor"
    );
}

/**
 * Clone JSON-compatible laboratory data.
 *
 * Each student workspace must have its own
 * independent copy of the initial engine state.
 */

function cloneValue(value) {
    if (
        value === null ||
        typeof value !== "object"
    ) {
        return value;
    }

    if (Array.isArray(value)) {
        return value.map(cloneValue);
    }

    if (!isPlainObject(value)) {
        throw new TypeError(
            "Laboratory workspace values must be JSON-compatible."
        );
    }

    const result = {};

    for (const [key, item] of Object.entries(value)) {
        if (!isSafeKey(key)) {
            continue;
        }

        result[key] = cloneValue(item);
    }

    return result;
}

/**
 * Recursively merge saved workspace data with
 * the engine's initial state.
 *
 * Important:
 * - Nested objects are merged.
 * - Arrays are replaced, not concatenated.
 * - Missing fields retain their default values.
 * - Incompatible saved field types are ignored.
 */

function mergeWorkspace(defaults, saved) {
    const defaultObject = safeObject(defaults);

    const savedObject = safeObject(saved);

    const result = cloneValue(defaultObject);

    for (const [key, savedValue] of Object.entries(
        savedObject
    )) {
        if (!isSafeKey(key)) {
            continue;
        }

        const defaultValue = defaultObject[key];

        /*
         * Preserve additional workspace fields.
         *
         * This allows engines to introduce new
         * serializable state properties.
         */

        if (!hasOwn(defaultObject, key)) {
            result[key] = cloneValue(savedValue);
            continue;
        }

        /*
         * Restore nested objects recursively.
         */

        if (isPlainObject(defaultValue)) {
            if (isPlainObject(savedValue)) {
                result[key] = mergeWorkspace(
                    defaultValue,
                    savedValue
                );
            }

            continue;
        }

        /*
         * Restore arrays only from arrays.
         */

        if (Array.isArray(defaultValue)) {
            if (Array.isArray(savedValue)) {
                result[key] = cloneValue(savedValue);
            }

            continue;
        }

        /*
         * Nullable fields can contain generated
         * results, receipts, files or other values.
         */

        if (defaultValue === null) {
            result[key] = cloneValue(savedValue);
            continue;
        }

        /*
         * Preserve the expected primitive type.
         */

        if (
            typeof defaultValue !==
            typeof savedValue
        ) {
            continue;
        }

        /*
         * Reject invalid numeric values.
         */

        if (
            typeof savedValue === "number" &&
            !Number.isFinite(savedValue)
        ) {
            continue;
        }

        result[key] = cloneValue(savedValue);
    }

    return result;
}

/* ============================================================
   ENGINE DEFINITION FACTORY
============================================================ */

/**
 * Create and validate a laboratory engine definition.
 *
 * Every engine follows the same contract:
 *
 * {
 *     id,
 *     name,
 *     workspaceKey,
 *     initialState,
 *     ready,
 *     version
 * }
 *
 * Additional metadata is available for navigation,
 * organization and future laboratory expansion.
 */

function defineLabEngine(definition) {
    const engine = safeObject(definition);

    const id = normalizeEngine(engine.id);

    if (!id) {
        throw new Error(
            "Laboratory engine ID is required."
        );
    }

    if (
        !/^[a-z][a-z0-9_]*$/.test(id) ||
        !isSafeKey(id)
    ) {
        throw new Error(
            `Invalid laboratory engine ID: ${id}`
        );
    }

    if (
        typeof engine.name !== "string" ||
        !engine.name.trim()
    ) {
        throw new Error(
            `Laboratory engine "${id}" requires a name.`
        );
    }

    if (
        typeof engine.workspaceKey !== "string" ||
        !/^[a-z][a-z0-9_]*$/.test(
            engine.workspaceKey
        ) ||
        !isSafeKey(engine.workspaceKey)
    ) {
        throw new Error(
            `Laboratory engine "${id}" requires a valid workspace key.`
        );
    }

    if (!isPlainObject(engine.initialState)) {
        throw new Error(
            `Laboratory engine "${id}" requires an initial state object.`
        );
    }

    if (typeof engine.ready !== "function") {
        throw new Error(
            `Laboratory engine "${id}" requires a completion validator.`
        );
    }

    const version = engine.version ?? 1;

    if (
        !Number.isInteger(version) ||
        version < 1
    ) {
        throw new Error(
            `Laboratory engine "${id}" has an invalid version.`
        );
    }

    return Object.freeze({
        ...engine,

        id,

        name: engine.name.trim(),

        workspaceKey: engine.workspaceKey,

        version,

        enabled: engine.enabled !== false,

        category:
            engine.category ||
            LAB_ENGINE_CATEGORIES.DISCOVERY,

        initialState: cloneValue(
            engine.initialState
        ),

        /*
         * Always return a new workspace.
         */

        createInitialState() {
            return cloneValue(
                engine.initialState
            );
        },

        /*
         * Restore saved engine state.
         */

        restoreState(savedState) {
            return mergeWorkspace(
                engine.initialState,
                savedState
            );
        },

        /*
         * Optional custom state migration.
         *
         * Existing engines do not need to define
         * a migration function.
         */

        migrateState(savedState, savedVersion) {
            const state = safeObject(savedState);

            if (
                typeof engine.migrate === "function" &&
                Number.isInteger(savedVersion) &&
                savedVersion >= 1 &&
                savedVersion < version
            ) {
                const migrated = engine.migrate(
                    cloneValue(state),
                    savedVersion,
                    version
                );

                return mergeWorkspace(
                    engine.initialState,
                    migrated
                );
            }

            return mergeWorkspace(
                engine.initialState,
                state
            );
        },
    });
}

/* ============================================================
   DEDICATED LABORATORY REGISTRY
============================================================ */

const LAB_ENGINES = Object.freeze({

    /* ========================================================
       FORM 1 · TERM 1 · LESSON 1

       WHAT IS A COMPUTER?

       Laboratory:
       Computer Discovery Laboratory

       Students explore:
       - Desktop computers
       - Laptop computers
       - Tablet computers
       - Smartphones
       - Computer identification
       - Basic computer components
    ======================================================== */

    [LAB_ENGINE_IDS.COMPUTER_DISCOVERY]:
        defineLabEngine({

            id:
                LAB_ENGINE_IDS.COMPUTER_DISCOVERY,

            name:
                "Computer Discovery Laboratory",

            shortName:
                "Computer Discovery",

            description:
                "Explore different types of computers, identify their components and understand what makes a device a computer.",

            workspaceKey:
                "discovery",

            category:
                LAB_ENGINE_CATEGORIES.DISCOVERY,

            level:
                "Form 1",

            term:
                1,

            lesson:
                1,

            lessonTitle:
                "What Is a Computer?",

            icon:
                "Monitor",

            color:
                "sky",

            initialState:
                EMPTY_DISCOVERY,

            ready:
                discoveryReady,

            version:
                1,

            enabled:
                true,
        }),

    /* ========================================================
       FORM 1 · TERM 1 · LESSON 2

       WHY DO WE USE COMPUTERS?

       Laboratory:
       Computer Applications Laboratory

       Students explore:
       - Computers in schools
       - Computers in hospitals
       - Computers in banks
       - Computers in supermarkets
       - Real-world computer applications
    ======================================================== */

    [LAB_ENGINE_IDS.COMPUTER_APPLICATIONS]:
        defineLabEngine({

            id:
                LAB_ENGINE_IDS.COMPUTER_APPLICATIONS,

            name:
                "Computer Applications Laboratory",

            shortName:
                "Computer Applications",

            description:
                "Discover how computers solve real-world problems through interactive school, hospital, banking and supermarket simulations.",

            workspaceKey:
                "applications",

            category:
                LAB_ENGINE_CATEGORIES.APPLICATIONS,

            level:
                "Form 1",

            term:
                1,

            lesson:
                2,

            lessonTitle:
                "Why Do We Use Computers?",

            icon:
                "Building2",

            color:
                "emerald",

            initialState:
                EMPTY_APPLICATIONS,

            ready:
                applicationsReady,

            version:
                1,

            enabled:
                true,
        }),

    /* ============================================================
       FORM 1 · TERM 1 · LESSON 6
    
       WHAT IS COMPUTER HARDWARE?
    ============================================================ */

    hardware_inspection: defineLabEngine({

        id:
            "hardware_inspection",

        name:
            "Computer Hardware Laboratory",

        shortName:
            "Hardware Inspection",

        description:
            "Inspect external and internal computer hardware, practise safe handling, classify components and complete a hardware assessment.",

        workspaceKey:
            "hardware",

        category:
            LAB_ENGINE_CATEGORIES.HARDWARE,

        level:
            "Form 1",

        term:
            1,

        lesson:
            6,

        lessonTitle:
            "What Is Computer Hardware?",

        icon:
            "CircuitBoard",

        color:
            "emerald",

        initialState:
            EMPTY_HARDWARE,

        ready:
            hardwareReady,

        version:
            1,

        enabled:
            true,

    }),


    /* ========================================================
       FORM 1 · TERM 1 · LESSON 3

       HOW A COMPUTER WORKS:
       INPUT, PROCESSING, OUTPUT AND STORAGE

       Laboratory:
       Computer Processing Laboratory

       Students explore:
       - Input
       - RAM
       - CPU processing
       - Fetch, decode and execute
       - Output
       - Storage
       - File retrieval
    ======================================================== */

    [LAB_ENGINE_IDS.COMPUTER_PROCESSING]:
        defineLabEngine({

            id:
                LAB_ENGINE_IDS.COMPUTER_PROCESSING,

            name:
                "Computer Processing Laboratory",

            shortName:
                "Computer Processing",

            description:
                "Follow data through the computer processing cycle, from input and CPU execution to output and permanent storage.",

            workspaceKey:
                "processing",

            category:
                LAB_ENGINE_CATEGORIES.PROCESSING,

            level:
                "Form 1",

            term:
                1,

            lesson:
                3,

            lessonTitle:
                "How a Computer Works: Input, Processing, Output and Storage",

            icon:
                "Cpu",

            color:
                "violet",

            initialState:
                EMPTY_PROCESSING,

            ready:
                processingReady,

            version:
                1,

            enabled:
                true,
        }),

    /* ========================================================
       FORM 1 · TERM 1 · LESSON 4

       DESKTOP AND LAPTOP COMPUTERS

       Laboratory:
       Computer Comparison Laboratory

       Students explore:
       - Desktop computer components
       - Laptop computer components
       - Portability
       - Power supply
       - Battery operation
       - Built-in and external components
       - Computer comparison
       - Selecting suitable computers
    ======================================================== */

    [LAB_ENGINE_IDS.COMPUTER_COMPARISON]:
        defineLabEngine({

            id:
                LAB_ENGINE_IDS.COMPUTER_COMPARISON,

            name:
                "Computer Comparison Laboratory",

            shortName:
                "Computer Comparison",

            description:
                "Interact with desktop and laptop computers, inspect their components, compare their features and select the most suitable computer for different situations.",

            workspaceKey:
                "comparison",

            category:
                LAB_ENGINE_CATEGORIES.HARDWARE,

            level:
                "Form 1",

            term:
                1,

            lesson:
                4,

            lessonTitle:
                "Desktop and Laptop Computers",

            icon:
                "Laptop",

            color:
                "cyan",

            initialState:
                EMPTY_COMPARISON,

            ready:
                comparisonReady,

            version:
                1,

            enabled:
                true,
        }),
    /* ========================================================
FORM 1 · TERM 1 · LESSON 5

MOBILE AND TABLET COMPUTERS
======================================================== */

    [LAB_ENGINE_IDS.MOBILE_DEVICE]:
        defineLabEngine({

            id:
                LAB_ENGINE_IDS.MOBILE_DEVICE,

            name:
                "Mobile Device Laboratory",

            shortName:
                "Mobile Devices",

            description:
                "Operate virtual smartphones and tablets, inspect their components, use touchscreen applications, capture photographs and manage device settings.",

            workspaceKey:
                "mobile",

            category:
                LAB_ENGINE_CATEGORIES.HARDWARE,

            level:
                "Form 1",

            term:
                1,

            lesson:
                5,

            lessonTitle:
                "Mobile and Tablet Computers",

            icon:
                "Smartphone",

            color:
                "indigo",

            initialState:
                EMPTY_MOBILE,

            ready:
                mobileReady,

            version:
                1,

            enabled:
                true,
        }),
    [LAB_ENGINE_IDS.COMPUTER_ARCHITECTURE]:
        defineLabEngine({

            id: LAB_ENGINE_IDS.COMPUTER_ARCHITECTURE,

            name: "Computer Architecture Laboratory",

            shortName: "CPU, RAM and Motherboard",

            description:
                "Explore computer architecture, install "
                + "the CPU and RAM, perform startup checks "
                + "and execute instructions through the "
                + "fetch-decode-execute cycle.",

            workspaceKey: "architecture",

            category: LAB_ENGINE_CATEGORIES.HARDWARE,

            level: "Form 1",

            term: 1,

            lesson: 7,

            lessonTitle: "The CPU, RAM and Motherboard",

            icon: "Cpu",

            color: "cyan",

            initialState: EMPTY_ARCHITECTURE,

            ready: architectureReady,

            version: 1,

            enabled: true,

        }),
    [LAB_ENGINE_IDS.HARDWARE_ASSEMBLY]:
        defineLabEngine({
            id: LAB_ENGINE_IDS.HARDWARE_ASSEMBLY,

            name: "Desktop Computer Assembly Laboratory",

            shortName: "Computer Assembly",

            description:
                "Assemble a desktop computer, install internal components, connect cables and peripherals, and perform a startup test.",

            workspaceKey: "assembly",

            category: LAB_ENGINE_CATEGORIES.HARDWARE,

            level: "Form 1",

            term: 1,

            lesson: 7,

            lessonTitle: "The CPU, RAM and Motherboard",

            icon: "Cpu",

            color: "cyan",

            initialState: EMPTY_ASSEMBLY,

            ready: assemblyReady,

            version: 1,

            enabled: true,
        }),
    storage: defineLabEngine({
        id: "storage",

        name: "Computer Storage Laboratory",

        shortName: "Storage Devices",

        description:
            "Explore storage devices, connect drives, manage files and compare storage performance.",

        workspaceKey: "storage",

        category: LAB_ENGINE_CATEGORIES.STORAGE,

        level: "Form 1",

        term: 1,

        lesson: 8,

        lessonTitle: "Computer Storage Devices",

        icon: "HardDrive",

        color: "cyan",

        initialState: EMPTY_STORAGE,

        ready: storageReady,

        version: 1,

        enabled: true,
    }),
    [LAB_ENGINE_IDS.VIRTUAL_DESKTOP]: defineLabEngine({
        id: LAB_ENGINE_IDS.VIRTUAL_DESKTOP,

        name: "AB Virtual OS Laboratory",

        shortName: "Computer Software",

        description:
            "Explore computer software through an interactive virtual operating system with applications, document editing, file management and system settings.",

        workspaceKey: "desktop",

        category: LAB_ENGINE_CATEGORIES.SOFTWARE,

        level: "Form 1",

        term: 1,

        lesson: 9,

        lessonTitle: "What Is Software?",

        icon: "Monitor",

        color: "cyan",

        initialState: EMPTY_VIRTUAL_DESKTOP,

        ready: virtualDesktopReady,

        version: 1,

        enabled: true,
    }),

    [LAB_ENGINE_IDS.SOFTWARE_CLASSIFICATION]: defineLabEngine({
        id: LAB_ENGINE_IDS.SOFTWARE_CLASSIFICATION,

        name: "Software Management Laboratory",

        shortName: "System & Application Software",

        description:
            "Explore system software and application software, boot an operating system, install device drivers, run security utilities, install applications and perform practical software tasks.",

        workspaceKey: "software",

        category: LAB_ENGINE_CATEGORIES.SOFTWARE,

        level: "Form 1",

        term: 1,

        lesson: 11,

        lessonTitle:
            "System Software and Application Software",

        icon: "Layers",

        color: "cyan",

        initialState: EMPTY_SOFTWARE,

        ready: softwareReady,

        version: 1,

        enabled: true,
    }),

    [LAB_ENGINE_IDS.INPUT_DEVICES]: defineLabEngine({
        id: LAB_ENGINE_IDS.INPUT_DEVICES,

        name: "Input Devices Laboratory",

        shortName: "Input Devices",

        description:
            "Explore and operate keyboards, mice, scanners, microphones and webcams through interactive computer input simulations.",

        workspaceKey: "input",

        category: LAB_ENGINE_CATEGORIES.HARDWARE,

        level: "Form 1",

        term: 1,

        lesson: 12,

        lessonTitle: "Input Devices",

        icon: "Keyboard",

        color: "cyan",

        initialState: EMPTY_INPUT,

        ready: inputReady,

        version: 1,

        enabled: true,
    }),
    [LAB_ENGINE_IDS.PERIPHERALS]: defineLabEngine({
        id: LAB_ENGINE_IDS.PERIPHERALS,

        name: "Computer Output and Peripheral Laboratory",

        shortName: "Output Devices",

        description:
            "Explore, connect and operate monitors, printers, speakers, projectors, headphones and USB hubs.",

        workspaceKey: "peripherals",

        initialState: EMPTY_PERIPHERALS,

        ready: peripheralsReady,

        category: LAB_ENGINE_CATEGORIES.HARDWARE,

        level: "Form 1",

        term: 1,

        lesson: 12,

        icon: "Monitor",

        color: "cyan",

        version: 1,

        enabled: true,
    }),
    // ==========================================
    // FORM 1 TERM 2
    // ==========================================

    ...createTerm2Definitions(defineLabEngine),
    ...createTerm3Definitions(defineLabEngine),
    ...fta6aDefinitions(defineLabEngine),
    ...fta5ct3Definitions(defineLabEngine),
    ...fta5ct2Definitions(defineLabEngine),
    ...fta5ct1Definitions(defineLabEngine),
    ...fta5bt3Definitions(defineLabEngine),
    ...fta5bt2Definitions(defineLabEngine),
    ...fta5bt1Definitions(defineLabEngine),
    ...fta5at3Definitions(defineLabEngine),
    ...fta5at2Definitions(defineLabEngine),
    ...fta5at1Definitions(defineLabEngine),
    ...fta4ct3Definitions(defineLabEngine),
    ...fta4ct2Definitions(defineLabEngine),
    ...fta4ct1Definitions(defineLabEngine),
    ...fta4bt3Definitions(defineLabEngine),
    ...fta4bt2Definitions(defineLabEngine),
    ...fta4bt1Definitions(defineLabEngine),
    ...fta4at3Definitions(defineLabEngine),
    ...fta4at2Definitions(defineLabEngine),
    ...fta4at1Definitions(defineLabEngine),
    ...fta3t3Definitions(defineLabEngine),
    ...fta3t2Definitions(defineLabEngine),
    ...fta3t1Definitions(defineLabEngine),
    ...fta2t3Definitions(defineLabEngine),
    ...fta2t2Definitions(defineLabEngine),
    academy_cloud_studio: defineLabEngine({id:"academy_cloud_studio",name:"Cloud Computing Laboratory",workspaceKey:"academy_cloud_studio",initialState:{events:[],answers:{}},ready:ftaAcademyCloudReady,category:"software",level:"Form 2",term:1,lesson:11,version:1,enabled:true}),
    file_transfer_studio: defineLabEngine({id:"file_transfer_studio",name:"File Transfer Laboratory",workspaceKey:"file_transfer_studio",initialState:{events:[],answers:{}},ready:ftaFileTransferReady,category:"software",level:"Form 2",term:1,lesson:10,version:1,enabled:true}),
    mobile_data_connectivity: defineLabEngine({id:"mobile_data_connectivity",name:"Mobile Data Connectivity Laboratory",workspaceKey:"mobile_data_connectivity",initialState:{events:[],answers:{}},ready:mobileDataReady,category:"software",level:"Form 2",term:1,lesson:9,version:1,enabled:true}),
    wifi_connectivity: defineLabEngine({id:"wifi_connectivity",name:"Wireless Connectivity Laboratory",workspaceKey:"wifi_connectivity",initialState:{events:[],answers:{}},ready:wifiReady,category:"software",level:"Form 2",term:1,lesson:8,version:1,enabled:true}),
    ip_network: defineLabEngine({id:"ip_network",name:"IP Address Laboratory",workspaceKey:"ip_network",initialState:{events:[],answers:{}},ready:ipReady,category:"software",level:"Form 2",term:1,lesson:6,version:1,enabled:true}),
    domain_dns: defineLabEngine({id:"domain_dns",name:"Domain & DNS Laboratory",workspaceKey:"domain_dns",initialState:{events:[],answers:{}},ready:domainReady,category:"software",level:"Form 2",term:1,lesson:6,version:1,enabled:true}),
    url_exploration: defineLabEngine({id:"url_exploration",name:"Web Address Laboratory",workspaceKey:"url_exploration",initialState:{events:[],answers:{}},ready:urlReady,category:"software",level:"Form 2",term:1,lesson:5,version:1,enabled:true}),
    search_research: defineLabEngine({id:"search_research",name:"Search & Research Laboratory",workspaceKey:"search_research",initialState:{events:[],answers:{}},ready:searchReady,category:"software",level:"Form 2",term:1,lesson:4,version:1,enabled:true}),
    browser_mastery: defineLabEngine({id:"browser_mastery",name:"Browser Mastery Laboratory",workspaceKey:"browser_mastery",initialState:{events:[],answers:{}},ready:browserReady,category:"software",level:"Form 2",term:1,lesson:3,version:1,enabled:true}),
    website_exploration: defineLabEngine({id:"website_exploration",name:"Website Exploration Laboratory",workspaceKey:"website_exploration",initialState:{events:[],answers:{}},ready:websiteReady,category:"software",level:"Form 2",term:1,lesson:2,version:1,enabled:true}),
    internet_fundamentals: defineLabEngine({id:"internet_fundamentals",name:"Internet Connectivity Laboratory",workspaceKey:"internet_fundamentals",initialState:{events:[],answers:{}},ready:internetReady,category:"software",level:"Form 2",term:1,lesson:1,version:1,enabled:true}),

    /* ========================================================
       FUTURE LABORATORIES

       LESSON 5:
       mobile_device
       

       LESSON 6:
       hardware_inspection

       LESSON 7:
       hardware_inspection
       hardware_assembly

       LESSON 8:
       storage

       LESSON 9:
       virtual_desktop

       Additional engines should be registered here
       only after their implementation is complete.
    ======================================================== */

});

/* ============================================================
   VALIDATE REGISTRY
============================================================ */

/**
 * Verify that registry keys match engine IDs
 * and that workspace keys are unique.
 */

function validateRegistry(registry) {
    const workspaceKeys = new Set();

    for (const [key, engine] of Object.entries(
        registry
    )) {
        if (key !== engine.id) {
            throw new Error(
                `Laboratory registry key "${key}" does not match engine ID "${engine.id}".`
            );
        }

        if (
            workspaceKeys.has(
                engine.workspaceKey
            )
        ) {
            throw new Error(
                `Duplicate laboratory workspace key: "${engine.workspaceKey}".`
            );
        }

        workspaceKeys.add(
            engine.workspaceKey
        );
    }
}

validateRegistry(LAB_ENGINES);

/* ============================================================
   GET REGISTERED ENGINE
============================================================ */

/**
 * Return an engine definition or null.
 *
 * Example:
 *
 * getLabEngine("computer_comparison")
 */

export function getLabEngine(engineId) {
    const normalized =
        normalizeEngine(engineId);

    if (!normalized) {
        return null;
    }

    if (
        !hasOwn(
            LAB_ENGINES,
            normalized
        )
    ) {
        return null;
    }

    return LAB_ENGINES[normalized];
}

/* ============================================================
   CHECK ENGINE REGISTRATION
============================================================ */

export function isLabEngineRegistered(engineId) {
    return Boolean(
        getLabEngine(engineId)
    );
}

/* ============================================================
   CHECK ENGINE AVAILABILITY
============================================================ */

export function isLabEngineEnabled(engineId) {
    const engine =
        getLabEngine(engineId);

    return Boolean(
        engine &&
        engine.enabled
    );
}

/* ============================================================
   RESOLVE ENGINE FROM EXERCISE
============================================================ */

/**
 * Resolve the engine assigned to an exercise.
 *
 * Priority:
 *
 * 1. Explicit starterData.engine
 * 2. exercise.starter_data.engine
 * 3. exercise.engine
 *
 * Unknown engine identifiers are preserved.
 *
 * This allows the laboratory renderer to display
 * an appropriate "engine unavailable" message
 * instead of silently loading another laboratory.
 */

export function resolveLabEngine(
    exercise = {},
    starterData = {}
) {
    const exerciseData =
        safeObject(exercise);

    const explicitStarterData =
        safeObject(starterData);

    const exerciseStarterData =
        safeObject(
            exerciseData.starter_data
        );

    const candidates = [
        explicitStarterData.engine,

        exerciseStarterData.engine,

        exerciseData.engine,
    ];

    for (const candidate of candidates) {
        const engineId =
            normalizeEngine(candidate);

        if (engineId) {
            return engineId;
        }
    }

    return null;
}

/* ============================================================
   RESOLVE REGISTERED ENGINE DEFINITION
============================================================ */

/**
 * Resolve the engine and return its complete
 * registered definition.
 */

export function resolveLabEngineDefinition(
    exercise = {},
    starterData = {}
) {
    const engineId =
        resolveLabEngine(
            exercise,
            starterData
        );

    return getLabEngine(
        engineId
    );
}

/* ============================================================
   GET ENGINE NAME
============================================================ */

export function getLabEngineName(
    engineId,
    fallback = "Practical Laboratory"
) {
    const engine =
        getLabEngine(engineId);

    return (
        engine?.name ||
        fallback
    );
}

/* ============================================================
   GET ENGINE WORKSPACE KEY
============================================================ */

export function getLabEngineWorkspaceKey(
    engineId
) {
    const engine =
        getLabEngine(engineId);

    return (
        engine?.workspaceKey ||
        null
    );
}

/* ============================================================
   GET ENGINE VERSION
============================================================ */

export function getLabEngineVersion(
    engineId
) {
    const engine =
        getLabEngine(engineId);

    return (
        engine?.version ??
        null
    );
}

/* ============================================================
   CREATE FRESH ENGINE STATE
============================================================ */

/**
 * Return a fresh copy of the engine's initial state.
 *
 * This prevents one laboratory attempt from
 * accidentally modifying another attempt.
 */

export function createLabEngineState(
    engineId
) {
    const engine =
        getLabEngine(engineId);

    if (!engine) {
        return null;
    }

    return engine.createInitialState();
}

/* ============================================================
   RESTORE SAVED ENGINE STATE
============================================================ */

/**
 * Restore an engine's saved state while adding
 * any missing default properties.
 */

export function restoreLabEngineState(
    engineId,
    savedState = {},
    savedVersion = null
) {
    const engine =
        getLabEngine(engineId);

    if (!engine) {
        return null;
    }

    if (
        Number.isInteger(savedVersion) &&
        savedVersion > engine.version
    ) {
        throw new Error(
            `The saved workspace requires version ${savedVersion} of "${engine.id}", but the installed version is ${engine.version}.`
        );
    }

    if (
        Number.isInteger(savedVersion) &&
        savedVersion >= 1 &&
        savedVersion < engine.version
    ) {
        return engine.migrateState(
            savedState,
            savedVersion
        );
    }

    return engine.restoreState(
        savedState
    );
}

/* ============================================================
   CREATE COMPLETE LABORATORY WORKSPACE
============================================================ */

/**
 * Create a complete workspace object containing
 * the engine's dedicated workspace key.
 *
 * Example:
 *
 * createLabWorkspace("computer_comparison")
 *
 * Returns:
 *
 * {
 *     engine: "computer_comparison",
 *     engine_version: 1,
 *     comparison: {
 *         ...EMPTY_COMPARISON
 *     }
 * }
 */

export function createLabWorkspace(
    engineId,
    existingWorkspace = {}
) {
    const engine =
        getLabEngine(engineId);

    if (!engine) {
        return null;
    }

    const workspace =
        cloneValue(
            safeObject(
                existingWorkspace
            )
        );

    return {
        ...workspace,

        engine:
            engine.id,

        engine_version:
            engine.version,

        [engine.workspaceKey]:
            engine.createInitialState(),
    };
}

/* ============================================================
   GET ENGINE STATE FROM COMPLETE WORKSPACE
============================================================ */

/**
 * Read an engine's dedicated state from the
 * complete student laboratory workspace.
 *
 * Example:
 *
 * getLabWorkspaceState(
 *     "computer_comparison",
 *     {
 *         comparison: savedComparisonState
 *     }
 * )
 */

export function getLabWorkspaceState(
    engineId,
    workspace = {}
) {
    const engine =
        getLabEngine(engineId);

    if (!engine) {
        return null;
    }

    const workspaceData =
        safeObject(workspace);

    const workspaceEngine =
        normalizeEngine(
            workspaceData.engine
        );

    /*
     * Do not restore another engine's workspace.
     */

    if (
        workspaceEngine &&
        workspaceEngine !== engine.id
    ) {
        return engine.createInitialState();
    }

    const savedState =
        safeObject(
            workspaceData[
            engine.workspaceKey
            ]
        );

    const savedVersion =
        Number.isInteger(
            workspaceData.engine_version
        )
            ? workspaceData.engine_version
            : null;

    return restoreLabEngineState(
        engine.id,
        savedState,
        savedVersion
    );
}

/* ============================================================
   RESTORE COMPLETE LABORATORY WORKSPACE
============================================================ */

export function restoreLabWorkspace(
    engineId,
    workspace = {}
) {
    const engine =
        getLabEngine(engineId);

    if (!engine) {
        return null;
    }

    const workspaceData =
        cloneValue(
            safeObject(workspace)
        );

    const restoredState =
        getLabWorkspaceState(
            engine.id,
            workspaceData
        );

    return {
        ...workspaceData,

        engine:
            engine.id,

        engine_version:
            engine.version,

        [engine.workspaceKey]:
            restoredState,
    };
}

/* ============================================================
   UPDATE ENGINE WORKSPACE
============================================================ */

/**
 * Update only the selected engine's workspace.
 *
 * Accepts:
 *
 * 1. A complete engine state object
 *
 * 2. A function receiving the previous engine state
 *
 * Other workspace properties are preserved.
 */

export function updateLabWorkspace(
    engineId,
    workspace = {},
    nextState
) {
    const engine =
        getLabEngine(engineId);

    if (!engine) {
        return null;
    }

    const currentWorkspace =
        restoreLabWorkspace(
            engine.id,
            workspace
        );

    const currentState =
        currentWorkspace[
        engine.workspaceKey
        ];

    const resolvedState =
        typeof nextState === "function"
            ? nextState(
                cloneValue(currentState)
            )
            : nextState;

    if (!isPlainObject(resolvedState)) {
        throw new TypeError(
            `Invalid workspace update for "${engine.id}". Expected a state object.`
        );
    }

    return {
        ...currentWorkspace,

        engine:
            engine.id,

        engine_version:
            engine.version,

        [engine.workspaceKey]:
            engine.restoreState(
                resolvedState
            ),
    };
}

/* ============================================================
   RESET ENGINE WORKSPACE
============================================================ */

/**
 * Reset the current engine while preserving
 * unrelated workspace metadata.
 */

export function resetLabWorkspace(
    engineId,
    workspace = {}
) {
    return createLabWorkspace(
        engineId,
        workspace
    );
}

/* ============================================================
   VALIDATE ENGINE COMPLETION
============================================================ */

/**
 * Validate an engine-specific state object.
 *
 * This checks readiness for submission.
 *
 * It does not calculate the student's final score.
 * Final assessment remains the responsibility
 * of the Django backend.
 */

export function validateLabEngineState(
    engineId,
    state = {},
    configuration = {}
) {
    const engine =
        getLabEngine(engineId);

    if (!engine) {
        return {
            valid: false,

            ready: false,

            engine: null,

            message:
                "This laboratory engine is not registered.",
        };
    }

    if (!engine.enabled) {
        return {
            valid: false,

            ready: false,

            engine: engine.id,

            message:
                "This laboratory engine is currently disabled.",
        };
    }

    try {
        const restoredState =
            engine.restoreState(
                state
            );

        const ready =
            Boolean(
                engine.ready(
                    restoredState,
                    safeObject(configuration)
                )
            );

        return {
            valid: true,

            ready,

            engine:
                engine.id,

            message:
                ready
                    ? "All required laboratory activities are complete."
                    : "Complete the remaining laboratory activities before submitting.",
        };
    } catch (error) {
        console.error(
            `[LabEngineRegistry] Validation failed for "${engine.id}":`,
            error
        );

        return {
            valid: false,

            ready: false,

            engine:
                engine.id,

            message:
                "The laboratory workspace could not be validated.",
        };
    }
}

/* ============================================================
   CHECK ENGINE READINESS
============================================================ */

export function isLabEngineReady(
    engineId,
    state = {},
    configuration = {}
) {
    const validation =
        validateLabEngineState(
            engineId,
            state,
            configuration
        );

    return (
        validation.valid &&
        validation.ready
    );
}

/* ============================================================
   VALIDATE COMPLETE LABORATORY WORKSPACE
============================================================ */

export function validateLabWorkspace(
    engineId,
    workspace = {},
    configuration = {}
) {
    const engine =
        getLabEngine(engineId);

    if (!engine) {
        return {
            valid: false,

            ready: false,

            engine: null,

            message:
                "This laboratory engine is not registered.",
        };
    }

    try {
        const state =
            getLabWorkspaceState(
                engine.id,
                workspace
            );

        return validateLabEngineState(
            engine.id,
            state,
            configuration
        );
    } catch (error) {
        console.error(
            `[LabEngineRegistry] Workspace restoration failed for "${engine.id}":`,
            error
        );

        return {
            valid: false,

            ready: false,

            engine:
                engine.id,

            message:
                error instanceof Error
                    ? error.message
                    : "The saved laboratory workspace could not be restored.",
        };
    }
}

/* ============================================================
   GET ALL REGISTERED ENGINES
============================================================ */

/**
 * Return every registered engine.
 *
 * Existing calls without arguments remain
 * fully supported.
 *
 * Optional filters:
 *
 * {
 *     enabledOnly: true,
 *     category: "hardware",
 *     level: "Form 1",
 *     term: 1
 * }
 */

export function getRegisteredLabEngines(
    options = {}
) {
    const filters =
        safeObject(options);

    let engines =
        Object.values(
            LAB_ENGINES
        );

    if (filters.enabledOnly === true) {
        engines = engines.filter(
            (engine) =>
                engine.enabled
        );
    }

    if (
        typeof filters.category === "string" &&
        filters.category.trim()
    ) {
        const category =
            filters.category
                .trim()
                .toLowerCase();

        engines = engines.filter(
            (engine) =>
                engine.category === category
        );
    }

    if (
        typeof filters.level === "string" &&
        filters.level.trim()
    ) {
        const level =
            filters.level
                .trim()
                .toLowerCase();

        engines = engines.filter(
            (engine) =>
                String(
                    engine.level || ""
                ).toLowerCase() === level
        );
    }

    if (
        Number.isInteger(filters.term)
    ) {
        engines = engines.filter(
            (engine) =>
                engine.term === filters.term
        );
    }

    return engines.sort(
        (first, second) => {
            const levelComparison =
                String(first.level || "")
                    .localeCompare(
                        String(second.level || ""),
                        undefined,
                        {
                            numeric: true,
                        }
                    );

            if (levelComparison !== 0) {
                return levelComparison;
            }

            const termDifference =
                (first.term || 0) -
                (second.term || 0);

            if (termDifference !== 0) {
                return termDifference;
            }

            const lessonDifference =
                (first.lesson || 0) -
                (second.lesson || 0);

            if (lessonDifference !== 0) {
                return lessonDifference;
            }

            return first.name.localeCompare(
                second.name
            );
        }
    );
}

/* ============================================================
   GET REGISTERED ENGINE IDS
============================================================ */

export function getRegisteredLabEngineIds() {
    return Object.keys(
        LAB_ENGINES
    );
}

/* ============================================================
   GET ENGINES BY CATEGORY
============================================================ */

export function getLabEnginesByCategory(
    category
) {
    if (
        typeof category !== "string" ||
        !category.trim()
    ) {
        return [];
    }

    return getRegisteredLabEngines({
        category,
    });
}

/* ============================================================
   GET ENGINES BY LEVEL AND TERM
============================================================ */

export function getLabEnginesByTerm(
    level,
    term
) {
    if (
        typeof level !== "string" ||
        !level.trim() ||
        !Number.isInteger(term)
    ) {
        return [];
    }

    return getRegisteredLabEngines({
        level,

        term,

        enabledOnly:
            true,
    });
}

/* ============================================================
   GET ENGINE METADATA
============================================================ */

/**
 * Return serializable metadata without exposing
 * engine functions or initial workspace objects.
 */

export function getLabEngineMetadata(
    engineId
) {
    const engine =
        getLabEngine(engineId);

    if (!engine) {
        return null;
    }

    return {
        id:
            engine.id,

        name:
            engine.name,

        shortName:
            engine.shortName ||
            engine.name,

        description:
            engine.description ||
            "",

        workspaceKey:
            engine.workspaceKey,

        category:
            engine.category,

        level:
            engine.level ||
            null,

        term:
            engine.term ??
            null,

        lesson:
            engine.lesson ??
            null,

        lessonTitle:
            engine.lessonTitle ||
            "",

        icon:
            engine.icon ||
            "Monitor",

        color:
            engine.color ||
            "sky",

        version:
            engine.version,

        enabled:
            engine.enabled,
    };
}

/* ============================================================
   GET ALL ENGINE METADATA
============================================================ */

export function getAllLabEngineMetadata(
    options = {}
) {
    return getRegisteredLabEngines(
        options
    ).map(
        (engine) =>
            getLabEngineMetadata(
                engine.id
            )
    );
}

/* ============================================================
   EXPORT REGISTRY
============================================================ */

export {
    LAB_ENGINES,
};

export default LAB_ENGINES;
