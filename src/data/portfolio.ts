export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";

export interface Publication {
  id: number;
  title: string;
  date: string;
  type: "Conference" | "Journal";
  venue: string;
  url?: string;
  linkLabel?: string;
  pdfUrl?: string;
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
  period: string;
  highlight?: string;
}

export interface SkillGroup {
  id: string;
  label: string;
  items: string[];
}

export interface VentureProduct {
  name: string;
  category: string;
  description: string;
  tech: string[];
  url: string;
}

export const PROFILE = {
  name: "Nitesh Kumar",
  tagline:
    "M.Tech Scholar (CSE) | UGC-NET Qualified (Assistant Professor & Ph.D.) | Edge AI & IoT Researcher",
  location: "Ghaziabad, UP, India",
  email: "niteshkumar.gkp@gmail.com",
  phone: "+91-7007943478",
  linkedin: "https://linkedin.com/in/niteshk700",
  linkedinDisplay: "linkedin.com/in/niteshk700",
  scholar: "https://scholar.google.com/citations?user=TnQZsqkAAAAJ",
  scholarDisplay: "Google Scholar",
  website: "https://nitesh.yourdev.in",
  websiteDisplay: "nitesh.yourdev.in",
  photo: `${BASE_PATH}/images/profile-emerald.jpg`,
  objective:
    "Prospective Assistant Professor and Full-Time Ph.D. applicant in Computer Science & Engineering and AI, currently in the final year of M.Tech (CSE) at RD Engineering College and serving as Assistant Programmer at NITRA Technical Campus. Qualified UGC-NET in Computer Science & Applications (June 2026, 92.58 Percentile) for Assistant Professor and Ph.D. admission. Research focuses on TinyML, Edge AI, reproducible microcontroller benchmarking (ESP32/ESP8266), and IoT systems.",
  ugcNet: {
    title: "UGC-NET Qualified (June 2026) — Assistant Professor & Ph.D.",
    subtitle:
      "Qualified for Assistant Professor & Ph.D. Admission in Computer Science & Applications",
    percentile: "92.58 Percentile",
    agency: "NTA",
  },
  researchAreas: [
    "TinyML & Edge AI",
    "ESP32 / ESP8266 Benchmarking",
    "Model Quantization",
    "IoT & Cyber-Physical Systems",
    "Predictive AI Analytics",
    "Scalable Web Architecture",
  ],
  metrics: [
    { label: "UGC-NET Percentile", value: "92.58" },
    { label: "Publications", value: "07" },
    { label: "Live Products", value: "04" },
    { label: "Apps Deployed", value: "25+" },
  ],
};

export const EDUCATION: EducationItem[] = [
  {
    degree: "M.Tech in Computer Science & Engineering",
    institution: "RD Engineering College, Ghaziabad (AKTU)",
    period: "June 2025 – Present",
    highlight:
      "Dissertation: Reproducible Benchmarking of TinyML Models on ESP32 and ESP8266 — profiling INT8/float32 quantization, peak SRAM/Flash, and inference latency.",
  },
  {
    degree: "B.Tech in Computer Science & Engineering",
    institution: "NITRA Technical Campus, Ghaziabad (Ministry of Textiles, Govt. of India)",
    period: "August 2021 – May 2025",
  },
];

export const PUBLICATIONS: Publication[] = [
  {
    id: 1,
    title: "Artificial Intelligence-Based Dashboard for Solar Energy Generation Data Prediction",
    date: "September 2026",
    type: "Journal",
    venue:
      "Journal of Informatics Electrical and Electronics Engineering (JIEEE), Vol. 7, Issue 3, pp. 1–13 • DOI: 10.54060/a2zjournals.jieee.231",
    url: "https://jieee.a2zjournals.com/index.php/ieee/article/view/231",
    linkLabel: "Article Page",
    pdfUrl: "https://jieee.a2zjournals.com/index.php/ieee/article/download/231/178",
  },
  {
    id: 2,
    title: "Artificial Intelligence-Based Dashboard for Solar Energy Generation Data Prediction",
    date: "July 2026",
    type: "Conference",
    venue: "ICETA-2026, NITRA Technical Campus, Ghaziabad",
  },
  {
    id: 3,
    title: "Effective Utilization of Predictive AI and Aerial Traffic Intelligence System for Urban Traffic Management",
    date: "February 2026",
    type: "Conference",
    venue: "7th ICTDISBP 2026, IMS Ghaziabad",
    url: "https://www.imsuc.ac.in/images/7-international-conference.jpeg",
    linkLabel: "Conference Portal",
  },
  {
    id: 4,
    title: "Public Transport and Traffic System Using AI Techniques with Drone-Based Traffic Monitoring",
    date: "December 2025",
    type: "Conference",
    venue:
      "ACET-2025, GNIOT Greater Noida • 7th ICTDISBP 2026 Proceedings, IMS Ghaziabad (p. 26)",
    pdfUrl: `${BASE_PATH}/papers/ICTDISBP_2026_Public_Transport_AI_Drone_Abstract.pdf`,
  },
  {
    id: 5,
    title: "A SMART MILK PAN: An IoT-Based Project",
    date: "May 2025",
    type: "Journal",
    venue: "International Journal of Innovative Research in Technology (IJIRT), Vol. 11, Issue 12",
    url: "https://ijirt.org/article?manuscript=177504",
    linkLabel: "Article Page",
    pdfUrl: "https://ijirt.org/publishedpaper/IJIRT177504_PAPER.pdf",
  },
  {
    id: 6,
    title: "A Review on Public Transport and Traffic System Using AI Techniques",
    date: "February 2025",
    type: "Conference",
    venue: "International Conference on Sustainable Future, IPEM Ghaziabad",
    url: "https://nitratextile.org/research-papers/",
    linkLabel: "NITRA Index",
  },
  {
    id: 7,
    title: "Cyberwar as a New Battlefield",
    date: "April 2024",
    type: "Conference",
    venue:
      "Proceedings of 2nd ISCMCTR-2024, MITS Gwalior • Bharti Publications (ISBN: 978-93-48059-79-6), pp. 106–110",
    url: "https://sites.google.com/mitsgwalior.in/iscmctr-2025",
    linkLabel: "Conference Site",
    pdfUrl: `${BASE_PATH}/papers/Cyberwar_as_a_New_Battlefield_ISCMCTR_2024.pdf`,
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: "Non-Executive Advisor & Director (Former CEO)",
    organization: "SarNit Infotech Pvt. Ltd.",
    period: "Dec 2026 – Present (CEO: 2025 – Dec 2026)",
    current: true,
    summary:
      "Serving on the Board of Directors (DIN: 11252199, without remuneration) to provide strategic, technical, product architecture, and grant/incubation advisory guidance. Relinquished executive CEO office on 08 Dec 2026 (transitioned to Ms. Amrita Rajvansh as CEO & Mr. Mohit Kumar Sharma as COO) to focus on academics and Ph.D. research.",
  },
  {
    role: "Assistant Programmer & Student Project Coordinator",
    organization: "NITRA Technical Campus",
    period: "July 2025 – Present",
    current: true,
    summary:
      "Web Design Lab Instructor & Mini Project Mentor for B.Tech students; engineered institutional portals, DMS, and Inventory systems (Laravel/MySQL); IIC & CodSoc'25 Coordinator.",
  },
  {
    role: "Software Developer",
    organization: "Innobitsystems, Noida",
    period: "November 2024 – June 2025",
    summary:
      "Engineered scalable frontend architectures using React.js, TypeScript, and Redux with modular REST API integration and code-splitting.",
  },
  {
    role: "AI Content & Curriculum Intern",
    organization: "Adobe & De Pedagogics, Noida",
    period: "April 2024 – October 2024",
    summary:
      "Delivered 35+ interactive sessions on generative AI, Adobe Express, and prompt engineering to 3,200+ students across KVS, DPS, and premier institutions.",
  },
  {
    role: "Independent Software & IoT Developer",
    organization: "Freelance Engineering Practice",
    period: "June 2022 – Present",
    current: true,
    summary:
      "Built and deployed 25+ full-stack web, mobile, and ESP8266/ESP32 IoT systems across React.js, Next.js, Node.js, Python, and Laravel.",
  },
];

export const STARTUP = {
  name: "SarNit Infotech Pvt. Ltd.",
  role: "Non-Executive Advisor & Director",
  url: "https://sarnitinfotech.com",
  urlDisplay: "sarnitinfotech.com",
  summary:
    "Product engineering startup building scalable SaaS platforms and custom full-stack web & mobile solutions. Executive leadership: Ms. Amrita Rajvansh (CEO) & Mr. Mohit Kumar Sharma (COO); Nitesh Kumar serves as Non-Executive Advisor & Director (without remuneration, w.e.f. 08 Dec 2026).",
};

export const VENTURE_PRODUCTS: VentureProduct[] = [
  {
    name: "Sangini Care",
    category: "HealthTech",
    description:
      "Women's menstrual health and wellness companion with cycle tracking, symptom insights, and privacy-first offline storage.",
    tech: ["Mobile & Web", "Offline Sync"],
    url: "https://sanginicare.com/",
  },
  {
    name: "JobSetuu",
    category: "HRTech & AI",
    description:
      "High-throughput job discovery platform with semantic search, indexing pipelines, and real-time WhatsApp alerts.",
    tech: ["Next.js", "Node.js", "Elasticsearch", "Docker"],
    url: "https://jobsetuu.com/",
  },
  {
    name: "SarNit ERP",
    category: "Enterprise SaaS",
    description:
      "SME business management platform featuring GST-compliant invoicing, ledger tracking, and real-time inventory.",
    tech: ["ERP", "GST Billing", "Inventory"],
    url: "https://sarniterp.com/",
  },
  {
    name: "SarNit HMS",
    category: "Healthcare",
    description:
      "Hospital management system for OPD registration, queue management, digital health records, and medical billing.",
    tech: ["OPD & EMR", "Clinical Workflows"],
    url: "https://sarnithms.com/",
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "embedded",
    label: "Embedded, IoT & AI",
    items: ["ESP32", "ESP8266", "TinyML", "TFLite Micro", "Quantization", "Python", "C++"],
  },
  {
    id: "web",
    label: "Languages & Web",
    items: [
      "TypeScript",
      "JavaScript",
      "React.js",
      "Next.js",
      "Node.js",
      "Redux",
      "Laravel",
      "REST APIs",
    ],
  },
  {
    id: "devops",
    label: "Databases & DevOps",
    items: ["MySQL", "MongoDB", "Docker", "Git", "GitHub", "Linux", "Jira"],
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
    issuer: "Northern India Textile Research Association (NITRA), Ministry of Textiles, Govt. of India",
    date: "September 2026",
    detail:
      "Awarded Certificate of Achievement & Plaque by Director General Dr. M. S. Parmar at NITRA's 21st Convocation; featured in Sach Kahoon and Manaswi Vani.",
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
      "Recognized for outstanding contribution to a live web project using modern web frameworks, extra-hour commitment, and dedication.",
  },
  {
    title: "Director's Letter of Appreciation (Project Excellence)",
    issuer: "NITRA Technical Campus, Ghaziabad",
    date: "January 2024",
    detail:
      "Commended by Director Dr. Arindam Basu for outstanding college project execution, intellectual curiosity, and commitment to excellence.",
  },
];
