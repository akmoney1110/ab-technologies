
import { useMemo, useState } from "react";
import {
    Search,
    X,
    Monitor,
    Server,
    Laptop,
    Tablet,
    Smartphone,
    Watch,
    Cpu,
    ChevronRight,
    Info,
    Rotate3D,
} from "lucide-react";

/*
|--------------------------------------------------------------------------
| COMPUTER VISUAL CATALOGUE
|--------------------------------------------------------------------------
| Every device has its own image file.
| Do not reuse one device's image for another device.
|
| Image directory:
| public/images/academy/computers/
*/

const COMPUTER_CATALOGUE = [
    {
        id: "desktop",
        name: "Desktop Computer",
        category: "Personal Computers",
        image: "/images/academy/computers/desktop.webp",
        description:
            "A personal computer designed to remain in one place, usually on a desk.",
        appearance:
            "Usually has a separate monitor, system unit, keyboard and mouse.",
        uses: [
            "Office work",
            "School computer laboratories",
            "Typing and document preparation",
            "Internet browsing",
        ],
        recognition: [
            "Separate monitor",
            "Separate system unit or tower",
            "External keyboard",
            "External mouse",
        ],
    },
    {
        id: "workstation",
        name: "Workstation",
        category: "Personal Computers",
        image: "/images/academy/computers/workstation.webp",
        description:
            "A powerful computer designed for demanding professional tasks.",
        appearance:
            "May look like a desktop computer, but usually has professional-grade processing, memory and graphics hardware.",
        uses: [
            "Engineering design",
            "3D modelling",
            "Video production",
            "Scientific applications",
        ],
        recognition: [
            "Professional desktop or tower design",
            "High-performance components",
            "Often supports specialised graphics hardware",
        ],
    },
    {
        id: "laptop",
        name: "Laptop Computer",
        category: "Personal Computers",
        image: "/images/academy/computers/laptop.webp",
        description:
            "A portable computer with a built-in screen, keyboard and touchpad.",
        appearance:
            "The screen and keyboard are joined by a hinge and can fold together.",
        uses: [
            "Learning and assignments",
            "Office work",
            "Programming",
            "Portable computing",
        ],
        recognition: [
            "Foldable screen",
            "Built-in keyboard",
            "Touchpad",
            "Rechargeable battery",
        ],
    },
    {
        id: "server",
        name: "Server",
        category: "Large Computing Systems",
        image: "/images/academy/computers/server.webp",
        description:
            "A computer that provides data, applications or other services to other computers.",
        appearance:
            "Often found as rack-mounted equipment installed in a server cabinet.",
        uses: [
            "Hosting websites",
            "Managing databases",
            "Sharing files",
            "Running business applications",
        ],
        recognition: [
            "Rack-mounted or tower server design",
            "Network connections",
            "Multiple drive bays",
            "Designed for continuous operation",
        ],
    },
    {
        id: "mainframe",
        name: "Mainframe Computer",
        category: "Large Computing Systems",
        image: "/images/academy/computers/mainframe.webp",
        description:
            "A powerful enterprise computing system designed to process large volumes of transactions and data reliably.",
        appearance:
            "Usually installed in specialised cabinets in enterprise data centres.",
        uses: [
            "Banking transactions",
            "Airline reservation systems",
            "Government records",
            "Large business operations",
        ],
        recognition: [
            "Large enterprise computing installation",
            "Specialised hardware cabinets",
            "Designed for high reliability and transaction processing",
        ],
    },
    {
        id: "supercomputer",
        name: "Supercomputer",
        category: "Large Computing Systems",
        image: "/images/academy/computers/supercomputer.webp",
        description:
            "A very powerful computing system used to perform extremely complex calculations at high speed.",
        appearance:
            "Usually consists of many interconnected computing cabinets or racks in a specialised facility.",
        uses: [
            "Weather forecasting",
            "Scientific research",
            "Climate modelling",
            "Complex simulations",
        ],
        recognition: [
            "Many interconnected computing units",
            "Large installation",
            "Specialised cooling infrastructure",
            "Extremely high computing performance",
        ],
    },
    {
        id: "tablet",
        name: "Tablet Computer",
        category: "Mobile Devices",
        image: "/images/academy/computers/tablet.webp",
        description:
            "A portable touchscreen computer larger than most smartphones.",
        appearance:
            "A flat rectangular touchscreen device, normally without a permanently attached keyboard.",
        uses: [
            "Reading digital books",
            "Drawing",
            "Watching educational videos",
            "Online learning",
        ],
        recognition: [
            "Large touchscreen",
            "Slim rectangular body",
            "Usually operated by touch",
        ],
    },
    {
        id: "smartphone",
        name: "Smartphone",
        category: "Mobile Devices",
        image: "/images/academy/computers/smartphone.webp",
        description:
            "A handheld mobile computer that combines telephone communication with computing features.",
        appearance:
            "A small handheld touchscreen device with cameras, speakers and communication hardware.",
        uses: [
            "Making calls",
            "Sending messages",
            "Taking photographs",
            "Running applications",
        ],
        recognition: [
            "Handheld size",
            "Touchscreen",
            "Front and rear cameras",
            "Mobile network connectivity",
        ],
    },
    {
        id: "smartwatch",
        name: "Smartwatch",
        category: "Wearable Devices",
        image: "/images/academy/computers/smartwatch.webp",
        description:
            "A wearable computer worn on the wrist, with a screen and smart features.",
        appearance:
            "A watch-shaped device with a display, wrist strap and controls.",
        uses: [
            "Checking notifications",
            "Tracking activity",
            "Monitoring workouts",
            "Viewing time",
        ],
        recognition: [
            "Watch-shaped body",
            "Wrist strap",
            "Small digital display",
        ],
    },
    {
        id: "fitness-tracker",
        name: "Fitness Tracker",
        category: "Wearable Devices",
        image: "/images/academy/computers/fitness-tracker.webp",
        description:
            "A wearable electronic device primarily designed to track physical activity.",
        appearance:
            "Usually a narrow wristband with a small display or sensor module.",
        uses: [
            "Counting steps",
            "Tracking exercise",
            "Recording activity",
            "Monitoring sleep patterns",
        ],
        recognition: [
            "Lightweight wristband",
            "Small screen or sensor module",
            "Designed primarily for activity tracking",
        ],
    },
    {
        id: "embedded",
        name: "Embedded Computer",
        category: "Special-purpose Computers",
        image: "/images/academy/computers/embedded.webp",
        description:
            "A computer built into another device to control or perform specific functions.",
        appearance:
            "May be a small electronic circuit board hidden inside a larger machine or appliance.",
        uses: [
            "Washing machine control",
            "Traffic light control",
            "Vehicle systems",
            "Microwave oven control",
        ],
        recognition: [
            "Often hidden inside another product",
            "Designed for a specific task",
            "May use a small circuit board",
        ],
    },
    {
        id: "gaming",
        name: "Gaming Computer",
        category: "Personal Computers",
        image: "/images/academy/computers/gaming.webp",
        description:
            "A computer configured for demanding video games and graphics-intensive applications.",
        appearance:
            "Often has a desktop tower, powerful graphics card, cooling fans and sometimes illuminated components.",
        uses: [
            "Playing computer games",
            "3D graphics",
            "Game development",
            "Streaming",
        ],
        recognition: [
            "Powerful graphics hardware",
            "Advanced cooling",
            "Often has a distinctive gaming case",
        ],
    },
];

const CATEGORIES = [
    "All devices",
    "Personal Computers",
    "Large Computing Systems",
    "Mobile Devices",
    "Wearable Devices",
    "Special-purpose Computers",
];

function DeviceImage({ device, className = "" }) {
    const [failed, setFailed] = useState(false);

    return (
        <div
            className={`relative flex items-center justify-center overflow-hidden bg-white ${className}`}
        >
            {!failed ? (
                <img
                    src={device.image}
                    alt={device.name}
                    loading="lazy"
                    onError={() => setFailed(true)}
                    className="h-full w-full object-contain p-3"
                />
            ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-slate-100 p-5 text-center">
                    <Info className="mb-2 text-amber-600" size={28} />
                    <p className="text-sm font-bold text-slate-700">
                        Image not installed
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                        Add {device.id}.webp to the computer image folder.
                    </p>
                </div>
            )}
        </div>
    );
}

function DetailList({ title, items }) {
    return (
        <div>
            <h4 className="text-sm font-bold text-slate-900">
                {title}
            </h4>

            <ul className="mt-2 space-y-2">
                {items.map((item) => (
                    <li
                        key={item}
                        className="flex items-start gap-2 text-sm text-slate-600"
                    >
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-500" />
                        {item}
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default function ComputerVisualCatalogue({
    onSelectDevice,
}) {
    const [activeCategory, setActiveCategory] =
        useState("All devices");

    const [search, setSearch] = useState("");
    const [selectedDevice, setSelectedDevice] =
        useState(null);

    const filteredDevices = useMemo(() => {
        const query = search.trim().toLowerCase();

        return COMPUTER_CATALOGUE.filter((device) => {
            const matchesCategory =
                activeCategory === "All devices" ||
                device.category === activeCategory;

            const matchesSearch =
                !query ||
                device.name.toLowerCase().includes(query) ||
                device.description.toLowerCase().includes(query) ||
                device.category.toLowerCase().includes(query);

            return matchesCategory && matchesSearch;
        });
    }, [activeCategory, search]);

    const openDevice = (device) => {
        setSelectedDevice(device);

        if (onSelectDevice) {
            onSelectDevice(device);
        }
    };

    return (
        <section className="space-y-6">
            <div>
                <div className="flex items-center gap-2 text-emerald-700">
                    <Rotate3D size={19} />
                    <span className="text-xs font-bold uppercase tracking-wider">
                        Practical computer discovery
                    </span>
                </div>

                <h2 className="mt-2 text-2xl font-black text-slate-900">
                    Explore computer types
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                    Examine the appearance of different computing
                    devices. Select a device to learn how to recognise
                    it, what it does and where it is used.
                </p>
            </div>

            <div className="relative">
                <Search
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                    value={search}
                    onChange={(event) =>
                        setSearch(event.target.value)
                    }
                    placeholder="Search computer types..."
                    className="w-full rounded-2xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-emerald-500"
                />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2">
                {CATEGORIES.map((category) => (
                    <button
                        key={category}
                        type="button"
                        onClick={() => setActiveCategory(category)}
                        className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition ${activeCategory === category
                                ? "bg-emerald-700 text-white"
                                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                    >
                        {category}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {filteredDevices.map((device) => (
                    <button
                        key={device.id}
                        type="button"
                        onClick={() => openDevice(device)}
                        className="group overflow-hidden rounded-3xl border border-slate-200 bg-white text-left transition hover:-translate-y-1 hover:border-emerald-400 hover:shadow-xl"
                    >
                        <DeviceImage
                            device={device}
                            className="h-52 w-full"
                        />

                        <div className="p-5">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                                {device.category}
                            </p>

                            <div className="mt-2 flex items-center justify-between gap-2">
                                <h3 className="font-extrabold text-slate-900">
                                    {device.name}
                                </h3>

                                <ChevronRight
                                    size={18}
                                    className="shrink-0 text-slate-400 transition group-hover:translate-x-1 group-hover:text-emerald-700"
                                />
                            </div>

                            <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
                                {device.description}
                            </p>
                        </div>
                    </button>
                ))}
            </div>

            {filteredDevices.length === 0 && (
                <div className="rounded-2xl bg-slate-50 p-8 text-center text-sm text-slate-500">
                    No devices match your search.
                </div>
            )}

            {selectedDevice && (
                <div
                    className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-950/70 p-3 sm:p-6"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) {
                            setSelectedDevice(null);
                        }
                    }}
                >
                    <div className="max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white shadow-2xl">
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white p-5">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                                    Device identification
                                </p>

                                <h3 className="mt-1 text-xl font-black text-slate-900">
                                    {selectedDevice.name}
                                </h3>
                            </div>

                            <button
                                type="button"
                                onClick={() => setSelectedDevice(null)}
                                className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
                                aria-label="Close device details"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="grid gap-6 p-5 md:grid-cols-2 md:p-7">
                            <div>
                                <DeviceImage
                                    device={selectedDevice}
                                    className="h-72 w-full rounded-2xl border border-slate-200"
                                />

                                <div className="mt-4 rounded-2xl bg-emerald-50 p-4">
                                    <p className="text-xs font-bold uppercase text-emerald-800">
                                        What it looks like
                                    </p>

                                    <p className="mt-2 text-sm leading-6 text-emerald-950">
                                        {selectedDevice.appearance}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <h4 className="text-sm font-bold text-slate-900">
                                        What is it?
                                    </h4>

                                    <p className="mt-2 text-sm leading-6 text-slate-600">
                                        {selectedDevice.description}
                                    </p>
                                </div>

                                <DetailList
                                    title="How to recognise it"
                                    items={selectedDevice.recognition}
                                />

                                <DetailList
                                    title="Where it is used"
                                    items={selectedDevice.uses}
                                />

                                <button
                                    type="button"
                                    onClick={() => setSelectedDevice(null)}
                                    className="w-full rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-800"
                                >
                                    Continue exploring
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}
