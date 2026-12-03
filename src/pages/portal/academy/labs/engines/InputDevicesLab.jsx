
import React, {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    Keyboard,
    Mouse,
    ScanLine,
    Mic,
    Webcam,
    Monitor,
    CheckCircle2,
    Circle,
    ArrowLeft,
    ArrowRight,
    RotateCcw,
    Save,
    Play,
    Square,
    Camera,
    FileText,
    Image,
    Volume2,
    GraduationCap,
    Info,
    Lock,
    AlertTriangle,
    FolderOpen,
    Power,
    Move,
    MousePointer2,
} from "lucide-react";

import "./InputDevicesLab.css";

// ============================================================
// DEVICE CATALOG
// ============================================================

const DEVICES = [
    {
        id: "keyboard",
        name: "Keyboard",
        icon: Keyboard,
        color: "#38bdf8",
        type: "Text and command input",
        description:
            "A keyboard allows users to enter letters, numbers, symbols and commands into a computer.",
        examples:
            "Typing documents, entering passwords and using keyboard shortcuts.",
        connection: "USB, Bluetooth or built-in",
    },
    {
        id: "mouse",
        name: "Mouse",
        icon: Mouse,
        color: "#a78bfa",
        type: "Pointing device",
        description:
            "A mouse controls the pointer on the screen and allows users to select, open and move objects.",
        examples:
            "Clicking buttons, opening folders, dragging files and scrolling.",
        connection: "USB or wireless",
    },
    {
        id: "scanner",
        name: "Scanner",
        icon: ScanLine,
        color: "#34d399",
        type: "Document and image input",
        description:
            "A scanner converts printed documents and photographs into digital images.",
        examples:
            "Digitizing certificates, photographs and paper documents.",
        connection: "USB, Wi-Fi or network",
    },
    {
        id: "microphone",
        name: "Microphone",
        icon: Mic,
        color: "#fb923c",
        type: "Audio input",
        description:
            "A microphone captures sound and converts it into signals that a computer can process.",
        examples:
            "Voice recording, online meetings and speech recognition.",
        connection: "USB, audio jack or Bluetooth",
    },
    {
        id: "webcam",
        name: "Webcam",
        icon: Webcam,
        color: "#f472b6",
        type: "Image and video input",
        description:
            "A webcam captures still images and video for use by a computer.",
        examples:
            "Video calls, online classes and taking photographs.",
        connection: "USB or built-in",
    },
];

const DEVICE_IDS = DEVICES.map(
    (device) => device.id
);

const SECTIONS = [
    {
        id: "explore",
        title: "Explore Devices",
        icon: Monitor,
    },
    ...DEVICES.map((device) => ({
        id: device.id,
        title: device.name,
        icon: device.icon,
    })),
    {
        id: "assessment",
        title: "Assessment",
        icon: GraduationCap,
    },
];

const TARGET_TEXT = "Computer input devices";

const MOUSE_TASKS = [
    {
        id: "click",
        title: "Single click",
    },
    {
        id: "doubleClick",
        title: "Double-click",
    },
    {
        id: "rightClick",
        title: "Right-click",
    },
    {
        id: "dragDrop",
        title: "Drag and drop",
    },
    {
        id: "scroll",
        title: "Scroll",
    },
];

const QUESTIONS = [
    {
        id: "q1",
        question:
            "What is the main purpose of an input device?",
        options: [
            {
                id: "a",
                text: "Enter data and instructions into a computer",
            },
            {
                id: "b",
                text: "Display information from a computer",
            },
            {
                id: "c",
                text: "Supply electricity to a computer",
            },
        ],
    },
    {
        id: "q2",
        question:
            "Which device is used to enter letters and numbers?",
        options: [
            { id: "a", text: "Monitor" },
            { id: "b", text: "Keyboard" },
            { id: "c", text: "Speaker" },
        ],
    },
    {
        id: "q3",
        question:
            "Which input device converts paper documents into digital images?",
        options: [
            { id: "a", text: "Printer" },
            { id: "b", text: "Mouse" },
            { id: "c", text: "Scanner" },
        ],
    },
    {
        id: "q4",
        question:
            "Which device controls the pointer on a computer screen?",
        options: [
            { id: "a", text: "Mouse" },
            { id: "b", text: "Microphone" },
            { id: "c", text: "Projector" },
        ],
    },
    {
        id: "q5",
        question:
            "Which input device is used to capture sound?",
        options: [
            { id: "a", text: "Speaker" },
            { id: "b", text: "Microphone" },
            { id: "c", text: "Monitor" },
        ],
    },
    {
        id: "q6",
        question:
            "Which device captures images and video during an online class?",
        options: [
            { id: "a", text: "Keyboard" },
            { id: "b", text: "Printer" },
            { id: "c", text: "Webcam" },
        ],
    },
    {
        id: "q7",
        question:
            "Which mouse action is commonly used to open a desktop folder?",
        options: [
            { id: "a", text: "Double-click" },
            { id: "b", text: "Scroll down" },
            { id: "c", text: "Move the pointer away" },
        ],
    },
    {
        id: "q8",
        question:
            "Which of the following is NOT an input device?",
        options: [
            { id: "a", text: "Scanner" },
            { id: "b", text: "Monitor" },
            { id: "c", text: "Keyboard" },
        ],
    },
];

// ============================================================
// INITIAL WORKSPACE
// ============================================================

export const EMPTY_INPUT = {
    activeSection: "explore",

    selectedDevice: "keyboard",

    inspectedDevices: [],

    keyboard: {
        text: "",
        capsLock: false,
        savedText: "",
        completed: false,
    },

    mouse: {
        click: false,
        doubleClick: false,
        rightClick: false,
        dragDrop: false,
        scroll: false,
    },

    scanner: {
        poweredOn: false,
        lidOpen: false,
        documentLoaded: false,
        scanned: false,
        savedFile: null,
    },

    microphone: {
        connected: false,
        recording: false,
        duration: 0,
        recorded: false,
        played: false,
        savedFile: null,
    },

    webcam: {
        connected: false,
        cameraOn: false,
        captured: false,
        savedFile: null,
    },

    answers: {},

    questionIndex: 0,
};

// ============================================================
// WORKSPACE HELPERS
// ============================================================

function safeObject(value) {
    return value &&
        typeof value === "object" &&
        !Array.isArray(value)
        ? value
        : {};
}

function clone(value) {
    return JSON.parse(JSON.stringify(value));
}

function clampIndex(value, length) {
    const index = Number(value);

    if (!Number.isInteger(index)) {
        return 0;
    }

    return Math.max(
        0,
        Math.min(length - 1, index)
    );
}

function normalizeState(value) {
    const source = safeObject(value);

    const defaults = clone(EMPTY_INPUT);

    const microphone = {
        ...defaults.microphone,
        ...safeObject(source.microphone),
    };

    return {
        ...defaults,
        ...source,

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
            : "keyboard",

        inspectedDevices: Array.isArray(
            source.inspectedDevices
        )
            ? [
                ...new Set(
                    source.inspectedDevices.filter(
                        (id) => DEVICE_IDS.includes(id)
                    )
                ),
            ]
            : [],

        keyboard: {
            ...defaults.keyboard,
            ...safeObject(source.keyboard),
        },

        mouse: {
            ...defaults.mouse,
            ...safeObject(source.mouse),
        },

        scanner: {
            ...defaults.scanner,
            ...safeObject(source.scanner),
        },

        microphone: {
            ...microphone,

            duration:
                typeof microphone.duration === "number" &&
                    Number.isFinite(microphone.duration)
                    ? Math.max(
                        0,
                        Math.min(10, microphone.duration)
                    )
                    : 0,
        },

        webcam: {
            ...defaults.webcam,
            ...safeObject(source.webcam),
        },

        answers: safeObject(source.answers),

        questionIndex: clampIndex(
            source.questionIndex,
            QUESTIONS.length
        ),
    };
}

// ============================================================
// COMPLETION CHECKS
// ============================================================

function keyboardCompleted(state) {
    return (
        state.keyboard.completed === true &&
        state.keyboard.savedText === TARGET_TEXT
    );
}

function mouseCompleted(state) {
    return MOUSE_TASKS.every(
        (task) => state.mouse[task.id] === true
    );
}

function scannerCompleted(state) {
    const scanner = state.scanner;

    return (
        scanner.documentLoaded === true &&
        scanner.scanned === true &&
        scanner.savedFile?.name ===
        "school-document.png" &&
        scanner.savedFile?.type === "image/png"
    );
}

function microphoneCompleted(state) {
    const microphone = state.microphone;

    return (
        microphone.recorded === true &&
        microphone.played === true &&
        microphone.duration >= 3 &&
        microphone.savedFile?.name ===
        "voice-recording.wav" &&
        microphone.savedFile?.type === "audio/wav" &&
        microphone.savedFile?.duration ===
        microphone.duration
    );
}

function webcamCompleted(state) {
    return (
        state.webcam.captured === true &&
        state.webcam.savedFile?.name ===
        "webcam-photo.png" &&
        state.webcam.savedFile?.type === "image/png"
    );
}

function getTasks(state) {
    return [
        ...DEVICES.map((device) => ({
            id: `inspect-${device.id}`,
            title: `Inspect ${device.name}`,
            done: state.inspectedDevices.includes(
                device.id
            ),
        })),

        {
            id: "keyboard",
            title: "Complete keyboard typing",
            done: keyboardCompleted(state),
        },

        ...MOUSE_TASKS.map((task) => ({
            id: `mouse-${task.id}`,
            title: `Mouse: ${task.title}`,
            done: state.mouse[task.id] === true,
        })),

        {
            id: "scanner",
            title: "Scan and save a document",
            done: scannerCompleted(state),
        },

        {
            id: "microphone",
            title: "Record, play and save audio",
            done: microphoneCompleted(state),
        },

        {
            id: "webcam",
            title: "Capture and save a photograph",
            done: webcamCompleted(state),
        },

        ...QUESTIONS.map((question, index) => ({
            id: question.id,
            title: `Answer question ${index + 1}`,
            done: question.options.some(
                (option) =>
                    option.id === state.answers[question.id]
            ),
        })),
    ];
}

export function inputReady(value) {
    const state = normalizeState(value);

    return getTasks(state).every(
        (task) => task.done
    );
}

// ============================================================
// WORKSPACE MANAGEMENT
// ============================================================

function useInputWorkspace(
    state,
    onChange,
    disabled
) {
    const [workspace, setWorkspace] = useState(
        () => normalizeState(state)
    );

    const workspaceRef = useRef(workspace);

    const pendingSnapshots = useRef([]);

    const lastIncoming = useRef(
        JSON.stringify(normalizeState(state))
    );

    useEffect(() => {
        const incoming = normalizeState(state);

        const snapshot = JSON.stringify(incoming);

        const current = JSON.stringify(
            workspaceRef.current
        );

        if (snapshot === current) {
            pendingSnapshots.current = [];
            lastIncoming.current = snapshot;
            return;
        }

        if (
            !disabled &&
            pendingSnapshots.current.length > 0 &&
            (
                snapshot === lastIncoming.current ||
                pendingSnapshots.current.includes(snapshot)
            )
        ) {
            lastIncoming.current = snapshot;
            return;
        }

        pendingSnapshots.current = [];

        lastIncoming.current = snapshot;

        workspaceRef.current = incoming;

        setWorkspace(incoming);
    }, [state, disabled]);

    function commit(updater) {
        if (
            disabled ||
            typeof onChange !== "function"
        ) {
            return false;
        }

        const previous = workspaceRef.current;

        const next = normalizeState(
            typeof updater === "function"
                ? updater(previous)
                : updater
        );

        const snapshot = JSON.stringify(next);

        if (snapshot === JSON.stringify(previous)) {
            return true;
        }

        workspaceRef.current = next;

        setWorkspace(next);

        pendingSnapshots.current = [
            ...pendingSnapshots.current,
            snapshot,
        ].slice(-30);

        try {
            const accepted = onChange(next);

            if (accepted === false) {
                throw new Error(
                    "Workspace update rejected."
                );
            }

            return true;
        } catch (error) {
            workspaceRef.current = previous;

            setWorkspace(previous);

            pendingSnapshots.current =
                pendingSnapshots.current.filter(
                    (item) => item !== snapshot
                );

            return false;
        }
    }

    return {
        workspace,
        commit,
    };
}

// ============================================================
// SHARED UI COMPONENTS
// ============================================================

function Button({
    children,
    icon: Icon,
    secondary = false,
    disabled = false,
    onClick,
    className = "",
}) {
    return (
        <button
            type="button"
            className={`idl-button ${secondary ? "secondary" : ""
                } ${className}`}
            disabled={disabled}
            onClick={onClick}
        >
            {Icon && <Icon size={17} />}

            {children}
        </button>
    );
}

function Status({ done, children }) {
    return (
        <div
            className={`idl-status ${done ? "done" : ""
                }`}
        >
            {done ? (
                <CheckCircle2 size={17} />
            ) : (
                <Circle size={17} />
            )}

            <span>{children}</span>
        </div>
    );
}

function Information({ children }) {
    return (
        <div className="idl-information">
            <Info size={19} />

            <div>{children}</div>
        </div>
    );
}

function SectionHeading({
    title,
    description,
}) {
    return (
        <div className="idl-section-heading">
            <h2>{title}</h2>

            <p>{description}</p>
        </div>
    );
}

function SavedFile({ file }) {
    if (!file) return null;

    return (
        <div className="idl-saved-file">
            <FileText size={25} />

            <div>
                <strong>{file.name}</strong>

                <small>
                    Saved in the simulated computer
                </small>
            </div>

            <CheckCircle2 size={21} />
        </div>
    );
}

// ============================================================
// ACTIVITY 1: EXPLORE INPUT DEVICES
// ============================================================

function DeviceExplorer({
    state,
    selectedDevice,
    onSelect,
    commit,
    disabled,
    notify,
}) {
    const selected =
        DEVICES.find(
            (device) => device.id === selectedDevice
        ) || DEVICES[0];

    const Icon = selected.icon;

    const inspected =
        state.inspectedDevices.includes(
            selected.id
        );

    function markInspected() {
        const success = commit((previous) => ({
            ...previous,

            inspectedDevices: [
                ...new Set([
                    ...previous.inspectedDevices,
                    selected.id,
                ]),
            ],
        }));

        if (success) {
            notify(`${selected.name} inspected.`);
        }
    }

    return (
        <section className="idl-section">
            <SectionHeading
                title="Activity 1: Explore Input Devices"
                description="Select each device and study how it sends information into a computer."
            />

            <div className="idl-explore-layout">
                <div className="idl-device-grid">
                    {DEVICES.map((device) => {
                        const DeviceIcon = device.icon;

                        return (
                            <button
                                type="button"
                                key={device.id}
                                className={`idl-device-card ${selected.id === device.id
                                        ? "selected"
                                        : ""
                                    }`}
                                style={{
                                    "--device-color":
                                        device.color,
                                }}
                                onClick={() =>
                                    onSelect(device.id)
                                }
                            >
                                <div className="idl-device-icon">
                                    <DeviceIcon size={43} />
                                </div>

                                <strong>{device.name}</strong>

                                <small>{device.type}</small>

                                <span
                                    className={`idl-chip ${state.inspectedDevices.includes(
                                        device.id
                                    )
                                            ? "done"
                                            : ""
                                        }`}
                                >
                                    {state.inspectedDevices.includes(
                                        device.id
                                    )
                                        ? "Inspected"
                                        : "Explore"}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div className="idl-panel idl-inspection">
                    <div
                        className="idl-large-icon"
                        style={{
                            color: selected.color,
                            background:
                                `${selected.color}18`,
                        }}
                    >
                        <Icon size={65} />
                    </div>

                    <h2>{selected.name}</h2>

                    <span className="idl-chip">
                        {selected.type}
                    </span>

                    <p>{selected.description}</p>

                    <h4>Common uses</h4>

                    <p>{selected.examples}</p>

                    <h4>Connection</h4>

                    <p>{selected.connection}</p>

                    <Button
                        icon={CheckCircle2}
                        disabled={disabled || inspected}
                        onClick={markInspected}
                    >
                        {inspected
                            ? "Inspection completed"
                            : "Mark as inspected"}
                    </Button>
                </div>
            </div>

            <Information>
                Input devices send data into a computer.
                The computer processes the data and can
                produce information through output devices.
            </Information>
        </section>
    );
}

// ============================================================
// ACTIVITY 2: INTERACTIVE KEYBOARD
// ============================================================

const KEYBOARD_ROWS = [
    [
        "1", "2", "3", "4", "5",
        "6", "7", "8", "9", "0",
        "Backspace",
    ],
    [
        "q", "w", "e", "r", "t",
        "y", "u", "i", "o", "p",
    ],
    [
        "Caps", "a", "s", "d", "f",
        "g", "h", "j", "k", "l",
    ],
    [
        "z", "x", "c", "v", "b",
        "n", "m", ".", ",", "Enter",
    ],
    ["Space"],
];

function KeyboardActivity({
    state,
    updateDevice,
    disabled,
    notify,
}) {
    const keyboard = state.keyboard;

    const text = String(keyboard.text || "");

    const [pressedKey, setPressedKey] =
        useState("");

    const keyTimer = useRef(null);

    useEffect(() => {
        return () => clearTimeout(keyTimer.current);
    }, []);

    function flashKey(key) {
        clearTimeout(keyTimer.current);

        setPressedKey(key);

        keyTimer.current = setTimeout(() => {
            setPressedKey("");
        }, 140);
    }

    function changeText(value) {
        updateDevice("keyboard", {
            text: value.slice(0, 200),
        });
    }

    function pressKey(key) {
        if (disabled) return;

        flashKey(key);

        if (key === "Caps") {
            updateDevice("keyboard", {
                capsLock: !keyboard.capsLock,
            });

            return;
        }

        if (key === "Backspace") {
            changeText(text.slice(0, -1));
            return;
        }

        if (key === "Space") {
            changeText(`${text} `);
            return;
        }

        if (key === "Enter") {
            changeText(`${text}\n`);
            return;
        }

        changeText(
            text +
            (
                keyboard.capsLock
                    ? key.toUpperCase()
                    : key
            )
        );
    }

    function saveText() {
        if (disabled) return;

        if (text !== TARGET_TEXT) {
            notify(
                "Type the target sentence exactly before saving."
            );

            return;
        }

        const success = updateDevice("keyboard", {
            savedText: text,
            completed: true,
        });

        if (success) {
            notify(
                "Keyboard activity completed successfully."
            );
        }
    }

    const matchedCharacters = TARGET_TEXT
        .split("")
        .filter(
            (character, index) =>
                text[index] === character
        ).length;

    const accuracy = Math.round(
        matchedCharacters /
        TARGET_TEXT.length *
        100
    );

    return (
        <section className="idl-section">
            <SectionHeading
                title="Activity 2: Keyboard Input"
                description="Use your physical keyboard or the virtual keyboard to enter information into the computer."
            />

            <div className="idl-monitor">
                <div className="idl-monitor-top">
                    <Monitor size={20} />

                    AB Text Input
                </div>

                <div className="idl-monitor-screen">
                    <div className="idl-target">
                        <small>TYPE THIS SENTENCE</small>

                        <strong>{TARGET_TEXT}</strong>
                    </div>

                    <textarea
                        className="idl-typing-area"
                        value={text}
                        maxLength={200}
                        rows={4}
                        disabled={disabled}
                        placeholder="Type the sentence here..."
                        onChange={(event) =>
                            changeText(event.target.value)
                        }
                        onKeyDown={(event) => {
                            const key =
                                event.key === " "
                                    ? "Space"
                                    : event.key === "CapsLock"
                                        ? "Caps"
                                        : event.key.toLowerCase();

                            flashKey(key);
                        }}
                    />

                    <div className="idl-typing-stats">
                        <span>
                            Characters: {text.length}
                        </span>

                        <span>
                            Target match: {accuracy}%
                        </span>
                    </div>
                </div>

                <div className="idl-monitor-footer">
                    <span className="idl-led on" />

                    Computer ready for input
                </div>
            </div>

            <div className="idl-virtual-keyboard">
                <div className="idl-keyboard-header">
                    <Keyboard size={22} />

                    <strong>AB Virtual Keyboard</strong>

                    <span
                        className={`idl-caps-indicator ${keyboard.capsLock ? "on" : ""
                            }`}
                    >
                        CAPS
                    </span>
                </div>

                {KEYBOARD_ROWS.map((row, index) => (
                    <div
                        className="idl-keyboard-row"
                        key={index}
                    >
                        {row.map((key) => (
                            <button
                                type="button"
                                key={key}
                                disabled={disabled}
                                className={[
                                    "idl-key",

                                    key.length > 1
                                        ? "special"
                                        : "",

                                    key === "Space"
                                        ? "space"
                                        : "",

                                    pressedKey === key
                                        ? "pressed"
                                        : "",

                                    key === "Caps" &&
                                        keyboard.capsLock
                                        ? "pressed"
                                        : "",
                                ].join(" ")}
                                onClick={() =>
                                    pressKey(key)
                                }
                            >
                                {key.length === 1 &&
                                    keyboard.capsLock
                                    ? key.toUpperCase()
                                    : key}
                            </button>
                        ))}
                    </div>
                ))}
            </div>

            <div className="idl-actions">
                <Button
                    secondary
                    icon={RotateCcw}
                    disabled={disabled}
                    onClick={() =>
                        changeText("")
                    }
                >
                    Clear text
                </Button>

                <Button
                    icon={Save}
                    disabled={
                        disabled ||
                        text !== TARGET_TEXT
                    }
                    onClick={saveText}
                >
                    Save typed text
                </Button>
            </div>

            <Status done={keyboardCompleted(state)}>
                Correct sentence entered and saved
            </Status>

            <Information>
                Use Caps to enter the capital letter C.
                Use Space to separate words and Backspace
                to remove unwanted characters.
            </Information>
        </section>
    );
}

// ============================================================
// ACTIVITY 3: INTERACTIVE MOUSE
// ============================================================

function MouseActivity({
    state,
    updateDevice,
    disabled,
    notify,
}) {
    const mouse = state.mouse;

    const [contextMenu, setContextMenu] =
        useState(false);

    const [dragSelected, setDragSelected] =
        useState(false);

    const [dragOver, setDragOver] =
        useState(false);

    const [pointer, setPointer] = useState({
        x: 50,
        y: 50,
    });

    const [scrollProgress, setScrollProgress] =
        useState(0);

    function completeTask(id, message) {
        if (disabled) return;

        const success = updateDevice("mouse", {
            [id]: true,
        });

        if (success) {
            notify(message);
        }
    }

    function movePointer(event) {
        const rect =
            event.currentTarget.getBoundingClientRect();

        setPointer({
            x:
                (event.clientX - rect.left) /
                rect.width *
                100,

            y:
                (event.clientY - rect.top) /
                rect.height *
                100,
        });
    }

    function dropFile() {
        if (disabled) return;

        setDragSelected(false);

        setDragOver(false);

        completeTask(
            "dragDrop",
            "File moved into the folder."
        );
    }

    function handleScroll(event) {
        const element = event.currentTarget;

        const maximum =
            element.scrollHeight -
            element.clientHeight;

        if (maximum <= 0) return;

        const progress =
            element.scrollTop / maximum * 100;

        setScrollProgress(
            Math.round(progress)
        );

        if (progress >= 95 && !mouse.scroll) {
            completeTask(
                "scroll",
                "Scrolling activity completed."
            );
        }
    }

    return (
        <section className="idl-section">
            <SectionHeading
                title="Activity 3: Mouse Operations"
                description="Practise controlling the pointer and interacting with objects on the screen."
            />

            <div
                className="idl-pointer-workspace"
                onPointerMove={movePointer}
            >
                <div className="idl-pointer-grid" />

                <div className="idl-pointer-label">
                    <MousePointer2 size={19} />

                    Move your mouse around this area
                </div>

                <div
                    className="idl-pointer-marker"
                    style={{
                        left: `${pointer.x}%`,
                        top: `${pointer.y}%`,
                    }}
                >
                    <MousePointer2 size={27} />
                </div>

                <div className="idl-pointer-coordinates">
                    X: {Math.round(pointer.x)}%
                    {" · "}
                    Y: {Math.round(pointer.y)}%
                </div>
            </div>

            <div className="idl-mouse-grid">
                {/* SINGLE CLICK */}

                <div className="idl-panel">
                    <h3>1. Single click</h3>

                    <p>
                        Click once to select the target.
                    </p>

                    <button
                        type="button"
                        disabled={disabled}
                        className={`idl-click-target ${mouse.click ? "completed" : ""
                            }`}
                        onClick={() =>
                            completeTask(
                                "click",
                                "Single-click completed."
                            )
                        }
                    >
                        {mouse.click ? (
                            <CheckCircle2 size={38} />
                        ) : (
                            <MousePointer2 size={38} />
                        )}

                        {mouse.click
                            ? "Target selected"
                            : "Click me"}
                    </button>

                    <Status done={mouse.click}>
                        Single click completed
                    </Status>
                </div>

                {/* DOUBLE CLICK */}

                <div className="idl-panel">
                    <h3>2. Double-click</h3>

                    <p>
                        Click the folder twice quickly
                        to open it.
                    </p>

                    <button
                        type="button"
                        disabled={disabled}
                        className={`idl-click-target ${mouse.doubleClick
                                ? "completed"
                                : ""
                            }`}
                        onDoubleClick={() =>
                            completeTask(
                                "doubleClick",
                                "Folder opened."
                            )
                        }
                        onKeyDown={(event) => {
                            if (event.key === "Enter") {
                                completeTask(
                                    "doubleClick",
                                    "Folder opened using keyboard alternative."
                                );
                            }
                        }}
                    >
                        <FolderOpen size={43} />

                        {mouse.doubleClick
                            ? "Folder opened"
                            : "School Files"}
                    </button>

                    <Status done={mouse.doubleClick}>
                        Double-click completed
                    </Status>

                    <small className="idl-muted">
                        Keyboard alternative: focus the
                        folder and press Enter.
                    </small>
                </div>

                {/* RIGHT CLICK */}

                <div className="idl-panel">
                    <h3>3. Right-click</h3>

                    <p>
                        Right-click the document to open
                        its context menu.
                    </p>

                    <div className="idl-context-container">
                        <button
                            type="button"
                            disabled={disabled}
                            className="idl-click-target"
                            onContextMenu={(event) => {
                                event.preventDefault();

                                if (disabled) return;

                                setContextMenu(true);
                            }}
                            onKeyDown={(event) => {
                                if (
                                    event.key === "ContextMenu" ||
                                    (
                                        event.shiftKey &&
                                        event.key === "F10"
                                    )
                                ) {
                                    event.preventDefault();

                                    setContextMenu(true);
                                }
                            }}
                        >
                            <FileText size={40} />

                            Assignment.txt
                        </button>

                        {contextMenu && !disabled && (
                            <div className="idl-context-menu">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setContextMenu(false);

                                        completeTask(
                                            "rightClick",
                                            "Context menu used successfully."
                                        );
                                    }}
                                >
                                    Properties
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        setContextMenu(false)
                                    }
                                >
                                    Close menu
                                </button>
                            </div>
                        )}
                    </div>

                    <Button
                        secondary
                        disabled={disabled}
                        onClick={() =>
                            setContextMenu(true)
                        }
                    >
                        Open menu — touch alternative
                    </Button>

                    <Status done={mouse.rightClick}>
                        Context menu used
                    </Status>
                </div>

                {/* DRAG AND DROP */}

                <div className="idl-panel">
                    <h3>4. Drag and drop</h3>

                    <p>
                        Drag the document into the folder.
                        You can also select the file and
                        then select the folder.
                    </p>

                    <div className="idl-drag-workspace">
                        <button
                            type="button"
                            draggable={
                                !disabled &&
                                !mouse.dragDrop
                            }
                            disabled={
                                disabled ||
                                mouse.dragDrop
                            }
                            className={`idl-drag-file ${dragSelected
                                    ? "selected"
                                    : ""
                                }`}
                            onDragStart={(event) => {
                                event.dataTransfer.setData(
                                    "text/plain",
                                    "input-lab-document"
                                );

                                event.dataTransfer.effectAllowed =
                                    "move";
                            }}
                            onClick={() =>
                                setDragSelected(true)
                            }
                        >
                            <FileText size={36} />

                            <small>Report.txt</small>
                        </button>

                        <ArrowRight size={23} />

                        <button
                            type="button"
                            disabled={disabled}
                            className={`idl-drop-folder ${dragOver ||
                                    mouse.dragDrop
                                    ? "active"
                                    : ""
                                }`}
                            onDragOver={(event) => {
                                if (disabled) return;

                                event.preventDefault();

                                setDragOver(true);
                            }}
                            onDragLeave={() =>
                                setDragOver(false)
                            }
                            onDrop={(event) => {
                                event.preventDefault();

                                if (disabled) return;

                                const data =
                                    event.dataTransfer.getData(
                                        "text/plain"
                                    );

                                if (
                                    data ===
                                    "input-lab-document"
                                ) {
                                    dropFile();
                                }
                            }}
                            onClick={() => {
                                if (dragSelected) {
                                    dropFile();
                                }
                            }}
                        >
                            <FolderOpen size={40} />

                            <small>
                                {mouse.dragDrop
                                    ? "Report.txt saved"
                                    : "Drop here"}
                            </small>
                        </button>
                    </div>

                    <Status done={mouse.dragDrop}>
                        File moved successfully
                    </Status>
                </div>
            </div>

            {/* SCROLL */}

            <div className="idl-panel">
                <h3>5. Scrolling</h3>

                <p>
                    Use the mouse wheel, trackpad or
                    scrollbar to reach the bottom of
                    the document.
                </p>

                <div
                    className="idl-scroll-document"
                    tabIndex={0}
                    onScroll={handleScroll}
                >
                    <h3>Computer Input Devices</h3>

                    {DEVICES.map((device) => (
                        <div
                            className="idl-scroll-paragraph"
                            key={device.id}
                        >
                            <strong>{device.name}</strong>

                            <p>{device.description}</p>

                            <p>{device.examples}</p>
                        </div>
                    ))}

                    <div className="idl-scroll-end">
                        <CheckCircle2 size={25} />

                        End of document
                    </div>
                </div>

                <div className="idl-progress-track">
                    <div
                        style={{
                            width: `${scrollProgress}%`,
                        }}
                    />
                </div>

                <Status done={mouse.scroll}>
                    Reached the bottom of the document
                </Status>
            </div>
        </section>
    );
}

// ============================================================
// DOCUMENT PREVIEW
// ============================================================

function DocumentPreview() {
    return (
        <div className="idl-paper">
            <div className="idl-paper-logo">
                AB
            </div>

            <h4>TECH BRIDGE ACADEMY</h4>

            <small>COMPUTER STUDIES</small>

            <div className="idl-paper-line long" />

            <div className="idl-paper-line" />

            <div className="idl-paper-line medium" />

            <div className="idl-paper-line long" />

            <div className="idl-paper-line" />

            <div className="idl-paper-signature">
                Student document
            </div>
        </div>
    );
}

// ============================================================
// ACTIVITY 4: SCANNER
// ============================================================

function ScannerActivity({
    state,
    updateDevice,
    disabled,
    notify,
}) {
    const scanner = state.scanner;

    const [scanning, setScanning] =
        useState(false);

    const [scanProgress, setScanProgress] =
        useState(0);

    const scanTimer = useRef(null);

    useEffect(() => {
        return () => {
            clearInterval(scanTimer.current);
        };
    }, []);

    useEffect(() => {
        if (disabled) {
            clearInterval(scanTimer.current);

            setScanning(false);
        }
    }, [disabled]);

    function startScan() {
        if (
            disabled ||
            scanning ||
            !scanner.poweredOn ||
            scanner.lidOpen ||
            !scanner.documentLoaded
        ) {
            return;
        }

        setScanning(true);

        setScanProgress(0);

        let progress = 0;

        clearInterval(scanTimer.current);

        scanTimer.current = setInterval(() => {
            progress = Math.min(
                100,
                progress + 5
            );

            setScanProgress(progress);

            if (progress >= 100) {
                clearInterval(scanTimer.current);

                setScanning(false);

                const success = updateDevice(
                    "scanner",
                    {
                        scanned: true,
                        savedFile: null,
                    }
                );

                if (success) {
                    notify(
                        "Document scanned successfully."
                    );
                }
            }
        }, 120);
    }

    function saveScan() {
        if (
            disabled ||
            scanning ||
            !scanner.scanned
        ) {
            return;
        }

        const success = updateDevice(
            "scanner",
            {
                savedFile: {
                    name: "school-document.png",
                    type: "image/png",
                    source: "scanner",
                },
            }
        );

        if (success) {
            notify(
                "Scanned document saved."
            );
        }
    }

    return (
        <section className="idl-section">
            <SectionHeading
                title="Activity 4: Document Scanner"
                description="Convert a printed school document into a digital image."
            />

            <div className="idl-simulation-layout">
                <div className="idl-panel">
                    <div className="idl-panel-heading">
                        <ScanLine size={26} />

                        <h3>AB Flatbed Scanner</h3>
                    </div>

                    <div className="idl-scanner-machine">
                        <div
                            className={`idl-scanner-lid ${scanner.lidOpen
                                    ? "open"
                                    : ""
                                }`}
                        >
                            <span>AB SCAN</span>
                        </div>

                        <div className="idl-scanner-glass">
                            {scanner.documentLoaded ? (
                                <DocumentPreview />
                            ) : (
                                <span>
                                    Scanner glass
                                </span>
                            )}

                            {scanning && (
                                <div
                                    className="idl-scan-beam"
                                    style={{
                                        top: `${scanProgress}%`,
                                    }}
                                />
                            )}
                        </div>

                        <div className="idl-scanner-controls">
                            <span
                                className={`idl-led ${scanner.poweredOn
                                        ? "on"
                                        : ""
                                    }`}
                            />

                            <span>
                                {scanning
                                    ? `Scanning ${scanProgress}%`
                                    : scanner.poweredOn
                                        ? "Ready"
                                        : "Power off"}
                            </span>
                        </div>
                    </div>

                    <div className="idl-actions">
                        <Button
                            icon={Power}
                            disabled={
                                disabled || scanning
                            }
                            onClick={() =>
                                updateDevice(
                                    "scanner",
                                    {
                                        poweredOn:
                                            !scanner.poweredOn,
                                    }
                                )
                            }
                        >
                            {scanner.poweredOn
                                ? "Power off"
                                : "Power on"}
                        </Button>

                        <Button
                            secondary
                            disabled={
                                disabled || scanning
                            }
                            onClick={() =>
                                updateDevice(
                                    "scanner",
                                    {
                                        lidOpen:
                                            !scanner.lidOpen,
                                    }
                                )
                            }
                        >
                            {scanner.lidOpen
                                ? "Close lid"
                                : "Open lid"}
                        </Button>
                    </div>

                    <Button
                        icon={FileText}
                        disabled={
                            disabled ||
                            scanning ||
                            !scanner.lidOpen ||
                            scanner.documentLoaded
                        }
                        onClick={() =>
                            updateDevice(
                                "scanner",
                                {
                                    documentLoaded: true,
                                    scanned: false,
                                    savedFile: null,
                                }
                            )
                        }
                    >
                        Place document on glass
                    </Button>

                    <Button
                        icon={ScanLine}
                        disabled={
                            disabled ||
                            scanning ||
                            !scanner.poweredOn ||
                            scanner.lidOpen ||
                            !scanner.documentLoaded
                        }
                        onClick={startScan}
                    >
                        {scanning
                            ? "Scanning..."
                            : "Scan document"}
                    </Button>

                    <Status done={scanner.documentLoaded}>
                        Document loaded
                    </Status>

                    <Status done={scanner.scanned}>
                        Document scanned
                    </Status>
                </div>

                <div className="idl-panel">
                    <div className="idl-panel-heading">
                        <Image size={25} />

                        <h3>Digital Preview</h3>
                    </div>

                    <div className="idl-scan-preview">
                        {scanner.scanned ? (
                            <DocumentPreview />
                        ) : (
                            <div className="idl-empty">
                                <Image size={48} />

                                <p>
                                    Your scanned image will
                                    appear here.
                                </p>
                            </div>
                        )}
                    </div>

                    <Button
                        icon={Save}
                        disabled={
                            disabled ||
                            scanning ||
                            !scanner.scanned
                        }
                        onClick={saveScan}
                    >
                        Save digital image
                    </Button>

                    <SavedFile
                        file={scanner.savedFile}
                    />
                </div>
            </div>

            <Information>
                A scanner is an input device because it
                transfers information from a physical
                document into a computer. A printer does
                the opposite: it produces physical output.
            </Information>
        </section>
    );
}

// ============================================================
// AUDIO WAVEFORM
// ============================================================

function Waveform({ active }) {
    const bars = [
        12, 25, 40, 18, 55, 72, 32,
        65, 45, 80, 28, 62, 40, 15,
        52, 75, 34, 60, 25, 48, 18,
        55, 32, 70, 22, 42, 15,
    ];

    return (
        <div
            className={`idl-waveform ${active ? "active" : ""
                }`}
            aria-hidden="true"
        >
            {bars.map((height, index) => (
                <span
                    key={index}
                    style={{
                        "--bar-height": `${height}%`,
                        "--bar-delay":
                            `${index * 45}ms`,
                    }}
                />
            ))}
        </div>
    );
}

// ============================================================
// ACTIVITY 5: MICROPHONE
// ============================================================

function MicrophoneActivity({
    state,
    updateDevice,
    disabled,
    notify,
}) {
    const microphone = state.microphone;

    const [recording, setRecording] =
        useState(false);

    const [playing, setPlaying] =
        useState(false);

    const [elapsed, setElapsed] = useState(0);

    const elapsedRef = useRef(0);

    const recordTimer = useRef(null);

    const playbackTimer = useRef(null);

    const audioRef = useRef(null);

    function stopAudio() {
        const audio = audioRef.current;

        if (!audio) return;

        try {
            audio.oscillator.stop();
        } catch {
            // Already stopped.
        }

        audio.context.close().catch(() => { });

        audioRef.current = null;
    }

    useEffect(() => {
        return () => {
            clearInterval(recordTimer.current);

            clearTimeout(playbackTimer.current);

            stopAudio();
        };
    }, []);

    useEffect(() => {
        if (disabled) {
            clearInterval(recordTimer.current);

            clearTimeout(playbackTimer.current);

            stopAudio();

            setRecording(false);

            setPlaying(false);
        }
    }, [disabled]);

    function finishRecording(duration) {
        clearInterval(recordTimer.current);

        setRecording(false);

        const valid = duration >= 3;

        const success = updateDevice(
            "microphone",
            {
                recording: false,
                duration,
                recorded: valid,
                played: false,
                savedFile: null,
            }
        );

        if (success) {
            notify(
                valid
                    ? `Recorded ${duration} seconds of simulated audio.`
                    : "Record for at least three seconds."
            );
        }
    }

    function startRecording() {
        if (
            disabled ||
            recording ||
            playing ||
            !microphone.connected
        ) {
            return;
        }

        const success = updateDevice(
            "microphone",
            {
                recording: false,
                duration: 0,
                recorded: false,
                played: false,
                savedFile: null,
            }
        );

        if (!success) return;

        elapsedRef.current = 0;

        setElapsed(0);

        setRecording(true);

        clearInterval(recordTimer.current);

        recordTimer.current = setInterval(() => {
            elapsedRef.current += 1;

            setElapsed(elapsedRef.current);

            if (elapsedRef.current >= 10) {
                finishRecording(10);
            }
        }, 1000);
    }

    function playRecording() {
        if (
            disabled ||
            recording ||
            playing ||
            !microphone.recorded
        ) {
            return;
        }

        const AudioContextClass =
            window.AudioContext ||
            window.webkitAudioContext;

        if (AudioContextClass) {
            try {
                const context =
                    new AudioContextClass();

                const oscillator =
                    context.createOscillator();

                const gain =
                    context.createGain();

                oscillator.type = "sine";

                oscillator.frequency.value = 440;

                gain.gain.value = 0.035;

                oscillator.connect(gain);

                gain.connect(context.destination);

                oscillator.start();

                audioRef.current = {
                    context,
                    oscillator,
                };
            } catch {
                // Visual playback remains available.
            }
        }

        setPlaying(true);

        playbackTimer.current = setTimeout(() => {
            stopAudio();

            setPlaying(false);

            const success = updateDevice(
                "microphone",
                {
                    played: true,
                }
            );

            if (success) {
                notify(
                    "Audio playback completed."
                );
            }
        }, microphone.duration * 1000);
    }

    function saveRecording() {
        if (
            disabled ||
            recording ||
            playing ||
            !microphone.recorded ||
            !microphone.played
        ) {
            return;
        }

        const success = updateDevice(
            "microphone",
            {
                savedFile: {
                    name: "voice-recording.wav",
                    type: "audio/wav",
                    duration: microphone.duration,
                    source: "microphone",
                    simulated: true,
                },
            }
        );

        if (success) {
            notify(
                "Audio recording saved."
            );
        }
    }

    return (
        <section className="idl-section">
            <SectionHeading
                title="Activity 5: Microphone Input"
                description="Explore how a microphone converts sound into information that can be recorded by a computer."
            />

            <Information>
                This is a simulated microphone. It does
                not access your actual microphone or
                record your voice. Playback uses a
                generated demonstration tone.
            </Information>

            <div className="idl-simulation-layout">
                <div className="idl-panel">
                    <div className="idl-microphone-visual">
                        <div
                            className={`idl-mic-circle ${recording ? "recording" : ""
                                }`}
                        >
                            <Mic size={85} />
                        </div>

                        <h3>
                            {recording
                                ? "Recording..."
                                : microphone.connected
                                    ? "Microphone connected"
                                    : "Microphone disconnected"}
                        </h3>

                        <span
                            className={`idl-chip ${microphone.connected
                                    ? "done"
                                    : ""
                                }`}
                        >
                            {microphone.connected
                                ? "Connected"
                                : "Not connected"}
                        </span>
                    </div>

                    <Button
                        icon={Mic}
                        disabled={
                            disabled ||
                            recording ||
                            playing
                        }
                        onClick={() =>
                            updateDevice(
                                "microphone",
                                {
                                    connected:
                                        !microphone.connected,
                                }
                            )
                        }
                    >
                        {microphone.connected
                            ? "Disconnect microphone"
                            : "Connect microphone"}
                    </Button>

                    <Status done={microphone.recorded}>
                        Audio recorded
                    </Status>

                    <Status done={microphone.played}>
                        Recording played back
                    </Status>
                </div>

                <div className="idl-panel">
                    <div className="idl-panel-heading">
                        <Volume2 size={25} />

                        <h3>AB Audio Recorder</h3>
                    </div>

                    <div className="idl-audio-display">
                        <span
                            className={`idl-record-indicator ${recording ? "active" : ""
                                }`}
                        >
                            {recording
                                ? "REC"
                                : playing
                                    ? "PLAYING"
                                    : "READY"}
                        </span>

                        <strong className="idl-audio-time">
                            00:
                            {String(
                                recording
                                    ? elapsed
                                    : microphone.duration
                            ).padStart(2, "0")}
                        </strong>

                        <Waveform
                            active={
                                recording || playing
                            }
                        />
                    </div>

                    <div className="idl-actions">
                        <Button
                            icon={Mic}
                            disabled={
                                disabled ||
                                recording ||
                                playing ||
                                !microphone.connected
                            }
                            onClick={startRecording}
                        >
                            Record
                        </Button>

                        <Button
                            icon={Square}
                            secondary
                            disabled={
                                disabled || !recording
                            }
                            onClick={() =>
                                finishRecording(
                                    elapsedRef.current
                                )
                            }
                        >
                            Stop
                        </Button>

                        <Button
                            icon={Play}
                            secondary
                            disabled={
                                disabled ||
                                recording ||
                                playing ||
                                !microphone.recorded
                            }
                            onClick={playRecording}
                        >
                            Play
                        </Button>
                    </div>

                    <Button
                        icon={Save}
                        disabled={
                            disabled ||
                            recording ||
                            playing ||
                            !microphone.recorded ||
                            !microphone.played
                        }
                        onClick={saveRecording}
                    >
                        Save audio recording
                    </Button>

                    <SavedFile
                        file={microphone.savedFile}
                    />

                    <Information>
                        Record for at least three seconds.
                        The recording automatically stops
                        after ten seconds.
                    </Information>
                </div>
            </div>
        </section>
    );
}

// ============================================================
// SIMULATED WEBCAM SCENE
// ============================================================

function CameraScene({ captured = false }) {
    return (
        <svg
            viewBox="0 0 640 400"
            className="idl-camera-scene"
            role="img"
            aria-label="Simulated classroom camera scene"
        >
            <rect
                width="640"
                height="400"
                fill="#dbeafe"
            />

            <rect
                y="280"
                width="640"
                height="120"
                fill="#a8b5c6"
            />

            {/* Classroom window */}

            <rect
                x="30"
                y="35"
                width="155"
                height="170"
                rx="5"
                fill="#f8fafc"
            />

            <rect
                x="40"
                y="45"
                width="135"
                height="150"
                fill="#7dd3fc"
            />

            <circle
                cx="135"
                cy="85"
                r="24"
                fill="#facc15"
            />

            <path
                d="M40 175 L85 115 L120 150 L175 100 V195 H40Z"
                fill="#34d399"
            />

            <path
                d="M107 45 V195 M40 120 H175"
                stroke="#f8fafc"
                strokeWidth="7"
            />

            {/* Classroom board */}

            <rect
                x="235"
                y="35"
                width="360"
                height="180"
                rx="8"
                fill="#334155"
            />

            <rect
                x="246"
                y="46"
                width="338"
                height="158"
                rx="3"
                fill="#14532d"
            />

            <text
                x="415"
                y="95"
                fill="#f0fdf4"
                fontSize="23"
                textAnchor="middle"
                fontWeight="bold"
            >
                AB TECH BRIDGE
            </text>

            <text
                x="415"
                y="127"
                fill="#bbf7d0"
                fontSize="17"
                textAnchor="middle"
            >
                COMPUTER STUDIES
            </text>

            <text
                x="415"
                y="168"
                fill="#f0fdf4"
                fontSize="15"
                textAnchor="middle"
            >
                INPUT → PROCESS → OUTPUT
            </text>

            {/* Desk */}

            <rect
                x="165"
                y="265"
                width="320"
                height="24"
                rx="5"
                fill="#92400e"
            />

            <rect
                x="185"
                y="289"
                width="18"
                height="85"
                fill="#78350f"
            />

            <rect
                x="447"
                y="289"
                width="18"
                height="85"
                fill="#78350f"
            />

            {/* Computer */}

            <rect
                x="265"
                y="180"
                width="125"
                height="75"
                rx="7"
                fill="#1e293b"
            />

            <rect
                x="273"
                y="188"
                width="109"
                height="59"
                rx="3"
                fill="#38bdf8"
            />

            <rect
                x="318"
                y="255"
                width="18"
                height="12"
                fill="#334155"
            />

            <rect
                x="295"
                y="264"
                width="65"
                height="7"
                rx="3"
                fill="#334155"
            />

            {/* Books */}

            <rect
                x="405"
                y="249"
                width="55"
                height="15"
                rx="2"
                fill="#2563eb"
            />

            <rect
                x="410"
                y="235"
                width="45"
                height="14"
                rx="2"
                fill="#f97316"
            />

            {/* Camera frame guides */}

            <g
                stroke="#ffffff"
                strokeWidth="3"
                fill="none"
                opacity=".85"
            >
                <path d="M20 55 V20 H55" />
                <path d="M585 20 H620 V55" />
                <path d="M20 345 V380 H55" />
                <path d="M585 380 H620 V345" />
            </g>

            <rect
                x="20"
                y="20"
                width="130"
                height="28"
                rx="5"
                fill="#0f172a"
                opacity=".85"
            />

            <text
                x="85"
                y="39"
                fontSize="12"
                textAnchor="middle"
                fill="#ffffff"
            >
                {captured
                    ? "CAPTURED IMAGE"
                    : "VIRTUAL CAMERA"}
            </text>
        </svg>
    );
}

// ============================================================
// ACTIVITY 6: WEBCAM
// ============================================================

function WebcamActivity({
    state,
    updateDevice,
    disabled,
    notify,
}) {
    const webcam = state.webcam;

    const [flash, setFlash] =
        useState(false);

    const flashTimer = useRef(null);

    useEffect(() => {
        return () => {
            clearTimeout(flashTimer.current);
        };
    }, []);

    function capturePhoto() {
        if (
            disabled ||
            !webcam.connected ||
            !webcam.cameraOn
        ) {
            return;
        }

        const success = updateDevice(
            "webcam",
            {
                captured: true,
                savedFile: null,
            }
        );

        if (!success) return;

        clearTimeout(flashTimer.current);

        setFlash(true);

        flashTimer.current = setTimeout(() => {
            setFlash(false);
        }, 220);

        notify("Photograph captured.");
    }

    function savePhoto() {
        if (
            disabled ||
            !webcam.captured
        ) {
            return;
        }

        const success = updateDevice(
            "webcam",
            {
                savedFile: {
                    name: "webcam-photo.png",
                    type: "image/png",
                    source: "webcam",
                    simulated: true,
                },
            }
        );

        if (success) {
            notify("Photograph saved.");
        }
    }

    return (
        <section className="idl-section">
            <SectionHeading
                title="Activity 6: Webcam Input"
                description="Connect a virtual webcam, capture an image and save it to the computer."
            />

            <Information>
                The camera displays a simulated classroom.
                Your actual webcam is not accessed.
            </Information>

            <div className="idl-simulation-layout">
                <div className="idl-panel">
                    <div className="idl-panel-heading">
                        <Webcam size={26} />

                        <h3>AB Virtual Webcam</h3>
                    </div>

                    <div className="idl-webcam-device">
                        <div className="idl-webcam-body">
                            <div className="idl-webcam-lens">
                                <div />
                            </div>

                            <span
                                className={`idl-led ${webcam.cameraOn
                                        ? "on"
                                        : ""
                                    }`}
                            />
                        </div>

                        <div className="idl-webcam-stand" />
                    </div>

                    <div className="idl-camera-preview">
                        {webcam.cameraOn ? (
                            <>
                                <CameraScene />

                                <span className="idl-live-label">
                                    LIVE SIMULATION
                                </span>

                                {flash && (
                                    <div className="idl-camera-flash" />
                                )}
                            </>
                        ) : (
                            <div className="idl-camera-off">
                                <Webcam size={50} />

                                <p>Camera is off</p>
                            </div>
                        )}
                    </div>

                    <div className="idl-actions">
                        <Button
                            icon={Webcam}
                            disabled={disabled}
                            onClick={() =>
                                updateDevice(
                                    "webcam",
                                    {
                                        connected:
                                            !webcam.connected,

                                        cameraOn: false,
                                    }
                                )
                            }
                        >
                            {webcam.connected
                                ? "Disconnect"
                                : "Connect webcam"}
                        </Button>

                        <Button
                            secondary
                            icon={Power}
                            disabled={
                                disabled ||
                                !webcam.connected
                            }
                            onClick={() =>
                                updateDevice(
                                    "webcam",
                                    {
                                        cameraOn:
                                            !webcam.cameraOn,
                                    }
                                )
                            }
                        >
                            {webcam.cameraOn
                                ? "Stop camera"
                                : "Start camera"}
                        </Button>
                    </div>

                    <Button
                        icon={Camera}
                        disabled={
                            disabled ||
                            !webcam.connected ||
                            !webcam.cameraOn
                        }
                        onClick={capturePhoto}
                    >
                        Capture photograph
                    </Button>
                </div>

                <div className="idl-panel">
                    <div className="idl-panel-heading">
                        <Image size={25} />

                        <h3>Captured Photograph</h3>
                    </div>

                    <div className="idl-photo-preview">
                        {webcam.captured ? (
                            <CameraScene captured />
                        ) : (
                            <div className="idl-empty">
                                <Camera size={48} />

                                <p>
                                    No photograph captured.
                                </p>
                            </div>
                        )}
                    </div>

                    <Button
                        icon={Save}
                        disabled={
                            disabled ||
                            !webcam.captured
                        }
                        onClick={savePhoto}
                    >
                        Save photograph
                    </Button>

                    <SavedFile
                        file={webcam.savedFile}
                    />

                    <Status done={webcam.captured}>
                        Photograph captured
                    </Status>

                    <Status done={webcamCompleted(state)}>
                        Photograph saved
                    </Status>
                </div>
            </div>

            <Information>
                A webcam captures visual information.
                Unlike a monitor, which displays output,
                a webcam sends images into a computer.
            </Information>
        </section>
    );
}

// ============================================================
// ACTIVITY 7: KNOWLEDGE ASSESSMENT
// ============================================================

function AssessmentActivity({
    state,
    commit,
    disabled,
}) {
    const [reviewIndex, setReviewIndex] =
        useState(0);

    const index = disabled
        ? reviewIndex
        : state.questionIndex;

    const question = QUESTIONS[index];

    const answered = QUESTIONS.filter(
        (item) =>
            item.options.some(
                (option) =>
                    option.id ===
                    state.answers[item.id]
            )
    ).length;

    function selectAnswer(answer) {
        if (disabled) return;

        commit((previous) => ({
            ...previous,

            answers: {
                ...previous.answers,
                [question.id]: answer,
            },
        }));
    }

    function changeQuestion(nextIndex) {
        const next = clampIndex(
            nextIndex,
            QUESTIONS.length
        );

        if (disabled) {
            setReviewIndex(next);
            return;
        }

        commit((previous) => ({
            ...previous,
            questionIndex: next,
        }));
    }

    return (
        <section className="idl-section">
            <SectionHeading
                title="Activity 7: Knowledge Assessment"
                description="Answer all eight questions about computer input devices."
            />

            <div className="idl-question-progress">
                <span>
                    Question {index + 1}
                    {" of "}
                    {QUESTIONS.length}
                </span>

                <strong>
                    {answered}/{QUESTIONS.length}
                    {" answered"}
                </strong>
            </div>

            <div className="idl-panel idl-question-card">
                <span className="idl-eyebrow">
                    QUESTION {index + 1}
                </span>

                <h2>{question.question}</h2>

                <div className="idl-answer-options">
                    {question.options.map((option) => {
                        const selected =
                            state.answers[question.id] ===
                            option.id;

                        return (
                            <button
                                type="button"
                                key={option.id}
                                disabled={disabled}
                                className={
                                    selected
                                        ? "selected"
                                        : ""
                                }
                                onClick={() =>
                                    selectAnswer(option.id)
                                }
                            >
                                <span className="idl-answer-letter">
                                    {option.id.toUpperCase()}
                                </span>

                                <span>{option.text}</span>

                                {selected && (
                                    <CheckCircle2 size={20} />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="idl-question-navigation">
                <Button
                    secondary
                    icon={ArrowLeft}
                    disabled={index === 0}
                    onClick={() =>
                        changeQuestion(index - 1)
                    }
                >
                    Previous
                </Button>

                <div className="idl-question-numbers">
                    {QUESTIONS.map((item, itemIndex) => (
                        <button
                            type="button"
                            key={item.id}
                            aria-label={
                                `Question ${itemIndex + 1}`
                            }
                            className={[
                                itemIndex === index
                                    ? "active"
                                    : "",

                                state.answers[item.id]
                                    ? "answered"
                                    : "",
                            ].join(" ")}
                            onClick={() =>
                                changeQuestion(itemIndex)
                            }
                        >
                            {itemIndex + 1}
                        </button>
                    ))}
                </div>

                <Button
                    icon={ArrowRight}
                    disabled={
                        index === QUESTIONS.length - 1
                    }
                    onClick={() =>
                        changeQuestion(index + 1)
                    }
                >
                    Next
                </Button>
            </div>

            <Information>
                After submission, you will see the correct
                answer and explanation for every question,
                including questions you answered correctly.
            </Information>
        </section>
    );
}

// ============================================================
// MAIN INPUT DEVICES LABORATORY
// ============================================================

export default function InputDevicesLab({
    state,
    configuration = {},
    disabled = false,
    onChange,
}) {
    const readOnly =
        disabled ||
        typeof onChange !== "function";

    const { workspace, commit } =
        useInputWorkspace(
            state,
            onChange,
            readOnly
        );

    const [reviewSection, setReviewSection] =
        useState(workspace.activeSection);

    const [reviewDevice, setReviewDevice] =
        useState(workspace.selectedDevice);

    const [notification, setNotification] =
        useState("");

    const [confirmReset, setConfirmReset] =
        useState(false);

    const [resetVersion, setResetVersion] =
        useState(0);

    const notificationTimer = useRef(null);

    useEffect(() => {
        return () => {
            clearTimeout(
                notificationTimer.current
            );
        };
    }, []);

    const activeSection = readOnly
        ? reviewSection
        : workspace.activeSection;

    const selectedDevice = readOnly
        ? reviewDevice
        : workspace.selectedDevice;

    const sectionIndex = SECTIONS.findIndex(
        (section) =>
            section.id === activeSection
    );

    const tasks = getTasks(workspace);

    const completedTasks = tasks.filter(
        (task) => task.done
    ).length;

    const progress = Math.round(
        completedTasks /
        tasks.length *
        100
    );

    const ready = inputReady(workspace);

    function notify(message) {
        clearTimeout(
            notificationTimer.current
        );

        setNotification(message);

        notificationTimer.current =
            setTimeout(() => {
                setNotification("");
            }, 3500);
    }

    function updateDevice(device, changes) {
        if (
            readOnly ||
            !DEVICE_IDS.includes(device)
        ) {
            return false;
        }

        return commit((previous) => ({
            ...previous,

            [device]: {
                ...previous[device],
                ...changes,
            },
        }));
    }

    function changeSection(section) {
        if (readOnly) {
            setReviewSection(section);
            return;
        }

        commit((previous) => ({
            ...previous,
            activeSection: section,
        }));
    }

    function selectDevice(device) {
        if (readOnly) {
            setReviewDevice(device);
            return;
        }

        commit((previous) => ({
            ...previous,
            selectedDevice: device,
        }));
    }

    function resetLaboratory() {
        if (readOnly) return;

        if (commit(clone(EMPTY_INPUT))) {
            setConfirmReset(false);

            setResetVersion(
                (previous) => previous + 1
            );

            notify(
                "Laboratory reset successfully."
            );
        }
    }

    const sharedProps = {
        state: workspace,
        commit,
        updateDevice,
        disabled: readOnly,
        notify,
    };

    return (
        <div className="idl-lab">
            <header className="idl-header">
                <div className="idl-header-main">
                    <div className="idl-header-icon">
                        <Keyboard size={34} />
                    </div>

                    <div>
                        <span className="idl-eyebrow">
                            AB TECH BRIDGE ACADEMY
                        </span>

                        <h1>
                            {configuration.title ||
                                "Input Devices Laboratory"}
                        </h1>

                        <p>
                            {configuration.description ||
                                "Learn how keyboards, mice, scanners, microphones and webcams send information into a computer."}
                        </p>
                    </div>
                </div>

                {readOnly ? (
                    <span className="idl-readonly">
                        <Lock size={16} />

                        Review mode
                    </span>
                ) : (
                    <Button
                        secondary
                        icon={RotateCcw}
                        onClick={() =>
                            setConfirmReset(true)
                        }
                    >
                        Reset
                    </Button>
                )}
            </header>

            <div className="idl-progress-panel">
                <div className="idl-progress-heading">
                    <div>
                        <strong>
                            Laboratory progress
                        </strong>

                        <small>
                            {completedTasks} of {tasks.length}
                            {" tasks completed"}
                        </small>
                    </div>

                    <strong>{progress}%</strong>
                </div>

                <div
                    className="idl-progress-track"
                    role="progressbar"
                    aria-label="Laboratory progress"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                >
                    <div
                        style={{
                            width: `${progress}%`,
                        }}
                    />
                </div>
            </div>

            <nav
                className="idl-section-nav"
                aria-label="Laboratory activities"
            >
                {SECTIONS.map((section, index) => {
                    const Icon = section.icon;

                    return (
                        <button
                            type="button"
                            key={section.id}
                            className={
                                activeSection === section.id
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                changeSection(section.id)
                            }
                        >
                            <span className="idl-nav-number">
                                {index + 1}
                            </span>

                            <Icon size={19} />

                            <span>{section.title}</span>
                        </button>
                    );
                })}
            </nav>

            <div className="idl-workspace">
                <div
                    className="idl-main-content"
                    key={resetVersion}
                >
                    {activeSection === "explore" && (
                        <DeviceExplorer
                            {...sharedProps}
                            selectedDevice={selectedDevice}
                            onSelect={selectDevice}
                        />
                    )}

                    {activeSection === "keyboard" && (
                        <KeyboardActivity
                            {...sharedProps}
                        />
                    )}

                    {activeSection === "mouse" && (
                        <MouseActivity
                            {...sharedProps}
                        />
                    )}

                    {activeSection === "scanner" && (
                        <ScannerActivity
                            {...sharedProps}
                        />
                    )}

                    {activeSection === "microphone" && (
                        <MicrophoneActivity
                            {...sharedProps}
                        />
                    )}

                    {activeSection === "webcam" && (
                        <WebcamActivity
                            {...sharedProps}
                        />
                    )}

                    {activeSection === "assessment" && (
                        <AssessmentActivity
                            {...sharedProps}
                        />
                    )}

                    <div className="idl-section-footer">
                        <Button
                            secondary
                            icon={ArrowLeft}
                            disabled={sectionIndex <= 0}
                            onClick={() =>
                                changeSection(
                                    SECTIONS[
                                        sectionIndex - 1
                                    ].id
                                )
                            }
                        >
                            Previous activity
                        </Button>

                        <Button
                            icon={ArrowRight}
                            disabled={
                                sectionIndex >=
                                SECTIONS.length - 1
                            }
                            onClick={() =>
                                changeSection(
                                    SECTIONS[
                                        sectionIndex + 1
                                    ].id
                                )
                            }
                        >
                            Next activity
                        </Button>
                    </div>
                </div>

                <aside className="idl-sidebar">
                    <div className="idl-sidebar-heading">
                        <CheckCircle2 size={22} />

                        <h3>Activity checklist</h3>
                    </div>

                    <div className="idl-task-list">
                        {tasks.map((task) => (
                            <Status
                                key={task.id}
                                done={task.done}
                            >
                                {task.title}
                            </Status>
                        ))}
                    </div>

                    <div
                        className={`idl-readiness ${ready ? "ready" : ""
                            }`}
                    >
                        {ready ? (
                            <CheckCircle2 size={28} />
                        ) : (
                            <Info size={28} />
                        )}

                        <strong>
                            {ready
                                ? "Ready to submit"
                                : "Activities remaining"}
                        </strong>

                        <p>
                            {ready
                                ? "All required practical activities and questions have been completed."
                                : "Complete every activity and answer all eight questions before submitting."}
                        </p>
                    </div>
                </aside>
            </div>

            {notification && (
                <div
                    className="idl-notification"
                    role="status"
                >
                    <Info size={20} />

                    {notification}
                </div>
            )}

            {confirmReset && !readOnly && (
                <div className="idl-modal-overlay">
                    <div
                        className="idl-reset-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="idl-reset-title"
                    >
                        <AlertTriangle size={35} />

                        <h2 id="idl-reset-title">
                            Reset laboratory?
                        </h2>

                        <p>
                            This will clear your current
                            device activities, saved files
                            and assessment answers.
                        </p>

                        <div className="idl-actions">
                            <Button
                                secondary
                                onClick={() =>
                                    setConfirmReset(false)
                                }
                            >
                                Cancel
                            </Button>

                            <Button
                                icon={RotateCcw}
                                onClick={resetLaboratory}
                            >
                                Reset laboratory
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
