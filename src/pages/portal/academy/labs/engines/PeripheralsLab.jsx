
import React, {
    useState,
    useEffect,
    useRef,
    useMemo,
} from "react";

import {
    Monitor,
    Printer,
    Speaker,
    Headphones,
    Projector,
    Usb,
    Keyboard,
    Mouse,
    HardDrive,
    Cable,
    CheckCircle2,
    Circle,
    AlertCircle,
    Power,
    Volume2,
    VolumeX,
    Play,
    FileText,
    ArrowLeft,
    ArrowRight,
    RotateCcw,
    BookOpen,
    ClipboardCheck,
    Settings,
    Layers,
    Info,
    Eye,
    Zap,
    Check,
    X,
    Lock,
    Image,
    LayoutGrid,
} from "lucide-react";

import "./PeripheralsLab.css";

// ============================================================
// LABORATORY DEVICES
// ============================================================

export const PERIPHERAL_DEVICES = [
    {
        id: "monitor",
        name: "Monitor",
        icon: Monitor,
        category: "Visual output",
        type: "output",
        port: "hdmi_monitor",
        interface: "HDMI",
        description:
            "A monitor displays information from a computer as text, images, videos and graphical interfaces.",
        examples: [
            "Reading documents",
            "Watching videos",
            "Displaying applications",
            "Viewing computer results",
        ],
        facts: [
            "Produces soft-copy output.",
            "Resolution determines the number of pixels displayed.",
            "Common interfaces include HDMI, DisplayPort and VGA.",
        ],
    },
    {
        id: "printer",
        name: "Printer",
        icon: Printer,
        category: "Hard-copy output",
        type: "output",
        port: "usb_printer",
        interface: "USB",
        description:
            "A printer produces a physical copy of digital information on paper.",
        examples: [
            "Printing school notes",
            "Printing receipts",
            "Printing photographs",
            "Printing examination papers",
        ],
        facts: [
            "Produces hard-copy output.",
            "Requires paper and ink or toner.",
            "Common types include inkjet and laser printers.",
        ],
    },
    {
        id: "speakers",
        name: "Speakers",
        icon: Speaker,
        category: "Audio output",
        type: "output",
        port: "audio_speakers",
        interface: "3.5 mm audio",
        description:
            "Speakers convert electrical audio signals into sound that users can hear.",
        examples: [
            "Playing music",
            "Listening to lessons",
            "Computer notifications",
            "Video conferencing",
        ],
        facts: [
            "Produces audible output.",
            "Volume controls sound intensity.",
            "Can use analog, USB or wireless connections.",
        ],
    },
    {
        id: "projector",
        name: "Projector",
        icon: Projector,
        category: "Visual output",
        type: "output",
        port: "hdmi_projector",
        interface: "HDMI",
        description:
            "A projector displays computer images onto a large screen or suitable wall.",
        examples: [
            "Classroom presentations",
            "Business meetings",
            "Displaying educational videos",
            "Public presentations",
        ],
        facts: [
            "Produces enlarged visual output.",
            "Requires a suitable projection surface.",
            "Can duplicate or extend a computer display.",
        ],
    },
    {
        id: "headphones",
        name: "Headphones",
        icon: Headphones,
        category: "Private audio output",
        type: "output",
        port: "audio_headphones",
        interface: "3.5 mm audio",
        description:
            "Headphones deliver audio directly to the listener's ears.",
        examples: [
            "Private listening",
            "Online learning",
            "Listening to recordings",
            "Watching videos quietly",
        ],
        facts: [
            "Produces personal audio output.",
            "Helps reduce disturbance to other people.",
            "A headset may also include an input microphone.",
        ],
    },
    {
        id: "usb_hub",
        name: "USB Hub",
        icon: Usb,
        category: "Connectivity peripheral",
        type: "connectivity",
        port: "usb_hub",
        interface: "USB",
        description:
            "A USB hub expands one USB connection into multiple ports for connecting additional devices.",
        examples: [
            "Connecting a keyboard",
            "Connecting a mouse",
            "Connecting flash drives",
            "Expanding computer connectivity",
        ],
        facts: [
            "Is not itself an output device.",
            "Provides additional USB connections.",
            "Some hubs require external power.",
        ],
    },
];

const DEVICE_IDS = PERIPHERAL_DEVICES.map(
    (device) => device.id
);

const PORTS = [
    {
        id: "hdmi_monitor",
        name: "HDMI Display 1",
        type: "HDMI",
        device: "monitor",
    },
    {
        id: "hdmi_projector",
        name: "HDMI Display 2",
        type: "HDMI",
        device: "projector",
    },
    {
        id: "usb_printer",
        name: "USB Port 1",
        type: "USB",
        device: "printer",
    },
    {
        id: "usb_hub",
        name: "USB Port 2",
        type: "USB",
        device: "usb_hub",
    },
    {
        id: "audio_speakers",
        name: "Speaker Audio Out",
        type: "Audio",
        device: "speakers",
    },
    {
        id: "audio_headphones",
        name: "Headphone Jack",
        type: "Audio",
        device: "headphones",
    },
];

const HUB_DEVICES = [
    {
        id: "keyboard",
        name: "Keyboard",
        icon: Keyboard,
        type: "Input device",
    },
    {
        id: "mouse",
        name: "Mouse",
        icon: Mouse,
        type: "Input device",
    },
    {
        id: "flash_drive",
        name: "USB Flash Drive",
        icon: HardDrive,
        type: "Storage device",
    },
];

const RESOLUTIONS = [
    "1280x720",
    "1366x768",
    "1920x1080",
    "2560x1440",
];

const DOCUMENTS = [
    {
        id: "computer_notes",
        name: "Computer Studies Notes",
        heading: "COMPUTER STUDIES",
        lines: [
            "Topic: Output Devices",
            "Output devices communicate processed information.",
            "A monitor displays soft-copy output.",
            "A printer produces hard-copy output.",
            "Speakers produce audio output.",
        ],
    },
    {
        id: "school_report",
        name: "Student Progress Report",
        heading: "STUDENT PROGRESS REPORT",
        lines: [
            "AB Tech Bridge Academy",
            "Subject: Computer Studies",
            "Class: Form 1",
            "Practical Laboratory: Output Devices",
            "Status: Learning in progress",
        ],
    },
    {
        id: "class_assignment",
        name: "Class Assignment",
        heading: "COMPUTER STUDIES ASSIGNMENT",
        lines: [
            "1. Define an output device.",
            "2. Give three examples of output devices.",
            "3. Explain hard-copy output.",
            "4. Explain soft-copy output.",
            "5. State one use of a USB hub.",
        ],
    },
];

const SLIDES = [
    {
        title: "OUTPUT DEVICES",
        subtitle: "Computer Studies — Form 1",
        content:
            "Output devices present processed information to users.",
        icon: Monitor,
    },
    {
        title: "VISUAL OUTPUT",
        subtitle: "Monitors and Projectors",
        content:
            "Visual output allows users to see text, images and videos.",
        icon: Projector,
    },
    {
        title: "HARD-COPY OUTPUT",
        subtitle: "Printers",
        content:
            "Printers produce physical copies of digital information.",
        icon: Printer,
    },
    {
        title: "AUDIO OUTPUT",
        subtitle: "Speakers and Headphones",
        content:
            "Audio output allows users to hear computer-generated sound.",
        icon: Speaker,
    },
];

// ============================================================
// ASSESSMENT
// ============================================================

export const PERIPHERALS_QUESTIONS = [
    {
        id: "q1",
        question:
            "What is the main function of an output device?",
        options: [
            {
                id: "a",
                text: "To present processed information to the user",
            },
            {
                id: "b",
                text: "To enter data into a computer",
            },
            {
                id: "c",
                text: "To store all computer programs",
            },
        ],
        answer: "a",
        explanation:
            "Output devices present processed information in visual, printed or audible form.",
    },
    {
        id: "q2",
        question:
            "Which device produces hard-copy output?",
        options: [
            { id: "a", text: "Monitor" },
            { id: "b", text: "Printer" },
            { id: "c", text: "Speakers" },
        ],
        answer: "b",
        explanation:
            "A printer produces a physical copy of information on paper.",
    },
    {
        id: "q3",
        question:
            "Information displayed on a monitor is called what?",
        options: [
            { id: "a", text: "Hard copy" },
            { id: "b", text: "Paper output" },
            { id: "c", text: "Soft copy" },
        ],
        answer: "c",
        explanation:
            "Soft-copy information is displayed electronically rather than printed on paper.",
    },
    {
        id: "q4",
        question:
            "Which device is most suitable for displaying a presentation to an entire classroom?",
        options: [
            { id: "a", text: "Projector" },
            { id: "b", text: "Mouse" },
            { id: "c", text: "Keyboard" },
        ],
        answer: "a",
        explanation:
            "A projector displays enlarged visual information on a screen or wall for a group of viewers.",
    },
    {
        id: "q5",
        question:
            "Which device allows a student to listen to audio privately?",
        options: [
            { id: "a", text: "Printer" },
            { id: "b", text: "Headphones" },
            { id: "c", text: "USB hub" },
        ],
        answer: "b",
        explanation:
            "Headphones deliver sound directly to the listener's ears.",
    },
    {
        id: "q6",
        question:
            "What is the main purpose of a USB hub?",
        options: [
            { id: "a", text: "To print documents" },
            { id: "b", text: "To display images" },
            {
                id: "c",
                text: "To provide additional USB connections",
            },
        ],
        answer: "c",
        explanation:
            "A USB hub expands available USB connectivity and allows multiple USB devices to be attached.",
    },
    {
        id: "q7",
        question:
            "Which connection is commonly used to transmit digital video to a monitor or projector?",
        options: [
            { id: "a", text: "HDMI" },
            { id: "b", text: "Paper tray" },
            { id: "c", text: "Microphone input" },
        ],
        answer: "a",
        explanation:
            "HDMI carries digital video and can also carry digital audio.",
    },
    {
        id: "q8",
        question:
            "Which of these is an input device rather than an output device?",
        options: [
            { id: "a", text: "Speakers" },
            { id: "b", text: "Keyboard" },
            { id: "c", text: "Monitor" },
        ],
        answer: "b",
        explanation:
            "A keyboard sends data and commands into a computer, making it an input device.",
    },
];

// ============================================================
// NAVIGATION
// ============================================================

const SECTIONS = [
    {
        id: "explore",
        label: "Explore Devices",
        icon: Eye,
    },
    {
        id: "connect",
        label: "Connect Devices",
        icon: Cable,
    },
    {
        id: "monitor",
        label: "Monitor",
        icon: Monitor,
    },
    {
        id: "printer",
        label: "Printer",
        icon: Printer,
    },
    {
        id: "audio",
        label: "Audio Output",
        icon: Speaker,
    },
    {
        id: "projector",
        label: "Projector",
        icon: Projector,
    },
    {
        id: "hub",
        label: "USB Hub",
        icon: Usb,
    },
    {
        id: "assessment",
        label: "Assessment",
        icon: ClipboardCheck,
    },
];

// ============================================================
// INITIAL WORKSPACE
// ============================================================

export const EMPTY_PERIPHERALS = {
    activeSection: "explore",

    selectedDevice: "monitor",

    inspectedDevices: [],

    connectedDevices: [],

    connectionHistory: [],

    monitor: {
        poweredOn: false,
        resolution: "1920x1080",
        content: "desktop",
        resolutionChanged: false,
        documentDisplayed: false,
    },

    printer: {
        poweredOn: false,
        paper: 0,
        ink: 100,
        document: "computer_notes",
        copies: 1,
        printHistory: [],
    },

    audio: {
        output: "speakers",
        volume: 35,
        muted: false,
        volumeAdjusted: false,
        muteTested: false,
        testedDevices: [],
    },

    projector: {
        poweredOn: false,
        mode: "duplicate",
        modeChanged: false,
        slideIndex: 0,
        viewedSlides: [],
    },

    hub: {
        devices: {
            port1: null,
            port2: null,
            port3: null,
            port4: null,
        },
        connectedHistory: [],
    },

    answers: {},

    questionIndex: 0,
};

// ============================================================
// UTILITIES
// ============================================================

function safeObject(value) {
    return value &&
        typeof value === "object" &&
        !Array.isArray(value)
        ? value
        : {};
}

function validIds(value, allowed) {
    return Array.isArray(value)
        ? [...new Set(
            value.filter((id) => allowed.includes(id))
        )]
        : [];
}

function boundedNumber(
    value,
    fallback,
    min,
    max
) {
    return typeof value === "number" &&
        Number.isFinite(value)
        ? Math.min(max, Math.max(min, Math.round(value)))
        : fallback;
}

function addUnique(items, value) {
    return items.includes(value)
        ? items
        : [...items, value];
}

function createId() {
    return globalThis.crypto?.randomUUID?.() ||
        `${Date.now()}-${Math.random()
            .toString(36)
            .slice(2)}`;
}

function getDocument(id) {
    return DOCUMENTS.find(
        (document) => document.id === id
    ) || DOCUMENTS[0];
}

function getDevice(id) {
    return PERIPHERAL_DEVICES.find(
        (device) => device.id === id
    ) || PERIPHERAL_DEVICES[0];
}

export function normalizePeripheralsState(value) {
    const source = safeObject(value);

    const monitor = safeObject(source.monitor);
    const printer = safeObject(source.printer);
    const audio = safeObject(source.audio);
    const projector = safeObject(source.projector);
    const hub = safeObject(source.hub);

    const connectedDevices = validIds(
        source.connectedDevices,
        DEVICE_IDS
    );

    const connectionHistory = validIds(
        source.connectionHistory,
        DEVICE_IDS
    );

    const answers = {};

    PERIPHERALS_QUESTIONS.forEach((question) => {
        const answer = safeObject(
            source.answers
        )[question.id];

        if (
            question.options.some(
                (option) => option.id === answer
            )
        ) {
            answers[question.id] = answer;
        }
    });

    const hubDevices = {};
    const occupiedDevices = new Set();

    [
        "port1",
        "port2",
        "port3",
        "port4",
    ].forEach((port) => {
        const id = safeObject(hub.devices)[port];

        if (
            HUB_DEVICES.some(
                (device) => device.id === id
            ) &&
            !occupiedDevices.has(id)
        ) {
            hubDevices[port] = id;
            occupiedDevices.add(id);
        } else {
            hubDevices[port] = null;
        }
    });

    const printHistory = Array.isArray(
        printer.printHistory
    )
        ? printer.printHistory
            .filter((job) => {
                return (
                    job &&
                    typeof job.id === "string" &&
                    DOCUMENTS.some(
                        (document) =>
                            document.id === job.document
                    ) &&
                    Number.isInteger(job.copies) &&
                    job.copies >= 1 &&
                    job.copies <= 5
                );
            })
            .slice(-50)
        : [];

    return {
        activeSection: SECTIONS.some(
            (section) =>
                section.id === source.activeSection
        )
            ? source.activeSection
            : "explore",

        selectedDevice: DEVICE_IDS.includes(
            source.selectedDevice
        )
            ? source.selectedDevice
            : "monitor",

        inspectedDevices: validIds(
            source.inspectedDevices,
            DEVICE_IDS
        ),

        connectedDevices,

        connectionHistory: validIds(
            [
                ...connectionHistory,
                ...connectedDevices,
            ],
            DEVICE_IDS
        ),

        monitor: {
            poweredOn:
                monitor.poweredOn === true &&
                connectedDevices.includes("monitor"),

            resolution: RESOLUTIONS.includes(
                monitor.resolution
            )
                ? monitor.resolution
                : "1920x1080",

            content: [
                "desktop",
                "document",
                "image",
            ].includes(monitor.content)
                ? monitor.content
                : "desktop",

            resolutionChanged:
                monitor.resolutionChanged === true,

            documentDisplayed:
                monitor.documentDisplayed === true,
        },

        printer: {
            poweredOn:
                printer.poweredOn === true &&
                connectedDevices.includes("printer"),

            paper: boundedNumber(
                printer.paper,
                0,
                0,
                100
            ),

            ink: boundedNumber(
                printer.ink,
                100,
                0,
                100
            ),

            document: getDocument(
                printer.document
            ).id,

            copies: boundedNumber(
                printer.copies,
                1,
                1,
                5
            ),

            printHistory,
        },

        audio: {
            output: [
                "speakers",
                "headphones",
            ].includes(audio.output)
                ? audio.output
                : "speakers",

            volume: boundedNumber(
                audio.volume,
                35,
                0,
                100
            ),

            muted: audio.muted === true,

            volumeAdjusted:
                audio.volumeAdjusted === true,

            muteTested:
                audio.muteTested === true,

            testedDevices: validIds(
                audio.testedDevices,
                ["speakers", "headphones"]
            ),
        },

        projector: {
            poweredOn:
                projector.poweredOn === true &&
                connectedDevices.includes("projector"),

            mode: [
                "duplicate",
                "extend",
            ].includes(projector.mode)
                ? projector.mode
                : "duplicate",

            modeChanged:
                projector.modeChanged === true,

            slideIndex: boundedNumber(
                projector.slideIndex,
                0,
                0,
                SLIDES.length - 1
            ),

            viewedSlides: Array.isArray(
                projector.viewedSlides
            )
                ? [...new Set(
                    projector.viewedSlides.filter(
                        (index) =>
                            Number.isInteger(index) &&
                            index >= 0 &&
                            index < SLIDES.length
                    )
                )]
                : [],
        },

        hub: {
            devices: hubDevices,

            connectedHistory: validIds(
                hub.connectedHistory,
                HUB_DEVICES.map(
                    (device) => device.id
                )
            ),
        },

        answers,

        questionIndex: boundedNumber(
            source.questionIndex,
            0,
            0,
            PERIPHERALS_QUESTIONS.length - 1
        ),
    };
}

// ============================================================
// PRACTICAL COMPLETION
// ============================================================

export function getPeripheralTasks(value) {
    const state = normalizePeripheralsState(value);

    return [
        ...DEVICE_IDS.map((id) => ({
            id: `inspect_${id}`,
            label: `Inspect ${getDevice(id).name}`,
            completed:
                state.inspectedDevices.includes(id),
        })),

        ...DEVICE_IDS.map((id) => ({
            id: `connect_${id}`,
            label: `Connect ${getDevice(id).name}`,
            completed:
                state.connectionHistory.includes(id),
        })),

        {
            id: "monitor_resolution",
            label: "Change monitor resolution",
            completed:
                state.monitor.resolutionChanged,
        },
        {
            id: "monitor_document",
            label: "Display a document",
            completed:
                state.monitor.documentDisplayed,
        },
        {
            id: "printer_document",
            label: "Print a document",
            completed:
                state.printer.printHistory.length > 0,
        },
        {
            id: "speaker_test",
            label: "Test speaker output",
            completed:
                state.audio.testedDevices.includes(
                    "speakers"
                ),
        },
        {
            id: "headphone_test",
            label: "Test headphone output",
            completed:
                state.audio.testedDevices.includes(
                    "headphones"
                ),
        },
        {
            id: "audio_volume",
            label: "Adjust audio volume",
            completed:
                state.audio.volumeAdjusted,
        },
        {
            id: "audio_mute",
            label: "Test mute control",
            completed:
                state.audio.muteTested,
        },
        {
            id: "projector_mode",
            label: "Change projector display mode",
            completed:
                state.projector.modeChanged,
        },
        {
            id: "projector_slides",
            label: "View all presentation slides",
            completed:
                state.projector.viewedSlides.length ===
                SLIDES.length,
        },
        ...HUB_DEVICES.map((device) => ({
            id: `hub_${device.id}`,
            label: `Connect ${device.name} to USB hub`,
            completed:
                state.hub.connectedHistory.includes(
                    device.id
                ),
        })),
    ];
}

export function getPeripheralsProgress(value) {
    const state = normalizePeripheralsState(value);

    const practicalTasks =
        getPeripheralTasks(state);

    const practicalCompleted =
        practicalTasks.filter(
            (task) => task.completed
        ).length;

    const assessmentCompleted =
        PERIPHERALS_QUESTIONS.filter(
            (question) =>
                question.options.some(
                    (option) =>
                        option.id ===
                        state.answers[question.id]
                )
        ).length;

    const total =
        practicalTasks.length +
        PERIPHERALS_QUESTIONS.length;

    const completed =
        practicalCompleted +
        assessmentCompleted;

    return {
        practicalTasks,
        practicalCompleted,
        practicalTotal: practicalTasks.length,
        assessmentCompleted,
        assessmentTotal:
            PERIPHERALS_QUESTIONS.length,
        completed,
        total,
        percentage: Math.round(
            (completed / total) * 100
        ),
    };
}

export function peripheralsReady(value) {
    const progress =
        getPeripheralsProgress(value);

    return (
        progress.practicalCompleted ===
        progress.practicalTotal &&
        progress.assessmentCompleted ===
        progress.assessmentTotal
    );
}

// ============================================================
// PERSISTENT WORKSPACE HOOK
// ============================================================

function usePeripheralsWorkspace(
    externalState,
    onChange,
    disabled
) {
    const [workspace, setWorkspace] = useState(
        () =>
            normalizePeripheralsState(
                externalState
            )
    );

    const workspaceRef = useRef(workspace);
    const pendingRef = useRef([]);

    useEffect(() => {
        const next =
            normalizePeripheralsState(
                externalState
            );

        const signature =
            JSON.stringify(next);

        const pendingIndex =
            pendingRef.current.indexOf(signature);

        if (pendingIndex >= 0) {
            pendingRef.current =
                pendingRef.current.slice(
                    pendingIndex + 1
                );

            if (pendingRef.current.length > 0) {
                return;
            }
        } else {
            pendingRef.current = [];
        }

        workspaceRef.current = next;
        setWorkspace(next);
    }, [externalState]);

    function updateWorkspace(updater) {
        if (
            disabled ||
            typeof onChange !== "function"
        ) {
            return false;
        }

        const previous =
            workspaceRef.current;

        const next =
            normalizePeripheralsState(
                typeof updater === "function"
                    ? updater(previous)
                    : updater
            );

        const signature =
            JSON.stringify(next);

        if (
            signature ===
            JSON.stringify(previous)
        ) {
            return true;
        }

        workspaceRef.current = next;
        setWorkspace(next);

        pendingRef.current = [
            ...pendingRef.current,
            signature,
        ].slice(-30);

        function rollback() {
            pendingRef.current =
                pendingRef.current.filter(
                    (item) => item !== signature
                );

            if (
                JSON.stringify(
                    workspaceRef.current
                ) === signature
            ) {
                workspaceRef.current = previous;
                setWorkspace(previous);
            }
        }

        try {
            const result = onChange(next);

            if (result === false) {
                rollback();
                return false;
            }

            if (
                result &&
                typeof result.then === "function"
            ) {
                Promise.resolve(result)
                    .then((accepted) => {
                        if (accepted === false) {
                            rollback();
                        }
                    })
                    .catch(rollback);
            }

            return true;
        } catch (error) {
            rollback();

            console.error(
                "Peripheral workspace update failed:",
                error
            );

            return false;
        }
    }

    return {
        workspace,
        updateWorkspace,
    };
}

// ============================================================
// SHARED UI
// ============================================================

function LabButton({
    children,
    onClick,
    disabled = false,
    variant = "primary",
    className = "",
    ...props
}) {
    return (
        <button
            type="button"
            className={
                `pl-button pl-button--${variant} ` +
                className
            }
            disabled={disabled}
            onClick={onClick}
            {...props}
        >
            {children}
        </button>
    );
}

function Status({
    completed,
    children,
}) {
    return (
        <span
            className={
                `pl-status ${completed
                    ? "pl-status--success"
                    : ""
                }`
            }
        >
            {completed ? (
                <CheckCircle2 size={14} />
            ) : (
                <Circle size={14} />
            )}

            {children}
        </span>
    );
}

function SectionHeading({
    icon: Icon,
    title,
    description,
}) {
    return (
        <div className="pl-section-heading">
            <div className="pl-section-icon">
                <Icon size={23} />
            </div>

            <div>
                <h2>{title}</h2>
                <p>{description}</p>
            </div>
        </div>
    );
}

function ConnectionNotice({
    connected,
    device,
    onConnect,
}) {
    if (connected) return null;

    return (
        <div className="pl-warning">
            <AlertCircle size={20} />

            <div>
                <strong>
                    {device} is not connected
                </strong>

                <p>
                    Connect this device before
                    operating it.
                </p>
            </div>

            <LabButton
                variant="secondary"
                onClick={onConnect}
            >
                <Cable size={16} />
                Connect
            </LabButton>
        </div>
    );
}

function DocumentPreview({
    documentId,
    compact = false,
}) {
    const document =
        getDocument(documentId);

    return (
        <div
            className={
                `pl-paper ${compact
                    ? "pl-paper--compact"
                    : ""
                }`
            }
        >
            <div className="pl-paper-brand">
                AB TECH BRIDGE ACADEMY
            </div>

            <h3>{document.heading}</h3>

            <div className="pl-paper-rule" />

            {document.lines.map(
                (line, index) => (
                    <p key={index}>
                        {line}
                    </p>
                )
            )}

            <div className="pl-paper-footer">
                Computer Studies Laboratory
            </div>
        </div>
    );
}

// ============================================================
// DEVICE GRAPHICS
// ============================================================

function DeviceIllustration({
    device,
    active = false,
}) {
    return (
        <svg
            viewBox="0 0 420 280"
            className="pl-device-svg"
            role="img"
            aria-label={
                getDevice(device).name
            }
        >
            <defs>
                <linearGradient
                    id={`body-${device}`}
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                >
                    <stop
                        offset="0%"
                        stopColor="#64748b"
                    />
                    <stop
                        offset="100%"
                        stopColor="#172033"
                    />
                </linearGradient>

                <linearGradient
                    id={`screen-${device}`}
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                >
                    <stop
                        offset="0%"
                        stopColor="#0ea5e9"
                    />
                    <stop
                        offset="100%"
                        stopColor="#172554"
                    />
                </linearGradient>
            </defs>

            <ellipse
                cx="210"
                cy="250"
                rx="145"
                ry="17"
                fill="#020617"
                opacity=".5"
            />

            {device === "monitor" && (
                <>
                    <rect
                        x="35"
                        y="20"
                        width="350"
                        height="200"
                        rx="13"
                        fill={`url(#body-${device})`}
                    />

                    <rect
                        x="47"
                        y="32"
                        width="326"
                        height="172"
                        rx="5"
                        fill={
                            active
                                ? `url(#screen-${device})`
                                : "#050b15"
                        }
                    />

                    {active && (
                        <>
                            <circle
                                cx="310"
                                cy="72"
                                r="65"
                                fill="#38bdf8"
                                opacity=".16"
                            />

                            <rect
                                x="78"
                                y="55"
                                width="42"
                                height="32"
                                rx="5"
                                fill="#f8fafc"
                                opacity=".85"
                            />

                            <rect
                                x="78"
                                y="100"
                                width="42"
                                height="32"
                                rx="5"
                                fill="#f8fafc"
                                opacity=".65"
                            />

                            <text
                                x="210"
                                y="140"
                                fill="#ffffff"
                                textAnchor="middle"
                                fontSize="24"
                                fontWeight="bold"
                            >
                                AB DISPLAY
                            </text>

                            <rect
                                x="47"
                                y="188"
                                width="326"
                                height="16"
                                fill="#0f172a"
                            />
                        </>
                    )}

                    <circle
                        cx="365"
                        cy="212"
                        r="3"
                        fill={
                            active
                                ? "#4ade80"
                                : "#ef4444"
                        }
                    />

                    <rect
                        x="188"
                        y="220"
                        width="44"
                        height="30"
                        fill="#475569"
                    />

                    <rect
                        x="137"
                        y="246"
                        width="146"
                        height="12"
                        rx="5"
                        fill="#64748b"
                    />
                </>
            )}

            {device === "printer" && (
                <>
                    <rect
                        x="125"
                        y="16"
                        width="170"
                        height="122"
                        rx="5"
                        fill="#475569"
                    />

                    <rect
                        x="140"
                        y="7"
                        width="140"
                        height="105"
                        rx="2"
                        fill="#f8fafc"
                    />

                    <rect
                        x="45"
                        y="94"
                        width="330"
                        height="138"
                        rx="19"
                        fill={`url(#body-${device})`}
                    />

                    <rect
                        x="45"
                        y="94"
                        width="330"
                        height="47"
                        rx="14"
                        fill="#94a3b8"
                    />

                    <rect
                        x="82"
                        y="155"
                        width="256"
                        height="50"
                        rx="6"
                        fill="#020617"
                    />

                    <rect
                        x="115"
                        y="197"
                        width="190"
                        height="42"
                        rx="4"
                        fill="#475569"
                    />

                    <rect
                        x="278"
                        y="108"
                        width="47"
                        height="17"
                        rx="4"
                        fill="#0f172a"
                    />

                    <circle
                        cx="344"
                        cy="116"
                        r="5"
                        fill={
                            active
                                ? "#4ade80"
                                : "#ef4444"
                        }
                    />

                    <text
                        x="73"
                        y="122"
                        fill="#0f172a"
                        fontSize="13"
                        fontWeight="bold"
                    >
                        AB PRINT
                    </text>
                </>
            )}

            {device === "speakers" && (
                <>
                    {[78, 238].map((x) => (
                        <g key={x}>
                            <rect
                                x={x}
                                y="35"
                                width="105"
                                height="210"
                                rx="12"
                                fill={`url(#body-${device})`}
                            />

                            <circle
                                cx={x + 52.5}
                                cy="88"
                                r="24"
                                fill="#020617"
                                stroke="#64748b"
                                strokeWidth="5"
                            />

                            <circle
                                cx={x + 52.5}
                                cy="174"
                                r="43"
                                fill="#020617"
                                stroke="#475569"
                                strokeWidth="6"
                            />

                            <circle
                                cx={x + 52.5}
                                cy="174"
                                r="22"
                                fill="#334155"
                            />

                            <circle
                                cx={x + 52.5}
                                cy="230"
                                r="3"
                                fill={
                                    active
                                        ? "#4ade80"
                                        : "#64748b"
                                }
                            />
                        </g>
                    ))}
                </>
            )}

            {device === "projector" && (
                <>
                    {active && (
                        <path
                            d="M270 105 L420 25 L420 240 L270 165 Z"
                            fill="#67e8f9"
                            opacity=".2"
                        />
                    )}

                    <rect
                        x="45"
                        y="88"
                        width="290"
                        height="115"
                        rx="24"
                        fill="#cbd5e1"
                    />

                    <rect
                        x="45"
                        y="110"
                        width="290"
                        height="93"
                        rx="18"
                        fill="#64748b"
                    />

                    <circle
                        cx="275"
                        cy="148"
                        r="43"
                        fill="#0f172a"
                        stroke="#94a3b8"
                        strokeWidth="7"
                    />

                    <circle
                        cx="275"
                        cy="148"
                        r="28"
                        fill={
                            active
                                ? "#38bdf8"
                                : "#172554"
                        }
                    />

                    <circle
                        cx="265"
                        cy="137"
                        r="8"
                        fill="#e0f2fe"
                        opacity=".6"
                    />

                    {[0, 1, 2, 3, 4].map(
                        (index) => (
                            <rect
                                key={index}
                                x={75 + index * 18}
                                y="133"
                                width="9"
                                height="44"
                                rx="3"
                                fill="#334155"
                            />
                        )
                    )}

                    <circle
                        cx="80"
                        cy="99"
                        r="4"
                        fill={
                            active
                                ? "#22c55e"
                                : "#ef4444"
                        }
                    />

                    <rect
                        x="73"
                        y="201"
                        width="35"
                        height="12"
                        rx="3"
                        fill="#334155"
                    />

                    <rect
                        x="278"
                        y="201"
                        width="35"
                        height="12"
                        rx="3"
                        fill="#334155"
                    />
                </>
            )}

            {device === "headphones" && (
                <>
                    <path
                        d="M100 173 V125 C100 4 320 4 320 125 V173"
                        stroke="#64748b"
                        strokeWidth="25"
                        fill="none"
                        strokeLinecap="round"
                    />

                    <path
                        d="M123 106 C144 38 276 38 297 106"
                        stroke="#0f172a"
                        strokeWidth="17"
                        fill="none"
                        strokeLinecap="round"
                    />

                    <rect
                        x="66"
                        y="128"
                        width="73"
                        height="116"
                        rx="27"
                        fill={`url(#body-${device})`}
                    />

                    <rect
                        x="113"
                        y="138"
                        width="37"
                        height="96"
                        rx="16"
                        fill="#020617"
                    />

                    <rect
                        x="281"
                        y="128"
                        width="73"
                        height="116"
                        rx="27"
                        fill={`url(#body-${device})`}
                    />

                    <rect
                        x="270"
                        y="138"
                        width="37"
                        height="96"
                        rx="16"
                        fill="#020617"
                    />

                    <circle
                        cx="329"
                        cy="211"
                        r="5"
                        fill={
                            active
                                ? "#38bdf8"
                                : "#64748b"
                        }
                    />
                </>
            )}

            {device === "usb_hub" && (
                <>
                    <path
                        d="M80 145 H35 V65 H112"
                        stroke="#64748b"
                        strokeWidth="10"
                        fill="none"
                        strokeLinecap="round"
                    />

                    <rect
                        x="108"
                        y="49"
                        width="44"
                        height="32"
                        rx="3"
                        fill="#94a3b8"
                    />

                    <rect
                        x="80"
                        y="105"
                        width="290"
                        height="105"
                        rx="15"
                        fill={`url(#body-${device})`}
                    />

                    {[0, 1, 2, 3].map(
                        (index) => (
                            <g key={index}>
                                <rect
                                    x={102 + index * 65}
                                    y="135"
                                    width="48"
                                    height="26"
                                    rx="3"
                                    fill="#020617"
                                    stroke="#94a3b8"
                                    strokeWidth="2"
                                />

                                <rect
                                    x={109 + index * 65}
                                    y="147"
                                    width="34"
                                    height="8"
                                    fill="#2563eb"
                                />

                                <text
                                    x={126 + index * 65}
                                    y="184"
                                    fill="#cbd5e1"
                                    fontSize="11"
                                    textAnchor="middle"
                                >
                                    USB {index + 1}
                                </text>
                            </g>
                        )
                    )}

                    <circle
                        cx="350"
                        cy="119"
                        r="4"
                        fill={
                            active
                                ? "#4ade80"
                                : "#64748b"
                        }
                    />
                </>
            )}
        </svg>
    );
}

// ============================================================
// ACTIVITY 1 — DEVICE EXPLORER
// ============================================================

function ExploreSection({
    workspace,
    selectedDevice,
    onSelect,
    onInspect,
    disabled,
}) {
    const device =
        getDevice(selectedDevice);

    const Icon = device.icon;

    const inspected =
        workspace.inspectedDevices.includes(
            device.id
        );

    return (
        <>
            <SectionHeading
                icon={Eye}
                title="Explore Output Devices"
                description="Select and inspect each device to understand its function."
            />

            <div className="pl-device-selector">
                {PERIPHERAL_DEVICES.map(
                    (item) => {
                        const ItemIcon = item.icon;

                        return (
                            <button
                                type="button"
                                key={item.id}
                                className={
                                    `pl-device-option ${selectedDevice ===
                                        item.id
                                        ? "is-active"
                                        : ""
                                    }`
                                }
                                onClick={() =>
                                    onSelect(item.id)
                                }
                            >
                                <ItemIcon size={24} />

                                <span>{item.name}</span>

                                {workspace.inspectedDevices.includes(
                                    item.id
                                ) && (
                                        <CheckCircle2
                                            size={15}
                                            className="pl-success-icon"
                                        />
                                    )}
                            </button>
                        );
                    }
                )}
            </div>

            <div className="pl-two-column">
                <div className="pl-panel">
                    <div className="pl-panel-heading">
                        <Icon size={20} />

                        <h3>{device.name}</h3>

                        <Status completed={inspected}>
                            {inspected
                                ? "Inspected"
                                : "Not inspected"}
                        </Status>
                    </div>

                    <div className="pl-device-stage">
                        <DeviceIllustration
                            device={device.id}
                            active
                        />
                    </div>

                    <div className="pl-spec-grid">
                        <div>
                            <span>Category</span>
                            <strong>
                                {device.category}
                            </strong>
                        </div>

                        <div>
                            <span>Connection</span>
                            <strong>
                                {device.interface}
                            </strong>
                        </div>
                    </div>
                </div>

                <div className="pl-panel">
                    <h3>What does it do?</h3>

                    <p className="pl-description">
                        {device.description}
                    </p>

                    <h4>Common uses</h4>

                    <div className="pl-fact-list">
                        {device.examples.map(
                            (example) => (
                                <div key={example}>
                                    <Check size={16} />
                                    <span>{example}</span>
                                </div>
                            )
                        )}
                    </div>

                    <h4>Important facts</h4>

                    <div className="pl-fact-list">
                        {device.facts.map((fact) => (
                            <div key={fact}>
                                <Info size={16} />
                                <span>{fact}</span>
                            </div>
                        ))}
                    </div>

                    <LabButton
                        disabled={
                            disabled || inspected
                        }
                        onClick={() =>
                            onInspect(device.id)
                        }
                    >
                        <CheckCircle2 size={18} />

                        {inspected
                            ? "Inspection completed"
                            : "Mark as inspected"}
                    </LabButton>
                </div>
            </div>
        </>
    );
}

// ============================================================
// ACTIVITY 2 — DEVICE CONNECTION
// ============================================================

function ConnectSection({
    workspace,
    selectedDevice,
    onSelect,
    updateWorkspace,
    notify,
    disabled,
}) {
    const device =
        getDevice(selectedDevice);

    const DeviceIcon = device.icon;

    function connect(port) {
        if (disabled) return;

        if (port.device !== device.id) {
            notify(
                `Incorrect connection. ${device.name} requires the ${device.interface} connection assigned to it.`,
                "error"
            );
            return;
        }

        if (
            workspace.connectedDevices.includes(
                device.id
            )
        ) {
            notify(
                `${device.name} is already connected.`,
                "info"
            );
            return;
        }

        const accepted =
            updateWorkspace((previous) => ({
                ...previous,

                connectedDevices: addUnique(
                    previous.connectedDevices,
                    device.id
                ),

                connectionHistory: addUnique(
                    previous.connectionHistory,
                    device.id
                ),
            }));

        if (accepted) {
            notify(
                `${device.name} connected successfully.`,
                "success"
            );
        }
    }

    function disconnect(id) {
        updateWorkspace((previous) => {
            const next = {
                ...previous,

                connectedDevices:
                    previous.connectedDevices.filter(
                        (item) => item !== id
                    ),
            };

            if (
                [
                    "monitor",
                    "printer",
                    "projector",
                ].includes(id)
            ) {
                next[id] = {
                    ...previous[id],
                    poweredOn: false,
                };
            }

            return next;
        });

        notify(
            `${getDevice(id).name} disconnected.`,
            "info"
        );
    }

    return (
        <>
            <SectionHeading
                icon={Cable}
                title="Connect Computer Peripherals"
                description="Select a device and connect it to the appropriate computer port."
            />

            <div className="pl-two-column">
                <div className="pl-panel">
                    <h3>Select a device</h3>

                    <div className="pl-connect-list">
                        {PERIPHERAL_DEVICES.map(
                            (item) => {
                                const Icon = item.icon;

                                const connected =
                                    workspace.connectedDevices.includes(
                                        item.id
                                    );

                                return (
                                    <div
                                        key={item.id}
                                        className={
                                            `pl-connect-item ${selectedDevice ===
                                                item.id
                                                ? "is-active"
                                                : ""
                                            }`
                                        }
                                    >
                                        <button
                                            type="button"
                                            onClick={() =>
                                                onSelect(
                                                    item.id
                                                )
                                            }
                                        >
                                            <Icon size={21} />

                                            <div>
                                                <strong>
                                                    {item.name}
                                                </strong>

                                                <small>
                                                    {
                                                        item.interface
                                                    }
                                                </small>
                                            </div>
                                        </button>

                                        {connected ? (
                                            <button
                                                type="button"
                                                className="pl-icon-button"
                                                title="Disconnect device"
                                                disabled={
                                                    disabled
                                                }
                                                onClick={() =>
                                                    disconnect(
                                                        item.id
                                                    )
                                                }
                                            >
                                                <X size={17} />
                                            </button>
                                        ) : (
                                            <Circle
                                                size={15}
                                                className="pl-muted"
                                            />
                                        )}
                                    </div>
                                );
                            }
                        )}
                    </div>

                    <div className="pl-info">
                        <DeviceIcon size={20} />

                        <span>
                            Selected:{" "}
                            <strong>
                                {device.name}
                            </strong>
                        </span>
                    </div>
                </div>

                <div className="pl-panel">
                    <div className="pl-panel-heading">
                        <Cable size={20} />
                        <h3>Computer rear panel</h3>
                    </div>

                    <div className="pl-computer-back">
                        <div className="pl-vent">
                            {Array.from(
                                { length: 8 },
                                (_, index) => (
                                    <span key={index} />
                                )
                            )}
                        </div>

                        <div className="pl-port-grid">
                            {PORTS.map((port) => {
                                const connected =
                                    workspace.connectedDevices.includes(
                                        port.device
                                    );

                                return (
                                    <button
                                        type="button"
                                        key={port.id}
                                        className={
                                            `pl-port ${connected
                                                ? "is-connected"
                                                : ""
                                            }`
                                        }
                                        disabled={disabled}
                                        onClick={() =>
                                            connect(port)
                                        }
                                    >
                                        <div
                                            className={
                                                `pl-port-shape pl-port-shape--${port.type.toLowerCase()}`
                                            }
                                        >
                                            {connected && (
                                                <Check
                                                    size={16}
                                                />
                                            )}
                                        </div>

                                        <strong>
                                            {port.name}
                                        </strong>

                                        <small>
                                            {connected
                                                ? getDevice(
                                                    port.device
                                                ).name
                                                : "Available"}
                                        </small>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="pl-computer-label">
                            AB WORKSTATION — I/O PANEL
                        </div>
                    </div>

                    <div className="pl-info">
                        <Info size={18} />

                        <span>
                            This guided workstation uses
                            assigned ports for each
                            peripheral. Real computers
                            may allow compatible devices
                            to use interchangeable ports.
                        </span>
                    </div>
                </div>
            </div>
        </>
    );
}

// ============================================================
// ACTIVITY 3 — MONITOR
// ============================================================

function MonitorSection({
    workspace,
    updateWorkspace,
    notify,
    onConnect,
    disabled,
}) {
    const monitor = workspace.monitor;

    const connected =
        workspace.connectedDevices.includes(
            "monitor"
        );

    const available =
        connected &&
        monitor.poweredOn &&
        !disabled;

    function updateMonitor(patch) {
        updateWorkspace((previous) => ({
            ...previous,
            monitor: {
                ...previous.monitor,
                ...patch,
            },
        }));
    }

    function togglePower() {
        if (!connected) {
            notify(
                "Connect the monitor first.",
                "error"
            );
            return;
        }

        updateMonitor({
            poweredOn: !monitor.poweredOn,
        });
    }

    function changeResolution(value) {
        if (!available) return;

        updateMonitor({
            resolution: value,
            resolutionChanged:
                monitor.resolutionChanged ||
                value !== monitor.resolution,
        });

        notify(
            `Display resolution set to ${value}.`,
            "success"
        );
    }

    function displayContent(content) {
        if (!available) return;

        updateMonitor({
            content,

            documentDisplayed:
                monitor.documentDisplayed ||
                content === "document",
        });
    }

    return (
        <>
            <SectionHeading
                icon={Monitor}
                title="Operate the Monitor"
                description="Produce visual output and explore display resolution."
            />

            <ConnectionNotice
                connected={connected}
                device="Monitor"
                onConnect={onConnect}
            />

            <div className="pl-two-column">
                <div className="pl-panel">
                    <div className="pl-monitor-frame">
                        <div
                            className={
                                `pl-monitor-screen ${monitor.poweredOn
                                    ? "is-on"
                                    : ""
                                }`
                            }
                        >
                            {!monitor.poweredOn ? (
                                <div className="pl-screen-off">
                                    <Power size={32} />
                                    <span>
                                        Display is off
                                    </span>
                                </div>
                            ) : (
                                <>
                                    <div className="pl-desktop-top">
                                        <span>
                                            AB Virtual OS
                                        </span>

                                        <span>
                                            {
                                                monitor.resolution
                                            }
                                        </span>
                                    </div>

                                    <div className="pl-screen-content">
                                        {monitor.content ===
                                            "desktop" && (
                                                <div className="pl-desktop-welcome">
                                                    <Monitor
                                                        size={55}
                                                    />

                                                    <h3>
                                                        AB Virtual
                                                        Desktop
                                                    </h3>

                                                    <p>
                                                        Visual output
                                                        is active
                                                    </p>
                                                </div>
                                            )}

                                        {monitor.content ===
                                            "document" && (
                                                <DocumentPreview
                                                    documentId="computer_notes"
                                                    compact
                                                />
                                            )}

                                        {monitor.content ===
                                            "image" && (
                                                <svg
                                                    viewBox="0 0 400 220"
                                                    className="pl-landscape"
                                                >
                                                    <rect
                                                        width="400"
                                                        height="220"
                                                        fill="#38bdf8"
                                                    />

                                                    <circle
                                                        cx="320"
                                                        cy="48"
                                                        r="25"
                                                        fill="#fde68a"
                                                    />

                                                    <path
                                                        d="M0 175 L105 65 L215 180 L300 90 L400 180 V220 H0Z"
                                                        fill="#14532d"
                                                    />

                                                    <path
                                                        d="M0 195 Q100 145 200 200 T400 180 V220 H0Z"
                                                        fill="#22c55e"
                                                    />
                                                </svg>
                                            )}
                                    </div>

                                    <div className="pl-desktop-taskbar">
                                        <LayoutGrid size={15} />
                                        <FileText size={15} />
                                        <Settings size={15} />

                                        <span>
                                            Display active
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>

                        <div className="pl-monitor-bottom">
                            <span>AB DISPLAY</span>

                            <button
                                type="button"
                                className={
                                    monitor.poweredOn
                                        ? "is-on"
                                        : ""
                                }
                                disabled={
                                    disabled ||
                                    !connected
                                }
                                onClick={togglePower}
                                aria-label="Toggle monitor power"
                            >
                                <Power size={17} />
                            </button>
                        </div>
                    </div>

                    <div className="pl-monitor-stand" />

                    <div className="pl-monitor-base" />
                </div>

                <div className="pl-panel">
                    <h3>Display settings</h3>

                    <LabButton
                        variant="secondary"
                        disabled={
                            disabled || !connected
                        }
                        onClick={togglePower}
                    >
                        <Power size={18} />

                        {monitor.poweredOn
                            ? "Turn monitor off"
                            : "Turn monitor on"}
                    </LabButton>

                    <label className="pl-field">
                        <span>Display resolution</span>

                        <select
                            value={monitor.resolution}
                            disabled={!available}
                            onChange={(event) =>
                                changeResolution(
                                    event.target.value
                                )
                            }
                        >
                            {RESOLUTIONS.map(
                                (resolution) => (
                                    <option
                                        key={resolution}
                                        value={resolution}
                                    >
                                        {resolution.replace(
                                            "x",
                                            " × "
                                        )}
                                    </option>
                                )
                            )}
                        </select>
                    </label>

                    <h4>Choose displayed content</h4>

                    <div className="pl-action-stack">
                        <LabButton
                            variant="secondary"
                            disabled={!available}
                            onClick={() =>
                                displayContent("desktop")
                            }
                        >
                            <Monitor size={18} />
                            Show desktop
                        </LabButton>

                        <LabButton
                            variant="secondary"
                            disabled={!available}
                            onClick={() =>
                                displayContent("document")
                            }
                        >
                            <FileText size={18} />
                            Display document
                        </LabButton>

                        <LabButton
                            variant="secondary"
                            disabled={!available}
                            onClick={() =>
                                displayContent("image")
                            }
                        >
                            <Image size={18} />
                            Display image
                        </LabButton>
                    </div>

                    <Status
                        completed={
                            monitor.resolutionChanged
                        }
                    >
                        Resolution changed
                    </Status>

                    <Status
                        completed={
                            monitor.documentDisplayed
                        }
                    >
                        Document displayed
                    </Status>

                    <div className="pl-info">
                        <Info size={18} />

                        <span>
                            The document shown on a
                            monitor is soft-copy output.
                            Changing the simulated
                            resolution demonstrates
                            display configuration.
                        </span>
                    </div>
                </div>
            </div>
        </>
    );
}

// ============================================================
// ACTIVITY 4 — PRINTER
// ============================================================

function PrinterSection({
    workspace,
    updateWorkspace,
    notify,
    onConnect,
    disabled,
}) {
    const printer = workspace.printer;

    const connected =
        workspace.connectedDevices.includes(
            "printer"
        );

    const available =
        connected &&
        printer.poweredOn &&
        !disabled;

    const [printing, setPrinting] =
        useState(false);

    const timerRef = useRef(null);

    useEffect(() => {
        return () => {
            window.clearTimeout(
                timerRef.current
            );
        };
    }, []);

    useEffect(() => {
        if (
            disabled ||
            !connected ||
            !printer.poweredOn
        ) {
            window.clearTimeout(
                timerRef.current
            );

            setPrinting(false);
        }
    }, [
        disabled,
        connected,
        printer.poweredOn,
    ]);

    function updatePrinter(patch) {
        updateWorkspace((previous) => ({
            ...previous,

            printer: {
                ...previous.printer,
                ...patch,
            },
        }));
    }

    function loadPaper() {
        if (!available || printing) return;

        updateWorkspace((previous) => ({
            ...previous,

            printer: {
                ...previous.printer,

                paper: Math.min(
                    100,
                    previous.printer.paper + 10
                ),
            },
        }));

        notify(
            "Paper loaded into the printer tray.",
            "success"
        );
    }

    function refillInk() {
        if (!available || printing) return;

        updatePrinter({
            ink: 100,
        });

        notify(
            "Printer ink replenished.",
            "success"
        );
    }

    function printDocument() {
        if (!available || printing) return;

        if (printer.paper < printer.copies) {
            notify(
                "Not enough paper. Load paper before printing.",
                "error"
            );
            return;
        }

        const inkRequired =
            printer.copies * 2;

        if (printer.ink < inkRequired) {
            notify(
                "Not enough ink. Refill the printer ink.",
                "error"
            );
            return;
        }

        const job = {
            id: createId(),
            document: printer.document,
            copies: printer.copies,
        };

        setPrinting(true);

        timerRef.current =
            window.setTimeout(() => {
                let completed = false;

                const accepted =
                    updateWorkspace((previous) => {
                        if (
                            !previous.connectedDevices.includes(
                                "printer"
                            ) ||
                            !previous.printer.poweredOn ||
                            previous.printer.paper <
                            job.copies ||
                            previous.printer.ink <
                            job.copies * 2
                        ) {
                            return previous;
                        }

                        completed = true;

                        return {
                            ...previous,

                            printer: {
                                ...previous.printer,

                                paper:
                                    previous.printer.paper -
                                    job.copies,

                                ink:
                                    previous.printer.ink -
                                    job.copies * 2,

                                printHistory: [
                                    ...previous.printer
                                        .printHistory,
                                    job,
                                ].slice(-50),
                            },
                        };
                    });

                setPrinting(false);

                if (accepted && completed) {
                    notify(
                        `${job.copies} page(s) printed successfully. Hard-copy output produced.`,
                        "success"
                    );
                } else {
                    notify(
                        "Print job was not completed.",
                        "error"
                    );
                }
            }, 1000 + job.copies * 350);
    }

    const totalPrinted =
        printer.printHistory.reduce(
            (total, job) =>
                total + job.copies,
            0
        );

    const lastJob =
        printer.printHistory[
        printer.printHistory.length - 1
        ];

    return (
        <>
            <SectionHeading
                icon={Printer}
                title="Virtual Printer Laboratory"
                description="Load paper, prepare a print job and produce hard-copy output."
            />

            <ConnectionNotice
                connected={connected}
                device="Printer"
                onConnect={onConnect}
            />

            <div className="pl-two-column">
                <div className="pl-panel">
                    <div className="pl-panel-heading">
                        <Printer size={20} />
                        <h3>AB Virtual Printer</h3>

                        <Status
                            completed={
                                printer.poweredOn
                            }
                        >
                            {printer.poweredOn
                                ? "Online"
                                : "Offline"}
                        </Status>
                    </div>

                    <div
                        className={
                            `pl-printer-stage ${printing
                                ? "is-printing"
                                : ""
                            }`
                        }
                    >
                        <DeviceIllustration
                            device="printer"
                            active={printer.poweredOn}
                        />

                        {printing && (
                            <div className="pl-printing-indicator">
                                <span />
                                Printing document...
                            </div>
                        )}

                        {lastJob && !printing && (
                            <div className="pl-printed-output">
                                <DocumentPreview
                                    documentId={
                                        lastJob.document
                                    }
                                    compact
                                />
                            </div>
                        )}
                    </div>

                    <div className="pl-spec-grid pl-spec-grid--three">
                        <div>
                            <span>Paper</span>

                            <strong>
                                {printer.paper}
                            </strong>

                            <small>Sheets</small>
                        </div>

                        <div>
                            <span>Ink</span>

                            <strong>
                                {printer.ink}%
                            </strong>
                        </div>

                        <div>
                            <span>Printed</span>

                            <strong>
                                {totalPrinted}
                            </strong>

                            <small>Pages</small>
                        </div>
                    </div>
                </div>

                <div className="pl-panel">
                    <h3>Printer controls</h3>

                    <LabButton
                        variant="secondary"
                        disabled={
                            disabled ||
                            !connected ||
                            printing
                        }
                        onClick={() =>
                            updatePrinter({
                                poweredOn:
                                    !printer.poweredOn,
                            })
                        }
                    >
                        <Power size={18} />

                        {printer.poweredOn
                            ? "Turn printer off"
                            : "Turn printer on"}
                    </LabButton>

                    <div className="pl-button-row">
                        <LabButton
                            variant="secondary"
                            disabled={
                                !available ||
                                printing ||
                                printer.paper >= 100
                            }
                            onClick={loadPaper}
                        >
                            <Layers size={17} />
                            Load 10 sheets
                        </LabButton>

                        <LabButton
                            variant="secondary"
                            disabled={
                                !available ||
                                printing
                            }
                            onClick={refillInk}
                        >
                            Refill ink
                        </LabButton>
                    </div>

                    <label className="pl-field">
                        <span>Document</span>

                        <select
                            value={printer.document}
                            disabled={
                                !available ||
                                printing
                            }
                            onChange={(event) =>
                                updatePrinter({
                                    document:
                                        event.target.value,
                                })
                            }
                        >
                            {DOCUMENTS.map(
                                (document) => (
                                    <option
                                        key={document.id}
                                        value={document.id}
                                    >
                                        {document.name}
                                    </option>
                                )
                            )}
                        </select>
                    </label>

                    <label className="pl-field">
                        <span>Number of copies</span>

                        <select
                            value={printer.copies}
                            disabled={
                                !available ||
                                printing
                            }
                            onChange={(event) =>
                                updatePrinter({
                                    copies: Number(
                                        event.target.value
                                    ),
                                })
                            }
                        >
                            {[1, 2, 3, 4, 5].map(
                                (copies) => (
                                    <option
                                        key={copies}
                                        value={copies}
                                    >
                                        {copies}
                                    </option>
                                )
                            )}
                        </select>
                    </label>

                    <LabButton
                        disabled={
                            !available || printing
                        }
                        onClick={printDocument}
                    >
                        <Printer size={18} />

                        {printing
                            ? "Printing..."
                            : "Print document"}
                    </LabButton>

                    <Status
                        completed={
                            printer.printHistory.length > 0
                        }
                    >
                        Document printing completed
                    </Status>
                </div>
            </div>

            <div className="pl-panel">
                <h3>Print job history</h3>

                {printer.printHistory.length === 0 ? (
                    <div className="pl-empty">
                        <FileText size={28} />

                        <p>
                            No documents have been
                            printed yet.
                        </p>
                    </div>
                ) : (
                    <div className="pl-table-wrap">
                        <table className="pl-table">
                            <thead>
                                <tr>
                                    <th>Document</th>
                                    <th>Copies</th>
                                    <th>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {[...printer.printHistory]
                                    .reverse()
                                    .map((job) => (
                                        <tr key={job.id}>
                                            <td>
                                                {
                                                    getDocument(
                                                        job.document
                                                    ).name
                                                }
                                            </td>

                                            <td>
                                                {job.copies}
                                            </td>

                                            <td>
                                                <Status
                                                    completed
                                                >
                                                    Printed
                                                </Status>
                                            </td>
                                        </tr>
                                    ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </>
    );
}

// ============================================================
// ACTIVITY 5 — AUDIO OUTPUT
// ============================================================

function AudioSection({
    workspace,
    updateWorkspace,
    notify,
    onConnect,
    disabled,
}) {
    const audio = workspace.audio;

    const connected =
        workspace.connectedDevices.includes(
            audio.output
        );

    const available =
        connected && !disabled;

    const [playing, setPlaying] =
        useState(false);

    const audioContextRef = useRef(null);
    const oscillatorRef = useRef(null);
    const timerRef = useRef(null);

    function stopTone() {
        window.clearTimeout(
            timerRef.current
        );

        try {
            oscillatorRef.current?.stop();
        } catch {
            // Oscillator may already be stopped.
        }

        oscillatorRef.current = null;

        setPlaying(false);
    }

    useEffect(() => {
        return () => {
            window.clearTimeout(
                timerRef.current
            );

            try {
                oscillatorRef.current?.stop();
            } catch {
                // Already stopped.
            }

            const context =
                audioContextRef.current;

            if (
                context &&
                context.state !== "closed"
            ) {
                context.close().catch(() => { });
            }
        };
    }, []);

    useEffect(() => {
        stopTone();
    }, [
        audio.output,
        audio.volume,
        audio.muted,
        connected,
        disabled,
    ]);

    function updateAudio(patch) {
        updateWorkspace((previous) => ({
            ...previous,

            audio: {
                ...previous.audio,
                ...patch,
            },
        }));
    }

    async function playTone() {
        if (!available || playing) return;

        if (audio.muted || audio.volume === 0) {
            notify(
                "Audio is muted or volume is zero. Enable sound before testing.",
                "error"
            );
            return;
        }

        const AudioContextClass =
            window.AudioContext ||
            window.webkitAudioContext;

        if (!AudioContextClass) {
            notify(
                "This browser does not support audio synthesis.",
                "error"
            );
            return;
        }

        try {
            if (
                !audioContextRef.current ||
                audioContextRef.current.state ===
                "closed"
            ) {
                audioContextRef.current =
                    new AudioContextClass();
            }

            const context =
                audioContextRef.current;

            if (
                context.state === "suspended"
            ) {
                await context.resume();
            }

            const oscillator =
                context.createOscillator();

            const gain =
                context.createGain();

            oscillator.type = "sine";

            oscillator.frequency.value =
                audio.output === "speakers"
                    ? 440
                    : 520;

            const volume =
                (audio.volume / 100) * 0.08;

            const now =
                context.currentTime;

            gain.gain.setValueAtTime(
                0,
                now
            );

            gain.gain.linearRampToValueAtTime(
                volume,
                now + 0.08
            );

            gain.gain.setValueAtTime(
                volume,
                now + 1.1
            );

            gain.gain.linearRampToValueAtTime(
                0,
                now + 1.3
            );

            oscillator.connect(gain);

            gain.connect(
                context.destination
            );

            oscillatorRef.current =
                oscillator;

            setPlaying(true);

            oscillator.start(now);

            oscillator.stop(now + 1.3);

            const testedOutput =
                audio.output;

            oscillator.onended = () => {
                oscillator.disconnect();
                gain.disconnect();
            };

            timerRef.current =
                window.setTimeout(() => {
                    oscillatorRef.current = null;
                    setPlaying(false);

                    const accepted =
                        updateWorkspace(
                            (previous) => ({
                                ...previous,

                                audio: {
                                    ...previous.audio,

                                    testedDevices:
                                        addUnique(
                                            previous.audio
                                                .testedDevices,
                                            testedOutput
                                        ),
                                },
                            })
                        );

                    if (accepted) {
                        notify(
                            `${getDevice(testedOutput).name} audio test completed.`,
                            "success"
                        );
                    }
                }, 1400);
        } catch (error) {
            setPlaying(false);

            notify(
                "Audio could not be played. Check your browser sound permissions.",
                "error"
            );

            console.error(error);
        }
    }

    return (
        <>
            <SectionHeading
                icon={Volume2}
                title="Audio Output Laboratory"
                description="Test speakers and headphones, adjust volume and understand mute controls."
            />

            <div className="pl-button-row">
                {[
                    "speakers",
                    "headphones",
                ].map((id) => {
                    const device = getDevice(id);
                    const Icon = device.icon;

                    return (
                        <LabButton
                            key={id}
                            variant={
                                audio.output === id
                                    ? "primary"
                                    : "secondary"
                            }
                            disabled={disabled}
                            onClick={() =>
                                updateAudio({
                                    output: id,
                                })
                            }
                        >
                            <Icon size={19} />

                            {device.name}

                            {audio.testedDevices.includes(
                                id
                            ) && (
                                    <CheckCircle2
                                        size={15}
                                    />
                                )}
                        </LabButton>
                    );
                })}
            </div>

            <ConnectionNotice
                connected={connected}
                device={
                    getDevice(audio.output).name
                }
                onConnect={onConnect}
            />

            <div className="pl-two-column">
                <div className="pl-panel">
                    <div className="pl-device-stage">
                        <DeviceIllustration
                            device={audio.output}
                            active={
                                connected &&
                                !audio.muted
                            }
                        />
                    </div>

                    <div
                        className={
                            `pl-audio-wave ${playing
                                ? "is-playing"
                                : ""
                            }`
                        }
                    >
                        {Array.from(
                            { length: 25 },
                            (_, index) => (
                                <span
                                    key={index}
                                    style={{
                                        "--wave-height":
                                            `${12 +
                                            ((index * 17) %
                                                48)}px`,

                                        "--wave-delay":
                                            `${index * 0.045}s`,
                                    }}
                                />
                            )
                        )}
                    </div>

                    <div className="pl-center-text">
                        {playing
                            ? "Playing test tone"
                            : audio.muted
                                ? "Audio muted"
                                : "Ready for audio test"}
                    </div>
                </div>

                <div className="pl-panel">
                    <h3>Sound settings</h3>

                    <label className="pl-field">
                        <span>
                            Output volume —{" "}
                            {audio.volume}%
                        </span>

                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={audio.volume}
                            disabled={!available}
                            onChange={(event) => {
                                const volume =
                                    Number(
                                        event.target.value
                                    );

                                updateAudio({
                                    volume,

                                    volumeAdjusted:
                                        audio.volumeAdjusted ||
                                        volume !==
                                        audio.volume,
                                });
                            }}
                        />
                    </label>

                    <div className="pl-button-row">
                        <LabButton
                            variant="secondary"
                            disabled={!available}
                            onClick={() =>
                                updateAudio({
                                    muted: !audio.muted,
                                    muteTested: true,
                                })
                            }
                        >
                            {audio.muted ? (
                                <VolumeX size={18} />
                            ) : (
                                <Volume2 size={18} />
                            )}

                            {audio.muted
                                ? "Unmute"
                                : "Mute"}
                        </LabButton>

                        <LabButton
                            disabled={
                                !available ||
                                playing
                            }
                            onClick={playTone}
                        >
                            <Play size={18} />

                            {playing
                                ? "Playing..."
                                : "Play test sound"}
                        </LabButton>
                    </div>

                    {playing && (
                        <LabButton
                            variant="secondary"
                            onClick={stopTone}
                        >
                            Stop sound
                        </LabButton>
                    )}

                    <div className="pl-task-stack">
                        <Status
                            completed={
                                audio.testedDevices.includes(
                                    "speakers"
                                )
                            }
                        >
                            Speakers tested
                        </Status>

                        <Status
                            completed={
                                audio.testedDevices.includes(
                                    "headphones"
                                )
                            }
                        >
                            Headphones tested
                        </Status>

                        <Status
                            completed={
                                audio.volumeAdjusted
                            }
                        >
                            Volume adjusted
                        </Status>

                        <Status
                            completed={
                                audio.muteTested
                            }
                        >
                            Mute control tested
                        </Status>
                    </div>

                    <div className="pl-info">
                        <Info size={18} />

                        <span>
                            Start with a comfortable
                            volume. The test tone is
                            generated by your browser.
                            Virtual device selection
                            demonstrates audio routing;
                            actual sound follows your
                            computer's selected output.
                        </span>
                    </div>
                </div>
            </div>
        </>
    );
}

// ============================================================
// ACTIVITY 6 — PROJECTOR
// ============================================================

function ProjectorSection({
    workspace,
    updateWorkspace,
    onConnect,
    disabled,
}) {
    const projector =
        workspace.projector;

    const connected =
        workspace.connectedDevices.includes(
            "projector"
        );

    const available =
        connected &&
        projector.poweredOn &&
        !disabled;

    const slide =
        SLIDES[projector.slideIndex];

    const SlideIcon = slide.icon;

    function updateProjector(patch) {
        updateWorkspace((previous) => ({
            ...previous,

            projector: {
                ...previous.projector,
                ...patch,
            },
        }));
    }

    function togglePower() {
        if (!connected || disabled) return;

        const poweredOn =
            !projector.poweredOn;

        updateProjector({
            poweredOn,

            viewedSlides: poweredOn
                ? addUnique(
                    projector.viewedSlides,
                    projector.slideIndex
                )
                : projector.viewedSlides,
        });
    }

    function changeSlide(index) {
        if (!available) return;

        if (
            index < 0 ||
            index >= SLIDES.length
        ) {
            return;
        }

        updateProjector({
            slideIndex: index,

            viewedSlides: addUnique(
                projector.viewedSlides,
                index
            ),
        });
    }

    return (
        <>
            <SectionHeading
                icon={Projector}
                title="Presentation Projector"
                description="Operate a projector and present visual information to an audience."
            />

            <ConnectionNotice
                connected={connected}
                device="Projector"
                onConnect={onConnect}
            />

            <div className="pl-projector-room">
                <div className="pl-projection-screen">
                    {projector.poweredOn ? (
                        <div className="pl-slide">
                            <div className="pl-slide-brand">
                                AB TECH BRIDGE ACADEMY
                            </div>

                            <SlideIcon size={48} />

                            <h2>{slide.title}</h2>

                            <h3>{slide.subtitle}</h3>

                            <p>{slide.content}</p>

                            <div className="pl-slide-footer">
                                Computer Studies

                                <span>
                                    {projector.slideIndex + 1}
                                    {" / "}
                                    {SLIDES.length}
                                </span>
                            </div>
                        </div>
                    ) : (
                        <div className="pl-projection-off">
                            <Projector size={42} />

                            <p>
                                No projection signal
                            </p>
                        </div>
                    )}
                </div>

                <div
                    className={
                        `pl-projector-beam ${projector.poweredOn
                            ? "is-on"
                            : ""
                        }`
                    }
                />

                <div className="pl-projector-device">
                    <DeviceIllustration
                        device="projector"
                        active={projector.poweredOn}
                    />
                </div>
            </div>

            <div className="pl-two-column">
                <div className="pl-panel">
                    <h3>Projector controls</h3>

                    <LabButton
                        variant="secondary"
                        disabled={
                            disabled ||
                            !connected
                        }
                        onClick={togglePower}
                    >
                        <Power size={18} />

                        {projector.poweredOn
                            ? "Turn projector off"
                            : "Turn projector on"}
                    </LabButton>

                    <label className="pl-field">
                        <span>Display mode</span>

                        <select
                            value={projector.mode}
                            disabled={!available}
                            onChange={(event) =>
                                updateProjector({
                                    mode:
                                        event.target.value,

                                    modeChanged:
                                        projector.modeChanged ||
                                        event.target.value !==
                                        projector.mode,
                                })
                            }
                        >
                            <option value="duplicate">
                                Duplicate display
                            </option>

                            <option value="extend">
                                Extend display
                            </option>
                        </select>
                    </label>

                    <div className="pl-info">
                        <Info size={18} />

                        <span>
                            {projector.mode ===
                                "duplicate"
                                ? "Duplicate mode shows the same content on both displays."
                                : "Extend mode treats the projector as an additional display."}
                        </span>
                    </div>

                    <Status
                        completed={
                            projector.modeChanged
                        }
                    >
                        Display mode changed
                    </Status>
                </div>

                <div className="pl-panel">
                    <h3>Presentation controls</h3>

                    <div className="pl-button-row">
                        <LabButton
                            variant="secondary"
                            disabled={
                                !available ||
                                projector.slideIndex === 0
                            }
                            onClick={() =>
                                changeSlide(
                                    projector.slideIndex - 1
                                )
                            }
                        >
                            <ArrowLeft size={18} />
                            Previous
                        </LabButton>

                        <LabButton
                            disabled={
                                !available ||
                                projector.slideIndex ===
                                SLIDES.length - 1
                            }
                            onClick={() =>
                                changeSlide(
                                    projector.slideIndex + 1
                                )
                            }
                        >
                            Next slide
                            <ArrowRight size={18} />
                        </LabButton>
                    </div>

                    <div className="pl-slide-list">
                        {SLIDES.map(
                            (item, index) => (
                                <button
                                    type="button"
                                    key={index}
                                    className={
                                        `pl-slide-option ${projector.slideIndex ===
                                            index
                                            ? "is-active"
                                            : ""
                                        }`
                                    }
                                    disabled={!available}
                                    onClick={() =>
                                        changeSlide(index)
                                    }
                                >
                                    <span>
                                        {index + 1}.
                                    </span>

                                    {item.title}

                                    {projector.viewedSlides.includes(
                                        index
                                    ) && (
                                            <CheckCircle2
                                                size={16}
                                            />
                                        )}
                                </button>
                            )
                        )}
                    </div>

                    <Status
                        completed={
                            projector.viewedSlides.length ===
                            SLIDES.length
                        }
                    >
                        {
                            projector.viewedSlides.length
                        }{" "}
                        / {SLIDES.length} slides viewed
                    </Status>
                </div>
            </div>
        </>
    );
}

// ============================================================
// ACTIVITY 7 — USB HUB
// ============================================================

function HubSection({
    workspace,
    updateWorkspace,
    notify,
    onConnect,
    disabled,
}) {
    const hub = workspace.hub;

    const connected =
        workspace.connectedDevices.includes(
            "usb_hub"
        );

    const [selected, setSelected] =
        useState("keyboard");

    function attach(port) {
        if (disabled || !connected) return;

        if (hub.devices[port]) {
            notify(
                "This USB port is already occupied.",
                "error"
            );
            return;
        }

        if (
            Object.values(
                hub.devices
            ).includes(selected)
        ) {
            notify(
                "This device is already connected to the hub.",
                "error"
            );
            return;
        }

        const accepted =
            updateWorkspace((previous) => ({
                ...previous,

                hub: {
                    ...previous.hub,

                    devices: {
                        ...previous.hub.devices,
                        [port]: selected,
                    },

                    connectedHistory:
                        addUnique(
                            previous.hub.connectedHistory,
                            selected
                        ),
                },
            }));

        if (accepted) {
            notify(
                `${HUB_DEVICES.find(
                    (item) =>
                        item.id === selected
                )?.name} connected to ${port}.`,
                "success"
            );
        }
    }

    function detach(port) {
        if (disabled || !connected) return;

        updateWorkspace((previous) => ({
            ...previous,

            hub: {
                ...previous.hub,

                devices: {
                    ...previous.hub.devices,
                    [port]: null,
                },
            },
        }));
    }

    return (
        <>
            <SectionHeading
                icon={Usb}
                title="USB Hub and Connectivity"
                description="Expand a computer's USB connections by attaching additional peripherals."
            />

            <ConnectionNotice
                connected={connected}
                device="USB Hub"
                onConnect={onConnect}
            />

            <div className="pl-two-column">
                <div className="pl-panel">
                    <h3>Four-port USB hub</h3>

                    <div className="pl-device-stage">
                        <DeviceIllustration
                            device="usb_hub"
                            active={connected}
                        />
                    </div>

                    <div className="pl-hub-ports">
                        {Object.entries(
                            hub.devices
                        ).map(([port, id], index) => {
                            const device =
                                HUB_DEVICES.find(
                                    (item) =>
                                        item.id === id
                                );

                            const Icon =
                                device?.icon || Usb;

                            return (
                                <div
                                    key={port}
                                    className={
                                        `pl-hub-port ${id
                                            ? "is-connected"
                                            : ""
                                        }`
                                    }
                                >
                                    <Icon size={26} />

                                    <strong>
                                        USB {index + 1}
                                    </strong>

                                    <span>
                                        {device?.name ||
                                            "Available"}
                                    </span>

                                    <LabButton
                                        variant="secondary"
                                        disabled={
                                            disabled ||
                                            !connected
                                        }
                                        onClick={() =>
                                            id
                                                ? detach(
                                                    port
                                                )
                                                : attach(
                                                    port
                                                )
                                        }
                                    >
                                        {id
                                            ? "Disconnect"
                                            : "Connect"}
                                    </LabButton>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="pl-panel">
                    <h3>Available USB devices</h3>

                    {HUB_DEVICES.map((device) => {
                        const Icon = device.icon;

                        const attached =
                            Object.values(
                                hub.devices
                            ).includes(device.id);

                        return (
                            <button
                                type="button"
                                key={device.id}
                                className={
                                    `pl-hub-device ${selected ===
                                        device.id
                                        ? "is-active"
                                        : ""
                                    }`
                                }
                                disabled={disabled}
                                onClick={() =>
                                    setSelected(
                                        device.id
                                    )
                                }
                            >
                                <Icon size={28} />

                                <div>
                                    <strong>
                                        {device.name}
                                    </strong>

                                    <small>
                                        {device.type}
                                    </small>
                                </div>

                                {attached && (
                                    <CheckCircle2
                                        size={19}
                                    />
                                )}
                            </button>
                        );
                    })}

                    <div className="pl-info">
                        <Info size={18} />

                        <span>
                            Select a device and choose
                            an available USB port.
                            A hub provides connectivity;
                            it does not change an input
                            device into an output device.
                        </span>
                    </div>

                    <div className="pl-task-stack">
                        {HUB_DEVICES.map(
                            (device) => (
                                <Status
                                    key={device.id}
                                    completed={
                                        hub.connectedHistory.includes(
                                            device.id
                                        )
                                    }
                                >
                                    {device.name} connected
                                </Status>
                            )
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}

// ============================================================
// ASSESSMENT
// ============================================================

function AssessmentSection({
    workspace,
    questionIndex,
    onQuestionChange,
    updateWorkspace,
    disabled,
}) {
    const question =
        PERIPHERALS_QUESTIONS[
        questionIndex
        ];

    const progress =
        getPeripheralsProgress(workspace);

    const practicalReady =
        progress.practicalCompleted ===
        progress.practicalTotal;

    const selectedAnswer =
        workspace.answers[question.id];

    function selectAnswer(answer) {
        if (disabled) return;

        updateWorkspace((previous) => ({
            ...previous,

            answers: {
                ...previous.answers,
                [question.id]: answer,
            },
        }));
    }

    return (
        <>
            <SectionHeading
                icon={ClipboardCheck}
                title="Knowledge Assessment"
                description="Answer every question, then submit your completed laboratory."
            />

            <div className="pl-assessment-summary">
                <div>
                    <span>Practical activities</span>

                    <strong>
                        {progress.practicalCompleted}
                        {" / "}
                        {progress.practicalTotal}
                    </strong>
                </div>

                <div>
                    <span>Questions answered</span>

                    <strong>
                        {progress.assessmentCompleted}
                        {" / "}
                        {progress.assessmentTotal}
                    </strong>
                </div>

                <div>
                    <span>Assessment marks</span>
                    <strong>40</strong>
                </div>
            </div>

            {!practicalReady && (
                <div className="pl-warning">
                    <AlertCircle size={20} />

                    <span>
                        You can answer the questions
                        now, but all practical
                        activities must be completed
                        before submission.
                    </span>
                </div>
            )}

            <div className="pl-panel">
                <div className="pl-question-navigation">
                    {PERIPHERALS_QUESTIONS.map(
                        (item, index) => (
                            <button
                                type="button"
                                key={item.id}
                                className={
                                    `pl-question-number ${workspace.answers[
                                        item.id
                                    ]
                                        ? "is-answered"
                                        : ""
                                    } ${index === questionIndex
                                        ? "is-current"
                                        : ""
                                    }`
                                }
                                onClick={() =>
                                    onQuestionChange(
                                        index
                                    )
                                }
                            >
                                {index + 1}
                            </button>
                        )
                    )}
                </div>

                <div className="pl-question-heading">
                    <span>
                        QUESTION {questionIndex + 1}
                        {" OF "}
                        {
                            PERIPHERALS_QUESTIONS.length
                        }
                    </span>

                    <span>5 points</span>
                </div>

                <h3 className="pl-question-text">
                    {question.question}
                </h3>

                <div className="pl-answer-list">
                    {question.options.map(
                        (option) => (
                            <button
                                type="button"
                                key={option.id}
                                className={
                                    `pl-answer ${selectedAnswer ===
                                        option.id
                                        ? "is-selected"
                                        : ""
                                    }`
                                }
                                disabled={disabled}
                                onClick={() =>
                                    selectAnswer(
                                        option.id
                                    )
                                }
                            >
                                <span className="pl-answer-letter">
                                    {
                                        option.id.toUpperCase()
                                    }
                                </span>

                                <span>
                                    {option.text}
                                </span>

                                {selectedAnswer ===
                                    option.id && (
                                        <CheckCircle2
                                            size={20}
                                        />
                                    )}
                            </button>
                        )
                    )}
                </div>

                <div className="pl-question-footer">
                    <LabButton
                        variant="secondary"
                        disabled={
                            questionIndex === 0
                        }
                        onClick={() =>
                            onQuestionChange(
                                questionIndex - 1
                            )
                        }
                    >
                        <ArrowLeft size={18} />
                        Previous
                    </LabButton>

                    <LabButton
                        disabled={
                            questionIndex ===
                            PERIPHERALS_QUESTIONS.length -
                            1
                        }
                        onClick={() =>
                            onQuestionChange(
                                questionIndex + 1
                            )
                        }
                    >
                        Next question
                        <ArrowRight size={18} />
                    </LabButton>
                </div>
            </div>

            {peripheralsReady(workspace) ? (
                <div className="pl-completion">
                    <CheckCircle2 size={30} />

                    <div>
                        <h3>Laboratory completed</h3>

                        <p>
                            All practical activities
                            and assessment questions
                            are complete. Use the
                            laboratory's Submit button
                            to receive your score and
                            full answer review.
                        </p>
                    </div>
                </div>
            ) : (
                <div className="pl-panel">
                    <h3>Remaining activities</h3>

                    <div className="pl-task-stack">
                        {progress.practicalTasks
                            .filter(
                                (task) =>
                                    !task.completed
                            )
                            .map((task) => (
                                <Status
                                    key={task.id}
                                    completed={false}
                                >
                                    {task.label}
                                </Status>
                            ))}

                        {progress.assessmentCompleted <
                            progress.assessmentTotal && (
                                <Status completed={false}>
                                    Answer remaining
                                    assessment questions
                                </Status>
                            )}
                    </div>
                </div>
            )}
        </>
    );
}

// ============================================================
// MAIN LABORATORY ENGINE
// ============================================================

export default function PeripheralsLab({
    state,
    configuration = {},
    disabled = false,
    onChange,
}) {
    const {
        workspace,
        updateWorkspace,
    } = usePeripheralsWorkspace(
        state,
        onChange,
        disabled
    );

    const [notification, setNotification] =
        useState(null);

    const notificationTimer =
        useRef(null);

    const [
        reviewSection,
        setReviewSection,
    ] = useState("explore");

    const [
        reviewDevice,
        setReviewDevice,
    ] = useState("monitor");

    const [
        reviewQuestion,
        setReviewQuestion,
    ] = useState(0);

    const [
        showReset,
        setShowReset,
    ] = useState(false);

    const progress = useMemo(
        () =>
            getPeripheralsProgress(
                workspace
            ),
        [workspace]
    );

    useEffect(() => {
        return () => {
            window.clearTimeout(
                notificationTimer.current
            );
        };
    }, []);

    function notify(
        message,
        type = "info"
    ) {
        window.clearTimeout(
            notificationTimer.current
        );

        setNotification({
            message,
            type,
        });

        notificationTimer.current =
            window.setTimeout(() => {
                setNotification(null);
            }, 4500);
    }

    const activeSection = disabled
        ? reviewSection
        : workspace.activeSection;

    const selectedDevice = disabled
        ? reviewDevice
        : workspace.selectedDevice;

    const questionIndex = disabled
        ? reviewQuestion
        : workspace.questionIndex;

    function changeSection(section) {
        if (disabled) {
            setReviewSection(section);
            return;
        }

        updateWorkspace((previous) => ({
            ...previous,
            activeSection: section,
        }));
    }

    function selectDevice(device) {
        if (disabled) {
            setReviewDevice(device);
            return;
        }

        updateWorkspace((previous) => ({
            ...previous,
            selectedDevice: device,
        }));
    }

    function changeQuestion(index) {
        if (disabled) {
            setReviewQuestion(index);
            return;
        }

        updateWorkspace((previous) => ({
            ...previous,
            questionIndex: index,
        }));
    }

    function inspectDevice(id) {
        const accepted =
            updateWorkspace((previous) => ({
                ...previous,

                inspectedDevices:
                    addUnique(
                        previous.inspectedDevices,
                        id
                    ),
            }));

        if (accepted) {
            notify(
                `${getDevice(id).name} inspection completed.`,
                "success"
            );
        }
    }

    function resetWorkspace() {
        if (disabled) return;

        const accepted =
            updateWorkspace(
                normalizePeripheralsState(
                    EMPTY_PERIPHERALS
                )
            );

        setShowReset(false);

        if (accepted) {
            notify(
                "Laboratory workspace reset.",
                "info"
            );
        }
    }

    function openConnection(deviceId) {
        if (disabled) {
            setReviewDevice(deviceId);
            setReviewSection("connect");
            return;
        }

        updateWorkspace((previous) => ({
            ...previous,

            selectedDevice: deviceId,
            activeSection: "connect",
        }));
    }

    const sharedProps = {
        workspace,
        updateWorkspace,
        notify,
        disabled,
    };

    function renderSection() {
        switch (activeSection) {
            case "explore":
                return (
                    <ExploreSection
                        workspace={workspace}
                        selectedDevice={
                            selectedDevice
                        }
                        onSelect={selectDevice}
                        onInspect={inspectDevice}
                        disabled={disabled}
                    />
                );

            case "connect":
                return (
                    <ConnectSection
                        {...sharedProps}
                        selectedDevice={
                            selectedDevice
                        }
                        onSelect={selectDevice}
                    />
                );

            case "monitor":
                return (
                    <MonitorSection
                        {...sharedProps}
                        onConnect={() =>
                            openConnection("monitor")
                        }
                    />
                );

            case "printer":
                return (
                    <PrinterSection
                        {...sharedProps}
                        onConnect={() =>
                            openConnection("printer")
                        }
                    />
                );

            case "audio":
                return (
                    <AudioSection
                        {...sharedProps}
                        onConnect={() =>
                            openConnection(
                                workspace.audio.output
                            )
                        }
                    />
                );

            case "projector":
                return (
                    <ProjectorSection
                        {...sharedProps}
                        onConnect={() =>
                            openConnection("projector")
                        }
                    />
                );

            case "hub":
                return (
                    <HubSection
                        {...sharedProps}
                        onConnect={() =>
                            openConnection("usb_hub")
                        }
                    />
                );

            case "assessment":
                return (
                    <AssessmentSection
                        {...sharedProps}
                        questionIndex={questionIndex}
                        onQuestionChange={
                            changeQuestion
                        }
                    />
                );

            default:
                return null;
        }
    }

    const currentSectionIndex =
        SECTIONS.findIndex(
            (section) =>
                section.id === activeSection
        );

    return (
        <div className="pl-root">
            <header className="pl-header">
                <div className="pl-header-main">
                    <div className="pl-header-icon">
                        <Monitor size={29} />
                    </div>

                    <div>
                        <div className="pl-eyebrow">
                            AB TECH BRIDGE ACADEMY
                        </div>

                        <h1>
                            {configuration.title ||
                                "Computer Output and Peripheral Laboratory"}
                        </h1>

                        <p>
                            {configuration.description ||
                                "Explore, connect and operate computer output devices and other peripherals."}
                        </p>
                    </div>
                </div>

                <div className="pl-header-actions">
                    {disabled ? (
                        <Status completed>
                            <Lock size={13} />
                            Review mode
                        </Status>
                    ) : (
                        <LabButton
                            variant="secondary"
                            onClick={() =>
                                setShowReset(true)
                            }
                        >
                            <RotateCcw size={16} />
                            Reset
                        </LabButton>
                    )}
                </div>
            </header>

            <div className="pl-progress-panel">
                <div className="pl-progress-top">
                    <div>
                        <span>
                            Laboratory progress
                        </span>

                        <strong>
                            {progress.percentage}%
                        </strong>
                    </div>

                    <span>
                        {progress.completed}
                        {" / "}
                        {progress.total} activities
                    </span>
                </div>

                <div className="pl-progress-track">
                    <div
                        style={{
                            width:
                                `${progress.percentage}%`,
                        }}
                    />
                </div>

                <div className="pl-progress-details">
                    <span>
                        Practical:{" "}
                        {progress.practicalCompleted}
                        {" / "}
                        {progress.practicalTotal}
                    </span>

                    <span>
                        Assessment:{" "}
                        {progress.assessmentCompleted}
                        {" / "}
                        {progress.assessmentTotal}
                    </span>
                </div>
            </div>

            <nav
                className="pl-navigation"
                aria-label="Laboratory activities"
            >
                {SECTIONS.map(
                    (section, index) => {
                        const Icon = section.icon;

                        return (
                            <button
                                type="button"
                                key={section.id}
                                className={
                                    `pl-nav-button ${activeSection ===
                                        section.id
                                        ? "is-active"
                                        : ""
                                    }`
                                }
                                onClick={() =>
                                    changeSection(
                                        section.id
                                    )
                                }
                            >
                                <Icon size={18} />

                                <span>
                                    {index + 1}.{" "}
                                    {section.label}
                                </span>
                            </button>
                        );
                    }
                )}
            </nav>

            {notification && (
                <div
                    role="status"
                    className={
                        `pl-notification pl-notification--${notification.type}`
                    }
                >
                    {notification.type ===
                        "success" ? (
                        <CheckCircle2 size={20} />
                    ) : notification.type ===
                        "error" ? (
                        <AlertCircle size={20} />
                    ) : (
                        <Info size={20} />
                    )}

                    <span>
                        {notification.message}
                    </span>

                    <button
                        type="button"
                        className="pl-icon-button"
                        onClick={() =>
                            setNotification(null)
                        }
                        aria-label="Dismiss notification"
                    >
                        <X size={18} />
                    </button>
                </div>
            )}

            <main
                className="pl-workspace"
                key={activeSection}
            >
                {renderSection()}
            </main>

            <footer className="pl-footer">
                <LabButton
                    variant="secondary"
                    disabled={
                        currentSectionIndex <= 0
                    }
                    onClick={() =>
                        changeSection(
                            SECTIONS[
                                currentSectionIndex - 1
                            ].id
                        )
                    }
                >
                    <ArrowLeft size={18} />
                    Previous activity
                </LabButton>

                <span>
                    Activity{" "}
                    {currentSectionIndex + 1}
                    {" of "}
                    {SECTIONS.length}
                </span>

                <LabButton
                    disabled={
                        currentSectionIndex >=
                        SECTIONS.length - 1
                    }
                    onClick={() =>
                        changeSection(
                            SECTIONS[
                                currentSectionIndex + 1
                            ].id
                        )
                    }
                >
                    Next activity
                    <ArrowRight size={18} />
                </LabButton>
            </footer>

            {showReset && !disabled && (
                <div className="pl-modal-overlay">
                    <div
                        className="pl-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Reset laboratory"
                    >
                        <div className="pl-modal-icon">
                            <RotateCcw size={28} />
                        </div>

                        <h3>Reset laboratory?</h3>

                        <p>
                            This will clear device
                            inspections, connections,
                            practical activities and
                            assessment answers in
                            your current attempt.
                        </p>

                        <div className="pl-button-row">
                            <LabButton
                                variant="secondary"
                                onClick={() =>
                                    setShowReset(false)
                                }
                            >
                                Cancel
                            </LabButton>

                            <LabButton
                                variant="danger"
                                onClick={resetWorkspace}
                            >
                                Reset laboratory
                            </LabButton>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
