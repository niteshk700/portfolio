export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export interface Publication {
  id: number;
  title: string;
  date: string;
  year: string;
  category: "Journal" | "Conference Paper" | "Conference Presentation";
  venue: string;
  volumeIssue?: string;
  pages?: string;
  isbn?: string;
  doi?: string;
  doiUrl?: string;
  url?: string;
  linkLabel?: string;
  pdfUrl?: string;
}

export interface ResearchProject {
  title: string;
  period: string;
  status: "Ongoing" | "Published" | "Presented";
  objective: string;
  methodology: string;
  technologies: string[];
  contribution: string;
  outcome?: string;
  link?: string;
  linkLabel?: string;
}

export interface ExperienceItem {
  role: string;
  organization: string;
  period: string;
  current?: boolean;
  summary: string;
}

export interface EducationItem {
  degree: string;
  institution: string;
  university: string;
  period: string;
  thesisTitle?: string;
  thesisDescription?: string;
}

export interface SkillGroup {
  id: string;
  label: string;
  items: string[];
}

export const PROFILE = {
  name: "Nitesh Kumar",
  headline:
    "Computer Science Researcher | Edge AI | TinyML | Embedded Machine Learning",
  subtitle:
    "M.Tech Scholar in Computer Science & Engineering | UGC-NET Qualified (92.58 Percentile)",
  location: "Ghaziabad, Uttar Pradesh, India",
  email: "niteshkumar.gkp@gmail.com",
  phone: "+91-7007943478",
  linkedin: "https://linkedin.com/in/niteshk700",
  linkedinDisplay: "linkedin.com/in/niteshk700",
  github: "https://github.com/niteshk700",
  githubDisplay: "github.com/niteshk700",
  scholar: "https://scholar.google.com/citations?user=TnQZsqkAAAAJ",
  scholarDisplay: "Google Scholar",
  website: "https://nitesh.yourdev.in",
  websiteDisplay: "nitesh.yourdev.in",
  photo: `${BASE_PATH}/images/profile-emerald.jpg`,
  shortSummary:
    "Computer Science & Engineering M.Tech Scholar at RD Engineering College (AKTU) and Assistant Programmer at NITRA Technical Campus (Ministry of Textiles, Govt. of India). Qualified UGC-NET in Computer Science & Applications (June 2026, 92.58 Percentile) for Assistant Professor and Ph.D. admission. My research focuses on Edge AI, TinyML, and benchmarking quantized neural networks on resource-constrained microcontrollers (ESP32 and ESP8266).",
  aboutParagraphs: [
    "I am a Computer Science & Engineering postgraduate researcher currently pursuing my M.Tech at RD Engineering College, affiliated with Dr. A.P.J. Abdul Kalam Technical University (AKTU), following a B.Tech in Computer Science & Engineering from NITRA Technical Campus, Ghaziabad.",
    "In June 2026, I qualified the UGC-NET examination in Computer Science & Applications (92.58 Percentile), establishing eligibility for both Assistant Professor appointments and Ph.D. admissions. Alongside my graduate studies, I serve as Assistant Programmer and Student Project Coordinator at NITRA Technical Campus, where I conduct Web Design laboratory instruction, mentor undergraduate engineering projects, and build institutional software systems.",
    "Prior to and alongside my academic role, I worked as a Software Developer at Innobitsystems and led technology architecture at SarNit Infotech Pvt. Ltd. before stepping down from executive CEO duties on 08 December 2026 to transition into a Non-Executive Board Director and Technology Advisor role dedicated to doctoral research and teaching. My doctoral research goals center on Edge Artificial Intelligence, TinyML model quantization, and reproducible evaluation of machine learning models on low-power embedded hardware.",
  ],
  ugcNet: {
    title: "UGC-NET Qualified (June 2026) — Assistant Professor & Ph.D.",
    subject: "Computer Science & Applications",
    percentile: "92.58 Percentile",
    agency: "National Testing Agency (NTA)",
    eligibility: "Qualified for Assistant Professor and Ph.D. Admission",
  },
};

export const RESEARCH_INTERESTS: string[] = [
  "Edge Artificial Intelligence",
  "Tiny Machine Learning (TinyML)",
  "Embedded Machine Learning",
  "Resource-Constrained AI",
  "Model Quantization and Compression",
  "AI-Based IoT Systems",
  "Efficient Neural Network Deployment",
  "Intelligent Embedded Systems",
];

export const CURRENT_RESEARCH = {
  title: "Benchmarking TinyML Models on ESP32 and ESP8266",
  status: "Ongoing M.Tech Thesis Research (2025 – Present)",
  motivation:
    "Deploying deep learning models on ultra-low-power microcontrollers enables privacy-preserving, low-latency inference at the network edge without continuous cloud connectivity. However, severe SRAM and Flash constraints make deployment feasibility highly sensitive to model architecture and quantization choices.",
  problemStatement:
    "Existing microcontroller machine learning studies often lack standardized, reproducible evaluation across heterogeneous low-cost hardware. Developers and researchers need consistent empirical comparisons of how quantization schemes affect memory footprints, execution latency, and predictive accuracy on widely deployed ESP-series microcontrollers.",
  objectives: [
    "Design a standardized, reproducible benchmarking pipeline for deploying and profiling neural network models on ESP32 and ESP8266.",
    "Quantitatively compare post-training INT8 quantized models against FP32 baselines across identical workloads.",
    "Profile peak SRAM consumption, Flash binary footprint, per-inference latency, and classification accuracy under strict resource constraints.",
  ],
  researchQuestions: [
    "What memory (SRAM/Flash) reductions and inference speedups are achieved by INT8 quantization relative to FP32 on ESP32 and ESP8266?",
    "How do hardware architecture differences between ESP32 and ESP8266 affect deployment feasibility and latency stability for TinyML workloads?",
    "What accuracy trade-offs arise across quantized model variants on resource-constrained embedded targets?",
  ],
  methodology: [
    "Hardware Platforms: Espressif ESP32 and ESP8266 microcontroller development boards.",
    "Model Variants: FP32 baseline models versus INT8 quantized models via TensorFlow Lite for Microcontrollers (TFLite Micro).",
    "Profiling Metrics: Peak RAM usage, Flash memory footprint, inference latency (per-sample timing), and model accuracy.",
    "Current Progress: Benchmarking pipeline design and experimental evaluation are actively ongoing as part of the M.Tech dissertation; finalized empirical results will be reported upon completion of all hardware trials.",
  ],
};

export const PUBLICATIONS: Publication[] = [
  {
    id: 1,
    title:
      "Artificial Intelligence-Based Dashboard for Solar Energy Generation Data Prediction",
    date: "September 2026",
    year: "2026",
    category: "Journal",
    venue:
      "Journal of Informatics Electrical and Electronics Engineering (JIEEE)",
    volumeIssue: "Vol. 7, Issue 3",
    pages: "pp. 1–13",
    doi: "10.54060/a2zjournals.jieee.231",
    doiUrl: "https://doi.org/10.54060/a2zjournals.jieee.231",
    url: "https://jieee.a2zjournals.com/index.php/ieee/article/view/231",
    linkLabel: "Article Page",
    pdfUrl: "https://jieee.a2zjournals.com/index.php/ieee/article/download/231/178",
  },
  {
    id: 2,
    title: "A SMART MILK PAN: An IoT-Based Project",
    date: "May 2025",
    year: "2025",
    category: "Journal",
    venue:
      "International Journal of Innovative Research in Technology (IJIRT)",
    volumeIssue: "Vol. 11, Issue 12",
    url: "https://ijirt.org/article?manuscript=177504",
    linkLabel: "Article Page",
    pdfUrl: "https://ijirt.org/publishedpaper/IJIRT177504_PAPER.pdf",
  },
  {
    id: 3,
    title:
      "Effective Utilization of Predictive AI and Aerial Traffic Intelligence System for Urban Traffic Management",
    date: "February 2026",
    year: "2026",
    category: "Conference Paper",
    venue: "7th International Conference (ICTDISBP 2026), IMS Ghaziabad",
    url: "https://www.imsuc.ac.in/images/7-international-conference.jpeg",
    linkLabel: "Conference Portal",
  },
  {
    id: 4,
    title:
      "Public Transport and Traffic System Using AI Techniques with Drone-Based Traffic Monitoring",
    date: "December 2025",
    year: "2025",
    category: "Conference Paper",
    venue:
      "ACET-2025, GNIOT Greater Noida; 7th ICTDISBP 2026 Proceedings, IMS Ghaziabad",
    pages: "p. 26",
    pdfUrl: `${BASE_PATH}/papers/ICTDISBP_2026_Public_Transport_AI_Drone_Abstract.pdf`,
  },
  {
    id: 5,
    title: "A Review on Public Transport and Traffic System Using AI Techniques",
    date: "February 2025",
    year: "2025",
    category: "Conference Presentation",
    venue: "International Conference on Sustainable Future, IPEM Ghaziabad",
    url: "https://nitratextile.org/research-papers/",
    linkLabel: "NITRA Index",
  },
  {
    id: 6,
    title: "Cyberwar as a New Battlefield",
    date: "April 2024",
    year: "2024",
    category: "Conference Paper",
    venue: "Proceedings of 2nd ISCMCTR-2024, MITS Gwalior (Bharti Publications)",
    pages: "pp. 106–110",
    isbn: "978-93-48059-79-6",
    url: "https://sites.google.com/mitsgwalior.in/iscmctr-2025",
    linkLabel: "Conference Site",
    pdfUrl: `${BASE_PATH}/papers/Cyberwar_as_a_New_Battlefield_ISCMCTR_2024.pdf`,
  },
];

export const RESEARCH_PROJECTS: ResearchProject[] = [
  {
    title: "Benchmarking TinyML Models on ESP32 and ESP8266",
    period: "2025 – Present",
    status: "Ongoing",
    objective:
      "Establish a reproducible benchmarking methodology to evaluate quantized TinyML deployment feasibility on ultra-constrained microcontrollers.",
    methodology:
      "Post-training INT8 quantization vs. FP32 baseline profiling of RAM/Flash footprints, per-inference latency, and classification accuracy.",
    technologies: ["ESP32", "ESP8266", "TinyML", "TFLite Micro", "Python", "C++"],
    contribution:
      "Lead researcher designing the evaluation pipeline, firmware harness, and cross-device profiling methodology as M.Tech thesis work.",
    outcome: "Ongoing experimental evaluation; results will be published upon completion.",
  },
  {
    title: "AI-Based Solar Energy Generation Prediction Dashboard",
    period: "2026",
    status: "Published",
    objective:
      "Forecast solar energy generation patterns and present actionable performance analytics through an interactive web dashboard.",
    methodology:
      "Applied machine learning forecasting models integrated with time-series solar data visualization.",
    technologies: ["Python", "Machine Learning", "Predictive Analytics", "Web Dashboard"],
    contribution:
      "Designed the forecasting pipeline, analytical dashboard interface, and authored the peer-reviewed journal paper.",
    outcome: "Published in JIEEE, Vol. 7, Issue 3, pp. 1–13 (Sept 2026).",
    link: "https://doi.org/10.54060/a2zjournals.jieee.231",
    linkLabel: "DOI: 10.54060/a2zjournals.jieee.231",
  },
  {
    title: "Smart Milk Pan — IoT-Based Automation System (B.Tech Dissertation)",
    period: "2024 – 2025",
    status: "Published",
    objective:
      "Automate milk boiling to prevent overheating, boil-over spillage, and energy waste across both gas and electric stove setups.",
    methodology:
      "Prototyped circuit logic on Arduino Nano (ATmega328P) and deployed on ESP8266 NodeMCU with a waterproof DS18B20 1-Wire temperature probe (±0.5°C accuracy), relay module, and an on-chip HTTP web server.",
    technologies: ["ESP8266 NodeMCU", "Arduino Nano", "DS18B20", "Relay Module", "Embedded C/C++", "HTTP Web Server"],
    contribution:
      "Co-designed the hardware-software architecture, implemented real-time sensor polling and threshold-based relay cut-off in C/C++, and hosted the local Wi-Fi control interface on ESP8266.",
    outcome: "Submitted as B.Tech Final Year Project (2024–2025) & published in IJIRT, Vol. 11, Issue 12 (May 2025).",
    link: "https://ijirt.org/article?manuscript=177504",
    linkLabel: "IJIRT Article",
  },
  {
    title: "Predictive AI & Drone-Based Urban Traffic Intelligence",
    period: "2025 – 2026",
    status: "Presented",
    objective:
      "Examine predictive AI techniques paired with aerial/drone-based monitoring for urban traffic and public transport optimization.",
    methodology:
      "Literature synthesis and conceptual modeling of predictive traffic analytics and aerial sensing workflows.",
    technologies: ["Predictive AI", "Intelligent Transport", "Drone Monitoring"],
    contribution:
      "Conducted literature review, system conceptualization, and presented papers at national and international conferences.",
    outcome: "Presented at 7th ICTDISBP 2026 (IMS Ghaziabad) & ACET-2025 (GNIOT).",
    link: `${BASE_PATH}/papers/ICTDISBP_2026_Public_Transport_AI_Drone_Abstract.pdf`,
    linkLabel: "Conference Abstract PDF",
  },
];

export const EDUCATION: EducationItem[] = [
  {
    degree: "M.Tech in Computer Science & Engineering",
    institution: "RD Engineering College, Ghaziabad",
    university: "Dr. A.P.J. Abdul Kalam Technical University (AKTU)",
    period: "June 2025 – Present (Ongoing)",
    thesisTitle: "Benchmarking TinyML Models on ESP32 and ESP8266",
    thesisDescription:
      "Evaluating INT8 quantization versus FP32 models across RAM and Flash utilization, inference latency, and model accuracy on resource-constrained microcontrollers.",
  },
  {
    degree: "B.Tech in Computer Science & Engineering",
    institution: "NITRA Technical Campus, Ghaziabad",
    university:
      "Ministry of Textiles, Govt. of India • Affiliated with AKTU",
    period: "August 2021 – May 2025",
    thesisTitle: "A Smart Milk Pan – An IoT-Based Project",
    thesisDescription:
      "Hardware & Software Implementation: Prototyped on Arduino Nano and deployed on ESP8266 NodeMCU (4 MB Flash, Wi-Fi) with a waterproof DS18B20 digital temperature probe (±0.5°C, 1-Wire) and relay module, controlled via Embedded C/C++ firmware and an on-device HTTP web server for automated boil-over prevention.",
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: "Assistant Programmer & Student Project Coordinator",
    organization: "NITRA Technical Campus, Ghaziabad",
    period: "July 2025 – Present",
    current: true,
    summary:
      "Conduct Web Design laboratory sessions and mentor undergraduate B.Tech student mini projects (HTML, CSS, JavaScript, MVC, Git, REST APIs); coordinate IIC innovation activities and CodSoc'25. Built internal institutional portals, a Document Management System (DMS), and an Inventory/Indent platform using Laravel and MySQL.",
  },
  {
    role: "Non-Executive Advisor & Board Director (Former CEO)",
    organization: "SarNit Infotech Pvt. Ltd.",
    period: "Dec 2026 – Present (CEO: 2025 – Dec 2026)",
    current: true,
    summary:
      "Currently serving as a Non-Executive Board Director and Technology Advisor (without remuneration, w.e.f. 08 Dec 2026) providing technical and product architecture guidance after stepping down from executive CEO duties to focus on doctoral research and academic teaching. Previously led product engineering across four software platforms.",
  },
  {
    role: "Software Developer",
    organization: "Innobitsystems, Noida",
    period: "November 2024 – June 2025",
    summary:
      "Developed modular web application frontends using React.js, TypeScript, Redux, and REST APIs with a focus on responsive design and performance optimization.",
  },
  {
    role: "AI Content & Curriculum Intern",
    organization: "Adobe & De Pedagogics, Noida",
    period: "April 2024 – October 2024",
    summary:
      "Delivered 35+ live instructional workshops on generative AI, Adobe Express, and prompt design to 3,200+ students across KVS, DPS, and partner institutions.",
  },
  {
    role: "Independent Software & IoT Developer",
    organization: "Freelance Engineering Practice",
    period: "June 2022 – Present",
    current: true,
    summary:
      "Designed and deployed 25+ web, mobile, and ESP8266/ESP32 IoT systems across Python, C++, React.js, Next.js, Node.js, and Laravel.",
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "programming",
    label: "Programming & Computer Science",
    items: ["Python", "C++", "JavaScript (ES6+)", "TypeScript", "Data Structures & Algorithms", "REST APIs"],
  },
  {
    id: "aiml",
    label: "Artificial Intelligence & Machine Learning",
    items: ["Machine Learning", "Neural Networks", "Model Quantization (INT8 / FP32)", "Predictive Analytics"],
  },
  {
    id: "tinyml",
    label: "Edge AI & TinyML",
    items: ["TinyML", "TensorFlow Lite for Microcontrollers (TFLite Micro)", "On-Device Inference", "Model Compression"],
  },
  {
    id: "embedded",
    label: "Embedded Systems & IoT",
    items: ["ESP32", "ESP8266", "Microcontroller Programming", "Sensor Integration", "IoT Automation"],
  },
  {
    id: "methodology",
    label: "Research Methodology",
    items: ["Literature Synthesis", "Experimental Design", "Technical Writing", "Academic Publishing"],
  },
  {
    id: "evaluation",
    label: "Experimental Evaluation",
    items: ["RAM & Flash Profiling", "Inference Latency Measurement", "Cross-Device Benchmarking", "Accuracy Trade-off Analysis"],
  },
  {
    id: "software",
    label: "Software Engineering & Tools",
    items: ["React.js", "Next.js", "Node.js", "Laravel", "MySQL", "MongoDB", "Docker", "Git", "GitHub", "Linux"],
  },
];

export const CERTIFICATIONS = [
  { title: "Data Science Orientation", issuer: "IBM / Coursera" },
  { title: "Web Development Essentials", issuer: "IBM Developer Skills Network" },
  { title: "Adobe Creative Educator Level 1 & GenAI", issuer: "Adobe Education" },
];

export const AWARDS = [
  {
    title: "Employee of the Year Award (2025–26)",
    issuer:
      "Northern India Textile Research Association (NITRA), Ministry of Textiles, Govt. of India",
    date: "September 2026",
    detail:
      "Awarded Certificate of Achievement & Plaque at NITRA's 21st Convocation; featured in Sach Kahoon and Manaswi Vani.",
  },
  {
    title: "2nd Prize — Golden Jubilee Logo Design Competition",
    issuer: "NITRA Technical Campus, Ghaziabad",
    date: "April 2024",
    detail:
      "Secured 2nd Prize in the Golden Jubilee Logo Design Competition held at NITRA Technical Campus (20 Feb 2024; issued 12 Apr 2024).",
  },
  {
    title: "Appreciation Letter — Live Web Project",
    issuer: "Friend's Computer, Ghaziabad",
    date: "March 2024",
    detail:
      "Recognized for outstanding contribution to a live web project using modern web frameworks and dedicated delivery.",
  },
  {
    title: "Director's Letter of Appreciation (Project Excellence)",
    issuer: "NITRA Technical Campus, Ghaziabad",
    date: "January 2024",
    detail:
      "Commended for outstanding college project execution, intellectual curiosity, and commitment to excellence.",
  },
];
