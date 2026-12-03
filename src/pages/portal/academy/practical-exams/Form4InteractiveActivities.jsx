
import React, { useState } from "react";
import {
    Cpu, MemoryStick, HardDrive, CircuitBoard,
    Fan, Power, Monitor, Cable, Router, Network,
    Server, Wifi, Laptop, CheckCircle2, RotateCcw,
} from "lucide-react";

const HARDWARE_COMPONENTS = [
    { id: "motherboard", name: "Motherboard", Icon: CircuitBoard },
    { id: "cpu", name: "Processor", Icon: Cpu },
    { id: "ram", name: "RAM", Icon: MemoryStick },
    { id: "ssd", name: "SSD", Icon: HardDrive },
    { id: "psu", name: "Power Supply", Icon: Power },
    { id: "cooler", name: "CPU Cooler", Icon: Fan },
];

const NETWORK_DEVICES = [
    { id: "router", name: "Router", Icon: Router },
    { id: "switch", name: "Switch", Icon: Network },
    { id: "server", name: "Server", Icon: Server },
    { id: "pc", name: "Workstation", Icon: Laptop },
    { id: "ap", name: "Access Point", Icon: Wifi },
];

function EquipmentCard({ item, selected, onClick }) {
    const Icon = item.Icon;

    return (
        <button
            type="button"
            onClick={onClick}
            className={`flex flex-col items-center gap-3 rounded-2xl border-2 p-5 transition-all ${selected
                    ? "border-blue-600 bg-blue-50 shadow-md"
                    : "border-slate-200 bg-white hover:border-blue-300"
                }`}
        >
            <Icon
                size={34}
                className={selected ? "text-blue-600" : "text-slate-500"}
            />
            <span className="text-sm font-semibold">{item.name}</span>
            {selected && (
                <CheckCircle2 size={16} className="text-blue-600" />
            )}
        </button>
    );
}

export function HardwareActivity({ task, value = {}, onChange }) {
    const [selected, setSelected] = useState(null);

    const fields = task?.configuration?.student?.fields || [];

    const update = (field, answer) => {
        onChange({
            ...value,
            [field]: answer,
        });
    };

    return (
        <div className="space-y-6">
            <div className="rounded-2xl bg-slate-900 p-6 text-white">
                <div className="flex items-center gap-3">
                    <Monitor size={26} />
                    <div>
                        <h3 className="font-bold">Computer Hardware Laboratory</h3>
                        <p className="text-sm text-slate-300">
                            Select equipment and complete the assigned activities.
                        </p>
                    </div>
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {HARDWARE_COMPONENTS.map((item) => (
                        <EquipmentCard
                            key={item.id}
                            item={item}
                            selected={selected === item.id}
                            onClick={() => setSelected(item.id)}
                        />
                    ))}
                </div>
            </div>

            <div className="rounded-2xl border bg-white p-5">
                <h4 className="mb-4 font-semibold">Practical Worksheet</h4>

                <div className="grid gap-4 sm:grid-cols-2">
                    {fields.map((field) => (
                        <label key={field} className="block">
                            <span className="mb-2 block text-sm font-medium">
                                {field.replaceAll("_", " ")}
                            </span>

                            <select
                                value={value[field] || ""}
                                onChange={(event) =>
                                    update(field, event.target.value)
                                }
                                className="w-full rounded-xl border px-4 py-3"
                            >
                                <option value="">Select your answer</option>
                                {HARDWARE_COMPONENTS.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.name}
                                    </option>
                                ))}
                            </select>
                        </label>
                    ))}
                </div>
            </div>
        </div>
    );
}

export function NetworkActivity({ task, value = {}, onChange }) {
    const [devices, setDevices] = useState([]);
    const [selectedDevice, setSelectedDevice] = useState(null);
    const [connections, setConnections] = useState([]);

    const addDevice = (device) => {
        const instance = {
            ...device,
            instanceId: `${device.id}_${devices.length + 1}`,
        };

        setDevices((previous) => [...previous, instance]);
    };

    const connectDevice = (deviceId) => {
        if (!selectedDevice) {
            setSelectedDevice(deviceId);
            return;
        }

        if (selectedDevice !== deviceId) {
            setConnections((previous) => [
                ...previous,
                { from: selectedDevice, to: deviceId },
            ]);
        }

        setSelectedDevice(null);
    };

    const reset = () => {
        setDevices([]);
        setConnections([]);
        setSelectedDevice(null);
    };

    return (
        <div className="space-y-5">
            <div className="rounded-2xl border bg-white p-5">
                <h3 className="mb-4 font-bold">Network Equipment</h3>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {NETWORK_DEVICES.map((device) => (
                        <EquipmentCard
                            key={device.id}
                            item={device}
                            onClick={() => addDevice(device)}
                        />
                    ))}
                </div>
            </div>

            <div className="min-h-[340px] rounded-2xl border bg-slate-950 p-5 text-white">
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h3 className="font-bold">Network Workspace</h3>
                        <p className="text-xs text-slate-400">
                            Add devices, then select two to connect them.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={reset}
                        className="rounded-lg bg-slate-800 p-2"
                    >
                        <RotateCcw size={18} />
                    </button>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {devices.map((device) => {
                        const Icon = device.Icon;

                        return (
                            <button
                                key={device.instanceId}
                                type="button"
                                onClick={() => connectDevice(device.instanceId)}
                                className={`rounded-xl border p-5 ${selectedDevice === device.instanceId
                                        ? "border-blue-400 bg-blue-900"
                                        : "border-slate-700 bg-slate-900"
                                    }`}
                            >
                                <Icon className="mx-auto mb-2" size={30} />
                                <span className="text-xs">{device.name}</span>
                            </button>
                        );
                    })}
                </div>

                <div className="mt-6 rounded-xl bg-slate-900 p-4">
                    <p className="mb-2 text-sm font-semibold">
                        Connections ({connections.length})
                    </p>

                    {connections.length === 0 ? (
                        <p className="text-xs text-slate-400">
                            No devices connected.
                        </p>
                    ) : (
                        connections.map((connection, index) => (
                            <div key={index} className="flex gap-2 py-1 text-sm">
                                <Cable size={16} />
                                {connection.from} → {connection.to}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}

export default function Form4InteractiveActivities({
    engine,
    task,
    value,
    onChange,
}) {
    if (engine === "form4b_hardware") {
        return (
            <HardwareActivity
                task={task}
                value={value}
                onChange={onChange}
            />
        );
    }

    if (engine === "form4c_network") {
        return (
            <NetworkActivity
                task={task}
                value={value}
                onChange={onChange}
            />
        );
    }

    return (
        <div className="rounded-xl border p-6">
            No interactive activity is configured for this engine.
        </div>
    );
}
