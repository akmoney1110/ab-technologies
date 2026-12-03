
import React, { useMemo } from "react";
import {
    CheckCircle2,
    Circle,
    ClipboardCheck,
    AlertTriangle,
} from "lucide-react";

/*
 * Public multiple-choice assessment configuration.
 *
 * These are answer OPTIONS, not answer keys.
 * Correctness is determined only by Django's private fixture.
 *
 * Every option has a stable machine-readable value.
 */

const CHOICES = {
    form4b_hardware: [
        {
            title: "Identify the computer components",
            questions: {
                motherboard: {
                    label: "Which component is the main circuit board?",
                    options: [
                        ["motherboard", "Motherboard"],
                        ["cpu", "Processor"],
                        ["ssd", "Solid-state drive"],
                        ["psu", "Power supply"],
                    ],
                },
                processor: {
                    label: "Which component executes program instructions?",
                    options: [
                        ["ram", "RAM"],
                        ["cpu", "CPU"],
                        ["ssd", "SSD"],
                        ["psu", "Power supply"],
                    ],
                },
                ram: {
                    label: "Which component provides temporary working memory?",
                    options: [
                        ["ssd", "SSD"],
                        ["cpu", "CPU"],
                        ["ram", "RAM"],
                        ["motherboard", "Motherboard"],
                    ],
                },
                storage: {
                    label: "Which listed component is a solid-state storage device?",
                    options: [
                        ["ram", "RAM"],
                        ["psu", "Power supply"],
                        ["ssd", "SSD"],
                        ["cpu", "CPU"],
                    ],
                },
                power_supply: {
                    label: "Which component supplies regulated electrical power?",
                    options: [
                        ["cpu", "Processor"],
                        ["psu", "Power supply unit"],
                        ["ram", "Memory"],
                        ["ssd", "Storage drive"],
                    ],
                },
            },
        },
        {
            title: "Map motherboard connections",
            questions: {
                cpu_socket: {
                    label: "Where is the processor installed?",
                    options: [
                        ["dimm_slots", "DIMM slots"],
                        ["pcie_slot", "PCIe slot"],
                        ["cpu_socket", "CPU socket"],
                        ["sata_connector", "SATA connector"],
                    ],
                },
                dimm_slots: {
                    label: "Where are desktop RAM modules installed?",
                    options: [
                        ["dimm_slots", "DIMM slots"],
                        ["cpu_socket", "CPU socket"],
                        ["sata_connector", "SATA connector"],
                        ["pcie_slot", "PCIe slot"],
                    ],
                },
                pcie_slot: {
                    label: "Which connector accepts compatible expansion cards?",
                    options: [
                        ["atx_24pin", "24-pin ATX"],
                        ["sata_connector", "SATA connector"],
                        ["pcie_slot", "PCIe slot"],
                        ["dimm_slots", "DIMM slots"],
                    ],
                },
                sata_connector: {
                    label: "Which connector supports SATA storage devices?",
                    options: [
                        ["cpu_socket", "CPU socket"],
                        ["sata_connector", "SATA connector"],
                        ["dimm_slots", "DIMM slots"],
                        ["pcie_slot", "PCIe slot"],
                    ],
                },
                atx_power: {
                    label: "Which is the main motherboard power connector?",
                    options: [
                        ["sata_connector", "SATA data connector"],
                        ["pcie_slot", "PCIe slot"],
                        ["atx_24pin", "24-pin ATX connector"],
                        ["dimm_slots", "DIMM slots"],
                    ],
                },
            },
        },
        {
            title: "Compare memory and storage",
            questions: {
                ram: {
                    label: "How is conventional system RAM classified?",
                    options: [
                        ["magnetic_storage", "Magnetic storage"],
                        ["volatile_memory", "Volatile working memory"],
                        ["nonvolatile_firmware", "Nonvolatile firmware"],
                        ["solid_state_storage", "Persistent solid-state storage"],
                    ],
                },
                ssd: {
                    label: "Which description best fits an SSD?",
                    options: [
                        ["volatile_memory", "Volatile working memory"],
                        ["magnetic_storage", "Magnetic disk storage"],
                        ["solid_state_storage", "Nonvolatile solid-state storage"],
                        ["high_speed_memory", "Processor cache"],
                    ],
                },
                hdd: {
                    label: "Which technology is used by a conventional HDD?",
                    options: [
                        ["magnetic_storage", "Magnetic storage"],
                        ["volatile_memory", "Volatile working memory"],
                        ["high_speed_memory", "Processor cache"],
                        ["nonvolatile_firmware", "Firmware ROM"],
                    ],
                },
                rom: {
                    label: "Which category best describes ROM?",
                    options: [
                        ["volatile_memory", "Volatile memory"],
                        ["solid_state_storage", "User file storage"],
                        ["nonvolatile_firmware", "Nonvolatile firmware memory"],
                        ["magnetic_storage", "Magnetic disk storage"],
                    ],
                },
                cache: {
                    label: "What is the main purpose of processor cache?",
                    options: [
                        ["magnetic_storage", "Long-term magnetic storage"],
                        ["nonvolatile_firmware", "Firmware storage"],
                        ["high_speed_memory", "Very fast frequently accessed memory"],
                        ["solid_state_storage", "Persistent file storage"],
                    ],
                },
            },
        },
        {
            title: "Plan power and cooling",
            questions: {
                psu: {
                    label: "What is an important PSU selection requirement?",
                    options: [
                        ["adequate_wattage", "Adequate rated power and compatibility"],
                        ["maximum_voltage", "Always choose the highest output voltage"],
                        ["no_grounding", "Remove electrical grounding"],
                        ["no_connector_check", "Ignore connector compatibility"],
                    ],
                },
                cpu_cooler: {
                    label: "What should be fitted to cool the processor?",
                    options: [
                        ["removed", "Remove the CPU cooler"],
                        ["installed", "Install a compatible CPU cooler"],
                        ["disabled", "Disable the cooling system"],
                        ["unconnected", "Leave the fan disconnected"],
                    ],
                },
                case_fan: {
                    label: "How should case ventilation be configured?",
                    options: [
                        ["blocked", "Block the case vents"],
                        ["installed", "Install appropriate case fans"],
                        ["removed", "Remove all case fans"],
                        ["disabled", "Disable ventilation"],
                    ],
                },
                airflow: {
                    label: "Which is a common effective case airflow arrangement?",
                    options: [
                        ["front_to_back", "Front intake and rear exhaust"],
                        ["fully_blocked", "Block all ventilation"],
                        ["no_exhaust", "Intake with no exhaust path"],
                        ["random_obstruction", "Obstruct the airflow path"],
                    ],
                },
                thermal_paste: {
                    label: "How should thermal interface material be handled?",
                    options: [
                        ["omitted", "Always omit it"],
                        ["correctly_applied", "Apply correctly as required"],
                        ["excessive", "Fill the entire socket with paste"],
                        ["on_pins", "Apply paste directly to CPU pins"],
                    ],
                },
            },
        },
        {
            title: "Diagnose a display fault",
            questions: {
                display_cable: {
                    label: "What is an appropriate initial cable check?",
                    options: [
                        ["replace_cpu", "Immediately replace the processor"],
                        ["check_connection", "Inspect and reseat the display cable"],
                        ["format_drive", "Format the storage drive"],
                        ["disable_psu", "Disable the power supply"],
                    ],
                },
                monitor_input: {
                    label: "What monitor setting should be checked?",
                    options: [
                        ["check_source", "Correct input source"],
                        ["change_wallpaper", "Desktop wallpaper"],
                        ["delete_drivers", "Delete all drivers"],
                        ["reset_storage", "Erase storage"],
                    ],
                },
                ram_seating: {
                    label: "What is a reasonable RAM troubleshooting step?",
                    options: [
                        ["ignore_ram", "Ignore memory installation"],
                        ["reseat_ram", "Safely inspect and reseat RAM"],
                        ["remove_cooler", "Remove the cooler while operating"],
                        ["short_pins", "Short motherboard pins"],
                    ],
                },
                graphics_output: {
                    label: "What should be checked about the display output?",
                    options: [
                        ["check_output", "Correct graphics port and output path"],
                        ["disable_video", "Disable video output"],
                        ["remove_monitor", "Disconnect the monitor permanently"],
                        ["erase_os", "Erase the operating system"],
                    ],
                },
                diagnosis: {
                    label: "Which troubleshooting approach is most appropriate?",
                    options: [
                        ["random_replacement", "Replace parts randomly"],
                        ["systematic_troubleshooting", "Test likely causes systematically"],
                        ["ignore_symptoms", "Ignore observed symptoms"],
                        ["unsafe_live_repair", "Touch energized internal components"],
                    ],
                },
            },
        },
    ],

    form4c_network: [
        {
            title: "Choose a network topology",
            questions: {
                topology: {
                    label: "Which topology uses a central connection device?",
                    options: [
                        ["ring", "Ring"],
                        ["bus", "Bus"],
                        ["star", "Star"],
                        ["mesh", "Full mesh"],
                    ],
                },
                central_device: {
                    label: "Which device commonly connects wired LAN endpoints?",
                    options: [
                        ["switch", "Ethernet switch"],
                        ["printer", "Printer"],
                        ["monitor", "Monitor"],
                        ["keyboard", "Keyboard"],
                    ],
                },
                connection_model: {
                    label: "How does each endpoint connect to the central switch?",
                    options: [
                        ["shared_bus", "Shared bus"],
                        ["point_to_point", "Dedicated point-to-point link"],
                        ["token_ring", "Token passing ring"],
                        ["wireless_only", "Wireless only"],
                    ],
                },
                fault_isolation: {
                    label: "What makes a star topology easier to troubleshoot?",
                    options: [
                        ["all_fail", "Every link must fail together"],
                        ["individual_links", "Individual links can be isolated"],
                        ["no_cables", "No connections are required"],
                        ["single_bus", "All devices share one bus"],
                    ],
                },
                scalability: {
                    label: "How can a switched LAN be expanded?",
                    options: [
                        ["remove_hosts", "Remove all existing hosts"],
                        ["add_switch_ports", "Add suitable switch capacity"],
                        ["disable_links", "Disable network links"],
                        ["reduce_power", "Disconnect network power"],
                    ],
                },
            },
        },
        {
            title: "Place network devices",
            questions: {
                router: {
                    label: "What role does a router commonly perform?",
                    options: [
                        ["gateway", "Gateway between IP networks"],
                        ["display", "Display output"],
                        ["storage_only", "Local disk storage"],
                        ["typing", "Keyboard input"],
                    ],
                },
                switch: {
                    label: "What is the main role of an Ethernet switch?",
                    options: [
                        ["lan_distribution", "Connect devices within a LAN"],
                        ["cpu_cooling", "Cool a processor"],
                        ["printing_only", "Print documents"],
                        ["power_conversion", "Convert mains power"],
                    ],
                },
                server: {
                    label: "What is a typical server function?",
                    options: [
                        ["shared_services", "Provide shared network services"],
                        ["mouse_input", "Control a pointer"],
                        ["display_only", "Display images only"],
                        ["cable_only", "Act as a passive cable"],
                    ],
                },
                workstation: {
                    label: "What role does a student workstation usually have?",
                    options: [
                        ["client", "Client endpoint"],
                        ["gateway", "Internet gateway"],
                        ["switch_fabric", "Ethernet switching fabric"],
                        ["power_supply", "Electrical power supply"],
                    ],
                },
                access_point: {
                    label: "What does a wireless access point provide?",
                    options: [
                        ["disk_storage", "Disk storage"],
                        ["wireless_access", "Wireless LAN connectivity"],
                        ["cpu_processing", "CPU processing"],
                        ["printing", "Document printing"],
                    ],
                },
            },
        },
        {
            title: "Connect network devices",
            questions: {
                router_switch: {
                    label: "Which medium commonly connects router and switch Ethernet ports?",
                    options: [
                        ["hdmi", "HDMI"],
                        ["ethernet", "Ethernet cabling"],
                        ["sata", "SATA data cable"],
                        ["usb_only", "USB-only connection"],
                    ],
                },
                switch_pc: {
                    label: "Which medium commonly connects a wired PC to a switch?",
                    options: [
                        ["ethernet", "Ethernet cabling"],
                        ["hdmi", "HDMI"],
                        ["sata", "SATA"],
                        ["audio", "Audio cable"],
                    ],
                },
                switch_server: {
                    label: "Which medium commonly connects a wired server to a switch?",
                    options: [
                        ["displayport", "DisplayPort"],
                        ["ethernet", "Ethernet cabling"],
                        ["sata", "SATA"],
                        ["audio", "Audio cable"],
                    ],
                },
                switch_access_point: {
                    label: "Which medium commonly provides a wired access-point uplink?",
                    options: [
                        ["hdmi", "HDMI"],
                        ["ethernet", "Ethernet cabling"],
                        ["vga", "VGA"],
                        ["sata", "SATA"],
                    ],
                },
                uplink: {
                    label: "Which connection is appropriate for a simple router-to-switch LAN?",
                    options: [
                        ["router_lan_to_switch", "Router LAN port to switch port"],
                        ["router_power_to_switch", "Router power socket to switch data port"],
                        ["hdmi_to_switch", "HDMI to switch Ethernet port"],
                        ["usb_keyboard_to_switch", "Keyboard USB to switch port"],
                    ],
                },
            },
        },
        {
            title: "Identify networking layers",
            questions: {
                physical: {
                    label: "What is the protocol data unit at the physical layer?",
                    options: [
                        ["frames", "Frames"],
                        ["bits", "Bits"],
                        ["packets", "Packets"],
                        ["segments", "Segments"],
                    ],
                },
                data_link: {
                    label: "What is the data-link layer protocol data unit?",
                    options: [
                        ["segments", "Segments"],
                        ["bits", "Bits"],
                        ["frames", "Frames"],
                        ["packets", "Packets"],
                    ],
                },
                network: {
                    label: "What is the network layer protocol data unit?",
                    options: [
                        ["packets", "Packets"],
                        ["frames", "Frames"],
                        ["bits", "Bits"],
                        ["segments", "Segments"],
                    ],
                },
                transport: {
                    label: "What is a common TCP transport-layer data unit?",
                    options: [
                        ["bits", "Bits"],
                        ["frames", "Frames"],
                        ["segments", "Segments"],
                        ["packets", "Packets"],
                    ],
                },
                application: {
                    label: "What does the application layer handle?",
                    options: [
                        ["electrical_signals", "Electrical signals only"],
                        ["ethernet_frames", "Ethernet frames only"],
                        ["application_data", "Application data"],
                        ["physical_cables", "Physical cables"],
                    ],
                },
            },
        },
        {
            title: "Understand Ethernet MAC delivery",
            questions: {
                source_mac: {
                    label: "What does the source MAC address identify?",
                    options: [
                        ["receiver_mac", "Receiving interface"],
                        ["sender_mac", "Sending interface"],
                        ["gateway_ip", "Default gateway IP"],
                        ["dns_name", "DNS hostname"],
                    ],
                },
                destination_mac: {
                    label: "What does the destination MAC address identify?",
                    options: [
                        ["sender_mac", "Sending interface"],
                        ["receiver_mac", "Intended destination interface"],
                        ["subnet_mask", "Subnet mask"],
                        ["tcp_port", "TCP port"],
                    ],
                },
                mac_table: {
                    label: "What does a switch consult for known unicast forwarding?",
                    options: [
                        ["lookup", "MAC address table"],
                        ["dns_query", "DNS query"],
                        ["arp_only", "Only the ARP cache"],
                        ["routing_only", "Only the IP routing table"],
                    ],
                },
                forwarding_port: {
                    label: "Where does a switch send a known unicast frame?",
                    options: [
                        ["all_ports", "All ports"],
                        ["matching_port", "The learned destination port"],
                        ["random_port", "A random port"],
                        ["power_port", "The power connector"],
                    ],
                },
                broadcast: {
                    label: "How is an unknown unicast frame generally handled by a learning switch?",
                    options: [
                        ["unknown_unicast_flooding", "Flood eligible ports except ingress"],
                        ["always_drop", "Always discard immediately"],
                        ["send_to_cpu", "Send to the computer CPU socket"],
                        ["send_to_dns", "Send only to a DNS server"],
                    ],
                },
            },
        },
    ],
};

const asObject = (value) =>
    value &&
        typeof value === "object" &&
        !Array.isArray(value)
        ? value
        : {};

export function getForm4AssessmentDefinition(engine, task) {
    const order = Number(task?.order);
    const definitions = CHOICES[engine];

    if (
        !definitions ||
        !Number.isInteger(order) ||
        order < 1 ||
        order > definitions.length
    ) {
        return null;
    }

    return definitions[order - 1];
}

export default function Form4TaskAssessment({
    engine,
    task,
    value = {},
    onChange,
    readOnly = false,
}) {
    const state = asObject(value);

    const definition = useMemo(
        () => getForm4AssessmentDefinition(engine, task),
        [engine, task]
    );

    const fields = task?.configuration?.student?.fields;

    if (!definition || !Array.isArray(fields)) {
        return (
            <div
                role="alert"
                className="rounded-xl border border-amber-700 bg-amber-950/20 p-5 text-amber-200"
            >
                This examination task does not have a matching
                assessment configuration.
            </div>
        );
    }

    const questions = fields.map((field) => ({
        field,
        question: definition.questions[field],
    }));

    if (questions.some(({ question }) => !question)) {
        return (
            <div role="alert" className="rounded-xl border border-rose-700 p-5 text-rose-200">
                Some required examination questions are not configured.
            </div>
        );
    }

    const completed = questions.filter(
        ({ field }) =>
            typeof state[field] === "string" &&
            state[field].length > 0
    ).length;

    const setAnswer = (field, answer) => {
        if (readOnly || typeof onChange !== "function") return;

        onChange({
            ...state,
            [field]: answer,
        });
    };

    return (
        <section className="space-y-5 text-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-700 bg-slate-900 p-5">
                <div className="flex items-center gap-3">
                    <ClipboardCheck className="text-cyan-400" size={24} />
                    <div>
                        <h3 className="font-semibold">{definition.title}</h3>
                        <p className="text-xs text-slate-400">
                            Complete all five questions. Each carries 2 marks.
                        </p>
                    </div>
                </div>
                <span className="rounded-full bg-slate-800 px-3 py-2 text-sm text-cyan-200">
                    {completed}/{questions.length} answered
                </span>
            </div>

            {questions.map(({ field, question }, index) => (
                <fieldset
                    key={field}
                    disabled={readOnly}
                    className="min-w-0 rounded-2xl border border-slate-700 bg-slate-900/80 p-5"
                >
                    <legend className="sr-only">{question.label}</legend>

                    <div className="mb-4 flex items-start justify-between gap-3">
                        <div>
                            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-cyan-400">
                                Question {index + 1}
                            </p>
                            <h4 className="font-semibold leading-6">
                                {question.label}
                            </h4>
                        </div>
                        <span className="shrink-0 text-xs text-slate-400">
                            2 marks
                        </span>
                    </div>

                    <div className="grid gap-2 sm:grid-cols-2">
                        {question.options.map(([answer, label]) => {
                            const selected = state[field] === answer;

                            return (
                                <label
                                    key={answer}
                                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm transition ${selected
                                            ? "border-cyan-400 bg-cyan-500/10 text-cyan-100"
                                            : "border-slate-700 bg-slate-950/60 text-slate-300 hover:border-slate-500"
                                        } ${readOnly ? "cursor-default" : ""}`}
                                >
                                    <input
                                        type="radio"
                                        name={`${task.task_id}_${field}`}
                                        value={answer}
                                        checked={selected}
                                        onChange={() => setAnswer(field, answer)}
                                        disabled={readOnly}
                                        className="sr-only"
                                    />
                                    {selected ? (
                                        <CheckCircle2
                                            size={18}
                                            className="shrink-0 text-cyan-400"
                                        />
                                    ) : (
                                        <Circle
                                            size={18}
                                            className="shrink-0 text-slate-500"
                                        />
                                    )}
                                    <span>{label}</span>
                                </label>
                            );
                        })}
                    </div>
                </fieldset>
            ))}

            <div className="flex items-start gap-3 rounded-xl border border-slate-700 bg-slate-900 p-4 text-xs leading-6 text-slate-400">
                <AlertTriangle size={17} className="mt-1 shrink-0" />
                <p>
                    Your answers are saved through the examination session.
                    Correctness and marks are determined by the private
                    server-side grader after submission.
                </p>
            </div>
        </section>
    );
}
