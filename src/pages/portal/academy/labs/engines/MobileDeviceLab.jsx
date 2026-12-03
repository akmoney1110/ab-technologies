
import React, {
    useEffect,
    useRef,
    useState,
} from "react";
import MobileDevice3D from "./MobileDevice3D";
import {
    Smartphone,
    Tablet,
    Power,
    Lock,
    Unlock,
    Calculator,
    NotebookPen,
    Camera,
    Images,
    Settings,
    Globe,
    Wifi,
    WifiOff,
    Plane,
    BatteryFull,
    BatteryCharging,
    Home,
    ArrowLeft,
    RotateCw,
    CheckCircle2,
    CircleHelp,
    Monitor,
    Target,
    Trophy,
    Plug,
    Volume2,
    Sun,
    ClipboardList,
    BookOpen,
    X,
} from "lucide-react";

/* ============================================================
   AB TECH BRIDGE ACADEMY
   FORM 1 - TERM 1 - LESSON 5

   MOBILE AND TABLET COMPUTERS

   Dedicated Mobile Device Laboratory
============================================================ */

const DEVICES = {
    smartphone: {
        id: "smartphone",
        name: "Smartphone",
        icon: Smartphone,
        description:
            "A small portable computer with a touchscreen, rechargeable battery and mobile applications.",
        components: [
            {
                id: "touchscreen",
                name: "Touchscreen",
                description:
                    "Displays information and receives input when you touch it.",
            },
            {
                id: "camera",
                name: "Camera",
                description:
                    "Captures photographs and videos.",
            },
            {
                id: "speaker",
                name: "Speaker",
                description:
                    "Produces sound from applications, music and calls.",
            },
            {
                id: "charging_port",
                name: "Charging port",
                description:
                    "Connects the device to a charger.",
            },
            {
                id: "power_button",
                name: "Power button",
                description:
                    "Turns the device on, off or locks the screen.",
            },
        ],
    },

    tablet: {
        id: "tablet",
        name: "Tablet",
        icon: Tablet,
        description:
            "A portable touchscreen computer with a larger display suitable for reading, learning and productivity.",
        components: [
            {
                id: "touchscreen",
                name: "Large touchscreen",
                description:
                    "Provides a larger area for reading, drawing and interacting with applications.",
            },
            {
                id: "camera",
                name: "Camera",
                description:
                    "Captures photographs and supports video communication.",
            },
            {
                id: "speaker",
                name: "Speaker",
                description:
                    "Produces audio from applications and media.",
            },
            {
                id: "charging_port",
                name: "Charging port",
                description:
                    "Supplies power to recharge the battery.",
            },
            {
                id: "power_button",
                name: "Power button",
                description:
                    "Controls device power and screen locking.",
            },
        ],
    },
};

/* ============================================================
   APPLICATIONS
============================================================ */

const APPLICATIONS = [
    {
        id: "calculator",
        name: "Calculator",
        icon: Calculator,
        color: "bg-slate-700",
    },
    {
        id: "notes",
        name: "Notes",
        icon: NotebookPen,
        color: "bg-amber-600",
    },
    {
        id: "camera",
        name: "Camera",
        icon: Camera,
        color: "bg-slate-600",
    },
    {
        id: "gallery",
        name: "Gallery",
        icon: Images,
        color: "bg-violet-600",
    },
    {
        id: "settings",
        name: "Settings",
        icon: Settings,
        color: "bg-slate-600",
    },
    {
        id: "browser",
        name: "Browser",
        icon: Globe,
        color: "bg-sky-600",
    },
];

/* ============================================================
   PRACTICAL ASSESSMENT QUESTIONS
============================================================ */

const QUESTIONS = [
    {
        id: "q1",
        question:
            "Which device is generally easier to carry in your pocket?",
        options: [
            { id: "a", text: "Smartphone" },
            { id: "b", text: "Tablet" },
            { id: "c", text: "Desktop computer" },
        ],
    },
    {
        id: "q2",
        question:
            "Which component allows you to enter information by touching the display?",
        options: [
            { id: "a", text: "Speaker" },
            { id: "b", text: "Touchscreen" },
            { id: "c", text: "Charging port" },
        ],
    },
    {
        id: "q3",
        question:
            "What supplies power when a mobile device is disconnected from its charger?",
        options: [
            { id: "a", text: "Camera" },
            { id: "b", text: "Wi-Fi" },
            { id: "c", text: "Rechargeable battery" },
        ],
    },
    {
        id: "q4",
        question:
            "Which application should you open to perform an arithmetic calculation?",
        options: [
            { id: "a", text: "Calculator" },
            { id: "b", text: "Gallery" },
            { id: "c", text: "Camera" },
        ],
    },
    {
        id: "q5",
        question:
            "Why might a tablet be more suitable for reading a digital textbook?",
        options: [
            { id: "a", text: "It has no battery" },
            { id: "b", text: "It usually has a larger screen" },
            { id: "c", text: "It cannot run applications" },
        ],
    },
    {
        id: "q6",
        question:
            "What happens to Wi-Fi when airplane mode is activated in this simulation?",
        options: [
            { id: "a", text: "The device deletes all applications" },
            { id: "b", text: "The battery is removed" },
            { id: "c", text: "Wi-Fi is initially switched off" },
        ],
    },
];

/* ============================================================
   INITIAL DEVICE STATE
============================================================ */

function createDeviceState() {
    return {
        poweredOn: false,
        locked: true,

        activeApp: "home",

        battery: 80,
        charging: false,

        wifi: false,
        airplaneMode: false,
        brightness: 70,

        orientation: "portrait",

        inspectedParts: [],

        calculator: {
            expression: "",
            result: null,
            history: [],
        },

        notes: {
            draft: "",
            saved: "",
        },

        photos: [],

        activities: {
            unlocked: false,
            calculated: false,
            noteSaved: false,
            photoCaptured: false,
            galleryViewed: false,
            wifiEnabled: false,
            airplaneTested: false,
            brightnessAdjusted: false,
            browserOpened: false,
            orientationChanged: false,
            chargingTested: false,
        },
    };
}

/* ============================================================
   EXPORTED INITIAL WORKSPACE
============================================================ */

export const EMPTY_MOBILE = {
    activeSection: "explore",

    selectedDevice: "smartphone",

    smartphone: createDeviceState(),

    tablet: createDeviceState(),

    answers: {},

    questionIndex: 0,
};

/* ============================================================
   SAFE STATE HELPERS
============================================================ */

function safeObject(value) {
    return value &&
        typeof value === "object" &&
        !Array.isArray(value)
        ? value
        : {};
}

function safeArray(value) {
    return Array.isArray(value)
        ? value
        : [];
}

function normalizeDevice(value) {
    const defaults = createDeviceState();

    const data = safeObject(value);

    return {
        ...defaults,
        ...data,

        inspectedParts: [
            ...new Set(
                safeArray(data.inspectedParts)
                    .filter(
                        (item) =>
                            typeof item === "string"
                    )
            ),
        ],

        calculator: {
            ...defaults.calculator,
            ...safeObject(data.calculator),

            history: safeArray(
                data.calculator?.history
            ),
        },

        notes: {
            ...defaults.notes,
            ...safeObject(data.notes),

            draft:
                typeof data.notes?.draft === "string"
                    ? data.notes.draft
                    : "",

            saved:
                typeof data.notes?.saved === "string"
                    ? data.notes.saved
                    : "",
        },

        photos: safeArray(data.photos),

        activities: {
            ...defaults.activities,
            ...safeObject(data.activities),
        },

        battery: Number.isFinite(data.battery)
            ? Math.max(
                0,
                Math.min(100, data.battery)
            )
            : 80,

        brightness: Number.isFinite(data.brightness)
            ? Math.max(
                10,
                Math.min(100, data.brightness)
            )
            : 70,

        orientation:
            data.orientation === "landscape"
                ? "landscape"
                : "portrait",
    };
}

function normalizeState(value) {
    const data = safeObject(value);

    return {
        ...EMPTY_MOBILE,
        ...data,

        activeSection: [
            "explore",
            "practice",
            "assessment",
        ].includes(data.activeSection)
            ? data.activeSection
            : "explore",

        selectedDevice:
            data.selectedDevice === "tablet"
                ? "tablet"
                : "smartphone",

        smartphone: normalizeDevice(
            data.smartphone
        ),

        tablet: normalizeDevice(
            data.tablet
        ),

        answers: safeObject(data.answers),

        questionIndex:
            Number.isInteger(data.questionIndex)
                ? Math.max(
                    0,
                    Math.min(
                        QUESTIONS.length - 1,
                        data.questionIndex
                    )
                )
                : 0,
    };
}

/* ============================================================
   PRACTICAL COMPLETION REQUIREMENTS
============================================================ */

function getPracticalTasks(state) {
    const mobile = normalizeState(state);

    const phone = mobile.smartphone;

    const tablet = mobile.tablet;

    return [
        {
            id: "phone_inspection",
            title: "Inspect all smartphone components",
            done: DEVICES.smartphone.components.every(
                (part) =>
                    phone.inspectedParts.includes(
                        part.id
                    )
            ),
        },
        {
            id: "tablet_inspection",
            title: "Inspect all tablet components",
            done: DEVICES.tablet.components.every(
                (part) =>
                    tablet.inspectedParts.includes(
                        part.id
                    )
            ),
        },
        {
            id: "unlock_devices",
            title: "Power on and unlock both devices",
            done:
                phone.activities.unlocked === true &&
                tablet.activities.unlocked === true,
        },
        {
            id: "calculator",
            title: "Calculate 25 + 15 on the smartphone",
            done:
                phone.activities.calculated === true &&
                phone.calculator.history.some(
                    (item) =>
                        item?.expression === "25+15" &&
                        item?.result === 40
                ),
        },
        {
            id: "notes",
            title: "Save a note on the smartphone",
            done:
                phone.activities.noteSaved === true &&
                phone.notes.saved.trim().length >= 5,
        },
        {
            id: "camera",
            title: "Capture and view a photograph",
            done:
                phone.activities.photoCaptured === true &&
                phone.activities.galleryViewed === true &&
                phone.photos.length > 0,
        },
        {
            id: "wifi",
            title: "Enable Wi-Fi and open the browser",
            done:
                phone.activities.wifiEnabled === true &&
                phone.activities.browserOpened === true,
        },
        {
            id: "airplane",
            title: "Test airplane mode",
            done:
                phone.activities.airplaneTested === true,
        },
        {
            id: "brightness",
            title: "Adjust screen brightness",
            done:
                phone.activities.brightnessAdjusted === true,
        },
        {
            id: "tablet_orientation",
            title: "Rotate the tablet screen",
            done:
                tablet.activities.orientationChanged === true,
        },
        {
            id: "charging",
            title: "Connect and disconnect a charger",
            done:
                phone.activities.chargingTested === true,
        },
    ];
}

/* ============================================================
   SHARED CONTROLLER READINESS CONTRACT
============================================================ */

export function mobileReady(state) {
    const mobile = normalizeState(state);

    const practicalComplete =
        getPracticalTasks(mobile).every(
            (task) => task.done
        );

    const assessmentComplete =
        QUESTIONS.every((question) =>
            question.options.some(
                (option) =>
                    option.id ===
                    mobile.answers[question.id]
            )
        );

    return (
        practicalComplete &&
        assessmentComplete
    );
}

/* ============================================================
   SAFE CALCULATOR
   No eval() or executable user expressions.
============================================================ */

function calculateExpression(expression) {
    const match = String(expression)
        .replace(/\s/g, "")
        .match(
            /^(-?\d+(?:\.\d+)?)([+\-*/])(-?\d+(?:\.\d+)?)$/
        );

    if (!match) {
        return null;
    }

    const first = Number(match[1]);

    const operator = match[2];

    const second = Number(match[3]);

    if (
        !Number.isFinite(first) ||
        !Number.isFinite(second) ||
        Math.abs(first) > 1e9 ||
        Math.abs(second) > 1e9
    ) {
        return null;
    }

    let result;

    switch (operator) {
        case "+":
            result = first + second;
            break;

        case "-":
            result = first - second;
            break;

        case "*":
            result = first * second;
            break;

        case "/":
            if (second === 0) {
                return null;
            }

            result = first / second;
            break;

        default:
            return null;
    }

    return Number.isFinite(result)
        ? Number(result.toFixed(8))
        : null;
}

/* ============================================================
   REUSABLE BUTTON
============================================================ */

function ActionButton({
    children,
    onClick,
    disabled = false,
    active = false,
    className = "",
}) {
    return (
        <button
            type="button"
            disabled={disabled}
            onClick={onClick}
            className={`
                inline-flex min-h-10 items-center
                justify-center gap-2 rounded-xl
                border px-3 py-2 text-sm font-medium
                transition-colors
                disabled:cursor-not-allowed
                disabled:opacity-40

                ${active
                    ? "border-sky-500 bg-sky-500/15 text-sky-300"
                    : "border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700"
                }

                ${className}
            `}
        >
            {children}
        </button>
    );
}

/* ============================================================
   VIRTUAL CAMERA SCENE

   Entirely simulated.
   Does not access the student's real camera.
============================================================ */

function CameraScene() {
    return (
        <svg
            viewBox="0 0 320 210"
            className="block w-full rounded-xl"
            role="img"
            aria-label="Virtual landscape with mountains, trees and a lake"
        >
            <defs>
                <linearGradient
                    id="mobileSky"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                >
                    <stop
                        offset="0%"
                        stopColor="#38bdf8"
                    />
                    <stop
                        offset="100%"
                        stopColor="#e0f2fe"
                    />
                </linearGradient>
            </defs>

            <rect
                width="320"
                height="210"
                fill="url(#mobileSky)"
            />

            <circle
                cx="260"
                cy="42"
                r="24"
                fill="#fde047"
            />

            <path
                d="M0 150 L85 50 L170 150 Z"
                fill="#64748b"
            />

            <path
                d="M55 85 L85 50 L116 87 L88 75 Z"
                fill="#f8fafc"
            />

            <path
                d="M105 150 L215 65 L320 150 Z"
                fill="#475569"
            />

            <rect
                y="145"
                width="320"
                height="65"
                fill="#0ea5e9"
            />

            <path
                d="M0 160 Q70 125 135 175 L0 210 Z"
                fill="#15803d"
            />

            <path
                d="M230 175 Q270 145 320 160 V210 H230 Z"
                fill="#166534"
            />

            {[22, 48, 282, 304].map(
                (x, index) => (
                    <g key={x}>
                        <rect
                            x={x - 3}
                            y={150 + index * 2}
                            width="6"
                            height="25"
                            fill="#78350f"
                        />

                        <path
                            d={`M${x - 14} 155 L${x} 115 L${x + 14} 155 Z`}
                            fill="#14532d"
                        />
                    </g>
                )
            )}
        </svg>
    );
}

/* ============================================================
   CALCULATOR APPLICATION
============================================================ */

function CalculatorApp({
    device,
    update,
    disabled,
}) {
    const [message, setMessage] =
        useState("");

    const calculator = device.calculator;

    function pressKey(key) {
        if (disabled) return;

        setMessage("");

        if (key === "C") {
            update({
                calculator: {
                    ...calculator,
                    expression: "",
                    result: null,
                },
            });

            return;
        }

        if (key === "=") {
            const result =
                calculateExpression(
                    calculator.expression
                );

            if (result === null) {
                setMessage(
                    "Enter a valid calculation, such as 25 + 15."
                );

                return;
            }

            const expression =
                calculator.expression
                    .replace(/\s/g, "");

            const history = [
                ...calculator.history,
                {
                    expression,
                    result,
                },
            ].slice(-50);

            update({
                calculator: {
                    ...calculator,
                    result,
                    history,
                },

                activities: {
                    ...device.activities,

                    calculated:
                        device.activities.calculated ||
                        (
                            expression === "25+15" &&
                            result === 40
                        ),
                },
            });

            return;
        }

        const expression =
            calculator.result !== null
                ? String(key)
                : String(
                    calculator.expression || ""
                ) + key;

        if (expression.length > 40) {
            return;
        }

        update({
            calculator: {
                ...calculator,
                expression,
                result: null,
            },
        });
    }

    return (
        <div className="space-y-3">
            <div className="rounded-xl bg-slate-900 p-4 text-right">
                <div className="min-h-5 break-all text-xs text-slate-400">
                    {calculator.expression ||
                        "Enter calculation"}
                </div>

                <div className="break-all text-3xl font-semibold text-white">
                    {calculator.result ??
                        calculator.expression ??
                        "0"}
                </div>
            </div>

            <div className="grid grid-cols-4 gap-2">
                {[
                    "7", "8", "9", "/",
                    "4", "5", "6", "*",
                    "1", "2", "3", "-",
                    "C", "0", "=", "+",
                ].map((key) => (
                    <ActionButton
                        key={key}
                        disabled={disabled}
                        active={key === "="}
                        onClick={() =>
                            pressKey(key)
                        }
                    >
                        {key === "*"
                            ? "×"
                            : key === "/"
                                ? "÷"
                                : key}
                    </ActionButton>
                ))}
            </div>

            {message && (
                <p
                    role="alert"
                    className="text-xs text-amber-300"
                >
                    {message}
                </p>
            )}

            <div className="rounded-xl border border-sky-500/20 bg-sky-500/10 p-3 text-xs text-sky-200">
                Practical task: Calculate 25 + 15.
            </div>
        </div>
    );
}

/* ============================================================
   NOTES APPLICATION
============================================================ */

function NotesApp({
    device,
    update,
    disabled,
}) {
    const notes = device.notes;

    function saveNote() {
        if (
            disabled ||
            notes.draft.trim().length < 5
        ) {
            return;
        }

        update({
            notes: {
                ...notes,
                saved: notes.draft.trim(),
            },

            activities: {
                ...device.activities,
                noteSaved: true,
            },
        });
    }

    return (
        <div className="space-y-3">
            <p className="text-xs leading-relaxed text-slate-400">
                Write a short note about how
                smartphones are used in everyday life.
            </p>

            <textarea
                disabled={disabled}
                maxLength={500}
                value={notes.draft}
                onChange={(event) =>
                    update({
                        notes: {
                            ...notes,
                            draft: event.target.value,
                        },
                    })
                }
                placeholder="A smartphone can..."
                className="
                    min-h-32 w-full resize-y
                    rounded-xl border border-slate-700
                    bg-slate-900 p-3 text-sm
                    text-white outline-none
                    focus:border-sky-500
                "
            />

            <ActionButton
                active
                className="w-full"
                disabled={
                    disabled ||
                    notes.draft.trim().length < 5
                }
                onClick={saveNote}
            >
                Save note
            </ActionButton>

            {notes.saved && (
                <div className="rounded-xl bg-amber-500/10 p-3">
                    <div className="mb-2 flex items-center gap-2 text-xs text-amber-300">
                        <CheckCircle2 size={14} />
                        Saved note
                    </div>

                    <p className="break-words text-sm text-slate-200">
                        {notes.saved}
                    </p>
                </div>
            )}
        </div>
    );
}

/* ============================================================
   CAMERA APPLICATION
============================================================ */

function CameraApp({
    device,
    update,
    disabled,
}) {
    function capturePhoto() {
        if (disabled) return;

        if (device.photos.length >= 20) {
            return;
        }

        const photo = {
            id: `photo-${Date.now()}`,
            scene: "mountain_lake",
            capturedAt:
                new Date().toISOString(),
        };

        update({
            photos: [
                ...device.photos,
                photo,
            ],

            activities: {
                ...device.activities,
                photoCaptured: true,
            },
        });
    }

    return (
        <div className="space-y-3">
            <div className="relative overflow-hidden rounded-xl">
                <CameraScene />

                <div className="absolute left-3 top-3 rounded-full bg-black/60 px-2 py-1 text-[10px] text-white">
                    VIRTUAL CAMERA
                </div>

                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="h-14 w-14 rounded-lg border-2 border-white/70" />
                </div>
            </div>

            <div className="flex justify-center">
                <button
                    type="button"
                    disabled={
                        disabled ||
                        device.photos.length >= 20
                    }
                    onClick={capturePhoto}
                    aria-label="Capture simulated photograph"
                    className="
                        flex h-16 w-16 items-center
                        justify-center rounded-full
                        border-4 border-slate-500
                        bg-white text-slate-900
                        transition hover:scale-105
                        disabled:opacity-40
                    "
                >
                    <Camera size={26} />
                </button>
            </div>

            <p className="text-center text-xs text-slate-400">
                {device.photos.length} simulated
                photographs captured
            </p>
        </div>
    );
}

/* ============================================================
   GALLERY APPLICATION
============================================================ */

function GalleryApp({
    device,
}) {
    const [selectedPhoto, setSelectedPhoto] =
        useState(null);

    const selected = device.photos.find(
        (photo) =>
            photo?.id === selectedPhoto
    );

    if (selected) {
        return (
            <div className="space-y-3">
                <ActionButton
                    onClick={() =>
                        setSelectedPhoto(null)
                    }
                >
                    <ArrowLeft size={15} />
                    All photos
                </ActionButton>

                <CameraScene />

                <p className="text-xs text-slate-400">
                    Virtual photograph
                </p>
            </div>
        );
    }

    if (!device.photos.length) {
        return (
            <div className="flex min-h-40 flex-col items-center justify-center gap-3 text-center">
                <Images
                    size={38}
                    className="text-slate-600"
                />

                <p className="text-sm text-slate-400">
                    Your gallery is empty.
                    Capture a photograph first.
                </p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-2 gap-2">
            {device.photos.map((photo, index) => (
                <button
                    type="button"
                    key={photo?.id || index}
                    onClick={() =>
                        setSelectedPhoto(photo.id)
                    }
                    className="overflow-hidden rounded-xl border border-slate-700"
                >
                    <CameraScene />

                    <div className="bg-slate-900 p-2 text-xs text-slate-400">
                        Photo {index + 1}
                    </div>
                </button>
            ))}
        </div>
    );
}

/* ============================================================
   SETTINGS APPLICATION
============================================================ */

function SettingsApp({
    device,
    update,
    disabled,
}) {
    function toggleWifi() {
        if (
            disabled ||
            device.airplaneMode
        ) {
            return;
        }

        const enabled = !device.wifi;

        update({
            wifi: enabled,

            activities: {
                ...device.activities,

                wifiEnabled:
                    device.activities.wifiEnabled ||
                    enabled,
            },
        });
    }

    function toggleAirplaneMode() {
        if (disabled) return;

        const enabled =
            !device.airplaneMode;

        update({
            airplaneMode: enabled,

            wifi: enabled
                ? false
                : device.wifi,

            activities: {
                ...device.activities,

                airplaneTested:
                    device.activities.airplaneTested ||
                    enabled,
            },
        });
    }

    function changeBrightness(value) {
        if (disabled) return;

        update({
            brightness: value,

            activities: {
                ...device.activities,

                brightnessAdjusted:
                    device.activities.brightnessAdjusted ||
                    value !== 70,
            },
        });
    }

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-900 p-3">
                <div className="flex items-center gap-2">
                    <Wifi
                        size={18}
                        className="text-sky-400"
                    />

                    <div>
                        <p className="text-sm text-white">
                            Wi-Fi
                        </p>

                        <p className="text-[10px] text-slate-400">
                            {device.wifi
                                ? "AB Lab Network"
                                : "Disconnected"}
                        </p>
                    </div>
                </div>

                <ActionButton
                    active={device.wifi}
                    disabled={
                        disabled ||
                        device.airplaneMode
                    }
                    onClick={toggleWifi}
                >
                    {device.wifi
                        ? "On"
                        : "Off"}
                </ActionButton>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-900 p-3">
                <div className="flex items-center gap-2">
                    <Plane
                        size={18}
                        className="text-amber-400"
                    />

                    <span className="text-sm text-white">
                        Airplane mode
                    </span>
                </div>

                <ActionButton
                    active={device.airplaneMode}
                    disabled={disabled}
                    onClick={toggleAirplaneMode}
                >
                    {device.airplaneMode
                        ? "On"
                        : "Off"}
                </ActionButton>
            </div>

            {device.airplaneMode && (
                <div className="rounded-lg bg-amber-500/10 p-3 text-xs text-amber-200">
                    Airplane mode has disabled
                    wireless connectivity in this
                    simulation.
                </div>
            )}

            <div className="space-y-3 rounded-xl bg-slate-900 p-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-white">
                        <Sun
                            size={18}
                            className="text-yellow-400"
                        />
                        Brightness
                    </div>

                    <span className="text-xs text-slate-400">
                        {device.brightness}%
                    </span>
                </div>

                <input
                    aria-label="Screen brightness"
                    type="range"
                    min="10"
                    max="100"
                    step="10"
                    disabled={disabled}
                    value={device.brightness}
                    onChange={(event) =>
                        changeBrightness(
                            Number(event.target.value)
                        )
                    }
                    className="w-full accent-sky-500"
                />

                <div
                    className="h-10 rounded-lg border border-slate-700"
                    style={{
                        backgroundColor:
                            `rgba(255,255,255,${device.brightness / 100})`,
                    }}
                />
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-slate-900 p-3">
                <BatteryFull
                    size={20}
                    className="text-emerald-400"
                />

                <div>
                    <p className="text-sm text-white">
                        Battery
                    </p>

                    <p className="text-xs text-slate-400">
                        {device.battery}% available
                        {device.charging
                            ? " · Charging"
                            : ""}
                    </p>
                </div>
            </div>
        </div>
    );
}

/* ============================================================
   VIRTUAL BROWSER

   Simulates a network connection.
   No external website is loaded.
============================================================ */

function BrowserApp({
    device,
    update,
    disabled,
}) {
    function openLearningPage() {
        if (
            disabled ||
            !device.wifi ||
            device.airplaneMode
        ) {
            return;
        }

        update({
            activities: {
                ...device.activities,
                browserOpened: true,
            },
        });
    }

    if (
        !device.wifi ||
        device.airplaneMode
    ) {
        return (
            <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center">
                <WifiOff
                    size={38}
                    className="text-slate-500"
                />

                <h4 className="font-semibold text-white">
                    No connection
                </h4>

                <p className="text-xs leading-relaxed text-slate-400">
                    Open Settings and enable Wi-Fi
                    to connect to the virtual
                    laboratory network.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-3">
            <div className="rounded-lg border border-slate-700 bg-slate-900 p-2 text-xs text-slate-400">
                academy.local
            </div>

            <div className="rounded-xl bg-sky-600 p-4 text-white">
                <BookOpen size={28} />

                <h3 className="mt-3 font-bold">
                    AB Tech Bridge Academy
                </h3>

                <p className="mt-2 text-xs text-sky-100">
                    Virtual learning website
                </p>
            </div>

            <ActionButton
                active
                className="w-full"
                disabled={disabled}
                onClick={openLearningPage}
            >
                Open learning page
            </ActionButton>

            {device.activities.browserOpened && (
                <div className="rounded-xl bg-emerald-500/10 p-3 text-xs leading-relaxed text-emerald-200">
                    Connected successfully.
                    Mobile devices can access
                    educational resources through
                    a network connection.
                </div>
            )}
        </div>
    );
}

/* ============================================================
   DEVICE HOME SCREEN
============================================================ */

function HomeScreen({
    device,
    deviceName,
    openApp,
    disabled,
}) {
    return (
        <div className="space-y-5">
            <div className="rounded-2xl border border-sky-400/20 bg-gradient-to-br from-blue-900 to-slate-900 p-4">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-sky-300">
                    AB Mobile OS
                </p>

                <h3 className="mt-2 text-xl font-bold text-white">
                    {deviceName}
                </h3>

                <p className="mt-1 text-xs text-sky-200">
                    Select an application
                    to begin your practical.
                </p>
            </div>

            <div className="grid grid-cols-3 gap-4">
                {APPLICATIONS.map((app) => {
                    const Icon = app.icon;

                    return (
                        <button
                            type="button"
                            key={app.id}
                            disabled={disabled}
                            onClick={() =>
                                openApp(app.id)
                            }
                            className="
                                flex min-w-0 flex-col
                                items-center gap-2
                                rounded-xl p-1
                                transition hover:bg-white/5
                                disabled:opacity-50
                            "
                        >
                            <div
                                className={`
                                    flex h-12 w-12
                                    items-center
                                    justify-center
                                    rounded-2xl
                                    shadow-lg
                                    ${app.color}
                                `}
                            >
                                <Icon
                                    size={25}
                                    className="text-white"
                                />
                            </div>

                            <span className="text-center text-[11px] text-slate-200">
                                {app.name}
                            </span>
                        </button>
                    );
                })}
            </div>

            <div className="flex items-center justify-center gap-2 text-xs text-slate-400">
                {device.wifi ? (
                    <Wifi size={13} />
                ) : (
                    <WifiOff size={13} />
                )}

                {device.wifi
                    ? "Connected"
                    : "Offline"}
            </div>
        </div>
    );
}

/* ============================================================
   COMPLETE VIRTUAL DEVICE
============================================================ */

function VirtualDevice({
    deviceId,
    device,
    update,
    disabled,
}) {
    const definition = DEVICES[deviceId];

    const landscape =
        deviceId === "tablet" &&
        device.orientation === "landscape";

    function togglePower() {
        if (disabled) return;

        update({
            poweredOn: !device.poweredOn,
            locked: true,
            activeApp: "home",
        });
    }

    function unlock() {
        if (
            disabled ||
            !device.poweredOn
        ) {
            return;
        }

        update({
            locked: false,

            activities: {
                ...device.activities,
                unlocked: true,
            },
        });
    }

    function openApp(appId) {
        if (
            disabled ||
            !device.poweredOn ||
            device.locked
        ) {
            return;
        }

        update({
            activeApp: appId,

            activities: {
                ...device.activities,

                galleryViewed:
                    device.activities.galleryViewed ||
                    (
                        appId === "gallery" &&
                        device.photos.length > 0
                    ),
            },
        });
    }

    function toggleCharging() {
        if (disabled) return;

        update({
            charging: !device.charging,

            activities: {
                ...device.activities,

                chargingTested:
                    device.activities.chargingTested ||
                    device.charging,
            },
        });
    }

    function rotateDevice() {
        if (
            disabled ||
            deviceId !== "tablet" ||
            !device.poweredOn ||
            device.locked
        ) {
            return;
        }

        update({
            orientation:
                device.orientation === "portrait"
                    ? "landscape"
                    : "portrait",

            activities: {
                ...device.activities,
                orientationChanged: true,
            },
        });
    }

    const applicationProps = {
        device,
        update,
        disabled,
    };

    function renderApplication() {
        switch (device.activeApp) {
            case "calculator":
                return (
                    <CalculatorApp
                        {...applicationProps}
                    />
                );

            case "notes":
                return (
                    <NotesApp
                        {...applicationProps}
                    />
                );

            case "camera":
                return (
                    <CameraApp
                        {...applicationProps}
                    />
                );

            case "gallery":
                return (
                    <GalleryApp
                        {...applicationProps}
                    />
                );

            case "settings":
                return (
                    <SettingsApp
                        {...applicationProps}
                    />
                );

            case "browser":
                return (
                    <BrowserApp
                        {...applicationProps}
                    />
                );

            default:
                return (
                    <HomeScreen
                        device={device}
                        deviceName={
                            definition.name
                        }
                        openApp={openApp}
                        disabled={disabled}
                    />
                );
        }
    }

    const activeApp = APPLICATIONS.find(
        (app) =>
            app.id === device.activeApp
    );

    return (
        <div className="flex min-w-0 flex-col items-center gap-4">
            <div
                className={`
                    relative w-full rounded-[2rem]
                    border-2 border-slate-600
                    bg-slate-800 p-2
                    shadow-2xl shadow-black/40
                    transition-all duration-300

                    ${landscape
                        ? "max-w-[650px]"
                        : deviceId === "tablet"
                            ? "max-w-[390px]"
                            : "max-w-[310px]"
                    }
                `}
            >
                {/* Front camera */}

                <div className="absolute left-1/2 top-3 z-20 h-2 w-12 -translate-x-1/2 rounded-full bg-black" />

                {/* Device display */}

                <div
                    className={`
                        relative flex min-w-0
                        flex-col overflow-hidden
                        rounded-[1.5rem]
                        bg-slate-950

                        ${landscape
                            ? "min-h-[340px]"
                            : "min-h-[500px]"
                        }
                    `}
                >
                    {!device.poweredOn ? (
                        <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
                            <Power
                                size={44}
                                className="text-slate-700"
                            />

                            <p className="text-sm text-slate-500">
                                Device powered off
                            </p>

                            <ActionButton
                                active
                                disabled={disabled}
                                onClick={togglePower}
                            >
                                Power on
                            </ActionButton>
                        </div>
                    ) : (
                        <>
                            {/* Status bar */}

                            <div className="flex items-center justify-between gap-2 px-4 pb-2 pt-6 text-[10px] text-slate-300">
                                <span>
                                    AB Mobile
                                </span>

                                <div className="flex items-center gap-1.5">
                                    {device.airplaneMode && (
                                        <Plane size={12} />
                                    )}

                                    {device.wifi && (
                                        <Wifi size={12} />
                                    )}

                                    {device.charging ? (
                                        <BatteryCharging
                                            size={17}
                                            className="text-emerald-400"
                                        />
                                    ) : (
                                        <BatteryFull
                                            size={17}
                                        />
                                    )}

                                    {device.battery}%
                                </div>
                            </div>

                            {device.locked ? (
                                <div className="flex flex-1 flex-col items-center justify-center gap-5 bg-gradient-to-b from-slate-950 via-blue-950 to-slate-950 p-5 text-center">
                                    <Lock
                                        size={34}
                                        className="text-sky-300"
                                    />

                                    <div>
                                        <h3 className="text-3xl font-light text-white">
                                            Welcome
                                        </h3>

                                        <p className="mt-2 text-xs text-sky-200">
                                            {definition.name}
                                        </p>
                                    </div>

                                    <ActionButton
                                        active
                                        disabled={disabled}
                                        onClick={unlock}
                                    >
                                        <Unlock size={15} />
                                        Unlock device
                                    </ActionButton>
                                </div>
                            ) : (
                                <>
                                    {activeApp && (
                                        <div className="flex items-center gap-2 border-b border-slate-800 px-3 py-2">
                                            <button
                                                type="button"
                                                disabled={disabled}
                                                onClick={() =>
                                                    openApp("home")
                                                }
                                                aria-label="Return to home screen"
                                                className="rounded-lg p-2 text-slate-300 hover:bg-slate-800"
                                            >
                                                <ArrowLeft
                                                    size={17}
                                                />
                                            </button>

                                            <span className="text-sm font-semibold text-white">
                                                {activeApp.name}
                                            </span>
                                        </div>
                                    )}

                                    <div className="min-h-0 flex-1 p-3">
                                        {renderApplication()}
                                    </div>

                                    {/* Navigation bar */}

                                    <div className="flex items-center justify-center gap-8 border-t border-slate-800 p-3">
                                        <button
                                            type="button"
                                            disabled={disabled}
                                            aria-label="Home"
                                            onClick={() =>
                                                openApp("home")
                                            }
                                            className="text-slate-400 hover:text-white"
                                        >
                                            <Home size={19} />
                                        </button>

                                        <button
                                            type="button"
                                            disabled={disabled}
                                            aria-label="Lock screen"
                                            onClick={() =>
                                                update({
                                                    locked: true,
                                                })
                                            }
                                            className="text-slate-400 hover:text-white"
                                        >
                                            <Lock size={17} />
                                        </button>
                                    </div>
                                </>
                            )}

                            {/* Visual brightness effect */}

                            <div
                                className="pointer-events-none absolute inset-0 z-10 bg-black"
                                style={{
                                    opacity:
                                        (100 -
                                            device.brightness) /
                                        180,
                                }}
                            />
                        </>
                    )}
                </div>
            </div>

            {/* Physical device controls */}

            <div className="flex flex-wrap justify-center gap-2">
                <ActionButton
                    disabled={disabled}
                    onClick={togglePower}
                    active={device.poweredOn}
                >
                    <Power size={16} />

                    {device.poweredOn
                        ? "Power off"
                        : "Power on"}
                </ActionButton>

                <ActionButton
                    disabled={disabled}
                    active={device.charging}
                    onClick={toggleCharging}
                >
                    <Plug size={16} />

                    {device.charging
                        ? "Disconnect charger"
                        : "Connect charger"}
                </ActionButton>

                {deviceId === "tablet" && (
                    <ActionButton
                        disabled={
                            disabled ||
                            !device.poweredOn ||
                            device.locked
                        }
                        onClick={rotateDevice}
                    >
                        <RotateCw size={16} />
                        Rotate screen
                    </ActionButton>
                )}
            </div>

            <p className="max-w-sm text-center text-xs leading-relaxed text-slate-400">
                {device.charging
                    ? "The charger is connected. The device can receive electrical power."
                    : "The charger is disconnected. The device uses its internal rechargeable battery."}
            </p>
        </div>
    );
}

/* ============================================================
   COMPONENT INSPECTION
============================================================ */

/* ============================================================
   ENHANCED COMPONENT INSPECTION

   Real 3D smartphone and tablet exploration.

   Existing assessment identifiers are preserved:

   - touchscreen
   - camera
   - speaker
   - charging_port
   - power_button
============================================================ */

const MOBILE_COMPONENT_INFORMATION = {
    touchscreen: {
        icon: Monitor,

        location:
            "Front of the device",

        view: "front",

        title:
            "Touchscreen display",

        description:
            "The touchscreen combines an output device and an input device. It displays text, pictures and applications while also detecting your finger movements.",

        fact:
            "When you tap, swipe or pinch the screen, the touchscreen sends input to the device's processor. The display then shows the result.",

        example:
            "Opening an application, typing a message, scrolling through a webpage or zooming into a photograph.",
    },

    camera: {
        icon: Camera,

        location:
            "Front and rear of the device",

        view: "back",

        title:
            "Front and rear cameras",

        description:
            "A camera is an input device that captures light and converts it into digital images or video. Mobile devices often have a front-facing camera and one or more rear cameras.",

        fact:
            "The rear camera is commonly used to photograph objects and record videos. The front camera is commonly used for selfies and video calls.",

        example:
            "Taking a photograph of classroom work, scanning a document or participating in a video lesson.",
    },

    speaker: {
        icon: Volume2,

        location:
            "Bottom edge of the device",

        view: "bottom",

        title:
            "Built-in speaker",

        description:
            "The speaker is an output device that converts electrical audio signals into sound. The small openings on the device allow sound to travel from the internal speaker to the surrounding air.",

        fact:
            "The visible grille protects the internal speaker. The actual speaker is located inside the device.",

        example:
            "Listening to music, hearing notifications, watching educational videos or receiving audio during a call.",
    },

    charging_port: {
        icon: Plug,

        location:
            "Bottom edge of the device",

        view: "bottom",

        title:
            "USB-C charging port",

        description:
            "The charging port connects the mobile device to an external power source. In this model, the device uses a USB-C connector to recharge its internal battery.",

        fact:
            "Many USB-C ports can also transfer data between a mobile device and another computer. Supported features depend on the particular device.",

        example:
            "Connecting a charger, transferring photographs to a computer or connecting compatible USB accessories.",
    },

    power_button: {
        icon: Power,

        location:
            "Right side of the device",

        view: "right",

        title:
            "Physical power button",

        description:
            "The power button is a physical input control. It allows the user to wake the device, lock the screen and access power controls.",

        fact:
            "A short press usually wakes or locks the screen. Holding the button may open power options, depending on the device.",

        example:
            "Turning on the device, locking the screen before putting it in a pocket or restarting the operating system.",
    },
};


/* ============================================================
   COMPONENT EXPLORER
============================================================ */

function ComponentExplorer({
    deviceId,
    device,
    update,
    disabled,
}) {
    const definition =
        DEVICES[deviceId];

    const [
        selectedPart,
        setSelectedPart,
    ] = useState(null);

    const [
        focusRequest,
        setFocusRequest,
    ] = useState(null);

    const inspectedRef =
        useRef(
            Array.isArray(
                device.inspectedParts
            )
                ? device.inspectedParts
                : []
        );

    /*
       Keep the latest inspection progress
       available during rapid interactions.
    */

    useEffect(() => {
        inspectedRef.current =
            Array.isArray(
                device.inspectedParts
            )
                ? device.inspectedParts
                : [];
    }, [
        device.inspectedParts,
    ]);

    /*
       Reset local selection when switching
       between smartphone and tablet.

       Saved inspection progress is NOT reset.
    */

    useEffect(() => {
        setSelectedPart(null);

        setFocusRequest(null);
    }, [deviceId]);

    const inspectedParts =
        Array.isArray(
            device.inspectedParts
        )
            ? device.inspectedParts
            : [];

    const selectedDefinition =
        definition.components.find(
            (component) =>
                component.id ===
                selectedPart
        );

    const selectedInformation =
        selectedPart
            ? MOBILE_COMPONENT_INFORMATION[
            selectedPart
            ]
            : null;

    const inspectedCount =
        definition.components.filter(
            (component) =>
                inspectedParts.includes(
                    component.id
                )
        ).length;

    const totalComponents =
        definition.components.length;

    const progress =
        totalComponents > 0
            ? Math.round(
                inspectedCount /
                totalComponents *
                100
            )
            : 0;

    const completed =
        inspectedCount ===
        totalComponents;

    /* ========================================================
       FOCUS A PHYSICAL COMPONENT

       This is a local camera operation.

       It does not modify the device's saved
       power, battery or application state.
    ======================================================== */

    function focusComponent(
        partId,
        requestedView
    ) {
        const information =
            MOBILE_COMPONENT_INFORMATION[
            partId
            ];

        if (!information) {
            return;
        }

        setFocusRequest({
            partId,

            view:
                requestedView ||
                information.view,
        });
    }

    /* ========================================================
       INSPECT COMPONENT

       Can be called by:
       - Actual 3D hardware mesh
       - Component information list
       - Front/rear camera shortcuts
    ======================================================== */

    function inspect(
        partId,
        options = {}
    ) {
        const validPart =
            definition.components.some(
                (component) =>
                    component.id ===
                    partId
            );

        if (!validPart) {
            return;
        }

        /*
           Allow inspection even when reviewing
           a completed laboratory attempt.
        */

        setSelectedPart(partId);

        /*
           Direct clicks on the 3D model
           preserve the current viewing angle.

           List selection automatically
           rotates and zooms to the part.
        */

        if (options.focus === true) {
            focusComponent(
                partId,
                options.view
            );
        }

        /*
           Review mode must not change the
           saved workspace.
        */

        if (
            disabled ||
            typeof update !==
            "function"
        ) {
            return;
        }

        const previous =
            inspectedRef.current;

        if (
            previous.includes(
                partId
            )
        ) {
            return;
        }

        const nextInspectedParts = [
            ...new Set([
                ...previous,
                partId,
            ]),
        ];

        inspectedRef.current =
            nextInspectedParts;

        /*
           Preserve the existing MobileDeviceLab
           update contract.

           The parent engine merges this patch
           into the selected device state.
        */

        try {
            const accepted =
                update({
                    inspectedParts:
                        nextInspectedParts,
                });

            if (accepted === false) {
                inspectedRef.current =
                    previous;
            }
        } catch (error) {
            inspectedRef.current =
                previous;

            console.error(
                "[ComponentExplorer] Unable to save inspection",
                error
            );
        }
    }

    const SelectedIcon =
        selectedInformation?.icon ||
        Smartphone;

    /* ========================================================
       RENDER
    ======================================================== */

    return (
        <div className="md-explorer-wrapper">
            <div className="md-explorer">

                {/* ============================================
                    REAL 3D HARDWARE VIEWER
                ============================================ */}

                <div className="min-w-0">
                    <MobileDevice3D
                        key={deviceId}

                        deviceId={
                            deviceId
                        }

                        selectedPart={
                            selectedPart
                        }

                        focusRequest={
                            focusRequest
                        }

                        onSelectPart={(
                            partId,
                            options = {}
                        ) =>
                            inspect(
                                partId,
                                options
                            )
                        }
                    />
                </div>

                {/* ============================================
                    COMPONENT INSPECTION PANEL
                ============================================ */}

                <aside className="md-explorer-details">

                    <section className="md-inspection-panel">

                        <div>
                            <h3>
                                Explore the{" "}
                                {definition.name}
                            </h3>

                            <p>
                                {
                                    definition.description
                                }
                            </p>
                        </div>

                        {/* Inspection progress */}

                        <div className="md-inspection-progress">

                            <div className="md-inspection-progress-label">
                                <span>
                                    Components inspected
                                </span>

                                <strong>
                                    {inspectedCount}/
                                    {totalComponents}
                                </strong>
                            </div>

                            <div
                                className="md-inspection-progress-track"
                                role="progressbar"
                                aria-label="Component inspection progress"
                                aria-valuemin={0}
                                aria-valuemax={100}
                                aria-valuenow={
                                    progress
                                }
                            >
                                <div
                                    className="md-inspection-progress-fill"
                                    style={{
                                        width:
                                            `${progress}%`,
                                    }}
                                />
                            </div>
                        </div>

                        {/* Component selection list */}

                        <div className="md-component-list">
                            {definition.components.map(
                                (component) => {
                                    const information =
                                        MOBILE_COMPONENT_INFORMATION[
                                        component.id
                                        ];

                                    const Icon =
                                        information?.icon ||
                                        Smartphone;

                                    const active =
                                        selectedPart ===
                                        component.id;

                                    const inspected =
                                        inspectedParts.includes(
                                            component.id
                                        );

                                    return (
                                        <button
                                            key={
                                                component.id
                                            }

                                            type="button"

                                            aria-pressed={
                                                active
                                            }

                                            className={`
                                                md-component-button

                                                ${active
                                                    ? "md-component-button--active"
                                                    : ""
                                                }
                                            `}

                                            onClick={() =>
                                                inspect(
                                                    component.id,
                                                    {
                                                        focus: true,
                                                    }
                                                )
                                            }
                                        >
                                            <span className="md-component-icon">
                                                <Icon
                                                    size={20}
                                                />
                                            </span>

                                            <span className="md-component-button-content">
                                                <strong>
                                                    {
                                                        component.name
                                                    }
                                                </strong>

                                                <small>
                                                    {
                                                        information?.location
                                                    }
                                                </small>
                                            </span>

                                            {inspected ? (
                                                <CheckCircle2
                                                    size={18}
                                                    className="md-component-complete"
                                                />
                                            ) : (
                                                <CircleHelp
                                                    size={18}
                                                    className="md-component-pending"
                                                />
                                            )}
                                        </button>
                                    );
                                }
                            )}
                        </div>
                    </section>

                    {/* ========================================
                        SELECTED HARDWARE INFORMATION
                    ======================================== */}

                    {selectedDefinition &&
                        selectedInformation && (
                            <section
                                className="md-part-details"
                                aria-live="polite"
                            >
                                <div className="md-part-details-header">
                                    <SelectedIcon
                                        size={26}
                                    />

                                    <h4>
                                        {
                                            selectedInformation.title
                                        }
                                    </h4>
                                </div>

                                <p>
                                    {
                                        selectedInformation.description
                                    }
                                </p>

                                <div className="md-part-fact">
                                    <strong>
                                        Where is it located?
                                    </strong>

                                    <p>
                                        {
                                            selectedInformation.location
                                        }
                                    </p>
                                </div>

                                <div className="md-part-fact">
                                    <strong>
                                        How does it work?
                                    </strong>

                                    <p>
                                        {
                                            selectedInformation.fact
                                        }
                                    </p>
                                </div>

                                <div className="md-part-fact">
                                    <strong>
                                        Everyday example
                                    </strong>

                                    <p>
                                        {
                                            selectedInformation.example
                                        }
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    className="md-part-focus-button"
                                    onClick={() =>
                                        focusComponent(
                                            selectedPart
                                        )
                                    }
                                >
                                    <Target
                                        size={17}
                                    />

                                    Focus on this component
                                </button>

                                {/* Additional camera views */}

                                {selectedPart ===
                                    "camera" && (
                                        <div className="grid grid-cols-2 gap-2">

                                            <button
                                                type="button"
                                                className="md-part-focus-button"
                                                onClick={() =>
                                                    focusComponent(
                                                        "camera",
                                                        "front"
                                                    )
                                                }
                                            >
                                                <Camera
                                                    size={15}
                                                />

                                                Front camera
                                            </button>

                                            <button
                                                type="button"
                                                className="md-part-focus-button"
                                                onClick={() =>
                                                    focusComponent(
                                                        "camera",
                                                        "back"
                                                    )
                                                }
                                            >
                                                <Camera
                                                    size={15}
                                                />

                                                Rear camera
                                            </button>

                                        </div>
                                    )}
                            </section>
                        )}

                    {/* ========================================
                        INITIAL INSTRUCTION
                    ======================================== */}

                    {!selectedPart && (
                        <section className="md-part-details">

                            <div className="md-part-details-header">
                                <Target
                                    size={24}
                                />

                                <h4>
                                    Begin your inspection
                                </h4>
                            </div>

                            <p>
                                Drag the 3D device to
                                rotate it. Select a
                                physical component or
                                choose one from the
                                component list.
                            </p>

                            <div className="md-part-fact">
                                <strong>
                                    Try the camera first
                                </strong>

                                <p>
                                    Select Camera to
                                    rotate the device
                                    automatically and
                                    examine its rear
                                    camera lenses.
                                </p>
                            </div>
                        </section>
                    )}

                    {/* ========================================
                        DEVICE COMPLETION
                    ======================================== */}

                    {completed && (
                        <div className="md-inspection-complete">
                            <CheckCircle2
                                size={25}
                            />

                            <div>
                                <strong>
                                    {definition.name}
                                    {" "}inspection complete
                                </strong>

                                <p>
                                    You have inspected
                                    all {totalComponents}
                                    {" "}required hardware
                                    components.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* ========================================
                        REVIEW MODE
                    ======================================== */}

                    {disabled && (
                        <div className="md-part-fact">
                            <strong>
                                Review mode
                            </strong>

                            <p>
                                You can rotate and
                                inspect the device,
                                but your completed
                                laboratory progress
                                will not be modified.
                            </p>
                        </div>
                    )}
                </aside>
            </div>
        </div>
    );
}


/* ============================================================
   PRACTICAL ASSESSMENT
============================================================ */

function Assessment({
    state,
    update,
    disabled,
}) {
    const [reviewIndex, setReviewIndex] =
        useState(state.questionIndex);

    const index = disabled
        ? reviewIndex
        : state.questionIndex;

    const question = QUESTIONS[index];

    function navigate(nextIndex) {
        const next = Math.max(
            0,
            Math.min(
                QUESTIONS.length - 1,
                nextIndex
            )
        );

        if (disabled) {
            setReviewIndex(next);
        } else {
            update({
                questionIndex: next,
            });
        }
    }

    function answer(optionId) {
        if (disabled) return;

        update({
            answers: {
                ...state.answers,
                [question.id]: optionId,
            },
        });
    }

    return (
        <div className="mx-auto max-w-2xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
                        Knowledge assessment
                    </p>

                    <h3 className="mt-1 text-xl font-bold text-white">
                        Question {index + 1} of{" "}
                        {QUESTIONS.length}
                    </h3>
                </div>

                <div className="flex flex-wrap gap-2">
                    {QUESTIONS.map((item, i) => (
                        <ActionButton
                            key={item.id}
                            active={index === i}
                            onClick={() =>
                                navigate(i)
                            }
                        >
                            {state.answers[item.id]
                                ? (
                                    <CheckCircle2
                                        size={14}
                                        className="text-emerald-400"
                                    />
                                )
                                : null}

                            {i + 1}
                        </ActionButton>
                    ))}
                </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                <h4 className="text-lg font-semibold leading-relaxed text-white">
                    {question.question}
                </h4>

                <div className="mt-5 space-y-3">
                    {question.options.map(
                        (option) => (
                            <button
                                type="button"
                                key={option.id}
                                disabled={disabled}
                                onClick={() =>
                                    answer(option.id)
                                }
                                className={`
                                    flex w-full items-center
                                    gap-3 rounded-xl border
                                    p-4 text-left text-sm
                                    transition-colors

                                    ${state.answers[
                                        question.id
                                    ] === option.id
                                        ? "border-sky-500 bg-sky-500/10 text-sky-200"
                                        : "border-slate-700 bg-slate-950 text-slate-300 hover:border-slate-500"
                                    }
                                `}
                            >
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 font-bold uppercase">
                                    {option.id}
                                </span>

                                <span className="flex-1">
                                    {option.text}
                                </span>

                                {state.answers[
                                    question.id
                                ] === option.id && (
                                        <CheckCircle2
                                            size={18}
                                        />
                                    )}
                            </button>
                        )
                    )}
                </div>
            </div>

            <div className="flex items-center justify-between">
                <ActionButton
                    disabled={index === 0}
                    onClick={() =>
                        navigate(index - 1)
                    }
                >
                    Previous
                </ActionButton>

                <ActionButton
                    active
                    disabled={
                        index === QUESTIONS.length - 1
                    }
                    onClick={() =>
                        navigate(index + 1)
                    }
                >
                    Next question
                </ActionButton>
            </div>

            <p className="text-sm text-slate-400">
                Answer every question, then complete
                any remaining practical tasks before
                using the laboratory submission button.
            </p>
        </div>
    );
}

/* ============================================================
   MAIN MOBILE DEVICE LABORATORY
============================================================ */

export default function MobileDeviceLab({
    state = EMPTY_MOBILE,
    configuration = {},
    disabled = false,
    onChange,
}) {
    const [workspace, setWorkspace] =
        useState(() =>
            normalizeState(state)
        );

    const workspaceRef = useRef(workspace);

    const [reviewSection, setReviewSection] =
        useState(workspace.activeSection);

    const [reviewDevice, setReviewDevice] =
        useState(workspace.selectedDevice);

    const [showReset, setShowReset] =
        useState(false);

    useEffect(() => {
        const normalized =
            normalizeState(state);

        workspaceRef.current =
            normalized;

        setWorkspace(normalized);

        setReviewSection(
            normalized.activeSection
        );

        setReviewDevice(
            normalized.selectedDevice
        );
    }, [state]);

    const editingDisabled =
        disabled ||
        typeof onChange !== "function";

    function commit(patch) {
        if (editingDisabled) return;

        const next = normalizeState({
            ...workspaceRef.current,
            ...patch,
        });

        workspaceRef.current = next;

        setWorkspace(next);

        onChange(next);
    }

    const selectedDevice = editingDisabled
        ? reviewDevice
        : workspace.selectedDevice;

    const activeSection = editingDisabled
        ? reviewSection
        : workspace.activeSection;

    const currentDevice =
        workspace[selectedDevice];

    function updateDevice(patch) {
        if (editingDisabled) return;

        const current =
            workspaceRef.current[
            selectedDevice
            ];

        commit({
            [selectedDevice]: {
                ...current,
                ...patch,
            },
        });
    }

    function selectDevice(deviceId) {
        if (editingDisabled) {
            setReviewDevice(deviceId);
        } else {
            commit({
                selectedDevice: deviceId,
            });
        }
    }

    function selectSection(sectionId) {
        if (editingDisabled) {
            setReviewSection(sectionId);
        } else {
            commit({
                activeSection: sectionId,
            });
        }
    }

    function resetWorkspace() {
        if (editingDisabled) return;

        commit({
            activeSection: "explore",
            selectedDevice: "smartphone",
            smartphone: createDeviceState(),
            tablet: createDeviceState(),
            answers: {},
            questionIndex: 0,
        });

        setShowReset(false);
    }

    const tasks =
        getPracticalTasks(workspace);

    const completedTasks =
        tasks.filter(
            (task) => task.done
        ).length;

    const answeredQuestions =
        QUESTIONS.filter((question) =>
            question.options.some(
                (option) =>
                    option.id ===
                    workspace.answers[question.id]
            )
        ).length;

    const totalActivities =
        tasks.length + QUESTIONS.length;

    const completedActivities =
        completedTasks + answeredQuestions;

    const progress = Math.round(
        (
            completedActivities /
            totalActivities
        ) * 100
    );

    const ready =
        mobileReady(workspace);

    return (
        <div className="min-w-0 w-full max-w-full space-y-5 overflow-hidden rounded-2xl border border-slate-800 bg-[#080f1d] p-3 text-slate-200 sm:p-5">

            {/* Laboratory header */}

            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                    <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-400">
                        <Smartphone size={16} />

                        Form 1 · Term 1 · Lesson 5
                    </div>

                    <h2 className="text-xl font-bold text-white sm:text-2xl">
                        Mobile Device Laboratory
                    </h2>

                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
                        {configuration.description ||
                            "Operate virtual smartphones and tablets, explore their components, use mobile applications and complete practical challenges."}
                    </p>
                </div>

                <ActionButton
                    disabled={editingDisabled}
                    onClick={() =>
                        setShowReset(true)
                    }
                >
                    <RotateCw size={15} />
                    Reset
                </ActionButton>
            </div>

            {/* Progress */}

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <Target
                            size={18}
                            className="text-sky-400"
                        />

                        <span className="text-sm font-semibold text-white">
                            Laboratory progress
                        </span>
                    </div>

                    <span className="text-sm font-bold text-sky-300">
                        {progress}%
                    </span>
                </div>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                        className="h-full rounded-full bg-gradient-to-r from-sky-500 to-cyan-400 transition-all"
                        style={{
                            width: `${progress}%`,
                        }}
                    />
                </div>

                <p className="mt-2 text-xs text-slate-400">
                    {completedTasks}/{tasks.length}
                    {" practical tasks · "}
                    {answeredQuestions}/{QUESTIONS.length}
                    {" assessment questions"}
                </p>
            </div>

            {/* Navigation */}

            <div className="grid grid-cols-3 gap-2">
                {[
                    {
                        id: "explore",
                        title: "Explore",
                        icon: Smartphone,
                    },
                    {
                        id: "practice",
                        title: "Practical",
                        icon: Monitor,
                    },
                    {
                        id: "assessment",
                        title: "Assessment",
                        icon: ClipboardList,
                    },
                ].map((section) => {
                    const Icon = section.icon;

                    return (
                        <ActionButton
                            key={section.id}
                            active={
                                activeSection ===
                                section.id
                            }
                            className="min-w-0 flex-col sm:flex-row"
                            onClick={() =>
                                selectSection(
                                    section.id
                                )
                            }
                        >
                            <Icon size={17} />

                            <span className="text-xs sm:text-sm">
                                {section.title}
                            </span>
                        </ActionButton>
                    );
                })}
            </div>

            {editingDisabled && (
                <div className="rounded-xl border border-slate-700 bg-slate-900 p-3 text-sm text-slate-300">
                    {disabled
                        ? "This workspace is currently read-only."
                        : "Workspace updates are unavailable because the laboratory controller callback is missing."}
                </div>
            )}

            {/* Device selector */}

            {activeSection !== "assessment" && (
                <div className="grid grid-cols-2 gap-3">
                    {Object.values(DEVICES).map(
                        (device) => {
                            const Icon = device.icon;

                            return (
                                <button
                                    type="button"
                                    key={device.id}
                                    onClick={() =>
                                        selectDevice(
                                            device.id
                                        )
                                    }
                                    className={`
                                        flex min-w-0 items-center
                                        gap-3 rounded-2xl
                                        border p-4 text-left

                                        ${selectedDevice === device.id
                                            ? "border-sky-500 bg-sky-500/10"
                                            : "border-slate-800 bg-slate-900"
                                        }
                                    `}
                                >
                                    <Icon
                                        size={28}
                                        className="shrink-0 text-sky-400"
                                    />

                                    <div className="min-w-0">
                                        <p className="text-sm font-semibold text-white">
                                            {device.name}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-400">
                                            {device.id === "tablet"
                                                ? "Large touchscreen"
                                                : "Portable touchscreen"}
                                        </p>
                                    </div>
                                </button>
                            );
                        }
                    )}
                </div>
            )}

            {/* Exploration environment */}

            {activeSection === "explore" && (
                <div className="space-y-5">
                    <ComponentExplorer
                        key={selectedDevice}
                        deviceId={selectedDevice}
                        device={currentDevice}
                        update={updateDevice}
                        disabled={editingDisabled}
                    />

                    <div className="flex justify-end">
                        <ActionButton
                            active
                            onClick={() =>
                                selectSection("practice")
                            }
                        >
                            Start practical activities
                        </ActionButton>
                    </div>
                </div>
            )}

            {/* Practical environment */}

            {activeSection === "practice" && (
                <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1fr)_300px]">
                    <div className="min-w-0 rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 p-3 sm:p-6">
                        <VirtualDevice
                            key={selectedDevice}
                            deviceId={selectedDevice}
                            device={currentDevice}
                            update={updateDevice}
                            disabled={editingDisabled}
                        />
                    </div>

                    <aside className="min-w-0 space-y-4">
                        <div className="rounded-2xl border border-sky-500/20 bg-sky-500/10 p-4">
                            <h3 className="flex items-center gap-2 font-semibold text-sky-200">
                                <Target size={18} />
                                Your mission
                            </h3>

                            <p className="mt-2 text-sm leading-relaxed text-slate-300">
                                {selectedDevice === "smartphone"
                                    ? "Unlock the smartphone. Calculate 25 + 15, save a note, capture a photo, view the gallery, test Wi-Fi and airplane mode, adjust brightness and connect then disconnect the charger."
                                    : "Power on and unlock the tablet. Use the rotate button to change its screen orientation."}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
                            <h3 className="mb-3 font-semibold text-white">
                                Practical checklist
                            </h3>

                            <div className="space-y-3">
                                {tasks.map((task) => (
                                    <div
                                        key={task.id}
                                        className="flex items-start gap-3"
                                    >
                                        {task.done ? (
                                            <CheckCircle2
                                                size={17}
                                                className="mt-0.5 shrink-0 text-emerald-400"
                                            />
                                        ) : (
                                            <div className="mt-0.5 h-[17px] w-[17px] shrink-0 rounded-full border border-slate-600" />
                                        )}

                                        <span
                                            className={`
                                                text-xs leading-relaxed
                                                ${task.done
                                                    ? "text-emerald-300"
                                                    : "text-slate-400"
                                                }
                                            `}
                                        >
                                            {task.title}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <ActionButton
                            active
                            className="w-full"
                            onClick={() =>
                                selectSection(
                                    "assessment"
                                )
                            }
                        >
                            <ClipboardList size={16} />
                            Open assessment
                        </ActionButton>
                    </aside>
                </div>
            )}

            {/* Assessment environment */}

            {activeSection === "assessment" && (
                <Assessment
                    state={workspace}
                    update={commit}
                    disabled={editingDisabled}
                />
            )}

            {/* Completion status */}

            <div
                className={`
                    flex items-start gap-3 rounded-2xl
                    border p-4

                    ${ready
                        ? "border-emerald-500/30 bg-emerald-500/10"
                        : "border-slate-800 bg-slate-900"
                    }
                `}
            >
                <Trophy
                    size={24}
                    className={
                        ready
                            ? "shrink-0 text-emerald-400"
                            : "shrink-0 text-slate-500"
                    }
                />

                <div>
                    <h3 className="font-semibold text-white">
                        {ready
                            ? "Ready for submission"
                            : "Complete your laboratory"}
                    </h3>

                    <p className="mt-1 text-sm leading-relaxed text-slate-400">
                        {ready
                            ? "All practical activities and assessment questions are complete. Use the main laboratory Submit Assessment button to receive your score."
                            : "Complete every required practical activity and answer all six questions to unlock assessment submission."}
                    </p>
                </div>
            </div>

            {/* Reset confirmation */}

            {showReset && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Reset mobile laboratory"
                    className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 p-4"
                >
                    <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl">
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-white">
                                Reset laboratory?
                            </h3>

                            <button
                                type="button"
                                aria-label="Close confirmation"
                                onClick={() =>
                                    setShowReset(false)
                                }
                            >
                                <X
                                    size={20}
                                    className="text-slate-400"
                                />
                            </button>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-slate-400">
                            This will clear the current
                            practical workspace and
                            assessment answers.
                            Previous completed attempts
                            will not be affected.
                        </p>

                        <div className="mt-5 flex justify-end gap-2">
                            <ActionButton
                                onClick={() =>
                                    setShowReset(false)
                                }
                            >
                                Cancel
                            </ActionButton>

                            <button
                                type="button"
                                onClick={resetWorkspace}
                                className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500"
                            >
                                Reset workspace
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
