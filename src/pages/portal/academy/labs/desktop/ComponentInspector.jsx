
import React from "react";
import {
    Cpu,
    CircuitBoard,
    HardDrive,
    MemoryStick,
    Monitor,
    Keyboard,
    Mouse,
    Fan,
    Power,
    Box,
    Info,
    MapPin,
    BookOpen,
    X,
} from "lucide-react";

const PART_ICONS = {
    monitor: Monitor,
    system_unit: Box,
    keyboard: Keyboard,
    mouse: Mouse,
    motherboard: CircuitBoard,
    cpu: Cpu,
    ram: MemoryStick,
    gpu: CircuitBoard,
    storage: HardDrive,
    power_supply: Power,
    cooling_fan: Fan,
    case: Box,
};

export default function ComponentInspector({
    part,
    onClose,
    showIdentification = true,
}) {
    if (!part) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-white/10 dark:bg-slate-900">
                <div className="flex flex-col items-center py-8 text-center">
                    <Info className="mb-3 h-10 w-10 text-slate-400" />

                    <h3 className="font-bold text-slate-800 dark:text-white">
                        Explore the computer
                    </h3>

                    <p className="mt-2 max-w-xs text-sm text-slate-500">
                        Select a component in the 3D computer model to learn
                        about its name, location and function.
                    </p>
                </div>
            </div>
        );
    }

    const Icon = PART_ICONS[part.id] || Cpu;

    return (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 p-5 dark:border-white/10">
                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
                        <Icon size={25} />
                    </div>

                    <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                            {part.category || "Computer component"}
                        </span>

                        <h3 className="mt-1 text-lg font-extrabold text-slate-900 dark:text-white">
                            {part.name}
                        </h3>
                    </div>
                </div>

                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close component information"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-white"
                    >
                        <X size={19} />
                    </button>
                )}
            </div>

            <div className="space-y-5 p-5">
                <section>
                    <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
                        <Info size={16} className="text-blue-500" />
                        What is it?
                    </div>

                    <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                        {part.description || "No description available yet."}
                    </p>
                </section>

                <section>
                    <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
                        <BookOpen size={16} className="text-emerald-500" />
                        Its function
                    </div>

                    <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                        {part.function || "No function information available yet."}
                    </p>
                </section>

                <section>
                    <div className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
                        <MapPin size={16} className="text-orange-500" />
                        Where is it located?
                    </div>

                    <p className="text-sm leading-7 text-slate-600 dark:text-slate-300">
                        {part.location || "Location not specified."}
                    </p>
                </section>

                {showIdentification && part.identification && (
                    <section className="rounded-xl bg-blue-50 p-4 dark:bg-blue-500/10">
                        <h4 className="mb-2 text-sm font-bold text-blue-800 dark:text-blue-300">
                            How to identify it
                        </h4>

                        <p className="text-sm leading-6 text-blue-900 dark:text-blue-200">
                            {part.identification}
                        </p>
                    </section>
                )}
            </div>
        </div>
    );
}
