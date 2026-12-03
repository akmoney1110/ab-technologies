
import React, { useEffect, useMemo, useState } from "react";
import {
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    Save,
    AlertCircle,
} from "lucide-react";

const FIELD_LABELS = {
    motherboard: "Motherboard",
    processor: "Processor",
    ram: "RAM",
    storage: "Storage",
    power_supply: "Power Supply",
    cpu_socket: "CPU Socket",
    dimm_slots: "Memory Slots",
    pcie_slot: "PCIe Slot",
    sata_connector: "SATA Connector",
    atx_power: "ATX Power Connector",
    ssd: "SSD",
    hdd: "HDD",
    rom: "ROM",
    cache: "Cache Memory",
    psu: "Power Supply Unit",
    cpu_cooler: "CPU Cooler",
    case_fan: "Case Fan",
    airflow: "Airflow",
    thermal_paste: "Thermal Paste",
    display_cable: "Display Cable",
    monitor_input: "Monitor Input",
    ram_seating: "RAM Seating",
    graphics_output: "Graphics Output",
    diagnosis: "Diagnosis",
    topology: "Network Topology",
    central_device: "Central Device",
    connection_model: "Connection Model",
    fault_isolation: "Fault Isolation",
    scalability: "Scalability",
    router: "Router",
    switch: "Switch",
    server: "Server",
    workstation: "Workstation",
    access_point: "Wireless Access Point",
    router_switch: "Router to Switch",
    switch_pc: "Switch to PC",
    switch_server: "Switch to Server",
    switch_access_point: "Switch to Access Point",
    uplink: "Network Uplink",
    physical: "Physical Layer",
    data_link: "Data Link Layer",
    network: "Network Layer",
    transport: "Transport Layer",
    application: "Application Layer",
    source_mac: "Source MAC",
    destination_mac: "Destination MAC",
    mac_table: "MAC Address Table",
    forwarding_port: "Forwarding Port",
    broadcast: "Broadcast / Flooding",
};

const getFields = (task) =>
    task?.configuration?.student?.fields || [];

const getTaskId = (task) =>
    String(task.task_id ?? task.id);

const STORAGE_PREFIX = "form4_practical_workspace";

export default function Form4StructuredExam({
    exam,
    tasks = [],
    initialWorkspace = {},
    onSave,
    onSubmit,
    saving = false,
    submitting = false,
}) {
    const [activeIndex, setActiveIndex] = useState(0);
    const [workspace, setWorkspace] = useState(initialWorkspace);
    const [savedAt, setSavedAt] = useState(null);
    const [error, setError] = useState("");

    const storageKey = `${STORAGE_PREFIX}_${exam?.id ?? "unknown"}`;

    useEffect(() => {
        try {
            const saved = localStorage.getItem(storageKey);
            setWorkspace(saved ? JSON.parse(saved) : initialWorkspace);
        } catch {
            setWorkspace(initialWorkspace);
        }
    }, [storageKey, initialWorkspace]);

    useEffect(() => {
        localStorage.setItem(storageKey, JSON.stringify(workspace));
    }, [storageKey, workspace]);

    const orderedTasks = useMemo(
        () => [...tasks].sort((a, b) => a.order - b.order),
        [tasks]
    );

    const activeTask = orderedTasks[activeIndex];
    const taskId = activeTask ? getTaskId(activeTask) : null;

    const completedCount = orderedTasks.filter((task) => {
        const fields = getFields(task);
        const answers = workspace[getTaskId(task)] || {};

        return (
            fields.length > 0 &&
            fields.every((field) =>
                String(answers[field] ?? "").trim().length > 0
            )
        );
    }).length;

    const updateAnswer = (field, value) => {
        setWorkspace((previous) => ({
            ...previous,
            [taskId]: {
                ...(previous[taskId] || {}),
                [field]: value,
            },
        }));
        setSavedAt(null);
    };

    const save = async () => {
        setError("");

        try {
            await onSave?.(workspace);
            setSavedAt(new Date());
        } catch (err) {
            setError(err.message || "Unable to save your work.");
        }
    };

    const submit = async () => {
        if (!window.confirm(
            "Submit your practical examination? You may not be able to edit your answers afterward."
        )) {
            return;
        }

        setError("");

        try {
            await onSubmit?.(workspace);
        } catch (err) {
            setError(err.message || "Unable to submit examination.");
        }
    };

    if (!activeTask) {
        return (
            <div className="rounded-xl border p-8 text-center">
                No practical examination tasks are available.
            </div>
        );
    }

    const fields = getFields(activeTask);
    const answers = workspace[taskId] || {};

    return (
        <div className="mx-auto max-w-6xl space-y-6 p-4 text-slate-900">
            <header className="rounded-2xl border bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-sm font-semibold text-blue-700">
                            FIRST TECH ACADEMY
                        </p>

                        <h1 className="mt-1 text-2xl font-bold">
                            {exam?.title || "Practical Examination"}
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            {orderedTasks.length} tasks · 50 marks
                        </p>
                    </div>

                    <div className="rounded-xl bg-blue-50 px-5 py-3 text-center">
                        <p className="text-xs text-slate-500">
                            Completed tasks
                        </p>
                        <p className="text-2xl font-bold text-blue-700">
                            {completedCount}/{orderedTasks.length}
                        </p>
                    </div>
                </div>

                <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                        className="h-full rounded-full bg-blue-600 transition-all"
                        style={{
                            width: `${(completedCount / orderedTasks.length) * 100
                                }%`,
                        }}
                    />
                </div>
            </header>

            <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
                <aside className="rounded-2xl border bg-white p-4 shadow-sm">
                    <div className="mb-4 flex items-center gap-2 font-semibold">
                        <ClipboardList size={18} />
                        Examination Tasks
                    </div>

                    <div className="space-y-2">
                        {orderedTasks.map((task, index) => {
                            const selected = index === activeIndex;
                            const taskAnswers =
                                workspace[getTaskId(task)] || {};

                            const complete = getFields(task).every(
                                (field) =>
                                    String(taskAnswers[field] ?? "").trim()
                            );

                            return (
                                <button
                                    key={getTaskId(task)}
                                    type="button"
                                    onClick={() => setActiveIndex(index)}
                                    className={`flex w-full items-center justify-between rounded-xl p-3 text-left text-sm ${selected
                                            ? "bg-blue-600 text-white"
                                            : "bg-slate-50 hover:bg-slate-100"
                                        }`}
                                >
                                    <span>
                                        Task {index + 1}
                                        <span className="block text-xs opacity-75">
                                            {task.max_marks} marks
                                        </span>
                                    </span>

                                    {complete && <CheckCircle2 size={17} />}
                                </button>
                            );
                        })}
                    </div>
                </aside>

                <main className="rounded-2xl border bg-white p-6 shadow-sm">
                    <div className="mb-5 flex justify-between gap-4">
                        <div>
                            <p className="text-sm font-semibold text-blue-600">
                                TASK {activeIndex + 1}
                            </p>

                            <h2 className="mt-2 text-xl font-bold">
                                {activeTask.title}
                            </h2>
                        </div>

                        <span className="h-fit rounded-full bg-slate-100 px-3 py-1 text-sm">
                            {activeTask.max_marks} marks
                        </span>
                    </div>

                    <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50 p-4">
                        <p className="font-semibold">Instructions</p>
                        <p className="mt-2 text-sm leading-6 text-slate-700">
                            {activeTask.instructions}
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        {fields.map((field) => (
                            <label key={field} className="block">
                                <span className="mb-2 block text-sm font-medium">
                                    {FIELD_LABELS[field] || field}
                                </span>

                                <input
                                    type="text"
                                    value={answers[field] || ""}
                                    onChange={(event) =>
                                        updateAnswer(field, event.target.value)
                                    }
                                    placeholder="Enter your answer"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                />
                            </label>
                        ))}
                    </div>

                    {error && (
                        <div className="mt-5 flex gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                            <AlertCircle size={18} />
                            {error}
                        </div>
                    )}

                    {savedAt && (
                        <p className="mt-5 text-sm text-green-700">
                            Saved at {savedAt.toLocaleTimeString()}
                        </p>
                    )}

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t pt-5">
                        <button
                            type="button"
                            disabled={activeIndex === 0}
                            onClick={() => setActiveIndex((i) => i - 1)}
                            className="flex items-center gap-2 rounded-xl border px-4 py-3 disabled:opacity-40"
                        >
                            <ChevronLeft size={17} />
                            Previous
                        </button>

                        <div className="flex gap-2">
                            <button
                                type="button"
                                disabled={saving}
                                onClick={save}
                                className="flex items-center gap-2 rounded-xl border px-4 py-3"
                            >
                                <Save size={17} />
                                Save
                            </button>

                            {activeIndex < orderedTasks.length - 1 ? (
                                <button
                                    type="button"
                                    onClick={() => setActiveIndex((i) => i + 1)}
                                    className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-white"
                                >
                                    Next
                                    <ChevronRight size={17} />
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    disabled={submitting}
                                    onClick={submit}
                                    className="rounded-xl bg-green-600 px-5 py-3 font-semibold text-white"
                                >
                                    Submit Examination
                                </button>
                            )}
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}
