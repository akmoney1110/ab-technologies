
export const COMPUTER_PARTS = [
    {
        id: "monitor",
        name: "Monitor",
        category: "External component",
        location: "Outside the system unit",
        description:
            "The monitor is an output device that displays text, pictures, videos and other information from the computer.",
        function:
            "It allows users to see the information being processed by the computer.",
        identification: "A screen connected to the computer.",
        assemblyRequired: false,
        modelNode: "monitor",
    },
    {
        id: "system_unit",
        name: "System Unit",
        category: "External component",
        location: "Main computer enclosure",
        description:
            "The system unit houses important internal components such as the motherboard, processor, memory and storage devices.",
        function:
            "It contains the main hardware responsible for processing and managing computer operations.",
        identification: "The main case that houses the internal computer components.",
        assemblyRequired: false,
        modelNode: "system_unit",
    },
    {
        id: "keyboard",
        name: "Keyboard",
        category: "External component",
        location: "Outside the system unit",
        description:
            "The keyboard is an input device containing keys used to enter letters, numbers, symbols and commands.",
        function:
            "It allows users to enter information and instructions into a computer.",
        identification: "A rectangular input device with multiple keys.",
        assemblyRequired: false,
        modelNode: "keyboard",
    },
    {
        id: "mouse",
        name: "Mouse",
        category: "External component",
        location: "Outside the system unit",
        description:
            "The mouse is a pointing device used to control the pointer on the computer screen.",
        function:
            "It allows users to point, click, select, drag and interact with items on the screen.",
        identification: "A handheld pointing device, usually with buttons and a scroll wheel.",
        assemblyRequired: false,
        modelNode: "mouse",
    },
    {
        id: "motherboard",
        name: "Motherboard",
        category: "Internal component",
        location: "Inside the system unit",
        description:
            "The motherboard is the main circuit board that connects the computer's internal components.",
        function:
            "It provides communication pathways between the processor, memory, storage and other hardware.",
        identification: "A large circuit board containing slots, connectors and electronic components.",
        assemblyRequired: true,
        modelNode: "motherboard",
    },
    {
        id: "cpu",
        name: "Central Processing Unit (CPU)",
        category: "Internal component",
        location: "Mounted on the motherboard",
        description:
            "The CPU executes instructions and performs calculations required by computer programs.",
        function:
            "It processes instructions and coordinates many of the computer's operations.",
        identification: "A processor chip fitted into a socket on the motherboard.",
        assemblyRequired: true,
        modelNode: "cpu",
    },
    {
        id: "ram",
        name: "Random Access Memory (RAM)",
        category: "Internal component",
        location: "Memory slots on the motherboard",
        description:
            "RAM temporarily stores data and instructions that the computer is actively using.",
        function:
            "It provides fast temporary working memory for running programs.",
        identification: "A narrow memory module fitted into a motherboard memory slot.",
        assemblyRequired: true,
        modelNode: "ram",
    },
    {
        id: "gpu",
        name: "Graphics Processing Unit (GPU)",
        category: "Internal component",
        location: "Expansion slot or integrated into the processor",
        description:
            "A GPU processes graphics and visual information.",
        function:
            "It helps generate images, animations, videos and other visual output.",
        identification: "A graphics chip or expansion card; dedicated GPUs are often fitted into a PCIe slot.",
        assemblyRequired: true,
        modelNode: "gpu",
    },
    {
        id: "storage",
        name: "Storage Drive",
        category: "Internal component",
        location: "Inside the system unit",
        description:
            "A storage drive keeps files, applications and the operating system even when the computer is switched off.",
        function:
            "It stores information for long-term use.",
        identification: "A hard disk drive (HDD) or solid-state drive (SSD).",
        assemblyRequired: true,
        modelNode: "storage",
    },
    {
        id: "power_supply",
        name: "Power Supply Unit (PSU)",
        category: "Internal component",
        location: "Inside the system unit",
        description:
            "The power supply converts electricity from the wall outlet into suitable power for computer components.",
        function:
            "It distributes electrical power to the motherboard, drives and other components.",
        identification: "A metal unit usually mounted inside the system case, with power cables.",
        assemblyRequired: true,
        modelNode: "power_supply",
    },
    {
        id: "cooling_fan",
        name: "Cooling Fan",
        category: "Internal component",
        location: "Inside the system unit or attached to a heat sink",
        description:
            "A cooling fan moves air to help remove heat from computer components.",
        function:
            "It helps prevent components from overheating.",
        identification: "A rotating fan with several blades.",
        assemblyRequired: true,
        modelNode: "cooling_fan",
    },
    {
        id: "case",
        name: "Computer Case",
        category: "External component",
        location: "Encloses the internal components",
        description:
            "The computer case protects and holds the internal hardware in position.",
        function:
            "It provides physical protection, mounting points and airflow space for components.",
        identification: "The enclosure surrounding the internal computer hardware.",
        assemblyRequired: false,
        modelNode: "case",
    },
];

export const getComputerPart = (partId) =>
    COMPUTER_PARTS.find((part) => part.id === partId) || null;

export const getComputerPartsByCategory = (category) =>
    COMPUTER_PARTS.filter((part) => part.category === category);

export const getComputerPartIds = () =>
    COMPUTER_PARTS.map((part) => part.id);
