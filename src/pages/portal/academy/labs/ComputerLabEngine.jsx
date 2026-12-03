
import React, { useMemo } from "react";

import {
    Rotate3D,
    ZoomIn,
    Search,
    ScanEye,
    MousePointer2,
    Puzzle,
    DoorOpen,
    Wrench,
    Cable,
    AlertTriangle,
    Monitor,
} from "lucide-react";

import Computer3DViewer from "./Computer3DViewer";

import {
    normalizeComputerLabConfig,
} from "./computerLabConfig";


const ACTIVITY_DETAILS = {
    rotation: {
        title: "Rotate computer",
        description: "View the computer from different angles.",
        icon: Rotate3D,
    },

    zoom: {
        title: "Zoom and inspect",
        description: "Move closer to examine computer details.",
        icon: ZoomIn,
    },

    exploration: {
        title: "Explore computer",
        description: "Explore the computer and its visible parts.",
        icon: Search,
    },

    identification: {
        title: "Identify components",
        description: "Identify computer parts and their names.",
        icon: MousePointer2,
    },

    componentInspection: {
        title: "Component inspection",
        description: "Examine components and understand their functions.",
        icon: ScanEye,
    },

    matching: {
        title: "Component matching",
        description: "Match components with their correct names or functions.",
        icon: Puzzle,
    },

    openingCase: {
        title: "Open system unit",
        description: "Open the computer case to view its internal components.",
        icon: DoorOpen,
    },

    closingCase: {
        title: "Close system unit",
        description: "Close the computer case correctly.",
        icon: Monitor,
    },

    disassembly: {
        title: "Disassemble computer",
        description: "Remove components from their positions.",
        icon: Wrench,
    },

    assembly: {
        title: "Assemble computer",
        description: "Install components in their correct positions.",
        icon: Puzzle,
    },

    cableConnection: {
        title: "Connect cables",
        description: "Connect the correct cables to their respective components.",
        icon: Cable,
    },

    troubleshooting: {
        title: "Troubleshooting",
        description: "Investigate faults and identify possible solutions.",
        icon: AlertTriangle,
    },

    simulation: {
        title: "Practical simulation",
        description: "Work through a simulated computer situation.",
        icon: Monitor,
    },
};


export default function ComputerLabEngine({
    configuration,
    device,
    lessonTitle = "Computer practical laboratory",
    instructions = "Explore the computer carefully. Follow the activities provided for this lesson.",
    onClose,
}) {
    const config = useMemo(
        () => normalizeComputerLabConfig(configuration || {}),
        [configuration]
    );

    const selectedDevice = device || config.model.device;

    const enabledActivities = Object.entries(config.activities)
        .filter(([, enabled]) => enabled)
        .map(([key]) => ({
            key,
            ...ACTIVITY_DETAILS[key],
        }))
        .filter((activity) => activity.title);

    const hasPracticalActivities = enabledActivities.length > 0;

    return (
        <main className="min-h-screen bg-slate-50 p-3 text-slate-900 dark:bg-[#07111f] dark:text-white sm:p-5 lg:p-8">

            <div className="mx-auto max-w-7xl space-y-6">

                {/* HEADER */}
                <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400">
                            <Monitor size={17} />
                            AB Tech Bridge Academy
                            <span className="text-slate-400">/</span>
                            Practical laboratory
                        </div>

                        <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
                            {lessonTitle}
                        </h1>

                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
                            Learn by exploring and interacting with a virtual computer.
                        </p>
                    </div>

                    {onClose && (
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold transition hover:bg-slate-100 dark:border-white/10 dark:hover:bg-white/10"
                        >
                            Close laboratory
                        </button>
                    )}

                </header>


                {/* INSTRUCTIONS */}
                {config.display.showInstructions && (
                    <section className="rounded-2xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-400/20 dark:bg-blue-400/10">

                        <div className="flex items-start gap-3">
                            <div className="rounded-xl bg-blue-100 p-2 text-blue-700 dark:bg-blue-400/20 dark:text-blue-300">
                                <Search size={20} />
                            </div>

                            <div>
                                <h2 className="font-extrabold">
                                    Your lesson instructions
                                </h2>

                                <p className="mt-1 text-sm leading-6 text-slate-700 dark:text-slate-300">
                                    {instructions}
                                </p>
                            </div>
                        </div>

                    </section>
                )}


                {/* 3D COMPUTER */}
                <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#0b1728]">

                    <div className="flex flex-col gap-2 border-b border-slate-200 p-4 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">

                        <div>
                            <h2 className="font-extrabold">
                                Virtual computer workspace
                            </h2>

                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                Rotate, zoom and explore the 3D computer.
                            </p>
                        </div>

                        <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700 dark:bg-blue-400/10 dark:text-blue-300">
                            3D practical environment
                        </span>

                    </div>

                    <div className="p-2 sm:p-4">

                        <Computer3DViewer
                            device={selectedDevice}
                            onClose={onClose || (() => { })}
                        />

                    </div>

                </section>


                {/* AVAILABLE ACTIVITIES */}
                <section className="space-y-4">

                    <div>
                        <h2 className="text-xl font-black">
                            Activities for this lesson
                        </h2>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            These are the activities your teacher has enabled for this lesson.
                        </p>
                    </div>


                    {hasPracticalActivities ? (
                        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

                            {enabledActivities.map((activity) => {
                                const Icon = activity.icon;

                                return (
                                    <article
                                        key={activity.key}
                                        className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-white/10 dark:bg-[#0b1728]"
                                    >
                                        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-400/10 dark:text-blue-300">
                                            <Icon size={20} />
                                        </div>

                                        <h3 className="font-extrabold">
                                            {activity.title}
                                        </h3>

                                        <p className="mt-1 text-sm leading-5 text-slate-500 dark:text-slate-400">
                                            {activity.description}
                                        </p>

                                    </article>
                                );
                            })}

                        </div>
                    ) : (
                        <div className="rounded-2xl border border-slate-200 p-5 text-sm text-slate-500 dark:border-white/10">
                            No additional practical activities have been enabled for this lesson.
                        </div>
                    )}

                </section>


                {/* ASSESSMENT INFORMATION */}
                {config.assessment.enabled && (
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#0b1728]">

                        <h2 className="font-extrabold">
                            Lesson assessment
                        </h2>

                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            This practical lesson includes an assessment.
                            Your progress can be saved as you work.
                        </p>

                    </section>
                )}

            </div>

        </main>
    );
}
