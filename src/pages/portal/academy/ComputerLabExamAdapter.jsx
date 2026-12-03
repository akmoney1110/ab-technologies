/**
 * AB Tech Bridge Academy — interactive desktop computer examination adapter.
 * Real browser interactions (inspect, identify, connect, install/remove) are
 * recorded as JSON evidence. Marks are NEVER awarded by this component.
 * The backend must evaluate submitted evidence against its private rubric.
 * Requires react, @react-three/fiber, @react-three/drei, lucide-react.
 */
import React, { useCallback, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Html } from '@react-three/drei';
import { Cable, CheckCircle2, Cpu, Eye, HardDrive, Info, Keyboard, MemoryStick, Monitor, MousePointer2, RotateCcw, ShieldAlert, Wrench } from 'lucide-react';

const PARTS = [
  { id: 'monitor', name: 'Monitor', type: 'external', description: 'Visual output display', pos: [-1.75, .9, 0], color: '#2563eb' },
  { id: 'system_unit', name: 'System unit', type: 'external', description: 'Computer chassis containing core components', pos: [1.6, .75, 0], color: '#475569' },
  { id: 'keyboard', name: 'Keyboard', type: 'external', description: 'Text input device', pos: [-.5, .12, 1.25], color: '#64748b' },
  { id: 'mouse', name: 'Mouse', type: 'external', description: 'Pointing input device', pos: [1.1, .12, 1.3], color: '#94a3b8' },
  { id: 'motherboard', name: 'Motherboard', type: 'internal', description: 'Main circuit board', pos: [0, 0, 0], color: '#15803d' },
  { id: 'cpu', name: 'CPU', type: 'internal', description: 'Central processing unit', pos: [-.65, .25, 0], color: '#a78bfa' },
  { id: 'ram', name: 'RAM', type: 'internal', description: 'Working memory modules', pos: [.4, .35, -.2], color: '#22c55e' },
  { id: 'storage', name: 'Storage drive', type: 'internal', description: 'Persistent storage device', pos: [.8, -.35, .1], color: '#eab308' },
  { id: 'power_supply', name: 'Power supply', type: 'internal', description: 'Converts and distributes electrical power', pos: [-.8, -.4, 0], color: '#f97316' },
  { id: 'cooling_fan', name: 'Cooling fan', type: 'internal', description: 'Moves air to reduce component temperature', pos: [.75, .7, 0], color: '#38bdf8' },
];
const PART_MAP = Object.fromEntries(PARTS.map(p => [p.id, p]));
const CONNECTIONS = [
  { id: 'monitor_video', from: 'monitor', to: 'system_unit', label: 'Monitor → system unit (video)' },
  { id: 'keyboard_usb', from: 'keyboard', to: 'system_unit', label: 'Keyboard → system unit (USB)' },
  { id: 'mouse_usb', from: 'mouse', to: 'system_unit', label: 'Mouse → system unit (USB)' },
  { id: 'motherboard_power', from: 'power_supply', to: 'motherboard', label: 'Power supply → motherboard' },
  { id: 'storage_data', from: 'storage', to: 'motherboard', label: 'Storage → motherboard (data)' },
];
const cls = 'rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-blue-400 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-white/10 dark:text-slate-100';
const safeArray = v => Array.isArray(v) ? v : [];
const uniq = a => [...new Set(a)];
function PartMesh({ part, selected, onSelect, installed = true }) {
  const isMonitor = part.id === 'monitor';
  const isKeyboard = part.id === 'keyboard';
  const isMouse = part.id === 'mouse';
  const isTower = part.id === 'system_unit';
  const args = isMonitor ? [1.65, 1.02, .1] : isKeyboard ? [1.45, .08, .5] : isMouse ? [.3, .12, .45] : isTower ? [.85, 1.55, 1.05] : [.65, .32, .6];
  return <group position={part.pos}>
    <mesh onClick={e => { e.stopPropagation(); onSelect(part.id); }} scale={installed ? 1 : .8}>
      <boxGeometry args={args} />
      <meshStandardMaterial color={selected ? '#fbbf24' : part.color} transparent={!installed} opacity={installed ? 1 : .38} metalness={.2} roughness={.55} />
    </mesh>
    {isMonitor && <mesh position={[0, 0, .057]}><planeGeometry args={[1.47, .85]} /><meshStandardMaterial color="#0f172a" /></mesh>}
    {selected && <Html position={[0, args[1] / 2 + .2, 0]} center distanceFactor={9}><span className="whitespace-nowrap rounded-lg bg-slate-950 px-2 py-1 text-xs font-semibold text-white">{part.name}</span></Html>}
  </group>;
}
function DesktopScene({ internal, selectedId, onSelect, installed }) {
  const visible = PARTS.filter(p => internal ? p.type === 'internal' : p.type === 'external');
  return <Canvas camera={{ position: [4.5, 3.4, 6.5], fov: 42 }} gl={{ antialias: true }}>
    <color attach="background" args={['#101d31']} />
    <ambientLight intensity={1.1} /><directionalLight position={[5, 8, 4]} intensity={2} />
    <mesh position={[0, -.17, .2]} receiveShadow><boxGeometry args={[6.2, .18, 4.5]} /><meshStandardMaterial color="#334155" /></mesh>
    {visible.map(p => <PartMesh key={p.id} part={p} selected={selectedId === p.id} onSelect={onSelect} installed={p.type === 'external' || installed.includes(p.id)} />)}
    <ContactShadows position={[0, -.06, 0]} opacity={.45} scale={8} blur={2} />
    <OrbitControls enablePan enableZoom minDistance={3} maxDistance={12} maxPolarAngle={Math.PI / 2.02} />
  </Canvas>;
}
/**
 * Props supplied by AcademyPracticalExamRegistry:
 * { task, configuration, value, onChange, readOnly, examinationMode }
 * Config can restrict allowedActions/allowedParts/allowedConnections and
 * showInternalView. Never include secret correct answers in configuration.
 */
export default function ComputerLabExamAdapter({ task = {}, configuration = {}, value = {}, onChange, readOnly = false }) {
  const [internal, setInternal] = useState(Boolean(configuration.showInternalView));
  const [selectedId, setSelectedId] = useState(null);
  const [connectionFrom, setConnectionFrom] = useState('');
  const [connectionTo, setConnectionTo] = useState('');
  const [message, setMessage] = useState('');
  const allowedParts = useMemo(() => {
    const ids = safeArray(configuration.allowedParts);
    return ids.length ? PARTS.filter(p => ids.includes(p.id)) : PARTS;
  }, [configuration.allowedParts]);
  const allowedActions = useMemo(() => {
    const ids = safeArray(configuration.allowedActions);
    return ids.length ? ids : ['inspect', 'install', 'remove', 'connect', 'disconnect'];
  }, [configuration.allowedActions]);
  const can = action => !readOnly && allowedActions.includes(action);
  const installed = safeArray(value.installed_parts);
  const identified = safeArray(value.identified_parts);
  const connected = safeArray(value.connections);
  const events = safeArray(value.action_log);
  const selected = PART_MAP[selectedId];
  const emit = useCallback((patch, action, detail) => {
    if (readOnly || typeof onChange !== 'function') return;
    const next = {
      ...value, ...patch,
      action_log: [...safeArray(value.action_log), { sequence: safeArray(value.action_log).length + 1, action, detail }].slice(-300),
      schema_version: 1,
    };
    onChange(next);
  }, [readOnly, onChange, value]);
  const inspect = id => {
    if (!PART_MAP[id]) return;
    setSelectedId(id);
    if (can('inspect')) emit({ inspected_parts: uniq([...safeArray(value.inspected_parts), id]) }, 'inspect', { part_id: id });
  };
  const identify = () => {
    if (!selected || !can('identify')) return;
    emit({ identified_parts: uniq([...identified, selected.id]) }, 'identify', { part_id: selected.id });
    setMessage(`${selected.name} identified and recorded.`);
  };
  const toggleInstall = () => {
    if (!selected || selected.type !== 'internal') return;
    const exists = installed.includes(selected.id);
    const action = exists ? 'remove' : 'install';
    if (!can(action)) return;
    emit({ installed_parts: exists ? installed.filter(id => id !== selected.id) : uniq([...installed, selected.id]) }, action, { part_id: selected.id });
    setMessage(`${selected.name} ${exists ? 'removed' : 'installed'} in the virtual chassis.`);
  };
  const connect = () => {
    if (!can('connect')) return;
    const target = CONNECTIONS.find(c => c.from === connectionFrom && c.to === connectionTo);
    if (!target || !allowedParts.some(p => p.id === target.from) || !allowedParts.some(p => p.id === target.to)) {
      setMessage('These ports do not form an available connection. Select a compatible pair.'); return;
    }
    if (connected.includes(target.id)) { setMessage('This connection is already present.'); return; }
    emit({ connections: [...connected, target.id] }, 'connect', { connection_id: target.id, from: target.from, to: target.to });
    setMessage(`${target.label} connected in the simulation.`);
  };
  const disconnect = id => {
    if (!can('disconnect')) return;
    emit({ connections: connected.filter(item => item !== id) }, 'disconnect', { connection_id: id });
  };
  return <div className="space-y-4 text-slate-900 dark:text-slate-100">
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/5">
      <div><h3 className="flex items-center gap-2 text-base font-extrabold"><Cpu size={19} className="text-blue-500" /> Computer hardware laboratory</h3><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Interact with the 3D model; actions are recorded as examination evidence.</p></div>
      <div className="flex gap-2"><button className={cls} type="button" onClick={() => setInternal(false)} aria-pressed={!internal}>Exterior</button><button className={cls} type="button" onClick={() => setInternal(true)} aria-pressed={internal}>Internal components</button></div>
    </div>
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_310px]">
      <div className="overflow-hidden rounded-2xl border border-slate-200 dark:border-white/10">
        <div className="h-[350px] sm:h-[460px]"><DesktopScene internal={internal} selectedId={selectedId} onSelect={inspect} installed={installed} /></div>
        <p className="bg-slate-900 px-4 py-2 text-xs text-slate-300">Drag to rotate · Scroll to zoom · Select a part to inspect</p>
      </div>
      <div className="space-y-3">
        <section className="rounded-2xl border border-slate-200 p-4 dark:border-white/10">
          <h4 className="flex items-center gap-2 font-bold"><Eye size={17} /> Component inspector</h4>
          {selected ? <div className="mt-3 space-y-3"><p className="font-semibold">{selected.name}</p><p className="text-sm text-slate-500">{selected.description}</p><p className="text-xs text-slate-500">{selected.type === 'internal' ? 'Internal component' : 'External component'}</p><div className="flex flex-wrap gap-2"><button type="button" className={cls} disabled={!can('identify')} onClick={identify}><CheckCircle2 size={14} className="inline" /> Identify</button>{selected.type === 'internal' && <button type="button" className={cls} disabled={!can(installed.includes(selected.id) ? 'remove' : 'install')} onClick={toggleInstall}><Wrench size={14} className="inline" /> {installed.includes(selected.id) ? 'Remove' : 'Install'}</button>}</div></div> : <p className="mt-3 text-sm text-slate-500">Select a component in the scene or list.</p>}
        </section>
        <section className="rounded-2xl border border-slate-200 p-4 dark:border-white/10"><h4 className="font-bold">Component list</h4><div className="mt-3 max-h-48 space-y-1 overflow-y-auto">{allowedParts.filter(p => p.type === (internal ? 'internal' : 'external')).map(p => <button type="button" key={p.id} onClick={() => inspect(p.id)} className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${selectedId === p.id ? 'bg-blue-100 text-blue-900 dark:bg-blue-900/40 dark:text-blue-100' : 'hover:bg-slate-100 dark:hover:bg-white/10'}`}>{p.name} {identified.includes(p.id) && <CheckCircle2 size={14} className="inline text-emerald-500" />}</button>)}</div></section>
      </div>
    </div>
    {allowedActions.some(a => ['connect', 'disconnect'].includes(a)) && <section className="rounded-2xl border border-slate-200 p-4 dark:border-white/10"><h4 className="flex items-center gap-2 font-bold"><Cable size={18} /> Cable connection bench</h4><p className="mt-1 text-xs text-slate-500">Choose a source and destination. The bench records each compatible connection; it does not connect physical hardware.</p><div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]"><select aria-label="Cable source" className={cls} value={connectionFrom} disabled={!can('connect')} onChange={e => setConnectionFrom(e.target.value)}><option value="">Source device</option>{allowedParts.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select><select aria-label="Cable destination" className={cls} value={connectionTo} disabled={!can('connect')} onChange={e => setConnectionTo(e.target.value)}><option value="">Destination device</option>{allowedParts.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select><button type="button" className={cls} disabled={!can('connect') || !connectionFrom || !connectionTo} onClick={connect}>Connect</button></div><div className="mt-3 space-y-2">{connected.map(id => { const c = CONNECTIONS.find(item => item.id === id); return <div key={id} className="flex items-center justify-between gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200"><span>{c?.label || id}</span><button type="button" className="underline disabled:opacity-40" disabled={!can('disconnect')} onClick={() => disconnect(id)}>Disconnect</button></div>; })}</div></section>}
    <div className="grid gap-3 sm:grid-cols-3">{[['Inspected', safeArray(value.inspected_parts).length], ['Identified', identified.length], ['Recorded actions', events.length]].map(([label, count]) => <div key={label} className="rounded-xl border border-slate-200 p-3 dark:border-white/10"><p className="text-xs text-slate-500">{label}</p><p className="mt-1 text-xl font-extrabold">{count}</p></div>)}</div>
    {message && <p role="status" className="rounded-xl bg-blue-50 p-3 text-sm text-blue-900 dark:bg-blue-950/30 dark:text-blue-100"><Info size={15} className="mr-2 inline" />{message}</p>}
    {readOnly && <p role="status" className="flex items-center gap-2 text-sm text-amber-700"><ShieldAlert size={17} /> Read-only: the examination has been submitted or locked.</p>}
  </div>;
}
