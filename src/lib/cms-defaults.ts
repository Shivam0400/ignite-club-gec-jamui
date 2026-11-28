export interface HomeCmsContent {
  hero: {
    upperLabel: string;
    titleLine1: string;
    titleLine2: string;
    tagline: string;
    supportingText: string;
    collegeLabel: string;
    primaryCtaLabel: string;
    primaryCtaUrl: string;
    secondaryCtaLabel: string;
    secondaryCtaUrl: string;
    showLogo: boolean;
  };
  intro: {
    heading: string;
    summary: string;
    pillars: Array<{ title: string; description: string }>;
    ctaLabel: string;
    ctaUrl: string;
  };
  stats: {
    note: string;
    useLiveDatabaseCounts: boolean;
    items: Array<{
      key: string;
      label: string;
      sampleValue: number;
      suffix: string;
      isSample: boolean;
    }>;
  };
  domains: Array<{
    title: string;
    description: string;
    icon: string;
    tag: string;
  }>;
  testimonials: Array<{
    quote: string;
    authorLabel: string;
    roleLabel: string;
    isSample: boolean;
  }>;
  cta: {
    heading: string;
    supportingText: string;
    buttonLabel: string;
    buttonUrl: string;
  };
}

export interface AboutCmsContent {
  story: {
    heading: string;
    body: string;
    isPlaceholder: boolean;
  };
  whoWeAre: {
    heading: string;
    body: string;
  };
  mission: {
    heading: string;
    body: string;
  };
  vision: {
    heading: string;
    body: string;
  };
  values: Array<{
    title: string;
    description: string;
  }>;
  whatWeDo: string;
  domains: Array<{
    name: string;
    focus: string;
  }>;
  approach: Array<{
    step: string;
    title: string;
    description: string;
  }>;
  facultyCoordinator: {
    name: string;
    designation: string;
    department: string;
    message: string;
    isPlaceholder: boolean;
  };
  collegeInfo: {
    name: string;
    location: string;
    established: string;
    affiliation: string;
    aicteId: string;
    logoUrl: string;
    description: string;
    websiteUrl: string;
  };
  principal: {
    name: string;
    designation: string;
    qualifications: string;
    email: string;
    photoUrl: string;
    message: string;
  };
}

export const DEFAULT_HOME_CMS: HomeCmsContent = {
  hero: {
    upperLabel: "IGNITE TECHNICAL & INNOVATION CLUB",
    titleLine1: "IGNITE IDEAS.",
    titleLine2: "BUILD THE FUTURE.",
    tagline: "Ignite ideas. Build the future.",
    supportingText:
      "Empowering the next generation of developers, innovators, and problem solvers through technology, creativity, collaboration, and innovation.",
    collegeLabel: "GOVERNMENT ENGINEERING COLLEGE, JAMUI",
    primaryCtaLabel: "EXPLORE IGNITE",
    primaryCtaUrl: "/about",
    secondaryCtaLabel: "BECOME A MEMBER",
    secondaryCtaUrl: "/join",
    showLogo: true,
  },
  intro: {
    heading: "MORE THAN JUST A CODING CLUB.",
    summary:
      "IGNITE is the student-driven technical and innovation community at Government Engineering College, Jamui — built to bridge classroom fundamentals with real-world engineering, collaborative product building, competitive programming, and applied research.",
    pillars: [
      {
        title: "Mission",
        description:
          "Cultivate a disciplined engineering culture on campus where students learn by building, shipping, and mentoring peers.",
      },
      {
        title: "Innovation",
        description:
          "Turn campus and regional challenges into working software, hardware, and AI prototypes through hackathons and labs.",
      },
      {
        title: "Collaboration",
        description:
          "Unite students across CSE, ECE, EE, ME, and CE into multidisciplinary teams with shared Git workflows and code reviews.",
      },
      {
        title: "Technology",
        description:
          "Stay grounded in strong computer science fundamentals while adopting modern cloud, web, systems, and ML tooling.",
      },
    ],
    ctaLabel: "DISCOVER OUR STORY",
    ctaUrl: "/about",
  },
  stats: {
    note: "Editable in Admin CMS. Marked values below are clearly labeled development placeholders until club metrics are updated or synced with live records.",
    useLiveDatabaseCounts: false,
    items: [
      { key: "activeMembers", label: "Active Members", sampleValue: 120, suffix: "+", isSample: true },
      { key: "eventsConducted", label: "Events Conducted", sampleValue: 18, suffix: "+", isSample: true },
      { key: "projectsBuilt", label: "Projects Built", sampleValue: 24, suffix: "+", isSample: true },
      { key: "workshopsOrganized", label: "Workshops Organized", sampleValue: 14, suffix: "+", isSample: true },
    ],
  },
  domains: [
    {
      title: "Competitive Programming",
      description: "Algorithmic thinking, data structures, weekly contests, and ICPC-style problem solving.",
      icon: "Terminal",
      tag: "DSA & Algorithms",
    },
    {
      title: "Web Development",
      description: "Full-stack architectures, accessible interfaces, APIs, databases, and cloud deployment.",
      icon: "Globe",
      tag: "Full-Stack Systems",
    },
    {
      title: "Artificial Intelligence & Machine Learning",
      description: "Applied ML pipelines, computer vision, NLP, and responsible model evaluation.",
      icon: "Cpu",
      tag: "Applied AI/ML",
    },
    {
      title: "Data Science",
      description: "Statistical analysis, feature engineering, visualization, and data-driven decision systems.",
      icon: "BarChart3",
      tag: "Analytics & Insights",
    },
    {
      title: "App Development",
      description: "Cross-platform and native mobile applications built for performance and reliability.",
      icon: "Smartphone",
      tag: "Mobile Engineering",
    },
    {
      title: "Cybersecurity",
      description: "Secure coding, network fundamentals, web application security, and CTF challenges.",
      icon: "Shield",
      tag: "AppSec & CTFs",
    },
    {
      title: "Hackathons and Innovation",
      description: "Rapid prototyping sprints, Smart India Hackathon prep, and product pitch clinics.",
      icon: "Flame",
      tag: "Build & Ship",
    },
    {
      title: "Technical Workshops",
      description: "Hands-on peer-led bootcamps on Git, Linux, Docker, cloud platforms, and modern stacks.",
      icon: "Wrench",
      tag: "Hands-on Labs",
    },
  ],
  testimonials: [
    {
      quote:
        "Placeholder member quote: Collaborating on our first full-stack project inside IGNITE helped me understand Git workflows, code reviews, and production deployment.",
      authorLabel: "Sample Member Profile",
      roleLabel: "Student Developer (Editable Placeholder)",
      isSample: true,
    },
    {
      quote:
        "Placeholder participant quote: Weekly problem-solving sessions and mock hackathons gave our team the confidence to build real prototypes under tight deadlines.",
      authorLabel: "Sample Hackathon Participant",
      roleLabel: "GEC Jamui Student (Editable Placeholder)",
      isSample: true,
    },
  ],
  cta: {
    heading: "YOUR IDEAS DESERVE TO BE BUILT.",
    supportingText: "Join a community that learns together, builds together, and creates the future.",
    buttonLabel: "JOIN IGNITE",
    buttonUrl: "/join",
  },
};

export const DEFAULT_ABOUT_CMS: AboutCmsContent = {
  story: {
    heading: "Our Story",
    body: "[Editable Placeholder] IGNITE Technical & Innovation Club at Government Engineering College, Jamui was formed to give engineering students a focused platform to collaborate beyond classrooms, practice modern software and hardware engineering, and build impactful technical projects. Administrators can update this official history directly from the CMS.",
    isPlaceholder: true,
  },
  whoWeAre: {
    heading: "Who We Are",
    body: "We are a student-led technical and innovation community at Government Engineering College, Jamui, Bihar. Our members include programmers, builders, designers, researchers, and organizers united by curiosity and disciplined execution.",
  },
  mission: {
    heading: "Our Mission",
    body: "To empower students at GEC Jamui with hands-on technical mentorship, collaborative engineering environments, structured learning roadmaps, and competitive platforms that transform theoretical knowledge into real-world solutions.",
  },
  vision: {
    heading: "Our Vision",
    body: "To establish a premier campus engineering culture recognized for open-source contributions, national hackathon achievements, peer-led technical education, and student-built products.",
  },
  values: [
    { title: "Build in Public", description: "Share code, write documentation, and ship projects that others can learn from." },
    { title: "Engineering Rigor", description: "Respect fundamentals, clean architecture, security, and measurable outcomes." },
    { title: "Peer Mentorship", description: "Seniors lift juniors through workshops, code reviews, and guided roadmaps." },
    { title: "Inclusive Collaboration", description: "Every branch and skill level is welcome when paired with curiosity and commitment." },
  ],
  whatWeDo:
    "IGNITE conducts technical workshops, coding contests, campus hackathons, project mentorship cohorts, speaker sessions, and structured study tracks across software engineering, AI/ML, cybersecurity, and embedded/IoT innovation.",
  domains: [
    { name: "Competitive Programming & DSA", focus: "Problem-solving speed, algorithmic depth, and technical interview readiness." },
    { name: "Web, Mobile & Cloud Engineering", focus: "End-to-end product architecture, APIs, databases, and scalable deployments." },
    { name: "AI, Machine Learning & Data Science", focus: "Model training, evaluation, data pipelines, and practical intelligent applications." },
    { name: "Cybersecurity & Systems", focus: "Secure software design, Linux tooling, networking, and capture-the-flag practice." },
  ],
  approach: [
    { step: "01", title: "Learn Fundamentals", description: "Structured roadmaps and peer sessions establish strong core engineering habits." },
    { step: "02", title: "Collaborate in Teams", description: "Students join domain squads using Git, issue tracking, and milestone reviews." },
    { step: "03", title: "Build Real Projects", description: "Ideas move from architecture specs to deployed prototypes and open-source repos." },
    { step: "04", title: "Compete & Showcase", description: "Teams represent GEC Jamui at hackathons, coding contests, and technical fests." },
  ],
  facultyCoordinator: {
    name: "Faculty Coordinator (To Be Assigned)",
    designation: "Faculty Advisor — IGNITE Technical & Innovation Club",
    department: "Government Engineering College, Jamui",
    message:
      "[Editable Placeholder] Official faculty coordinator details and message can be updated by the Super Admin in the Website CMS once confirmed.",
    isPlaceholder: true,
  },
  collegeInfo: {
    name: "Government Engineering College, Jamui",
    location: "Jamui, Bihar, India",
    established: "Established in 2018 (Dept. of Science, Technology & Technical Education, Bihar)",
    affiliation: "Bihar Engineering University (BEU), Patna (since March 15, 2023; formerly AKU Patna 2018–2022)",
    aicteId: "AICTE Approved (ID: 1-3728477011)",
    logoUrl: "/images/gec-jamui-logo.jpg",
    description:
      "Government Engineering College (GEC), Jamui, is a government engineering college in the Jamui district of Bihar. It was established in 2018 under the Department of Science and Technology, Patna, Bihar (now the Science, Technology, and Technical Education Department). Initially, it was affiliated with Aryabhatta Knowledge University (AKU) Patna (2018–2022), and is now affiliated with Bihar Engineering University (BEU) Patna (from March 15, 2023) and approved by AICTE New Delhi (ID: 1-3728477011).",
    websiteUrl: "https://www.gecjamui.org",
  },
  principal: {
    name: "Dr. Bhupal Kumar",
    designation: "Principal, Government Engineering College, Jamui",
    qualifications: "M.Tech (NIT Patna), Ph.D. IIT (ISM) Dhanbad",
    email: "principalgecjamui@gmail.com",
    photoUrl: "/images/principal-dr-bhupal-kumar.jpg",
    message:
      "We welcome you to Government Engineering College (GEC), Jamui. Our aim is to develop human potential to its fullest extent so that intellectually capable, technologically adept, and imaginatively gifted leaders emerge across engineering and innovation domains. Through student-driven technical communities like IGNITE Technical & Innovation Club, we encourage our students to explore latent talent, master game-changing digital and engineering skills, and uphold strong integrity and societal values—contributing to India and the world through excellence in scientific and technical education, research, and real-world industry solutions.",
  },
};
