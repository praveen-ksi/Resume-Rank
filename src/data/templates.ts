import { JobTemplate, ResumeEvaluation } from "../types";

export const jobTemplates: JobTemplate[] = [
  {
    id: "frontend-react",
    title: "Senior Frontend Engineer (React/TypeScript)",
    description: `We are looking for a Senior Frontend Engineer with 5+ years of experience with React, Vite, and TypeScript.
Key Requirements:
- Deep expertise in React hooks, state management (Redux, Zustand or Context), and performance tuning.
- Advanced TypeScript knowledge, ensuring strictly typed props and robust state definitions.
- Modern CSS strategies, specifically Tailwind CSS and Framer Motion layouts.
- Experience with full-stack development patterns (Express node backend gateways) is highly desirable.
- Excellent communication skills and leadership in mentoring junior team members.`
  },
  {
    id: "backend-nodejs",
    title: "Backend Engineer (Node.js & Express)",
    description: `Seeking a skilled Backend Specialist focused on Node.js, Express, and distributed API gateways.
Key Requirements:
- 4+ years of professional backend experience writing scalable JavaScript/TypeScript services.
- Experience designing and optimizing relational databases (SQL, PostgreSQL) as well as MongoDB or FireStore.
- Strong comprehension of security topics: OAuth logins, JWT, secure environment secret vaults, and API gateway logic.
- Familiarity with CI/CD, Docker containers, Cloud Run, and AWS.
- Writing test suites using Jest or Supertest to assure maximum coverage.`
  },
  {
    id: "product-manager",
    title: "Technical Product Manager",
    description: `Looking for a Technical Product Manager to lead cross-functional product direction.
Key Requirements:
- 3+ years managing SaaS or Developer Tooling products.
- Ability to parse technical specifications, write deep user stories, and maintain clean agile backlogs.
- Hands-on experience with customer interviews, analytics tools (Mixpanel, GA), and user testing.
- Strong leadership: defining quarterly OKRs and aligning design, engineering, and sales teams.
- Technical background or high familiarity with APIs, Git workflows, and cloud architecture.`
  }
];

// High fidelity demo items so that the application has instant, impressive preview capabilities out of the box
export const demoEvaluations: ResumeEvaluation[] = [
  {
    candidateName: "Sarah Chen",
    email: "sarah.chen@devmail.com",
    phone: "+1 (555) 349-2091",
    matchScore: 94,
    summary: "An exceptional Senior Frontend Engineer who matches almost every core requirement, showcasing comprehensive experience in React performance optimization, custom hook architectures, and visual layout systems.",
    experienceYears: 6.5,
    education: "MS in Computer Science (Stanford University)",
    matchedSkills: ["React", "TypeScript", "Vite", "Tailwind CSS", "Zustand", "State Management", "Framer Motion", "Express", "API Gateways", "Mentorship"],
    missingSkills: ["Context API custom testing coverage"],
    keyStrengths: [
      "Extensive experience optimization: Reduced web app loading time by 42% utilizing code-splitting and dynamic imports.",
      "Stellar academic foundation combined with heavy technical contributions in open-source systems.",
      "Proven leadership in mentoring 4 junior frontenders and establishing strict TypeScript standards."
    ],
    areasForImprovement: [
      "Lacks direct production testing experience with Jest inside modern ESM monorepos, though has solid overall testing fundamentals."
    ],
    extractedResumeTextSummarized: `### Professional Summary
Senior Software Engineer specialized in high-performance React application architectures, responsive design systems, and TypeScript ecosystems.

### Work Experience
* **Lead Frontend Engineer @ TechVantage (2023 - Present)**
  - Spearheaded migration of legacy core product to high-speed React 18 & Vite layout, yielding a 42% speed improvement.
  - Formulated a shared component design ledger backed by styled Tailwind CSS, reducing development time of secondary screens by 30%.
  - Supervised and reviewed code for a team of 4 frontend engineers.
* **Senior Software Engineer @ WebFlow Labs (2021 - 2023)**
  - Designed and built interactive canvas layers using React and D3, allowing visual data manipulation.
  - Set up strict linting rules, pre-commit TypeScript checks, and automatic test structures.

### Education
* **M.S. in Computer Science** — Stanford University
* **B.S. in Software Engineering** — UC Berkeley`
  },
  {
    candidateName: "Marcus Vance",
    email: "marcus.vance@codemail.org",
    phone: "+1 (415) 781-9922",
    matchScore: 81,
    summary: "A highly competent React developer with solid experience in building interactive SaaS portals, but missing senior-level architecture and backend gateway experience.",
    experienceYears: 4,
    education: "BS in Information Technology (University of Washington)",
    matchedSkills: ["React", "TypeScript", "Tailwind CSS", "Redux Toolkit", "Hooks", "Responsive Design"],
    missingSkills: ["Vite migration", "Framer Motion", "Express/Node.js gateway alignment", "Team Mentorship"],
    keyStrengths: [
      "Extremely robust styling credentials with pixel-perfect Tailwind responsive designs.",
      "Expertise in complex global state engines using Redux Toolkit.",
      "High productivity: built and deployed over 15 rich dashboard views in his previous role year-to-date."
    ],
    areasForImprovement: [
      "Limited exposure to bundler optimization like Vite configuration or micro-frontend configurations.",
      "Lacks backend framework skills (Express/Node) which would aid in his full-stack alignment.",
      "Fewer years of overall industry experience (4 years) compared to the ideal 5+ years requested."
    ],
    extractedResumeTextSummarized: `### Professional Summary
Creative Frontend Developer focused on creating seamless user experiences. Specializes in building modern SPAs using React, Redux, and Tailwind Utility CSS.

### Work Experience
* **Frontend Developer @ PixelCraft (2022 - Present)**
  - Created key pages of client-facing dashboards using React and Redux Toolkit.
  - Implemented secure JWT auth flows and API integration wrappers on the frontend.
  - Redesigned payment checkout page, increasing overall conversions by 14%.
* **Software UI Engineer @ Launchpad Studio (2020 - 2022)**
  - Built responsive responsive grids using Tailwind, Sass, and React.
  - Translated high-fidelity UI Figma drafts into clean reactive code.

### Education
* **B.S. in Information Technology** — University of Washington`
  },
  {
    candidateName: "Emma Woodhouse",
    email: "emma.wood@analytics.io",
    phone: "+44 7911 123456",
    matchScore: 48,
    summary: "A talented junior developer/data analyst who is eager to learn, but lacks the necessary depth, experience, and specific ecosystem expertise requested for this senior React role.",
    experienceYears: 1.5,
    education: "BS in Data Science (University of Bristol)",
    matchedSkills: ["TypeScript", "Tailwind CSS", "Communication Skills"],
    missingSkills: ["React 18 Architecture", "Advanced State management (Zustand/Redux)", "Vite build toolchain", "Express gateway coordination", "Mentorship", "React Hooks deep usage"],
    keyStrengths: [
      "Strong technical fundamentals in clean coding styles and algorithms.",
      "Expertise in data systems or data-viz scripting which could prove auxiliary.",
      "Energetic drive to adopt modern UI architectures quickly."
    ],
    areasForImprovement: [
      "Critically low frontend React experience: relies heavily on basic tutorials and has not managed complex reactive states.",
      "No history of working in team-wide git monorepos or enterprise software releases."
    ],
    extractedResumeTextSummarized: `### Professional Summary
Highly motivated Junior developer and former Data Analyst. Proficient in web fundamentals, Python, and modern CSS frameworks.

### Work Experience
* **Junior UI Developer @ DeltaData (2024 - Present)**
  - Assisted in maintaining internal reports interfaces using simple HTML, CSS, and basic React components.
  - Configured custom interactive charts using Chart.js.
* **Junior Data Analyst @ StatPlus (2023 - 2024)**
  - Automated report cleaning tasks in Python, saving 10 hours of manual Excel work per week.

### Education
* **B.S. in Data Science** — University of Bristol`
  }
];
