interface ContentItem {
  id: string;
  title: string;
  description: string;
}

type Service = ContentItem &
  ({ kind: "paid-service" } | { kind: "initial-consultation"; note: string });

interface ProcessStage extends ContentItem {
  number: string;
}

export const hero = {
  eyebrow: "BRADLEY LASKEY · INDEPENDENT SOFTWARE ENGINEER",
  headline: ["I think in business problems.", "I build in code."],
  paragraphs: [
    "I help businesses and agencies build, integrate and modernise software, incorporating emerging technologies such as AI and intelligent automation where they deliver practical business value.",
    "With over five years of commercial experience, I can take ownership of complete projects, work alongside your existing development team or provide ongoing support for the systems your business relies on.",
  ],
  primaryAction: "Discuss your project",
  secondaryAction: "View my work",
  proofPoints: [
    { value: "5+ years", label: "Commercial development" },
    { value: "End-to-end", label: "Software delivery" },
    { value: "Melbourne", label: "Australian-based" },
  ],
} as const;

export const services = {
  eyebrow: "SERVICES",
  heading: "How I can help",
  intro:
    "From individual development tasks to complete application delivery, I offer flexible software engineering services tailored to your business and project requirements.",
  items: [
    {
      id: "custom-application-development",
      kind: "paid-service",
      title: "Custom Application Development",
      description:
        "Whether you have an idea for a new application or need software tailored to your business, I can turn your requirements into a functional, secure and maintainable solution. I can work with you at any stage of development, from exploring an initial idea to building and releasing a complete application.",
    },
    {
      id: "systems-integration",
      kind: "paid-service",
      title: "Systems Integration",
      description:
        "Disconnected systems create unnecessary work, inconsistent data and missed opportunities. I connect applications, databases and third-party platforms through custom API integrations, reducing duplicate data entry, improving information flow and streamlining business processes.",
    },
    {
      id: "ai-integration-automation",
      kind: "paid-service",
      title: "AI Integration & Automation",
      description:
        "I help businesses and agencies identify where AI and automation can deliver practical value. From integrating AI services and intelligent assistants into applications to automating complex workflows, I develop solutions that extend software capabilities and reduce manual workloads.",
    },
    {
      id: "software-modernisation",
      kind: "paid-service",
      title: "Software Modernisation",
      description:
        "I work with existing and legacy codebases to resolve technical debt, improve application performance, strengthen security and modernise outdated software architecture while maintaining continuity of business operations.",
    },
    {
      id: "web-development",
      kind: "paid-service",
      title: "Web Development",
      description:
        "I build modern, responsive websites and web applications with an emphasis on performance, accessibility, search engine visibility and integration with the systems your business relies on.",
    },
    {
      id: "cloud-infrastructure-deployment",
      kind: "paid-service",
      title: "Cloud Infrastructure & Deployment",
      description:
        "I help businesses and agencies deploy applications to the cloud, modernise existing infrastructure and automate software releases. Using containerisation, infrastructure as code and CI/CD, I establish reliable, secure and maintainable production environments.",
    },
    {
      id: "contract-development-support",
      kind: "paid-service",
      title: "Contract Development & Support",
      description:
        "Access experienced development expertise without committing to a permanent hire. I provide flexible support for project delivery, increased workloads, technical challenges and the ongoing improvement of existing applications, working independently or alongside your existing team.",
    },
    {
      id: "product-discovery-solution-design",
      kind: "paid-service",
      title: "Product Discovery & Solution Design",
      description:
        "Turn an initial idea or business problem into a clearly defined software solution. I work with you to gather requirements, explore technical options, map workflows, develop prototypes and document a practical development plan before committing to a full application build.",
    },
    {
      id: "technical-advice-consultation",
      kind: "initial-consultation",
      title: "Technical Advice & Consultation",
      description:
        "Not sure where to start or which technology is right for your project? Making informed technical decisions early can save considerable time and money. I'm happy to discuss your ideas, answer your questions and help you explore your options.",
      note: "Free initial phone consultation, with no obligation to proceed.",
    },
  ] as const satisfies readonly Service[],
} as const;

export const consultation = {
  eyebrow: "FREE INITIAL CONSULTATION",
  heading: "Not sure where to start?",
  paragraphs: [
    "You don't need a technical specification or a fully developed idea to get in touch.",
    "Whether you're exploring a new application, considering AI and automation, or dealing with an existing software problem, I'm happy to talk through your options and offer practical advice.",
    "The initial phone consultation is free, with no obligation to proceed.",
  ],
  action: "Arrange a free consultation",
} as const;

export const process = {
  eyebrow: "FROM CONCEPT TO PRODUCTION",
  heading: "Bring me your ideas.",
  paragraphs: [
    "You don't need a technical background, detailed specification or a fully developed plan to get started.",
    "I can work with you from the earliest stages of an idea, helping you define what your software needs to achieve, explore possible solutions and turn your concept into a working application.",
  ],
  stages: [
    {
      id: "discover",
      number: "01",
      title: "Discover",
      description:
        "Understand your idea, business objectives, requirements and challenges.",
    },
    {
      id: "define",
      number: "02",
      title: "Define",
      description:
        "Map workflows, establish requirements, document the scope and identify technical options.",
    },
    {
      id: "prototype",
      number: "03",
      title: "Prototype",
      description:
        "Explore the proposed solution and refine the experience before committing to full development.",
    },
    {
      id: "develop",
      number: "04",
      title: "Develop",
      description:
        "Build, test and document your software, keeping you involved throughout development.",
    },
    {
      id: "deploy",
      number: "05",
      title: "Deploy",
      description:
        "Release your application into production and establish the infrastructure it needs to operate.",
    },
    {
      id: "evolve",
      number: "06",
      title: "Evolve",
      description:
        "Provide ongoing support, maintenance and improvements as your requirements change.",
    },
  ] as const satisfies readonly ProcessStage[],
  closingHeading: "It starts with a conversation.",
  closing:
    "Tell me what you have in mind. Your initial phone consultation is free, with no obligation to proceed.",
  action: "Let's discuss your idea",
} as const;

export const workingTogether = {
  eyebrow: "WORKING TOGETHER",
  heading: "Why work with me?",
  paragraphs: [
    "You don't need to know what technology you need or have every requirement worked out before approaching me. Part of my role is to help you understand your options, identify what will deliver the most value and avoid spending money on software that doesn't address your actual needs.",
    "Having worked in both business management and software development, I bring an understanding of how technology decisions affect the people, processes and finances behind a business.",
  ],
  reasons: [
    {
      id: "direct-contact",
      title: "Speak directly with your developer",
      description:
        "You'll work directly with me throughout your project. There's no need to pass your requirements through multiple people before they reach the person building your software.",
    },
    {
      id: "business-understanding",
      title: "I understand business, not just technology",
      description:
        "Having worked in both commercial management and software development, I understand the importance of budgets, deadlines, customer experience and efficient business operations. These considerations influence the software I recommend and build.",
    },
    {
      id: "plain-english",
      title: "Plain English, not technical jargon",
      description:
        "You don't need to understand programming to work with me. I'll explain your options, the reasons behind technical decisions and any associated costs or limitations in terms that make sense to you.",
    },
    {
      id: "budget",
      title: "Make the most of your budget",
      description:
        "Sometimes improving an existing application makes more sense than replacing it. I'll help you understand your options and recommend an approach that considers your requirements, budget and long-term objectives.",
    },
    {
      id: "project-progress",
      title: "Know where your project stands",
      description:
        "I'll keep you informed throughout development, communicate potential problems early and discuss changes to requirements, costs or delivery expectations before moving forward.",
    },
    {
      id: "security",
      title: "Security from the beginning",
      description:
        "Security is a consideration throughout development, rather than something added at the end. I consider how your information is stored, who can access it and how your application can be protected against unauthorised access.",
    },
    {
      id: "maintainability",
      title: "Software you can continue building on",
      description:
        "Your software should remain useful long after its initial release. I consider documentation, maintainability and future development so that your application can continue to evolve, whether I'm supporting it or another developer takes over.",
    },
    {
      id: "flexibility",
      title: "Flexible to your requirements",
      description:
        "Whether you need help with a small development task, a complete application or additional expertise within an existing team, I can adapt my involvement to suit your project.",
    },
    {
      id: "ongoing-support",
      title: "Support beyond the initial release",
      description:
        "Your business and its requirements will change over time. I can continue working with you after deployment, maintaining your application, resolving technical issues and developing new features as needed.",
    },
    {
      id: "honest-advice",
      title: "Honest technical advice",
      description:
        "If I believe there is a simpler, less expensive or more suitable solution, I'll tell you. Even if it means less development work.",
    },
    {
      id: "existing-systems",
      title: "Working with what you already have",
      description:
        "You don't necessarily need to replace your existing technology. I can work within your current systems and improve them incrementally.",
    },
    {
      id: "simplicity",
      title: "No unnecessary complexity",
      description:
        "I choose technology based on what your project needs, rather than introducing complexity for its own sake.",
    },
    {
      id: "involvement",
      title: "Your involvement matters",
      description:
        "I'll involve you in important decisions and give you opportunities to review the software as it develops.",
    },
    {
      id: "technology-independent",
      title: "Technology-independent thinking",
      description:
        "I don't approach every project with a predetermined technology stack. I assess the requirements before recommending the tools best suited to the job.",
    },
    {
      id: "business-respect",
      title: "Respect for your business",
      description:
        "I understand that development work often takes place alongside everyday business operations. I consider how changes can be introduced without unnecessary disruption.",
    },
  ] as const satisfies readonly ContentItem[],
} as const;

// H07 wording is provisional for owner preview review, unlike the approved copy above.
export const technicalCredibility = {
  heading: "Engineering in practice",
  intro:
    "For those who want to explore the technical side of my work, these examples show technologies I have worked with and how I approach building, testing and deploying software.",
  technologies: {
    title: "Technologies and expertise",
    description:
      "These are some of the technologies I’ve worked with across front-end development, APIs, databases and cloud infrastructure. I choose technologies to suit the project, not the other way around. If you use something different or aren’t sure what you need, we can discuss your requirements and explore suitable options during the free initial phone consultation.",
  },
  standards: {
    title: "Engineering standards",
    description:
      "I consider testing, application security, documentation and maintainability throughout development, with repeatable deployment processes and appropriate checks before software goes live.",
  },
  demonstrations: {
    title: "Live demonstrations",
    description:
      "Explore a working example of how I build software. My access-control demonstration shows how an application can enforce different user permissions at both the server and database levels.",
    evidenceLabel: "Personal demonstration · invitation-controlled live access",
    action: "Explore the Access Control Demo",
  },
  repositories: {
    title: "Public repositories",
    description:
      "For a closer look at my engineering practices, selected public repositories provide examples of my application code, automated tests, infrastructure definitions and deployment workflows.",
    evidenceLabel: "Personal engineering examples",
    actions: [
      {
        label: "View the Access Control Demo repository",
        href: "https://github.com/BraddlesUnravels/access-control-demo",
      },
      {
        label: "View the Azure infrastructure repository",
        href: "https://github.com/BraddlesUnravels/iac",
      },
    ],
  },
} as const;

export const contact = {
  eyebrow: "LET'S WORK TOGETHER",
  heading: "Let's talk about what you need.",
  paragraphs: [
    "Whether you have an idea for a new application, a business problem that needs solving or an existing project that could benefit from additional expertise, I'd like to hear from you.",
    "Get in touch to discuss your requirements, explore your options and see how I can help.",
    "Your initial phone consultation is free, with no obligation to proceed.",
  ],
  phoneAction: "Give me a call",
  emailAction: "Send me an email",
  location: "Based in Melbourne, Australia",
} as const;
