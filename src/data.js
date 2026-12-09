// Everything the page says, kept in step with Esmaeil's LinkedIn profile.

export const PROFILE = {
  name: "Esmaeil Pahang",
  firstName: "Esmaeil",
  lastName: "Pahang",
  // Shown in About and listed for search engines: the Persian name, and the
  // other ways it is written in English.
  persianName: "اسماعیل پاهنگ",
  otherSpellings: ["Esmail", "Esmaiel", "Ismail"],
  handle: "esmaeil1377",
  role: "Senior Frontend Engineer",
  headline: "Building scalable & user-friendly web apps with React.js, Next.js & TypeScript.",
  years: "5+",
  email: "esmaeil.frontend@gmail.com",
  location: "Tehran, Iran",
  github: "https://github.com/esmaeil1377",
  linkedin: "https://www.linkedin.com/in/esmaeil-pahang/",
  formAction: "https://formspree.io/f/myyalgyr",
  photo: { src: "images/esmaeil.webp", width: 960, height: 1200 },
};

export const PHRASES = ["Senior Frontend Engineer", "React.js Developer", "Next.js Developer", "UI Enthusiast"];

export const STATS = [
  { value: "5+", label: "Years of experience" },
  { value: "60%", label: "Faster page loads at Raastin" },
  { value: "30%", label: "Faster feature delivery" },
  { value: "500K+", label: "Studio assets supported" },
];

export const SECTIONS = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

export const EXPERIENCE = [
  {
    company: "Raastin",
    url: "https://raastin.com/",
    location: "Tehran, Iran",
    total: "2 yrs 10 mos",
    current: true,
    roles: [
      { title: "Senior Frontend Engineer", period: "Mar 2026 — Present" },
      { title: "Frontend Developer", period: "Mar 2024 — Mar 2026" },
    ],
    intro:
      "A cryptocurrency exchange that builds technologies to increase the freedom of money and enable fair capital distribution.",
    highlights: [
      "Optimized website performance, increasing page loading speed by 60% through refactoring and improvements.",
      "Developed new features by researching and identifying optimal UI/UX methods, then implementing them into the project.",
      "Creating a new gold trading platform with Next.js and the App Router, using Shadcn UI to build responsive interfaces.",
      "Maintained and improved a React Native app, ensuring stability, adding new features and keeping the codebase up to date.",
    ],
    stack: ["React.js", "Next.js", "App Router", "TypeScript", "Shadcn UI", "React Native", "Git"],
  },
  {
    company: "Idekavan Group",
    url: "https://idekavan.com/",
    location: "Tehran, Iran",
    total: "8 mos",
    roles: [{ title: "Frontend Developer", period: "Aug 2023 — Mar 2024" }],
    intro: [
      "Provides solutions such as ",
      { text: "behtarino.com", url: "https://behtarino.com/" },
      ", ",
      { text: "vitrin.me", url: "https://vitrin.me/" },
      ", ",
      { text: "daramad.me", url: "https://daramad.me/" },
      " and ",
      { text: "dobare.me", url: "https://dobare.me/" },
      " to empower small and medium businesses.",
    ],
    highlights: [
      "Contributed to the Growth team, implementing general improvements across multiple company projects.",
      "Continued development of the organizational panel, delivering a new redesign with a modern UI.",
      "Implemented new features such as pipeline management, enhancing functionality and usability.",
      "Reduced feature delivery time by 30% through streamlined UI workflows.",
    ],
    stack: ["React.js", "Next.js", "TypeScript", "Redux", "Saga", "Material-UI", "Goober", "next-i18next", "TDD"],
  },
  {
    company: "Rental Tracker Inc.",
    url: "https://rentaltracker.com/",
    location: "United States",
    total: "1 yr 4 mos",
    roles: [{ title: "Frontend Developer", period: "May 2022 — Aug 2023" }],
    intro:
      "Software for the film industry, used by the biggest equipment rental companies in the world — Walt Disney Studios, Warner Bros Pictures, Sony Pictures, 20th Century Fox and many others — from studios with 500,000+ assets to shops with fewer than 1,000.",
    highlights: [
      "Contributed to the React-based panel, adding features requested by major film studios.",
      "Improved panel performance and stability through refactoring and optimization.",
      "Enhanced overall user experience and scalability for high-traffic usage.",
      "Cut loading times by 30% and supported operations of studios managing 500K+ assets.",
    ],
    stack: ["React.js", "Ag-Grid", "Antd", "Redux", "Redux-Form", "Sass", "Saga", "Axios"],
  },
  {
    company: "Automoby",
    url: "https://automoby.ir/",
    location: "Tehran, Iran",
    total: "8 mos",
    roles: [{ title: "Frontend Developer", period: "Oct 2021 — May 2022" }],
    intro: "An online store for car spare parts.",
    highlights: [
      "My first industrial project, contributing to the main website and the admin panel.",
      "Implemented new features and improvements while tackling real-world technical challenges.",
      "Enabled 15% faster product search, directly impacting online sales growth.",
    ],
    stack: ["React.js", "Next.js", "TypeScript", "Material UI", "Context API", "Sass"],
  },
];

export const EDUCATION = {
  school: "Sharif University of Technology",
  degree: "Bachelor of Science in Computer Engineering",
  period: "2018 — 2023",
};

export const SKILLS = [
  {
    key: "frameworks",
    title: "Top Skills",
    icon: "layers",
    items: ["Next.js", "React.js", "TypeScript", "React Native"],
  },
  { key: "languages", title: "Languages", icon: "code", items: ["JavaScript", "TypeScript", "HTML", "CSS", "Java"] },
  {
    key: "libraries",
    title: "Libraries & Tools",
    icon: "box",
    items: ["Shadcn UI", "Redux", "Redux-Saga", "Material UI", "Ag-Grid", "Axios"],
  },
  {
    key: "practices",
    title: "Practices & Concepts",
    icon: "compass",
    items: ["Git", "Agile & Scrum", "RESTful API", "OOP", "SOLID", "TDD"],
  },
  {
    key: "spoken",
    title: "Spoken Languages",
    icon: "globe",
    items: ["Persian · Native", "Turkish · Native", "English · Professional working"],
  },
];
