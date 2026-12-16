
import React, {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    HardDrive,
    Database,
    Usb,
    MemoryStick,
    CircuitBoard,
    Folder,
    FileText,
    Image,
    Film,
    Music,
    File,
    Plug,
    Unplug,
    Copy,
    Trash2,
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    CheckCircle2,
    RotateCcw,
    Gauge,
    ClipboardCheck,
    Search,
    Info,
    Plus,
    ShieldCheck,
    AlertTriangle,
    X,
    Monitor,
    Layers,
    FolderOpen,
} from "lucide-react";

import "./StorageLab.css";
import StorageHardware3D from "./StorageHardware3D";
import hddPhoto from "../../hardware-assets/item-09.webp";
import ssdPhoto from "../../hardware-assets/item-08.webp";
import usbPhoto from "../../hardware-assets/item-13.webp";
// FTA_STORAGE_V3
const storagePhotos = {hdd:hddPhoto,ssd:ssdPhoto,usb_flash_drive:usbPhoto};

// ============================================================
// STORAGE DEVICE DEFINITIONS
// ============================================================

export const STORAGE_DEVICES = [
    {
        id: "hdd",
        name: "Hard Disk Drive",
        shortName: "HDD",
        capacity: 1000,
        speed: 150,
        technology: "Magnetic storage",
        interface: "SATA",
        port: "sata",
        color: "#38bdf8",
        icon: HardDrive,
        removable: false,
        description:
            "A hard disk drive stores information on rotating magnetic platters.",
        advantage:
            "Large storage capacity at a relatively low cost.",
        disadvantage:
            "Moving parts make it slower and more sensitive to physical shock.",
        example:
            "Desktop computers, backup systems and large file archives.",
        fact:
            "An HDD retains information even when the computer is switched off.",
    },
    {
        id: "ssd",
        name: "SATA Solid State Drive",
        shortName: "SATA SSD",
        capacity: 512,
        speed: 550,
        technology: "Flash memory",
        interface: "SATA",
        port: "sata",
        color: "#34d399",
        icon: Database,
        removable: false,
        description:
            "A SATA SSD stores information electronically using flash memory.",
        advantage:
            "Faster access than an HDD and no moving mechanical parts.",
        disadvantage:
            "Usually costs more per gigabyte than an HDD.",
        example:
            "Operating systems, laptops and frequently used applications.",
        fact:
            "An SSD is non-volatile storage, unlike RAM.",
    },
    {
        id: "nvme",
        name: "NVMe Solid State Drive",
        shortName: "NVMe SSD",
        capacity: 1000,
        speed: 3500,
        technology: "Flash memory",
        interface: "M.2 PCIe",
        port: "m2",
        color: "#a78bfa",
        icon: CircuitBoard,
        removable: false,
        description:
            "An NVMe SSD communicates with the computer through PCI Express.",
        advantage:
            "Very fast file transfers and low access latency.",
        disadvantage:
            "Requires a compatible interface and may need cooling.",
        example:
            "Modern laptops, workstations and high-performance computers.",
        fact:
            "M.2 describes a form factor. Not every M.2 SSD uses NVMe.",
    },
    {
        id: "usb_flash_drive",
        name: "USB Flash Drive",
        shortName: "USB Drive",
        capacity: 64,
        speed: 100,
        technology: "Flash memory",
        interface: "USB",
        port: "usb",
        color: "#fbbf24",
        icon: Usb,
        removable: true,
        description:
            "A small portable storage device connected through a USB port.",
        advantage:
            "Easy to carry and convenient for transferring files.",
        disadvantage:
            "Can easily be lost and may have limited capacity.",
        example:
            "Transferring school assignments and presentations.",
        fact:
            "A USB flash drive should be safely ejected before removal.",
    },
    {
        id: "memory_card",
        name: "Memory Card",
        shortName: "SD Card",
        capacity: 32,
        speed: 80,
        technology: "Flash memory",
        interface: "SD card reader",
        port: "sd",
        color: "#fb7185",
        icon: MemoryStick,
        removable: true,
        description:
            "A compact removable storage device used in portable electronics.",
        advantage:
            "Small, lightweight and convenient for cameras and mobile devices.",
        disadvantage:
            "Easy to misplace and requires a compatible reader.",
        example:
            "Digital cameras, smartphones and portable recording devices.",
        fact:
            "Memory cards are available in different sizes and speed classes.",
    },
];

const DEVICE_MAP = Object.fromEntries(
    STORAGE_DEVICES.map((device) => [
        device.id,
        device,
    ])
);

const DEVICE_IDS = STORAGE_DEVICES.map(
    (device) => device.id
);

// ============================================================
// CONNECTION PORTS
// ============================================================

const STORAGE_PORTS = [
    {
        id: "sata",
        name: "SATA Data + Power",
        description:
            "Internal HDD and SATA SSD connections",
        icon: HardDrive,
    },
    {
        id: "m2",
        name: "M.2 PCIe Slot",
        description:
            "Compatible NVMe storage connection",
        icon: CircuitBoard,
    },
    {
        id: "usb",
        name: "USB Port",
        description:
            "External USB storage devices",
        icon: Usb,
    },
    {
        id: "sd",
        name: "SD Card Reader",
        description:
            "Removable memory cards",
        icon: MemoryStick,
    },
];

// ============================================================
// VIRTUAL FILE DEFINITIONS
// All capacities and file sizes use decimal units.
// 1 GB = 1000 MB.
// ============================================================

const SOURCE_FILES = [
    {
        id: "document",
        name: "Computer Notes.pdf",
        size: 12,
        type: "document",
    },
    {
        id: "picture",
        name: "School Photo.jpg",
        size: 8,
        type: "image",
    },
    {
        id: "video",
        name: "Computer Lesson.mp4",
        size: 1200,
        type: "video",
    },
    {
        id: "music",
        name: "Audio Lesson.mp3",
        size: 35,
        type: "audio",
    },
    {
        id: "project",
        name: "School Project.zip",
        size: 2500,
        type: "archive",
    },
];

const FILE_ICONS = {
    document: FileText,
    image: Image,
    video: Film,
    audio: Music,
    archive: Folder,
    file: File,
};

const INITIAL_USED_SPACE = {
    hdd: 320000,
    ssd: 128000,
    nvme: 240000,
    usb_flash_drive: 12000,
    memory_card: 8000,
};

// ============================================================
// ASSESSMENT QUESTIONS
// Correct answers are evaluated by the backend.
// ============================================================

export const STORAGE_QUESTIONS = [
    {
        id: "q1",
        question:
            "Which storage device uses rotating magnetic platters?",
        options: [
            { id: "a", text: "Hard Disk Drive" },
            { id: "b", text: "USB Flash Drive" },
            { id: "c", text: "Solid State Drive" },
        ],
    },
    {
        id: "q2",
        question:
            "Which of these storage devices has no moving mechanical parts?",
        options: [
            { id: "a", text: "Hard Disk Drive" },
            { id: "b", text: "Solid State Drive" },
            { id: "c", text: "Optical disc drive" },
        ],
    },
    {
        id: "q3",
        question:
            "What happens to files stored on an SSD when the computer is switched off?",
        options: [
            { id: "a", text: "They are automatically deleted" },
            { id: "b", text: "They are transferred to RAM" },
            { id: "c", text: "They remain stored on the SSD" },
        ],
    },
    {
        id: "q4",
        question:
            "Which device is commonly used to transfer files through a USB port?",
        options: [
            { id: "a", text: "USB Flash Drive" },
            { id: "b", text: "Processor" },
            { id: "c", text: "Motherboard" },
        ],
    },
    {
        id: "q5",
        question:
            "Which storage device is commonly used in digital cameras?",
        options: [
            { id: "a", text: "CPU" },
            { id: "b", text: "Memory Card" },
            { id: "c", text: "RAM" },
        ],
    },
    {
        id: "q6",
        question:
            "Which device has the highest example transfer speed in this laboratory?",
        options: [
            { id: "a", text: "Hard Disk Drive" },
            { id: "b", text: "Memory Card" },
            { id: "c", text: "NVMe SSD" },
        ],
    },
    {
        id: "q7",
        question:
            "Using decimal storage units, how many megabytes are in one gigabyte?",
        options: [
            { id: "a", text: "1000 MB" },
            { id: "b", text: "100 MB" },
            { id: "c", text: "10 MB" },
        ],
    },
    {
        id: "q8",
        question:
            "What should you do before removing a USB flash drive from a running computer?",
        options: [
            { id: "a", text: "Delete every file" },
            { id: "b", text: "Safely eject the drive" },
            { id: "c", text: "Remove the computer's RAM" },
        ],
    },
];

// ============================================================
// ACTIVITY SECTIONS
// ============================================================

const SECTIONS = [
    {
        id: "explore",
        title: "Explore Devices",
        icon: Search,
        description: "Identify storage devices",
    },
    {
        id: "connect",
        title: "Connect Devices",
        icon: Plug,
        description: "Choose the correct interfaces",
    },
    {
        id: "files",
        title: "File Manager",
        icon: FolderOpen,
        description: "Manage virtual files",
    },
    {
        id: "performance",
        title: "Performance",
        icon: Gauge,
        description: "Compare storage speeds",
    },
    {
        id: "assessment",
        title: "Assessment",
        icon: ClipboardCheck,
        description: "Test your knowledge",
    },
];

// ============================================================
// INITIAL WORKSPACE
// ============================================================

const EMPTY_TASKS = {
    fileCreated: false,
    fileCopied: false,
    fileMoved: false,
    fileDeleted: false,
    usbEjected: false,
};

export const EMPTY_STORAGE = {
    activeSection: "explore",
    selectedDevice: "hdd",

    inspectedDevices: [],
    connectedDevices: [],
    connectionHistory: [],

    computerPoweredOn: false,

    files: {
        hdd: [],
        ssd: [],
        nvme: [],
        usb_flash_drive: [],
        memory_card: [],
    },

    tasks: {
        ...EMPTY_TASKS,
    },

    performanceTests: [],

    answers: {},
    questionIndex: 0,
};

// ============================================================
// STATE HELPERS
// ============================================================

function safeObject(value) {
    return value &&
        typeof value === "object" &&
        !Array.isArray(value)
        ? value
        : {};
}

function uniqueValidIds(value, allowed) {
    if (!Array.isArray(value)) return [];

    return [
        ...new Set(
            value.filter((id) =>
                allowed.includes(id)
            )
        ),
    ];
}

function normalizeFile(file) {
    const value = safeObject(file);

    if (
        typeof value.id !== "string" ||
        !value.id ||
        typeof value.name !== "string" ||
        !value.name.trim() ||
        typeof value.size !== "number" ||
        !Number.isFinite(value.size) ||
        value.size <= 0
    ) {
        return null;
    }

    return {
        id: value.id.slice(0, 120),
        name: value.name.slice(0, 120),
        size: value.size,
        type: Object.hasOwn(
            FILE_ICONS,
            value.type
        )
            ? value.type
            : "file",
    };
}

export function normalizeStorageState(input) {
    const raw = safeObject(input);
    const rawFiles = safeObject(raw.files);
    const rawTasks = safeObject(raw.tasks);
    const rawAnswers = safeObject(raw.answers);

    const files = {};

    DEVICE_IDS.forEach((id) => {
        const list = Array.isArray(rawFiles[id])
            ? rawFiles[id]
            : [];

        const seen = new Set();

        files[id] = list
            .slice(0, 200)
            .map(normalizeFile)
            .filter((file) => {
                if (!file || seen.has(file.id)) {
                    return false;
                }

                seen.add(file.id);
                return true;
            });
    });

    const answers = {};

    STORAGE_QUESTIONS.forEach((question) => {
        const answer = rawAnswers[question.id];

        if (
            question.options.some(
                (option) => option.id === answer
            )
        ) {
            answers[question.id] = answer;
        }
    });

    const tasks = {};

    Object.keys(EMPTY_TASKS).forEach((key) => {
        tasks[key] = rawTasks[key] === true;
    });

    return {
        activeSection: SECTIONS.some(
            (section) =>
                section.id === raw.activeSection
        )
            ? raw.activeSection
            : "explore",

        selectedDevice: DEVICE_IDS.includes(
            raw.selectedDevice
        )
            ? raw.selectedDevice
            : "hdd",

        inspectedDevices: uniqueValidIds(
            raw.inspectedDevices,
            DEVICE_IDS
        ),

        connectedDevices: uniqueValidIds(
            raw.connectedDevices,
            DEVICE_IDS
        ),

        connectionHistory: uniqueValidIds(
            raw.connectionHistory,
            DEVICE_IDS
        ),

        computerPoweredOn:
            raw.computerPoweredOn === true,

        files,

        tasks,

        performanceTests: uniqueValidIds(
            raw.performanceTests,
            DEVICE_IDS
        ),

        answers,

        questionIndex: Math.max(
            0,
            Math.min(
                STORAGE_QUESTIONS.length - 1,
                Number.isInteger(raw.questionIndex)
                    ? raw.questionIndex
                    : 0
            )
        ),
    };
}

function getUsedSpace(state, deviceId) {
    const files = state.files[deviceId] || [];

    return (
        INITIAL_USED_SPACE[deviceId] +
        files.reduce(
            (total, file) => total + file.size,
            0
        )
    );
}

function getFreeSpace(state, deviceId) {
    return Math.max(
        0,
        DEVICE_MAP[deviceId].capacity * 1000 -
        getUsedSpace(state, deviceId)
    );
}

function formatSize(size) {
    if (size >= 1000) {
        return `${(size / 1000).toFixed(2)} GB`;
    }

    return `${Number(size.toFixed(2))} MB`;
}

function createFileId() {
    if (
        typeof globalThis.crypto?.randomUUID ===
        "function"
    ) {
        return globalThis.crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}`;
}

// ============================================================
// COMPLETION TRACKING
// ============================================================

export function getStorageProgress(input) {
    const state = normalizeStorageState(input);

    const completedTasks = Object.values(
        state.tasks
    ).filter(Boolean).length;

    const inspected =
        state.inspectedDevices.length;

    const connected =
        state.connectionHistory.length;

    const tested =
        state.performanceTests.length;

    const answered =
        Object.keys(state.answers).length;

    const total =
        DEVICE_IDS.length * 3 +
        Object.keys(EMPTY_TASKS).length +
        STORAGE_QUESTIONS.length;

    const completed =
        inspected +
        connected +
        completedTasks +
        tested +
        answered;

    return {
        inspected,
        connected,
        tested,
        answered,
        completedTasks,
        completed,
        total,
        percentage: Math.round(
            (completed / total) * 100
        ),
    };
}

export function storageReady(input) {
    const state = normalizeStorageState(input);
    const progress = getStorageProgress(state);

    return (
        progress.completed === progress.total &&
        state.computerPoweredOn
    );
}

// ============================================================
// WORKSPACE STATE / AUTOSAVE
// ============================================================

function useStorageWorkspace(
    incomingState,
    onChange,
    disabled
) {
    const [workspace, setWorkspace] = useState(
        () => normalizeStorageState(incomingState)
    );

    const workspaceRef = useRef(workspace);
    const pendingRef = useRef([]);
    const incomingRef = useRef(
        JSON.stringify(workspace)
    );

    useEffect(() => {
        const next =
            normalizeStorageState(incomingState);

        const snapshot = JSON.stringify(next);

        if (snapshot === incomingRef.current) {
            return;
        }

        incomingRef.current = snapshot;

        const current = JSON.stringify(
            workspaceRef.current
        );

        if (snapshot === current) {
            pendingRef.current = [];
            return;
        }

        const pendingIndex =
            pendingRef.current.indexOf(snapshot);

        if (pendingIndex >= 0) {
            pendingRef.current =
                pendingRef.current.slice(
                    pendingIndex + 1
                );

            return;
        }

        pendingRef.current = [];
        workspaceRef.current = next;
        setWorkspace(next);
    }, [incomingState]);

    function commit(update) {
        if (
            disabled ||
            typeof onChange !== "function"
        ) {
            return false;
        }

        const previous = workspaceRef.current;

        const changes =
            typeof update === "function"
                ? update(previous)
                : update;

        const next = normalizeStorageState({
            ...previous,
            ...changes,
        });

        const snapshot = JSON.stringify(next);

        if (
            snapshot === JSON.stringify(previous)
        ) {
            return true;
        }

        workspaceRef.current = next;
        setWorkspace(next);

        pendingRef.current = [
            ...pendingRef.current.slice(-29),
            snapshot,
        ];

        try {
            const result = onChange(next);

            if (result === false) {
                throw new Error(
                    "Workspace update rejected."
                );
            }

            return true;
        } catch (error) {
            workspaceRef.current = previous;
            setWorkspace(previous);

            pendingRef.current =
                pendingRef.current.filter(
                    (item) => item !== snapshot
                );

            console.error(
                "Storage workspace update failed:",
                error
            );

            return false;
        }
    }

    return {
        workspace,
        workspaceRef,
        commit,
    };
}

// ============================================================
// DETAILED STORAGE DEVICE ILLUSTRATIONS
// ============================================================

function StorageDeviceDiagram({ device }) {
    const id = device.id;

    return (
        <svg
            viewBox="0 0 600 400"
            className="sl-device-svg"
            role="img"
            aria-label={`${device.name} illustration`}
        >
            <defs>
                <linearGradient
                    id={`sl-metal-${id}`}
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="1"
                >
                    <stop
                        offset="0%"
                        stopColor="#cbd5e1"
                    />
                    <stop
                        offset="45%"
                        stopColor="#64748b"
                    />
                    <stop
                        offset="100%"
                        stopColor="#334155"
                    />
                </linearGradient>

                <radialGradient
                    id={`sl-disk-${id}`}
                >
                    <stop
                        offset="0%"
                        stopColor="#f8fafc"
                    />
                    <stop
                        offset="50%"
                        stopColor="#94a3b8"
                    />
                    <stop
                        offset="100%"
                        stopColor="#475569"
                    />
                </radialGradient>
            </defs>

            <ellipse
                cx="300"
                cy="355"
                rx="205"
                ry="24"
                fill="#000"
                opacity=".3"
            />

            {id === "hdd" && (
                <g>
                    <rect
                        x="125"
                        y="40"
                        width="350"
                        height="300"
                        rx="18"
                        fill={`url(#sl-metal-${id})`}
                        stroke="#94a3b8"
                        strokeWidth="3"
                    />

                    <rect
                        x="143"
                        y="58"
                        width="314"
                        height="264"
                        rx="14"
                        fill="#172033"
                    />

                    <circle
                        cx="285"
                        cy="180"
                        r="112"
                        fill={`url(#sl-disk-${id})`}
                        stroke="#e2e8f0"
                        strokeWidth="2"
                    />

                    {[35, 55, 75, 95].map(
                        (radius) => (
                            <circle
                                key={radius}
                                cx="285"
                                cy="180"
                                r={radius}
                                fill="none"
                                stroke="#cbd5e1"
                                opacity=".4"
                            />
                        )
                    )}

                    <circle
                        cx="285"
                        cy="180"
                        r="24"
                        fill="#1e293b"
                        stroke="#e2e8f0"
                        strokeWidth="5"
                    />

                    <circle
                        cx="411"
                        cy="268"
                        r="25"
                        fill="#64748b"
                        stroke="#cbd5e1"
                        strokeWidth="3"
                    />

                    <path
                        d="M411 268 L336 132 L324 139 L394 281 Z"
                        fill="#e2e8f0"
                        stroke="#94a3b8"
                    />

                    <rect
                        x="321"
                        y="126"
                        width="24"
                        height="14"
                        rx="3"
                        fill="#fbbf24"
                        transform="rotate(-20 333 133)"
                    />

                    {[
                        [155, 72],
                        [445, 72],
                        [155, 307],
                        [445, 307],
                    ].map(([x, y], index) => (
                        <g key={index}>
                            <circle
                                cx={x}
                                cy={y}
                                r="7"
                                fill="#64748b"
                            />
                            <path
                                d={`M${x - 4} ${y} h8 M${x} ${y - 4} v8`}
                                stroke="#cbd5e1"
                                strokeWidth="2"
                            />
                        </g>
                    ))}

                    <rect
                        x="225"
                        y="335"
                        width="150"
                        height="17"
                        rx="3"
                        fill="#0f172a"
                    />

                    {Array.from(
                        { length: 16 },
                        (_, index) => (
                            <rect
                                key={index}
                                x={233 + index * 8}
                                y="339"
                                width="4"
                                height="10"
                                fill="#eab308"
                            />
                        )
                    )}

                    <text
                        x="300"
                        y="25"
                        fill="#cbd5e1"
                        fontSize="14"
                        textAnchor="middle"
                    >
                        Magnetic platter and read/write arm
                    </text>
                </g>
            )}

            {id === "ssd" && (
                <g>
                    <rect
                        x="95"
                        y="85"
                        width="410"
                        height="245"
                        rx="20"
                        fill="#111827"
                        stroke="#64748b"
                        strokeWidth="4"
                    />

                    <rect
                        x="115"
                        y="105"
                        width="370"
                        height="205"
                        rx="12"
                        fill="#1e293b"
                        stroke="#334155"
                    />

                    <rect
                        x="140"
                        y="135"
                        width="320"
                        height="140"
                        rx="8"
                        fill="#0f172a"
                    />

                    <path
                        d="M140 135 H460 V155 H140 Z"
                        fill="#34d399"
                    />

                    <text
                        x="300"
                        y="211"
                        fill="#f8fafc"
                        fontSize="50"
                        fontWeight="bold"
                        textAnchor="middle"
                    >
                        SSD
                    </text>

                    <text
                        x="300"
                        y="244"
                        fill="#94a3b8"
                        fontSize="17"
                        textAnchor="middle"
                    >
                        512 GB • SATA
                    </text>

                    <rect
                        x="240"
                        y="324"
                        width="190"
                        height="18"
                        fill="#020617"
                    />

                    {Array.from(
                        { length: 20 },
                        (_, index) => (
                            <rect
                                key={index}
                                x={247 + index * 8}
                                y="328"
                                width="4"
                                height="10"
                                fill="#eab308"
                            />
                        )
                    )}
                </g>
            )}

            {id === "nvme" && (
                <g>
                    <rect
                        x="60"
                        y="140"
                        width="480"
                        height="135"
                        rx="9"
                        fill="#14532d"
                        stroke="#4ade80"
                        strokeWidth="2"
                    />

                    {Array.from(
                        { length: 10 },
                        (_, index) => (
                            <path
                                key={index}
                                d={`M80 ${155 + index * 10} H510`}
                                stroke="#86efac"
                                opacity=".25"
                            />
                        )
                    )}

                    {[110, 240, 370].map(
                        (x, index) => (
                            <g key={x}>
                                <rect
                                    x={x}
                                    y="163"
                                    width="105"
                                    height="85"
                                    rx="5"
                                    fill="#111827"
                                    stroke="#475569"
                                />

                                <text
                                    x={x + 52}
                                    y="200"
                                    fill="#cbd5e1"
                                    fontSize="12"
                                    textAnchor="middle"
                                >
                                    {index === 0
                                        ? "Controller"
                                        : "NAND"}
                                </text>

                                <text
                                    x={x + 52}
                                    y="220"
                                    fill="#64748b"
                                    fontSize="10"
                                    textAnchor="middle"
                                >
                                    {index === 0
                                        ? "NVMe"
                                        : "FLASH"}
                                </text>
                            </g>
                        )
                    )}

                    <circle
                        cx="79"
                        cy="207"
                        r="12"
                        fill="#020617"
                        stroke="#d4af37"
                        strokeWidth="5"
                    />

                    {Array.from(
                        { length: 12 },
                        (_, index) => (
                            <rect
                                key={index}
                                x="515"
                                y={147 + index * 10}
                                width="25"
                                height="6"
                                fill="#eab308"
                            />
                        )
                    )}

                    <text
                        x="300"
                        y="112"
                        fill="#cbd5e1"
                        fontSize="18"
                        textAnchor="middle"
                    >
                        M.2 NVMe • 1 TB
                    </text>
                </g>
            )}

            {id === "usb_flash_drive" && (
                <g>
                    <rect
                        x="110"
                        y="135"
                        width="300"
                        height="135"
                        rx="35"
                        fill="#1e293b"
                        stroke="#475569"
                        strokeWidth="3"
                    />

                    <rect
                        x="130"
                        y="153"
                        width="240"
                        height="99"
                        rx="25"
                        fill="#334155"
                    />

                    <rect
                        x="390"
                        y="165"
                        width="125"
                        height="75"
                        rx="5"
                        fill={`url(#sl-metal-${id})`}
                        stroke="#cbd5e1"
                        strokeWidth="2"
                    />

                    <rect
                        x="410"
                        y="177"
                        width="88"
                        height="51"
                        rx="3"
                        fill="#0f172a"
                    />

                    <rect
                        x="414"
                        y="205"
                        width="80"
                        height="19"
                        fill="#2563eb"
                    />

                    {[425, 445, 465, 485].map(
                        (x) => (
                            <rect
                                key={x}
                                x={x}
                                y="205"
                                width="8"
                                height="12"
                                fill="#eab308"
                            />
                        )
                    )}

                    <circle
                        cx="145"
                        cy="202"
                        r="9"
                        fill="#22c55e"
                    />

                    <text
                        x="265"
                        y="198"
                        fill="#f8fafc"
                        fontSize="30"
                        fontWeight="bold"
                        textAnchor="middle"
                    >
                        USB
                    </text>

                    <text
                        x="265"
                        y="226"
                        fill="#94a3b8"
                        fontSize="16"
                        textAnchor="middle"
                    >
                        64 GB
                    </text>
                </g>
            )}

            {id === "memory_card" && (
                <g>
                    <path
                        d="M190 45 H350 L410 105 V340 H190 Z"
                        fill="#111827"
                        stroke="#64748b"
                        strokeWidth="4"
                        strokeLinejoin="round"
                    />

                    <path
                        d="M210 130 H390 V300 H210 Z"
                        fill="#e2e8f0"
                    />

                    <rect
                        x="210"
                        y="130"
                        width="180"
                        height="35"
                        fill="#ef4444"
                    />

                    <text
                        x="300"
                        y="218"
                        fontSize="58"
                        fill="#0f172a"
                        fontWeight="bold"
                        textAnchor="middle"
                    >
                        SD
                    </text>

                    <text
                        x="300"
                        y="255"
                        fontSize="26"
                        fill="#334155"
                        textAnchor="middle"
                    >
                        32 GB
                    </text>

                    <text
                        x="300"
                        y="280"
                        fontSize="13"
                        fill="#475569"
                        textAnchor="middle"
                    >
                        MEMORY CARD
                    </text>

                    {Array.from(
                        { length: 8 },
                        (_, index) => (
                            <rect
                                key={index}
                                x={211 + index * 20}
                                y="55"
                                width="12"
                                height="43"
                                rx="2"
                                fill="#d4af37"
                            />
                        )
                    )}

                    <rect
                        x="183"
                        y="110"
                        width="12"
                        height="35"
                        rx="2"
                        fill="#eab308"
                    />
                </g>
            )}
        </svg>
    );
}

// ============================================================
// REUSABLE DEVICE SELECTOR
// ============================================================

function StorageDeviceModel({device}) {
    return <StorageHardware3D key={device.id} device={device} photo={storagePhotos[device.id]} fallback={<StorageDeviceDiagram device={device}/>}/>;
}
function StorageThumbnail({device}) {
    return <span className="sl-hardware-thumb">{storagePhotos[device.id] ? <img src={storagePhotos[device.id]} alt=""/> : <StorageDeviceDiagram device={device}/>}</span>;
}
function StoragePortVisual({id}) {
 const contacts = id === "sata" ? 22 : id === "m2" ? 30 : id === "usb" ? 4 : 9;
 return <svg viewBox="0 0 120 55" aria-hidden="true" className="sl-port-art"><rect x="3" y="5" width="114" height="45" rx="4" fill="#78828d"/><rect x="8" y="10" width="104" height="35" rx="2" fill="#15191e"/><rect x="13" y="28" width="94" height="10" fill={id === "usb" ? "#2463a5" : "#33383d"}/>{Array.from({length:contacts},(_,i)=><rect key={i} x={15+i*90/contacts} y="29" width={Math.max(1,65/contacts)} height="8" fill="#d4b16a"/>)}{id === "sata" && <><rect x="43" y="10" width="8" height="35" fill="#78828d"/><path d="M12 17 V26 H22 M56 17 V26 H66" stroke="#555e65" strokeWidth="4" fill="none"/></>}{id === "m2" && <rect x="87" y="22" width="5" height="18" fill="#15191e"/>}</svg>;
}
function DeviceSelector({
    selectedDevice,
    inspectedDevices,
    connectedDevices,
    onSelect,
}) {
    return (
        <div className="sl-device-grid">
            {STORAGE_DEVICES.map((device) => {
                const Icon = device.icon;

                const selected =
                    selectedDevice === device.id;

                const inspected =
                    inspectedDevices.includes(
                        device.id
                    );

                const connected =
                    connectedDevices.includes(
                        device.id
                    );

                return (
                    <button
                        key={device.id}
                        type="button"
                        onClick={() =>
                            onSelect(device.id)
                        }
                        aria-pressed={selected}
                        className={`sl-device-card ${selected
                                ? "is-selected"
                                : ""
                            }`}
                        style={{
                            "--device-color":
                                device.color,
                        }}
                    >
                        <div className="sl-device-card-top">
                            <span className="sl-device-icon">
                                <StorageThumbnail device={device}/>
                            </span>

                            {inspected && (
                                <CheckCircle2
                                    size={18}
                                    className="sl-success"
                                />
                            )}
                        </div>

                        <strong>
                            {device.shortName}
                        </strong>

                        <span>
                            {device.capacity} GB
                        </span>

                        <small
                            className={
                                connected
                                    ? "sl-success"
                                    : ""
                            }
                        >
                            {connected
                                ? "Connected"
                                : "Not connected"}
                        </small>
                    </button>
                );
            })}
        </div>
    );
}

// ============================================================
// ACTIVITY 1: EXPLORE STORAGE DEVICES
// ============================================================

function ExploreActivity({
    state,
    device,
    disabled,
    onInspect,
    onNext,
}) {
    const inspected =
        state.inspectedDevices.includes(
            device.id
        );

    return (
        <div className="sl-activity">
            <div className="sl-section-heading">
                <div>
                    <span className="sl-eyebrow">
                        Activity 01
                    </span>

                    <h2>Explore Storage Devices</h2>

                    <p>
                        Select each device, inspect its
                        appearance and learn how it
                        stores information.
                    </p>
                </div>

                <span className="sl-counter">
                    {state.inspectedDevices.length}/5
                    inspected
                </span>
            </div>

            <div className="sl-explore-grid">
                <div className="sl-model-panel">
                    <div className="sl-model-toolbar">
                        <span>
                            <Layers size={17} />
                            Device inspection
                        </span>

                        <span className="sl-pill">
                            {device.removable
                                ? "Removable"
                                : "Internal"}
                        </span>
                    </div>

                    <div className="sl-model-stage">
                        <StorageDeviceModel
                            device={device}
                        />
                    </div>

                    <div className="sl-model-caption">
                        <strong>{device.name}</strong>

                        <span>
                            {device.capacity} GB •{" "}
                            {device.interface}
                        </span>
                    </div>
                </div>

                <div className="sl-info-panel">
                    <span
                        className="sl-device-icon"
                        style={{
                            "--device-color":
                                device.color,
                        }}
                    >
                        <device.icon size={28} />
                    </span>

                    <h3>{device.name}</h3>

                    <p>{device.description}</p>

                    <div className="sl-spec-grid">
                        <div>
                            <small>Capacity</small>
                            <strong>
                                {device.capacity} GB
                            </strong>
                        </div>

                        <div>
                            <small>
                                Example speed
                            </small>
                            <strong>
                                {device.speed} MB/s
                            </strong>
                        </div>

                        <div>
                            <small>Technology</small>
                            <strong>
                                {device.technology}
                            </strong>
                        </div>

                        <div>
                            <small>Interface</small>
                            <strong>
                                {device.interface}
                            </strong>
                        </div>
                    </div>

                    <div className="sl-detail">
                        <strong>Advantages</strong>
                        <p>{device.advantage}</p>
                    </div>

                    <div className="sl-detail">
                        <strong>Limitations</strong>
                        <p>
                            {device.disadvantage}
                        </p>
                    </div>

                    <div className="sl-detail">
                        <strong>Common uses</strong>
                        <p>{device.example}</p>
                    </div>

                    <div className="sl-notice">
                        <Info size={18} />
                        <span>{device.fact}</span>
                    </div>

                    <button
                        type="button"
                        className="sl-primary"
                        disabled={
                            disabled || inspected
                        }
                        onClick={() =>
                            onInspect(device.id)
                        }
                    >
                        <CheckCircle2 size={18} />

                        {inspected
                            ? "Device inspected"
                            : "Mark as inspected"}
                    </button>
                </div>
            </div>

            <div className="sl-activity-footer">
                <span>
                    Inspect all five storage devices.
                </span>

                <button
                    type="button"
                    className="sl-primary"
                    onClick={onNext}
                >
                    Connect Devices
                    <ArrowRight size={18} />
                </button>
            </div>
        </div>
    );
}

// ============================================================
// ACTIVITY 2: CONNECT STORAGE DEVICES
// ============================================================

function ConnectActivity({
    state,
    device,
    disabled,
    onConnect,
    onDisconnect,
    onPower,
    onNext,
}) {
    const connected =
        state.connectedDevices.includes(
            device.id
        );

    return (
        <div className="sl-activity">
            <div className="sl-section-heading">
                <div>
                    <span className="sl-eyebrow">
                        Activity 02
                    </span>

                    <h2>Connect Storage Devices</h2>

                    <p>
                        Connect each device to the
                        correct computer interface.
                    </p>
                </div>

                <span className="sl-counter">
                    {state.connectionHistory.length}/5
                    connected
                </span>
            </div>

            <div className="sl-notice">
                <ShieldCheck size={20} />

                <span>
                    For this simulation, switch off
                    the computer before installing
                    or removing internal drives.
                    USB drives and memory cards can
                    be connected while the computer
                    is running.
                </span>
            </div>

            <div className="sl-connect-grid">
                <div className="sl-model-panel">
                    <div className="sl-model-toolbar">
                        <span>
                            Selected storage device
                        </span>

                        <span
                            className={
                                connected
                                    ? "sl-success"
                                    : "sl-muted"
                            }
                        >
                            {connected
                                ? "Connected"
                                : "Disconnected"}
                        </span>
                    </div>

                    <div className="sl-model-stage">
                        <StorageDeviceModel
                            device={device}
                        />
                    </div>

                    <div className="sl-model-caption">
                        <strong>{device.name}</strong>
                        <span>
                            Choose a compatible port
                        </span>
                    </div>

                    {connected && (
                        <button
                            type="button"
                            className="sl-secondary sl-full"
                            disabled={disabled}
                            onClick={() =>
                                onDisconnect(
                                    device.id
                                )
                            }
                        >
                            <Unplug size={18} />

                            {device.removable &&
                                state.computerPoweredOn
                                ? "Safely eject device"
                                : "Disconnect device"}
                        </button>
                    )}
                </div>

                <div className="sl-info-panel">
                    <div className="sl-computer">
                        <Monitor size={46} />

                        <div>
                            <strong>
                                Virtual Computer
                            </strong>

                            <span
                                className={
                                    state.computerPoweredOn
                                        ? "sl-success"
                                        : "sl-muted"
                                }
                            >
                                {state.computerPoweredOn
                                    ? "Powered on"
                                    : "Powered off"}
                            </span>
                        </div>

                        <span
                            className={`sl-power-light ${state.computerPoweredOn
                                    ? "is-on"
                                    : ""
                                }`}
                        />
                    </div>

                    <button
                        type="button"
                        className="sl-secondary sl-full"
                        disabled={disabled}
                        onClick={onPower}
                    >
                        {state.computerPoweredOn
                            ? "Shut down computer"
                            : "Power on computer"}
                    </button>

                    <h3>Available interfaces</h3>

                    <div className="sl-port-list">
                        {STORAGE_PORTS.map(
                            (port) => {
                                const Icon =
                                    port.icon;

                                const installed =
                                    STORAGE_DEVICES.filter(
                                        (item) =>
                                            item.port ===
                                            port.id &&
                                            state.connectedDevices.includes(
                                                item.id
                                            )
                                    );

                                return (
                                    <button
                                        key={port.id}
                                        type="button"
                                        className="sl-port"
                                        disabled={
                                            disabled ||
                                            connected
                                        }
                                        onClick={() =>
                                            onConnect(
                                                device.id,
                                                port.id
                                            )
                                        }
                                    >
                                        <span className="sl-port-icon"><StoragePortVisual id={port.id}/>
                                        </span>

                                        <span>
                                            <strong>
                                                {
                                                    port.name
                                                }
                                            </strong>

                                            <small>
                                                {
                                                    port.description
                                                }
                                            </small>

                                            {installed.length >
                                                0 && (
                                                    <small className="sl-success">
                                                        {installed
                                                            .map(
                                                                (
                                                                    item
                                                                ) =>
                                                                    item.shortName
                                                            )
                                                            .join(
                                                                ", "
                                                            )}
                                                    </small>
                                                )}
                                        </span>

                                        <ChevronRight
                                            size={18}
                                        />
                                    </button>
                                );
                            }
                        )}
                    </div>
                </div>
            </div>

            <div className="sl-activity-footer">
                <span>
                    Connect all five devices, then
                    power on the computer.
                </span>

                <button
                    type="button"
                    className="sl-primary"
                    onClick={onNext}
                >
                    Open File Manager
                    <ArrowRight size={18} />
                </button>
            </div>
        </div>
    );
}

// ============================================================
// STORAGE CAPACITY BAR
// ============================================================

function CapacityBar({ state, deviceId }) {
    const device = DEVICE_MAP[deviceId];

    const used = getUsedSpace(state, deviceId);
    const capacity = device.capacity * 1000;

    const percentage = Math.min(
        100,
        (used / capacity) * 100
    );

    return (
        <div className="sl-capacity">
            <div className="sl-capacity-label">
                <span>
                    Used: {formatSize(used)}
                </span>

                <span>
                    Free:{" "}
                    {formatSize(
                        getFreeSpace(
                            state,
                            deviceId
                        )
                    )}
                </span>
            </div>

            <div className="sl-progress-track">
                <div
                    style={{
                        width: `${percentage}%`,
                        background: device.color,
                    }}
                />
            </div>

            <small>
                Total capacity: {device.capacity} GB
            </small>
        </div>
    );
}

// ============================================================
// ACTIVITY 3: VIRTUAL FILE MANAGER
// ============================================================

function FileManagerActivity({
    state,
    device,
    disabled,
    onCreateFile,
    onCopyFile,
    onMoveFile,
    onDeleteFile,
    onDisconnect,
    onSelectDevice,
    onNext,
    onBack,
}) {
    const [selectedSource, setSelectedSource] =
        useState("document");

    const [fileName, setFileName] = useState(
        "My Computer Notes.txt"
    );

    const [destination, setDestination] =
        useState("ssd");

    const connected =
        state.connectedDevices.includes(
            device.id
        );

    const available =
        state.computerPoweredOn && connected;

    const files = state.files[device.id] || [];

    const sourceFile = SOURCE_FILES.find(
        (file) => file.id === selectedSource
    );

    const destinations = STORAGE_DEVICES.filter(
        (item) =>
            item.id !== device.id &&
            state.connectedDevices.includes(
                item.id
            )
    );

    const target = destinations.some(
        (item) => item.id === destination
    )
        ? destination
        : destinations[0]?.id || "";

    const tasks = [
        {
            id: "fileCreated",
            text: "Create a new file",
        },
        {
            id: "fileCopied",
            text: "Copy a file to a storage device",
        },
        {
            id: "fileMoved",
            text: "Move a file between two devices",
        },
        {
            id: "fileDeleted",
            text: "Delete a file",
        },
        {
            id: "usbEjected",
            text: "Safely eject the USB drive",
        },
    ];

    return (
        <div className="sl-activity">
            <div className="sl-section-heading">
                <div>
                    <span className="sl-eyebrow">
                        Activity 03
                    </span>

                    <h2>Virtual File Manager</h2>

                    <p>
                        Practice creating, copying,
                        moving and deleting files.
                    </p>
                </div>
            </div>

            <div className="sl-file-layout">
                <aside className="sl-file-sidebar">
                    <h3>Connected drives</h3>

                    {STORAGE_DEVICES.map(
                        (item) => {
                            const Icon = item.icon;

                            const active =
                                item.id ===
                                device.id;

                            const attached =
                                state.connectedDevices.includes(
                                    item.id
                                );

                            return (
                                <button
                                    type="button"
                                    key={item.id}
                                    className={`sl-drive-link ${active
                                            ? "is-selected"
                                            : ""
                                        }`}
                                    onClick={() =>
                                        onSelectDevice(
                                            item.id
                                        )
                                    }
                                >
                                    <StorageThumbnail device={item}/>

                                    <span>
                                        <strong>
                                            {
                                                item.shortName
                                            }
                                        </strong>

                                        <small>
                                            {attached
                                                ? `${item.capacity} GB`
                                                : "Disconnected"}
                                        </small>
                                    </span>
                                </button>
                            );
                        }
                    )}

                    <div className="sl-task-list">
                        <h3>Practical tasks</h3>

                        {tasks.map((task) => (
                            <div
                                key={task.id}
                                className={
                                    state.tasks[
                                        task.id
                                    ]
                                        ? "is-done"
                                        : ""
                                }
                            >
                                <CheckCircle2
                                    size={18}
                                />

                                <span>
                                    {task.text}
                                </span>
                            </div>
                        ))}
                    </div>
                </aside>

                <div className="sl-file-content">
                    <div className="sl-file-toolbar">
                        <div>
                            <FolderOpen size={24} />

                            <strong>
                                {device.shortName}
                            </strong>
                        </div>

                        <span className="sl-pill">
                            {files.length} files
                        </span>
                    </div>

                    <CapacityBar
                        state={state}
                        deviceId={device.id}
                    />

                    {!available && !disabled ? (
                        <div className="sl-empty">
                            <AlertTriangle
                                size={42}
                            />

                            <h3>
                                Storage device
                                unavailable
                            </h3>

                            <p>
                                Connect the device
                                and power on the
                                computer to access
                                its files.
                            </p>

                            <button
                                type="button"
                                className="sl-primary"
                                onClick={onBack}
                            >
                                Return to connections
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="sl-file-actions">
                                <div className="sl-action-box">
                                    <label>
                                        Create a
                                        text file
                                    </label>

                                    <input
                                        value={
                                            fileName
                                        }
                                        maxLength={
                                            100
                                        }
                                        disabled={
                                            disabled
                                        }
                                        onChange={(
                                            event
                                        ) =>
                                            setFileName(
                                                event
                                                    .target
                                                    .value
                                            )
                                        }
                                    />

                                    <button
                                        type="button"
                                        className="sl-primary"
                                        disabled={
                                            disabled ||
                                            !fileName.trim()
                                        }
                                        onClick={() =>
                                            onCreateFile(
                                                device.id,
                                                fileName
                                            )
                                        }
                                    >
                                        <Plus
                                            size={
                                                17
                                            }
                                        />
                                        Create File
                                    </button>
                                </div>

                                <div className="sl-action-box">
                                    <label>
                                        Copy from
                                        sample files
                                    </label>

                                    <select
                                        value={
                                            selectedSource
                                        }
                                        disabled={
                                            disabled
                                        }
                                        onChange={(
                                            event
                                        ) =>
                                            setSelectedSource(
                                                event
                                                    .target
                                                    .value
                                            )
                                        }
                                    >
                                        {SOURCE_FILES.map(
                                            (
                                                file
                                            ) => (
                                                <option
                                                    key={
                                                        file.id
                                                    }
                                                    value={
                                                        file.id
                                                    }
                                                >
                                                    {
                                                        file.name
                                                    }{" "}
                                                    (
                                                    {formatSize(
                                                        file.size
                                                    )}
                                                    )
                                                </option>
                                            )
                                        )}
                                    </select>

                                    <button
                                        type="button"
                                        className="sl-primary"
                                        disabled={
                                            disabled ||
                                            !sourceFile
                                        }
                                        onClick={() =>
                                            onCopyFile(
                                                device.id,
                                                sourceFile
                                            )
                                        }
                                    >
                                        <Copy
                                            size={
                                                17
                                            }
                                        />
                                        Copy File
                                    </button>
                                </div>
                            </div>

                            <div className="sl-destination">
                                <label>
                                    Move files to:
                                </label>

                                <select
                                    value={target}
                                    disabled={
                                        disabled ||
                                        !destinations.length
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setDestination(
                                            event
                                                .target
                                                .value
                                        )
                                    }
                                >
                                    {!destinations.length && (
                                        <option value="">
                                            Connect
                                            another
                                            device
                                        </option>
                                    )}

                                    {destinations.map(
                                        (item) => (
                                            <option
                                                key={
                                                    item.id
                                                }
                                                value={
                                                    item.id
                                                }
                                            >
                                                {
                                                    item.name
                                                }
                                            </option>
                                        )
                                    )}
                                </select>
                            </div>

                            <div className="sl-files">
                                {files.length ===
                                    0 ? (
                                    <div className="sl-empty">
                                        <Folder
                                            size={
                                                44
                                            }
                                        />

                                        <h3>
                                            No
                                            practice
                                            files
                                        </h3>

                                        <p>
                                            Create
                                            or copy
                                            a file
                                            to this
                                            drive.
                                        </p>
                                    </div>
                                ) : (
                                    files.map(
                                        (file) => {
                                            const Icon =
                                                FILE_ICONS[
                                                file
                                                    .type
                                                ] ||
                                                File;

                                            return (
                                                <div
                                                    key={
                                                        file.id
                                                    }
                                                    className="sl-file-row"
                                                >
                                                    <span className="sl-file-icon">
                                                        <Icon
                                                            size={
                                                                25
                                                            }
                                                        />
                                                    </span>

                                                    <div className="sl-file-name">
                                                        <strong>
                                                            {
                                                                file.name
                                                            }
                                                        </strong>

                                                        <small>
                                                            {formatSize(
                                                                file.size
                                                            )}
                                                        </small>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        className="sl-icon-button"
                                                        title="Move file"
                                                        aria-label={`Move ${file.name}`}
                                                        disabled={
                                                            disabled ||
                                                            !target
                                                        }
                                                        onClick={() =>
                                                            onMoveFile(
                                                                device.id,
                                                                target,
                                                                file.id
                                                            )
                                                        }
                                                    >
                                                        <ArrowRight
                                                            size={
                                                                18
                                                            }
                                                        />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="sl-icon-button sl-danger"
                                                        title="Delete file"
                                                        aria-label={`Delete ${file.name}`}
                                                        disabled={
                                                            disabled
                                                        }
                                                        onClick={() =>
                                                            onDeleteFile(
                                                                device.id,
                                                                file.id
                                                            )
                                                        }
                                                    >
                                                        <Trash2
                                                            size={
                                                                18
                                                            }
                                                        />
                                                    </button>
                                                </div>
                                            );
                                        }
                                    )
                                )}
                            </div>
                        </>
                    )}

                    {device.removable &&
                        connected &&
                        state.computerPoweredOn && (
                            <button
                                type="button"
                                className="sl-secondary sl-full"
                                disabled={disabled}
                                onClick={() =>
                                    onDisconnect(
                                        device.id
                                    )
                                }
                            >
                                <Unplug size={18} />
                                Safely Eject{" "}
                                {device.shortName}
                            </button>
                        )}
                </div>
            </div>

            <div className="sl-activity-footer">
                <span>
                    Complete all five file management
                    tasks.
                </span>

                <button
                    type="button"
                    className="sl-primary"
                    onClick={onNext}
                >
                    Storage Performance
                    <ArrowRight size={18} />
                </button>
            </div>
        </div>
    );
}

// ============================================================
// ACTIVITY 4: PERFORMANCE EXPERIMENT
// ============================================================

function PerformanceActivity({
    state,
    device,
    disabled,
    onTest,
    onNext,
}) {
    const [fileSize, setFileSize] =
        useState(2000);

    const [running, setRunning] =
        useState(false);

    const [result, setResult] =
        useState(null);

    const [progress, setProgress] =
        useState(0);

    const timerRef = useRef(null);

    const connected =
        state.connectedDevices.includes(
            device.id
        );

    const estimatedTime =
        fileSize / device.speed;

    useEffect(() => {
        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
        }

        setRunning(false);
        setProgress(0);
        setResult(null);
    }, [device.id]);

    function runTest() {
        if (
            disabled ||
            running ||
            !connected ||
            !state.computerPoweredOn
        ) {
            return;
        }

        if (
            fileSize >
            getFreeSpace(state, device.id)
        ) {
            setResult({
                error:
                    "Not enough free storage space for this test.",
            });

            return;
        }

        const testDevice = device.id;
        const testSize = fileSize;
        const testTime = estimatedTime;

        setRunning(true);
        setResult(null);
        setProgress(0);

        const duration = Math.max(
            900,
            Math.min(3500, testTime * 200)
        );

        const start = Date.now();

        timerRef.current = setInterval(() => {
            const percentage = Math.min(
                100,
                ((Date.now() - start) /
                    duration) *
                100
            );

            setProgress(percentage);

            if (percentage >= 100) {
                clearInterval(timerRef.current);
                timerRef.current = null;

                setRunning(false);

                setResult({
                    deviceId: testDevice,
                    size: testSize,
                    seconds: testTime,
                });

                onTest(testDevice);
            }
        }, 40);
    }

    return (
        <div className="sl-activity">
            <div className="sl-section-heading">
                <div>
                    <span className="sl-eyebrow">
                        Activity 04
                    </span>

                    <h2>Storage Performance</h2>

                    <p>
                        Compare how long different
                        storage devices take to
                        transfer the same file.
                    </p>
                </div>

                <span className="sl-counter">
                    {state.performanceTests.length}/5
                    tested
                </span>
            </div>

            <div className="sl-performance-grid">
                <div className="sl-info-panel">
                    <h3>Transfer speed experiment</h3>

                    <div className="sl-model-stage sl-small-stage">
                        <StorageDeviceModel
                            device={device}
                        />
                    </div>

                    <strong>{device.name}</strong>

                    <div className="sl-range-label">
                        <label>Test file size</label>

                        <strong>
                            {formatSize(fileSize)}
                        </strong>
                    </div>

                    <input
                        type="range"
                        min="100"
                        max="10000"
                        step="100"
                        value={fileSize}
                        disabled={
                            disabled || running
                        }
                        onChange={(event) => {
                            setFileSize(
                                Number(
                                    event.target.value
                                )
                            );

                            setResult(null);
                            setProgress(0);
                        }}
                    />

                    <div className="sl-spec-grid">
                        <div>
                            <small>
                                Transfer speed
                            </small>

                            <strong>
                                {device.speed} MB/s
                            </strong>
                        </div>

                        <div>
                            <small>
                                Estimated time
                            </small>

                            <strong>
                                {estimatedTime.toFixed(
                                    2
                                )}{" "}
                                seconds
                            </strong>
                        </div>
                    </div>

                    <div className="sl-progress-track">
                        <div
                            style={{
                                width: `${progress}%`,
                                background:
                                    device.color,
                            }}
                        />
                    </div>

                    <button
                        type="button"
                        className="sl-primary"
                        disabled={
                            disabled ||
                            running ||
                            !connected ||
                            !state.computerPoweredOn
                        }
                        onClick={runTest}
                    >
                        <Gauge size={19} />

                        {running
                            ? `Testing ${Math.round(
                                progress
                            )}%`
                            : "Run Transfer Test"}
                    </button>

                    {!connected && (
                        <div className="sl-notice">
                            <Info size={18} />
                            Connect this device
                            before testing.
                        </div>
                    )}

                    {result?.error && (
                        <div className="sl-notice sl-error-notice">
                            <AlertTriangle
                                size={18}
                            />
                            {result.error}
                        </div>
                    )}

                    {result &&
                        !result.error &&
                        result.deviceId ===
                        device.id && (
                            <div className="sl-notice sl-success-notice">
                                <CheckCircle2
                                    size={20}
                                />

                                <span>
                                    Test completed:
                                    {" "}
                                    {formatSize(
                                        result.size
                                    )}{" "}
                                    in an estimated{" "}
                                    {result.seconds.toFixed(
                                        2
                                    )}{" "}
                                    seconds.
                                </span>
                            </div>
                        )}

                    <small className="sl-muted">
                        This is a simulated test.
                        It does not write a real
                        file or consume storage.
                    </small>
                </div>

                <div className="sl-info-panel">
                    <h3>Storage speed comparison</h3>

                    <p>
                        Example sequential transfer
                        speeds in MB/s.
                    </p>

                    <div className="sl-speed-chart">
                        {[...STORAGE_DEVICES]
                            .sort(
                                (a, b) =>
                                    b.speed -
                                    a.speed
                            )
                            .map((item) => (
                                <div
                                    key={item.id}
                                    className="sl-chart-row"
                                >
                                    <div>
                                        <strong>
                                            {
                                                item.shortName
                                            }
                                        </strong>

                                        <span>
                                            {
                                                item.speed
                                            }{" "}
                                            MB/s
                                        </span>
                                    </div>

                                    <div className="sl-chart-track">
                                        <div
                                            style={{
                                                width: `${(item.speed /
                                                        3500) *
                                                    100
                                                    }%`,
                                                background:
                                                    item.color,
                                            }}
                                        />
                                    </div>

                                    <small>
                                        {(
                                            fileSize /
                                            item.speed
                                        ).toFixed(
                                            2
                                        )}{" "}
                                        seconds for{" "}
                                        {formatSize(
                                            fileSize
                                        )}
                                    </small>
                                </div>
                            ))}
                    </div>

                    <div className="sl-notice">
                        <Info size={18} />

                        <span>
                            Transfer time is
                            calculated by dividing
                            file size in MB by
                            transfer speed in MB/s.
                            Real-world performance
                            varies.
                        </span>
                    </div>

                    <h3>Completed experiments</h3>

                    <div className="sl-task-list">
                        {STORAGE_DEVICES.map(
                            (item) => (
                                <div
                                    key={item.id}
                                    className={
                                        state.performanceTests.includes(
                                            item.id
                                        )
                                            ? "is-done"
                                            : ""
                                    }
                                >
                                    <CheckCircle2
                                        size={18}
                                    />

                                    <span>
                                        {
                                            item.name
                                        }
                                    </span>
                                </div>
                            )
                        )}
                    </div>
                </div>
            </div>

            <div className="sl-activity-footer">
                <span>
                    Run an experiment on every
                    storage device.
                </span>

                <button
                    type="button"
                    className="sl-primary"
                    onClick={onNext}
                >
                    Start Assessment
                    <ArrowRight size={18} />
                </button>
            </div>
        </div>
    );
}

// ============================================================
// ACTIVITY 5: ASSESSMENT
// ============================================================

function AssessmentActivity({
    state,
    questionIndex,
    disabled,
    onAnswer,
    onNavigate,
}) {
    const question =
        STORAGE_QUESTIONS[questionIndex];

    const progress =
        getStorageProgress(state);

    const ready = storageReady(state);

    return (
        <div className="sl-activity">
            <div className="sl-section-heading">
                <div>
                    <span className="sl-eyebrow">
                        Activity 05
                    </span>

                    <h2>Knowledge Assessment</h2>

                    <p>
                        Answer every question using
                        what you learned during the
                        storage experiments.
                    </p>
                </div>

                <span className="sl-counter">
                    {progress.answered}/
                    {STORAGE_QUESTIONS.length}
                    {" "}answered
                </span>
            </div>

            <div className="sl-assessment-grid">
                <div className="sl-question-panel">
                    <div className="sl-question-numbers">
                        {STORAGE_QUESTIONS.map(
                            (item, index) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    className={`sl-question-number ${index ===
                                            questionIndex
                                            ? "is-selected"
                                            : ""
                                        } ${state.answers[
                                            item.id
                                        ]
                                            ? "is-answered"
                                            : ""
                                        }`}
                                    onClick={() =>
                                        onNavigate(
                                            index
                                        )
                                    }
                                >
                                    {index + 1}
                                </button>
                            )
                        )}
                    </div>

                    <span className="sl-eyebrow">
                        Question {questionIndex + 1}
                        {" "}of{" "}
                        {STORAGE_QUESTIONS.length}
                    </span>

                    <h3>{question.question}</h3>

                    <div className="sl-options">
                        {question.options.map(
                            (option) => (
                                <button
                                    type="button"
                                    key={option.id}
                                    disabled={
                                        disabled
                                    }
                                    aria-pressed={
                                        state.answers[
                                        question
                                            .id
                                        ] ===
                                        option.id
                                    }
                                    className={`sl-option ${state.answers[
                                            question
                                                .id
                                        ] ===
                                            option.id
                                            ? "is-selected"
                                            : ""
                                        }`}
                                    onClick={() =>
                                        onAnswer(
                                            question.id,
                                            option.id
                                        )
                                    }
                                >
                                    <span className="sl-option-letter">
                                        {option.id.toUpperCase()}
                                    </span>

                                    <span>
                                        {option.text}
                                    </span>

                                    {state.answers[
                                        question.id
                                    ] ===
                                        option.id && (
                                            <CheckCircle2
                                                size={
                                                    20
                                                }
                                            />
                                        )}
                                </button>
                            )
                        )}
                    </div>

                    <div className="sl-question-navigation">
                        <button
                            type="button"
                            className="sl-secondary"
                            disabled={
                                questionIndex ===
                                0
                            }
                            onClick={() =>
                                onNavigate(
                                    questionIndex -
                                    1
                                )
                            }
                        >
                            <ChevronLeft
                                size={18}
                            />
                            Previous
                        </button>

                        <button
                            type="button"
                            className="sl-primary"
                            disabled={
                                questionIndex ===
                                STORAGE_QUESTIONS.length -
                                1
                            }
                            onClick={() =>
                                onNavigate(
                                    questionIndex +
                                    1
                                )
                            }
                        >
                            Next Question
                            <ChevronRight
                                size={18}
                            />
                        </button>
                    </div>
                </div>

                <div className="sl-info-panel">
                    <ClipboardCheck size={32} />

                    <h3>Submission checklist</h3>

                    <div className="sl-summary-list">
                        <div>
                            <span>
                                Device inspection
                            </span>

                            <strong>
                                {progress.inspected}/5
                            </strong>
                        </div>

                        <div>
                            <span>
                                Device connections
                            </span>

                            <strong>
                                {progress.connected}/5
                            </strong>
                        </div>

                        <div>
                            <span>
                                File management
                            </span>

                            <strong>
                                {progress.completedTasks}/5
                            </strong>
                        </div>

                        <div>
                            <span>
                                Performance tests
                            </span>

                            <strong>
                                {progress.tested}/5
                            </strong>
                        </div>

                        <div>
                            <span>
                                Assessment answers
                            </span>

                            <strong>
                                {progress.answered}/8
                            </strong>
                        </div>

                        <div>
                            <span>
                                Computer power
                            </span>

                            <strong>
                                {state.computerPoweredOn
                                    ? "On"
                                    : "Off"}
                            </strong>
                        </div>
                    </div>

                    <div className="sl-progress-track">
                        <div
                            style={{
                                width: `${progress.percentage}%`,
                            }}
                        />
                    </div>

                    <strong>
                        {progress.percentage}%
                        completed
                    </strong>

                    {ready ? (
                        <div className="sl-notice sl-success-notice">
                            <CheckCircle2
                                size={22}
                            />

                            <span>
                                {disabled
                                    ? "All laboratory activities completed."
                                    : "Your laboratory is ready. Use the main Submit Laboratory button to receive your score and complete assessment feedback."}
                            </span>
                        </div>
                    ) : (
                        <div className="sl-notice">
                            <Info size={20} />

                            <span>
                                Complete every
                                practical task and
                                answer all questions
                                before submitting.
                            </span>
                        </div>
                    )}

                    <div className="sl-detail">
                        <strong>
                            Assessment feedback
                        </strong>

                        <p>
                            After submission, you
                            will see the correct
                            answer and explanation
                            for every question,
                            including questions you
                            answered correctly.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

// ============================================================
// MAIN STORAGE LABORATORY ENGINE
// ============================================================

export default function StorageLab({
    state,
    configuration = {},
    disabled = false,
    onChange,
}) {
    const readOnly =
        disabled ||
        typeof onChange !== "function";

    const {
        workspace,
        workspaceRef,
        commit,
    } = useStorageWorkspace(
        state,
        onChange,
        readOnly
    );

    const [notice, setNotice] = useState(null);

    const [showReset, setShowReset] =
        useState(false);

    const [reviewSection, setReviewSection] =
        useState(null);

    const [reviewDevice, setReviewDevice] =
        useState(null);

    const [
        reviewQuestion,
        setReviewQuestion,
    ] = useState(null);

    const activeSection = readOnly
        ? reviewSection ||
        workspace.activeSection
        : workspace.activeSection;

    const selectedDevice = readOnly
        ? reviewDevice ||
        workspace.selectedDevice
        : workspace.selectedDevice;

    const questionIndex = readOnly
        ? reviewQuestion ??
        workspace.questionIndex
        : workspace.questionIndex;

    const device =
        DEVICE_MAP[selectedDevice] ||
        DEVICE_MAP.hdd;

    const progress =
        getStorageProgress(workspace);

    const config = safeObject(configuration);

    function notify(message, type = "success") {
        setNotice({ message, type });
    }

    function applyUpdate(
        changes,
        message = ""
    ) {
        const saved = commit(changes);

        if (!saved) {
            notify(
                "Unable to update the workspace.",
                "error"
            );

            return false;
        }

        if (message) {
            notify(message);
        }

        return true;
    }

    function navigate(section) {
        if (
            !SECTIONS.some(
                (item) => item.id === section
            )
        ) {
            return;
        }

        setNotice(null);

        if (readOnly) {
            setReviewSection(section);
            return;
        }

        commit({
            activeSection: section,
        });
    }

    function selectDevice(deviceId) {
        if (!DEVICE_MAP[deviceId]) return;

        setNotice(null);

        if (readOnly) {
            setReviewDevice(deviceId);
            return;
        }

        commit({
            selectedDevice: deviceId,
        });
    }

    function inspectDevice(deviceId) {
        if (readOnly) return;

        applyUpdate(
            (previous) => ({
                inspectedDevices: [
                    ...new Set([
                        ...previous.inspectedDevices,
                        deviceId,
                    ]),
                ],
            }),
            `${DEVICE_MAP[deviceId].name} inspected successfully.`
        );
    }

    function connectDevice(
        deviceId,
        portId
    ) {
        if (readOnly) return;

        const current = workspaceRef.current;
        const selected = DEVICE_MAP[deviceId];

        if (!selected) return;

        if (
            current.connectedDevices.includes(
                deviceId
            )
        ) {
            return;
        }

        if (selected.port !== portId) {
            notify(
                `Incorrect connection. ${selected.name} requires ${selected.interface}.`,
                "error"
            );

            return;
        }

        if (
            !selected.removable &&
            current.computerPoweredOn
        ) {
            notify(
                "Shut down the computer before connecting an internal storage device.",
                "error"
            );

            return;
        }

        applyUpdate(
            (previous) => ({
                connectedDevices: [
                    ...new Set([
                        ...previous.connectedDevices,
                        deviceId,
                    ]),
                ],

                connectionHistory: [
                    ...new Set([
                        ...previous.connectionHistory,
                        deviceId,
                    ]),
                ],
            }),
            `${selected.name} connected successfully.`
        );
    }

    function disconnectDevice(deviceId) {
        if (readOnly) return;

        const current = workspaceRef.current;
        const selected = DEVICE_MAP[deviceId];

        if (
            !selected ||
            !current.connectedDevices.includes(
                deviceId
            )
        ) {
            return;
        }

        if (
            !selected.removable &&
            current.computerPoweredOn
        ) {
            notify(
                "Shut down the computer before removing an internal storage device.",
                "error"
            );

            return;
        }

        const safelyEjected =
            selected.removable &&
            current.computerPoweredOn;

        applyUpdate(
            (previous) => ({
                connectedDevices:
                    previous.connectedDevices.filter(
                        (id) => id !== deviceId
                    ),

                tasks: {
                    ...previous.tasks,

                    usbEjected:
                        previous.tasks.usbEjected ||
                        (deviceId ===
                            "usb_flash_drive" &&
                            safelyEjected),
                },
            }),
            safelyEjected
                ? `${selected.name} safely ejected.`
                : `${selected.name} disconnected.`
        );
    }

    function togglePower() {
        if (readOnly) return;

        const current = workspaceRef.current;

        applyUpdate(
            {
                computerPoweredOn:
                    !current.computerPoweredOn,
            },
            current.computerPoweredOn
                ? "Computer shut down. Stored files have been preserved."
                : "Virtual computer powered on."
        );
    }

    function canAccessDevice(
        current,
        deviceId
    ) {
        return (
            DEVICE_IDS.includes(deviceId) &&
            current.computerPoweredOn &&
            current.connectedDevices.includes(
                deviceId
            )
        );
    }

    function validateFileDestination(
        current,
        deviceId,
        file
    ) {
        if (
            !canAccessDevice(
                current,
                deviceId
            )
        ) {
            notify(
                "The destination drive is unavailable.",
                "error"
            );

            return false;
        }

        if (
            current.files[deviceId].length >=
            200
        ) {
            notify(
                "This practice drive has reached its file limit.",
                "error"
            );

            return false;
        }

        if (
            file.size >
            getFreeSpace(current, deviceId)
        ) {
            notify(
                "Insufficient storage space.",
                "error"
            );

            return false;
        }

        if (
            current.files[deviceId].some(
                (item) =>
                    item.name.toLowerCase() ===
                    file.name.toLowerCase()
            )
        ) {
            notify(
                "A file with this name already exists on the destination drive.",
                "error"
            );

            return false;
        }

        return true;
    }

    function createFile(
        deviceId,
        requestedName
    ) {
        if (readOnly) return;

        const current = workspaceRef.current;

        const name = String(
            requestedName || ""
        ).trim();

        if (
            !name ||
            name.length > 100 ||
            /[\\/:*?"<>|]/.test(name)
        ) {
            notify(
                "Enter a valid file name.",
                "error"
            );

            return;
        }

        const file = {
            id: createFileId(),
            name: name.endsWith(".txt")
                ? name
                : `${name}.txt`,
            size: 1,
            type: "document",
        };

        if (
            !validateFileDestination(
                current,
                deviceId,
                file
            )
        ) {
            return;
        }

        applyUpdate(
            (previous) => ({
                files: {
                    ...previous.files,

                    [deviceId]: [
                        ...previous.files[
                        deviceId
                        ],
                        file,
                    ],
                },

                tasks: {
                    ...previous.tasks,
                    fileCreated: true,
                },
            }),
            `${file.name} created successfully.`
        );
    }

    function copyFile(deviceId, source) {
        if (readOnly) return;

        const current = workspaceRef.current;

        const original = SOURCE_FILES.find(
            (item) =>
                item.id === source?.id
        );

        if (!original) return;

        const file = {
            ...original,
            id: createFileId(),
        };

        if (
            !validateFileDestination(
                current,
                deviceId,
                file
            )
        ) {
            return;
        }

        applyUpdate(
            (previous) => ({
                files: {
                    ...previous.files,

                    [deviceId]: [
                        ...previous.files[
                        deviceId
                        ],
                        file,
                    ],
                },

                tasks: {
                    ...previous.tasks,
                    fileCopied: true,
                },
            }),
            `${file.name} copied to ${DEVICE_MAP[deviceId].shortName}.`
        );
    }

    function moveFile(
        sourceId,
        destinationId,
        fileId
    ) {
        if (readOnly) return;

        const current = workspaceRef.current;

        if (
            sourceId === destinationId ||
            !canAccessDevice(
                current,
                sourceId
            )
        ) {
            return;
        }

        const file =
            current.files[sourceId].find(
                (item) => item.id === fileId
            );

        if (!file) return;

        if (
            !validateFileDestination(
                current,
                destinationId,
                file
            )
        ) {
            return;
        }

        applyUpdate(
            (previous) => ({
                files: {
                    ...previous.files,

                    [sourceId]:
                        previous.files[
                            sourceId
                        ].filter(
                            (item) =>
                                item.id !==
                                fileId
                        ),

                    [destinationId]: [
                        ...previous.files[
                        destinationId
                        ],
                        file,
                    ],
                },

                tasks: {
                    ...previous.tasks,
                    fileMoved: true,
                },
            }),
            `${file.name} moved to ${DEVICE_MAP[destinationId].shortName}.`
        );
    }

    function deleteFile(
        deviceId,
        fileId
    ) {
        if (readOnly) return;

        const current = workspaceRef.current;

        if (
            !canAccessDevice(
                current,
                deviceId
            )
        ) {
            return;
        }

        const file =
            current.files[deviceId].find(
                (item) => item.id === fileId
            );

        if (!file) return;

        applyUpdate(
            (previous) => ({
                files: {
                    ...previous.files,

                    [deviceId]:
                        previous.files[
                            deviceId
                        ].filter(
                            (item) =>
                                item.id !==
                                fileId
                        ),
                },

                tasks: {
                    ...previous.tasks,
                    fileDeleted: true,
                },
            }),
            `${file.name} deleted. Storage space has been released.`
        );
    }

    function completeTest(deviceId) {
        if (readOnly) return;

        const current = workspaceRef.current;

        if (
            !canAccessDevice(
                current,
                deviceId
            )
        ) {
            return;
        }

        applyUpdate(
            (previous) => ({
                performanceTests: [
                    ...new Set([
                        ...previous.performanceTests,
                        deviceId,
                    ]),
                ],
            }),
            `${DEVICE_MAP[deviceId].name} performance test completed.`
        );
    }

    function answerQuestion(
        questionId,
        answer
    ) {
        if (readOnly) return;

        const question =
            STORAGE_QUESTIONS.find(
                (item) =>
                    item.id === questionId
            );

        if (
            !question ||
            !question.options.some(
                (option) =>
                    option.id === answer
            )
        ) {
            return;
        }

        commit((previous) => ({
            answers: {
                ...previous.answers,
                [questionId]: answer,
            },
        }));
    }

    function navigateQuestion(index) {
        const next = Math.max(
            0,
            Math.min(
                STORAGE_QUESTIONS.length - 1,
                index
            )
        );

        if (readOnly) {
            setReviewQuestion(next);
            return;
        }

        commit({
            questionIndex: next,
        });
    }

    function resetLaboratory() {
        if (readOnly) return;

        if (
            applyUpdate(
                normalizeStorageState(
                    EMPTY_STORAGE
                ),
                "Storage laboratory reset."
            )
        ) {
            setShowReset(false);
        }
    }

    return (
        <div className="sl-root">
            {/* LABORATORY HEADER */}

            <header className="sl-header">
                <div className="sl-header-main">
                    <span className="sl-header-icon">
                        <img src="/branding/logofirst.JPG" alt="First Tech Academy"/>
                    </span>

                    <div>
                        <span className="sl-eyebrow">
                            FIRST TECH ACADEMY • Form 1 • Term 1
                        </span>

                        <small className="sl-motto">Education. simplified.</small>
                        <h1>
                            {config.title ||
                                "Computer Storage Laboratory"}
                        </h1>

                        <p>
                            {config.description ||
                                "Explore storage devices, manage files and compare storage performance."}
                        </p>
                    </div>
                </div>

                <div className="sl-header-actions">
                    <span className="sl-pill">
                        {readOnly
                            ? "Review mode"
                            : "Interactive lab"}
                    </span>

                    {!readOnly && (
                        <button
                            type="button"
                            className="sl-icon-button"
                            title="Reset laboratory"
                            aria-label="Reset laboratory"
                            onClick={() =>
                                setShowReset(true)
                            }
                        >
                            <RotateCcw
                                size={19}
                            />
                        </button>
                    )}
                </div>
            </header>

            {/* OVERALL PROGRESS */}

            <div className="sl-overall-progress">
                <div>
                    <span>
                        Laboratory progress
                    </span>

                    <strong>
                        {progress.completed}/
                        {progress.total} tasks
                    </strong>
                </div>

                <div className="sl-progress-track">
                    <div
                        style={{
                            width: `${progress.percentage}%`,
                        }}
                    />
                </div>

                <span>
                    {progress.percentage}%
                </span>
            </div>

            {/* ACTIVITY NAVIGATION */}

            <nav
                className="sl-navigation"
                aria-label="Laboratory activities"
            >
                {SECTIONS.map(
                    (section, index) => {
                        const Icon =
                            section.icon;

                        return (
                            <button
                                key={section.id}
                                type="button"
                                className={`sl-nav-button ${activeSection ===
                                        section.id
                                        ? "is-active"
                                        : ""
                                    }`}
                                aria-current={
                                    activeSection ===
                                        section.id
                                        ? "step"
                                        : undefined
                                }
                                onClick={() =>
                                    navigate(
                                        section.id
                                    )
                                }
                            >
                                <span className="sl-nav-icon">
                                    <Icon
                                        size={21}
                                    />
                                </span>

                                <span>
                                    <small>
                                        Activity{" "}
                                        {index + 1}
                                    </small>

                                    <strong>
                                        {
                                            section.title
                                        }
                                    </strong>
                                </span>
                            </button>
                        );
                    }
                )}
            </nav>

            {/* STATUS MESSAGE */}

            {notice && (
                <div
                    role="status"
                    className={`sl-notice ${notice.type === "error"
                            ? "sl-error-notice"
                            : "sl-success-notice"
                        }`}
                >
                    {notice.type === "error" ? (
                        <AlertTriangle
                            size={20}
                        />
                    ) : (
                        <CheckCircle2
                            size={20}
                        />
                    )}

                    <span>{notice.message}</span>

                    <button
                        type="button"
                        className="sl-icon-button"
                        aria-label="Dismiss message"
                        onClick={() =>
                            setNotice(null)
                        }
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* STORAGE DEVICE SELECTION */}

            {activeSection !==
                "assessment" && (
                    <DeviceSelector
                        selectedDevice={
                            selectedDevice
                        }
                        inspectedDevices={
                            workspace.inspectedDevices
                        }
                        connectedDevices={
                            workspace.connectedDevices
                        }
                        onSelect={selectDevice}
                    />
                )}

            {/* ACTIVE LABORATORY ACTIVITY */}

            {activeSection === "explore" && (
                <ExploreActivity
                    state={workspace}
                    device={device}
                    disabled={readOnly}
                    onInspect={inspectDevice}
                    onNext={() =>
                        navigate("connect")
                    }
                />
            )}

            {activeSection === "connect" && (
                <ConnectActivity
                    state={workspace}
                    device={device}
                    disabled={readOnly}
                    onConnect={connectDevice}
                    onDisconnect={
                        disconnectDevice
                    }
                    onPower={togglePower}
                    onNext={() =>
                        navigate("files")
                    }
                />
            )}

            {activeSection === "files" && (
                <FileManagerActivity
                    state={workspace}
                    device={device}
                    disabled={readOnly}
                    onCreateFile={createFile}
                    onCopyFile={copyFile}
                    onMoveFile={moveFile}
                    onDeleteFile={deleteFile}
                    onDisconnect={
                        disconnectDevice
                    }
                    onSelectDevice={
                        selectDevice
                    }
                    onNext={() =>
                        navigate("performance")
                    }
                    onBack={() =>
                        navigate("connect")
                    }
                />
            )}

            {activeSection ===
                "performance" && (
                    <PerformanceActivity
                        state={workspace}
                        device={device}
                        disabled={readOnly}
                        onTest={completeTest}
                        onNext={() =>
                            navigate("assessment")
                        }
                    />
                )}

            {activeSection ===
                "assessment" && (
                    <AssessmentActivity
                        state={workspace}
                        questionIndex={
                            questionIndex
                        }
                        disabled={readOnly}
                        onAnswer={answerQuestion}
                        onNavigate={
                            navigateQuestion
                        }
                    />
                )}

            {/* RESET CONFIRMATION */}

            {showReset && !readOnly && (
                <div className="sl-reset-panel">
                    <div>
                        <AlertTriangle
                            size={24}
                        />

                        <h3>
                            Reset this laboratory?
                        </h3>
                    </div>

                    <p>
                        This will clear all storage
                        inspections, connections,
                        practice files, experiments
                        and assessment answers in
                        your current attempt.
                    </p>

                    <div className="sl-reset-actions">
                        <button
                            type="button"
                            className="sl-secondary"
                            onClick={() =>
                                setShowReset(
                                    false
                                )
                            }
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            className="sl-reset-button"
                            onClick={
                                resetLaboratory
                            }
                        >
                            Reset Laboratory
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
