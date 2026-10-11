import { EMPLOYEES } from "./hrData";

export type HrJobType = "Full Time" | "Part Time" | "Intern";

export interface JobListing {
  id: string;
  title: string;
  department: string;
  role: string;
  jobType: HrJobType;
  vacancies: number;
  status: "Open" | "Closed";
  expireDate: string;
}

export interface JobApplication {
  id: string;
  applicationNumber: string; // #D1234
  name: string;
  email: string;
  number: string;
  department: string;
  role: string;
  jobType: "Full Time" | "Part-Time" | "Intern";
  resumeUrl?: string;
  status: "Under Review" | "Interviewing" | "Hired" | "Rejected";
}

export interface RecruitmentPosting {
  id: string;
  title: string; // e.g. "UI/UX Designer", "Backend Developer"
  department: string; // e.g. "Design Department", "Developer"
  applicantNumber: string; // ACD14567
  dateOfApplication: string; // 4,March 2025
  status: "Published" | "Draft" | "Closed";
  position: string;
  startDate: string;
  endDate: string;
  skills: string[];
  vacancies: number;
  experience: string;
  salary: string;
  workingHours: string;
  offers: string[];
  location: string;
}

export const INITIAL_JOBS: JobListing[] = [
  {
    id: "job-1",
    title: "Web Developer",
    department: "Developer",
    role: "Web",
    jobType: "Full Time",
    vacancies: 7,
    status: "Open",
    expireDate: "20/03/25",
  },
  {
    id: "job-2",
    title: "Java Developer",
    department: "Java",
    role: "App",
    jobType: "Part Time",
    vacancies: 3,
    status: "Open",
    expireDate: "20/03/25",
  },
  {
    id: "job-3",
    title: "Web Designer",
    department: "Marketing",
    role: "IOs",
    jobType: "Intern",
    vacancies: 2,
    status: "Open",
    expireDate: "20/03/25",
  },
  {
    id: "job-4",
    title: "PHP Developer",
    department: "Accounting",
    role: "Web Design",
    jobType: "Part Time",
    vacancies: 0,
    status: "Open",
    expireDate: "20/03/25",
  },
  {
    id: "job-5",
    title: "IOS Developer",
    department: "Developing",
    role: "UI Designers",
    jobType: "Full Time",
    vacancies: 1,
    status: "Open",
    expireDate: "20/03/25",
  },
  {
    id: "job-6",
    title: "Web Developer",
    department: "Developer",
    role: "Ux Designers",
    jobType: "Part Time",
    vacancies: 4,
    status: "Open",
    expireDate: "20/03/25",
  },
  {
    id: "job-7",
    title: "Web Developer",
    department: "Developer",
    role: "Web",
    jobType: "Part Time",
    vacancies: 1,
    status: "Open",
    expireDate: "20/03/25",
  },
  {
    id: "job-8",
    title: "Web Developer",
    department: "Developer",
    role: "Web",
    jobType: "Intern",
    vacancies: 1,
    status: "Open",
    expireDate: "20/03/25",
  },
  {
    id: "job-9",
    title: "Web Developer",
    department: "Developer",
    role: "Web",
    jobType: "Full Time",
    vacancies: 6,
    status: "Open",
    expireDate: "20/03/25",
  },
  {
    id: "job-10",
    title: "Web Developer",
    department: "Developer",
    role: "Web",
    jobType: "Full Time",
    vacancies: 5,
    status: "Open",
    expireDate: "20/03/25",
  },
  {
    id: "job-11",
    title: "Web Developer",
    department: "Developer",
    role: "Web",
    jobType: "Intern",
    vacancies: 1,
    status: "Open",
    expireDate: "20/03/25",
  },
  {
    id: "job-12",
    title: "Web Developer",
    department: "Developer",
    role: "Web",
    jobType: "Intern",
    vacancies: 2,
    status: "Open",
    expireDate: "20/03/25",
  },
];

export const INITIAL_APPLICATIONS: JobApplication[] = EMPLOYEES.slice(0, 18).map((e, idx) => {
  const roles = [
    "Java",
    "UI Designer",
    "UX Designer",
    "Developer",
    "CSS",
    "HTML",
    "Content",
    "UI Desiner",
  ];
  const depts = ["Developer", "Design", "Developer", "Writting", "Design"];
  const types: ("Full Time" | "Part-Time" | "Intern")[] = [
    "Full Time",
    "Part-Time",
    "Full Time",
    "Intern",
    "Part-Time",
  ];

  return {
    id: `app-${idx + 1}`,
    applicationNumber: "#D1234",
    name: e.name,
    email: e.email,
    number: `01345678${(idx * 7) % 10}${idx % 10}`,
    department: depts[idx % depts.length],
    role: roles[idx % roles.length],
    jobType: types[idx % types.length],
    status: "Under Review",
  };
});

export const INITIAL_RECRUITMENTS: RecruitmentPosting[] = [
  {
    id: "rec-1",
    title: "UI/UX Designer",
    department: "Design Department",
    applicantNumber: "ACD14567",
    dateOfApplication: "4,March 2025",
    status: "Published",
    position: "Senior UI/UX Designer",
    startDate: "10/3/2025",
    endDate: "17/3/2025",
    skills: [
      "Well understanding of Design System, including auto layout, components, and variants (Optional).",
      "Must have good knowledge of Figma Design.",
      "Must have good knowledge of Prototyping & Motion.",
      "Ability to work independently and as a part of a team",
    ],
    vacancies: 2,
    experience: "2-3 year",
    salary: "$65,000 - $85,000",
    workingHours: "Full Time",
    offers: [
      "Working Hours: 10:00 am – 6:00 pm (Full Time)",
      "Festival bonuses: 2",
      "Salary review yearly",
      "Lunch Facilities: Fully Subsidized",
    ],
    location: "Mirpur-2, Dhaka. Onsite",
  },
  {
    id: "rec-2",
    title: "Internship",
    department: "Design Department",
    applicantNumber: "ACD14567",
    dateOfApplication: "4,March 2025",
    status: "Published",
    position: "Design Intern",
    startDate: "10/3/2025",
    endDate: "17/3/2025",
    skills: [
      "Basic understanding of Figma & Design Systems.",
      "Eager to learn modern web interfaces & micro-interactions.",
      "Good communication skills.",
    ],
    vacancies: 4,
    experience: "Fresh / Entry level",
    salary: "$25,000 - $35,000",
    workingHours: "Part Time",
    offers: [
      "Mentorship from Senior Designers",
      "Flexible schedule",
      "Certificate of Internship",
      "Lunch & refreshments provided",
    ],
    location: "Remote / Hybrid",
  },
  {
    id: "rec-3",
    title: "Backend Developer",
    department: "Design Department",
    applicantNumber: "ACD14567",
    dateOfApplication: "4,March 2025",
    status: "Published",
    position: "Node.js & Go Backend Engineer",
    startDate: "12/3/2025",
    endDate: "24/3/2025",
    skills: [
      "Strong proficiency in TypeScript, Node.js and PostgreSQL.",
      "Experience with Redis caching and Docker containerization.",
      "Familiarity with RESTful APIs and GraphQL.",
    ],
    vacancies: 3,
    experience: "3-5 year",
    salary: "$80,000 - $110,000",
    workingHours: "Full Time",
    offers: [
      "Competitive annual performance bonus",
      "Health & Dental comprehensive insurance",
      "Annual conference allowance",
    ],
    location: "New York, USA. Onsite",
  },
  {
    id: "rec-4",
    title: "Java",
    department: "Design Department",
    applicantNumber: "ACD14567",
    dateOfApplication: "4,March 2025",
    status: "Published",
    position: "Java Spring Boot Developer",
    startDate: "10/3/2025",
    endDate: "17/3/2025",
    skills: [
      "Hands-on experience with Spring Boot & Microservices architecture.",
      "Experience in AWS cloud infrastructure and CI/CD pipelines.",
      "Solid knowledge of OOP concepts and design patterns.",
    ],
    vacancies: 2,
    experience: "2-4 year",
    salary: "$75,000 - $95,000",
    workingHours: "Full Time",
    offers: [
      "Hybrid work arrangement (2 days remote)",
      "Quarterly KPI bonuses",
      "Relocation support",
    ],
    location: "Austin, TX. Hybrid",
  },
  {
    id: "rec-5",
    title: "UI/UX Designer",
    department: "Design Department",
    applicantNumber: "ACD14567",
    dateOfApplication: "4,March 2025",
    status: "Published",
    position: "Product Designer",
    startDate: "15/3/2025",
    endDate: "30/3/2025",
    skills: [
      "User research, wireframing, usability testing.",
      "Component-driven Figma design libraries.",
    ],
    vacancies: 1,
    experience: "3+ year",
    salary: "$70,000 - $90,000",
    workingHours: "Full Time",
    offers: ["Work from home budget", "Health insurance", "Annual retreat"],
    location: "San Francisco, CA",
  },
  {
    id: "rec-6",
    title: "Internship",
    department: "Design Department",
    applicantNumber: "ACD14567",
    dateOfApplication: "4,March 2025",
    status: "Published",
    position: "Frontend React Intern",
    startDate: "10/3/2025",
    endDate: "20/3/2025",
    skills: ["HTML5, CSS3, JavaScript, React basics.", "Git version control."],
    vacancies: 2,
    experience: "0-1 year",
    salary: "$30,000",
    workingHours: "Part Time",
    offers: ["Stipend + full-time conversion opportunity", "Free snacks & drinks"],
    location: "Chicago, IL",
  },
  {
    id: "rec-7",
    title: "Backend Developer",
    department: "Design Department",
    applicantNumber: "ACD14567",
    dateOfApplication: "4,March 2025",
    status: "Published",
    position: "Python / Django Developer",
    startDate: "10/3/2025",
    endDate: "17/3/2025",
    skills: ["Django REST Framework, Celery, PostgreSQL."],
    vacancies: 2,
    experience: "2+ years",
    salary: "$75,000",
    workingHours: "Full Time",
    offers: ["Flexible hours", "Learning budget"],
    location: "Remote",
  },
  {
    id: "rec-8",
    title: "Java",
    department: "Design Department",
    applicantNumber: "ACD14567",
    dateOfApplication: "4,March 2025",
    status: "Published",
    position: "Senior Java Architect",
    startDate: "10/3/2025",
    endDate: "17/3/2025",
    skills: ["High throughput distributed systems, Kafka, Spring Cloud."],
    vacancies: 1,
    experience: "5+ years",
    salary: "$120,000",
    workingHours: "Full Time",
    offers: ["Equity options", "Executive healthcare"],
    location: "Seattle, WA",
  },
];
