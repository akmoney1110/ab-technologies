import React, { useMemo, useState } from "react";
import { Plus, Trash2, Cable, Cpu, Network, RotateCcw } from "lucide-react";

const NETWORK_TYPES = [
    { type: "router", label: "Router" },
    { type: "switch", label: "Switch" },
    { type: "pc", label: "Computer" },
    { type: "server", label: "Server" },
    { type: "access_point", label: "Access point" },
];
const HARDWARE_TYPES = [
    { type: "motherboard", label: "Motherboard" },
    { type: "cpu", label: "Processor" },
    { type: "ram", label: "RAM" },
    { type: "storage", label: "Storage" },
    { type: "psu", label: "Power supply" },
    { type: "cooler", label: "CPU cooler" },
];
const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const asObject = (v) => isObject(v) ? v : {};
const asArray = (v) => Array.isArray(v) ? v : [];
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const getActivity = (task) => task?.configuration?.student?.activity || task?.configuration?.activity || "";
const makeId = (items, type) => {
    const used = new Set(items.map((item) => item.id));
    for (let n = 1; n <= 100; n++) {
        const id = `${type}${n}`;
        if (!used.has(id)) return id;
    }
    return null;
};
const endpoints = (link) => [link.a ?? link.from, link.b ?? link.to];
const linkKey = (a, b) => [a, b].sort().join("::");

function InteractiveBench({ value = {}, onChange, readOnly = false, mode = "network", title, task }) {
    const state = asObject(value);
    const devices = asArray(state.devices).filter(isObject);
    const links = asArray(state.links).filter(isObject);
    const [selected, setSelected] = useState(null);
    const [connecting, setConnecting] = useState(false);
    const [media, setMedia] = useState("ethernet");
    const [message, setMessage] = useState("");
    const [dragging, setDragging] = useState(null);
    const activity = getActivity(task);
    const hardware = mode === "hardware";
    const catalog = hardware ? HARDWARE_TYPES : NETWORK_TYPES;
    const selectedDevice = devices.find((device) => device.id === selected);
    const deviceMap = useMemo(() => new Map(devices.map((device) => [device.id, device])), [devices]);

    function update(patch) {
        if (readOnly || typeof onChange !== "function") return;
        onChange({ ...state, ...patch });
    }

    function addDevice(type) {
        if (readOnly || devices.length >= 24) return;
        const id = makeId(devices, type);
        if (!id) return;
        const index = devices.length;
        update({
            devices: [...devices, {
                id, type, x: 32 + (index % 5) * 130, y: 35 + Math.floor(index / 5) * 110,
            }]
        });
        setSelected(id);
        setMessage(`${type.replaceAll("_", " ")} added to workspace`);
    }

    function selectDevice(id) {
        if (readOnly) { setSelected(id); return; }
        if (connecting && selected && selected !== id) {
            const duplicate = links.some((link) => {
                const [a, b] = endpoints(link);
                return linkKey(a, b) === linkKey(selected, id);
            });
            if (!duplicate && links.length < 32) {
                update({ links: [...links, { a: selected, b: id, from: selected, to: id, media }] });
                setMessage(`Connected ${selected} to ${id} using ${media}`);
            } else {
                setMessage(duplicate ? "These components are already connected" : "Connection limit reached");
            }
            setConnecting(false);
            setSelected(id);
            return;
        }
        setSelected(id);
    }

    function removeSelected() {
        if (!selected || readOnly) return;
        update({
            devices: devices.filter((device) => device.id !== selected),
            links: links.filter((link) => !endpoints(link).includes(selected)),
        });
        setSelected(null);
        setConnecting(false);
    }

    function updateDevice(patch) {
        if (!selectedDevice || readOnly) return;
        update({ devices: devices.map((device) => device.id === selected ? { ...device, ...patch } : device) });
    }

    function moveDevice(id, event) {
        if (readOnly || dragging !== id) return;
        const bounds = event.currentTarget.parentElement.getBoundingClientRect();
        update({
            devices: devices.map((device) => device.id === id ? {
                ...device,
                x: Math.round(clamp(event.clientX - bounds.left - 47, 0, Math.max(0, bounds.width - 96))),
                y: Math.round(clamp(event.clientY - bounds.top - 31, 0, Math.max(0, bounds.height - 65))),
            } : device)
        });
    }

    const inputClass = "w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 outline-none focus:border-cyan-400";
    return (
        <div className="space-y-4 text-slate-100">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h3 className="flex items-center gap-2 font-semibold">{hardware ? <Cpu size={18} /> : <Network size={18} />} {title}</h3>
                    <p className="mt-1 text-xs text-slate-400">Activity: {activity.replaceAll("_", " ") || "exploration"}. Build and inspect a simulated layout.</p>
                </div>
                <span className="rounded-full border border-slate-700 px-3 py-1 text-xs text-slate-300">{devices.length} parts · {links.length} links</span>
            </div>
            {!readOnly && (
                <div className="flex flex-wrap gap-2">
                    {catalog.map(({ type, label }) => <button key={type} type="button" onClick={() => addDevice(type)}
                        className="rounded-lg border border-cyan-700/50 bg-cyan-900/50 px-3 py-2 text-xs hover:bg-cyan-800">
                        <Plus size={12} className="mr-1 inline" />{label}
                    </button>)}
                </div>
            )}
            <div className="relative h-[440px] overflow-auto rounded-xl border border-slate-700 bg-slate-950"
                style={{ backgroundImage: "radial-gradient(#334155 1px, transparent 1px)", backgroundSize: "22px 22px" }}>
                <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
                    {links.map((link, index) => {
                        const [a, b] = endpoints(link);
                        const from = deviceMap.get(a), to = deviceMap.get(b);
                        if (!from || !to) return null;
                        return <line key={`${a}-${b}-${index}`} x1={from.x + 47} y1={from.y + 31} x2={to.x + 47} y2={to.y + 31}
                            stroke={link.media === "fiber" ? "#f59e0b" : "#22d3ee"} strokeWidth="3" />;
                    })}
                </svg>
                {devices.map((device) => <button key={device.id} type="button" style={{ left: device.x, top: device.y }}
                    onClick={() => selectDevice(device.id)} onPointerDown={() => { if (!connecting && !readOnly) setDragging(device.id); }}
                    onPointerMove={(event) => moveDevice(device.id, event)} onPointerUp={() => setDragging(null)} onPointerCancel={() => setDragging(null)}
                    className={`absolute flex h-[64px] w-[96px] touch-none flex-col items-center justify-center rounded-xl border text-xs shadow-lg ${selected === device.id ? "border-cyan-300 bg-cyan-900" : "border-slate-600 bg-slate-800"}`}>
                    <span className="font-semibold">{device.type.replaceAll("_", " ")}</span><span className="mt-1 text-[10px] text-slate-300">{device.id}</span>
                </button>)}
                {!devices.length && <div className="flex h-full items-center justify-center p-6 text-center text-sm text-slate-500">Add components to begin. The diagram is saved as examination evidence.</div>}
            </div>
            <div className="flex flex-wrap items-center gap-3">
                {!readOnly && <>
                    <select aria-label="Connection media" className={inputClass + " max-w-[150px]"} value={media} onChange={(event) => setMedia(event.target.value)}>
                        <option value="ethernet">Ethernet</option><option value="fiber">Fiber</option><option value="wireless">Wireless</option>
                    </select>
                    <button type="button" disabled={!selected} onClick={() => setConnecting(true)} className="rounded-lg bg-cyan-800 px-3 py-2 text-xs disabled:opacity-40"><Cable size={14} className="mr-1 inline" />Connect selected</button>
                    <button type="button" disabled={!selected} onClick={removeSelected} className="rounded-lg bg-rose-900 px-3 py-2 text-xs disabled:opacity-40"><Trash2 size={14} className="mr-1 inline" />Remove</button>
                    <button type="button" onClick={() => { setSelected(null); setConnecting(false); }} className="rounded-lg border border-slate-700 px-3 py-2 text-xs"><RotateCcw size={13} className="mr-1 inline" />Cancel selection</button>
                </>}
                <span role="status" className="text-xs text-cyan-300">{connecting ? "Select a second component to connect" : message}</span>
            </div>
            {selectedDevice && <div className="grid gap-3 rounded-xl border border-slate-700 bg-slate-900 p-4 sm:grid-cols-2">
                <div className="sm:col-span-2 text-sm font-semibold">Selected: {selectedDevice.id}</div>
                {!hardware && <>
                    <label className="space-y-1 text-xs">IP address<input className={inputClass} readOnly={readOnly} value={selectedDevice.ip || ""} onChange={(e) => updateDevice({ ip: e.target.value })} placeholder="192.168.1.10" /></label>
                    <label className="space-y-1 text-xs">Subnet mask<input className={inputClass} readOnly={readOnly} value={selectedDevice.mask || ""} onChange={(e) => updateDevice({ mask: e.target.value })} placeholder="255.255.255.0" /></label>
                    <label className="space-y-1 text-xs">Gateway<input className={inputClass} readOnly={readOnly} value={selectedDevice.gateway || ""} onChange={(e) => updateDevice({ gateway: e.target.value })} placeholder="192.168.1.1" /></label>
                    <label className="space-y-1 text-xs">Port or interface<input className={inputClass} readOnly={readOnly} value={selectedDevice.port || ""} onChange={(e) => updateDevice({ port: e.target.value })} placeholder="GigabitEthernet0/1" /></label>
                </>}
                {hardware && <>
                    <label className="space-y-1 text-xs">Installation position<input className={inputClass} readOnly={readOnly} value={selectedDevice.slot || ""} onChange={(e) => updateDevice({ slot: e.target.value })} placeholder="CPU socket / DIMM A1" /></label>
                    <label className="space-y-1 text-xs">Inspection notes<input className={inputClass} readOnly={readOnly} value={selectedDevice.notes || ""} onChange={(e) => updateDevice({ notes: e.target.value })} placeholder="Inspection observations" /></label>
                </>}
            </div>}
            <p className="text-xs leading-5 text-amber-200">This is an evidence-capture simulator, not a validated electrical or packet-level simulation. The server must independently verify practical actions before awarding marks for them.</p>
        </div>
    );
}

export function HardwareBench(props) { return <InteractiveBench {...props} mode="hardware" title="Interactive Hardware Workbench" />; }
export function NetworkWorkbench(props) { return <InteractiveBench {...props} mode="network" title="Interactive Network Workbench" />; }
