import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import argon2 from "argon2";
import { DEFAULT_ABOUT_CMS, DEFAULT_HOME_CMS } from "../src/lib/cms-defaults";
import {
  DEFAULT_ROLE_PERMISSIONS,
  PERMISSION_DEFINITIONS,
  ROLES,
  type RoleName,
} from "../src/lib/rbac";

const prisma = new PrismaClient();

const EXPECTED_INITIAL_ADMIN_EMAIL = "shivamjais.op09@gmail.com";

async function main() {
  console.log("Starting IGNITE database seed...");

  // 1. Seed Roles
  const roleDescriptions: Record<RoleName, { displayName: string; description: string }> = {
    SUPER_ADMIN: {
      displayName: "Super Administrator",
      description: "Full platform ownership, security settings, administrator management, and CMS control.",
    },
    ADMIN: {
      displayName: "Administrator",
      description: "Manage club content, events, registrations, projects, members, and announcements.",
    },
    FACULTY_COORDINATOR: {
      displayName: "Faculty Coordinator",
      description: "Oversee club activities, review events, projects, and announcements.",
    },
    TEAM_LEADER: {
      displayName: "Team Leader",
      description: "Coordinate assigned team activities, workshops, and domain resources.",
    },
    MEMBER: {
      displayName: "Club Member",
      description: "Registered student member with access to portal, events, projects, and learning hub.",
    },
    GUEST: {
      displayName: "Guest",
      description: "Public visitor with read access to public pages.",
    },
  };

  for (const roleName of ROLES) {
    await prisma.role.upsert({
      where: { name: roleName },
      update: {
        displayName: roleDescriptions[roleName].displayName,
        description: roleDescriptions[roleName].description,
      },
      create: {
        name: roleName,
        displayName: roleDescriptions[roleName].displayName,
        description: roleDescriptions[roleName].description,
        isSystem: true,
      },
    });
  }

  // 2. Seed Permissions & RolePermissions
  for (const perm of PERMISSION_DEFINITIONS) {
    await prisma.permission.upsert({
      where: { key: perm.key },
      update: { module: perm.module, description: perm.description },
      create: { key: perm.key, module: perm.module, description: perm.description },
    });
  }

  const allRoles = await prisma.role.findMany();
  const allPerms = await prisma.permission.findMany();
  const permByKey = new Map(allPerms.map((p) => [p.key, p.id]));

  for (const role of allRoles) {
    const desiredKeys = DEFAULT_ROLE_PERMISSIONS[role.name as RoleName] ?? [];
    for (const key of desiredKeys) {
      const permissionId = permByKey.get(key);
      if (!permissionId) continue;
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: {
            roleId: role.id,
            permissionId,
          },
        },
        update: {},
        create: {
          roleId: role.id,
          permissionId,
        },
      });
    }
  }

  // 3. Idempotent Initial SUPER_ADMIN Bootstrap
  const configuredEmail = (process.env.INITIAL_ADMIN_EMAIL || EXPECTED_INITIAL_ADMIN_EMAIL)
    .trim()
    .toLowerCase();

  if (configuredEmail !== EXPECTED_INITIAL_ADMIN_EMAIL) {
    throw new Error(
      `Security check failed: INITIAL_ADMIN_EMAIL (${configuredEmail}) must match the configured SUPER_ADMIN account (${EXPECTED_INITIAL_ADMIN_EMAIL}).`
    );
  }

  const superAdminRole = await prisma.role.findUniqueOrThrow({
    where: { name: "SUPER_ADMIN" },
  });

  const existingAdmin = await prisma.user.findUnique({
    where: { email: configuredEmail },
  });

  if (!existingAdmin) {
    const initialPassword = process.env.INITIAL_ADMIN_PASSWORD;
    if (!initialPassword || initialPassword.length < 12) {
      throw new Error(
        "INITIAL_ADMIN_PASSWORD environment variable must be set (minimum 12 characters) for initial SUPER_ADMIN bootstrap."
      );
    }

    const passwordHash = await argon2.hash(initialPassword, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 1,
    });

    const createdAdmin = await prisma.user.create({
      data: {
        email: configuredEmail,
        passwordHash,
        roleId: superAdminRole.id,
        status: "ACTIVE",
        emailVerified: true,
        emailVerifiedAt: new Date(),
        mustChangePassword: true,
        profile: {
          create: {
            fullName: "IGNITE Super Admin",
            department: "Administration",
            bio: "Initial Super Administrator for IGNITE Technical & Innovation Club, GEC Jamui.",
            skills: JSON.stringify(["Platform Administration", "Systems Architecture", "Security"]),
          },
        },
        notificationPref: {
          create: {
            inAppEvents: true,
            inAppProjects: true,
            inAppAnnouncements: true,
            emailNotifications: true,
          },
        },
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: createdAdmin.id,
        actorEmail: configuredEmail,
        action: "INITIAL_SUPER_ADMIN_BOOTSTRAPPED",
        entityType: "User",
        entityId: createdAdmin.id,
        metadata: JSON.stringify({ role: "SUPER_ADMIN", mustChangePassword: true }),
      },
    });
    console.log(`Bootstrapped initial SUPER_ADMIN account: ${configuredEmail}`);
  } else {
    console.log(`SUPER_ADMIN account (${configuredEmail}) already exists — password preserved.`);
  }

  // 4. Global Website Settings
  await prisma.websiteSetting.upsert({
    where: { key: "global" },
    update: {},
    create: {
      key: "global",
      siteTitle: "IGNITE Technical & Innovation Club | Government Engineering College, Jamui",
      clubName: "IGNITE Technical & Innovation Club",
      tagline: "Ignite ideas. Build the future.",
      collegeName: "Government Engineering College, Jamui",
      collegeLocation: "Jamui, Bihar, India",
      logoUrl: "/images/ignite-logo.jpg",
      faviconUrl: "/icon.png",
      seoDescription:
        "Official digital platform of IGNITE Technical & Innovation Club at Government Engineering College, Jamui. Explore coding workshops, hackathons, student projects, learning roadmaps, and developer events.",
      contactEmail: "contact@ignite-gecjamui.org",
      contactPhone: "+91 (Editable in Admin Settings)",
      collegeAddress: "Government Engineering College, Jamui, Amrath, Bihar 811313, India",
      socialLinks: JSON.stringify({
        github: "https://github.com",
        linkedin: "https://linkedin.com",
        instagram: "https://instagram.com",
        youtube: "https://youtube.com",
        discord: "",
        x: "",
      }),
      requireMemberApproval: false,
      maintenanceMode: false,
    },
  });

  // 5. CMS Page Content (home & about)
  await prisma.pageContent.upsert({
    where: { slug: "home" },
    update: {},
    create: {
      slug: "home",
      title: "Homepage",
      draftContent: JSON.stringify(DEFAULT_HOME_CMS),
      publishedContent: JSON.stringify(DEFAULT_HOME_CMS),
      status: "PUBLISHED",
      publishedAt: new Date(),
    },
  });

  await prisma.pageContent.upsert({
    where: { slug: "about" },
    update: {},
    create: {
      slug: "about",
      title: "About IGNITE",
      draftContent: JSON.stringify(DEFAULT_ABOUT_CMS),
      publishedContent: JSON.stringify(DEFAULT_ABOUT_CMS),
      status: "PUBLISHED",
      publishedAt: new Date(),
    },
  });

  // 6. Event Categories
  const eventCategories = [
    { name: "Hackathons", slug: "hackathons", color: "#FF6B2C", description: "Intensive innovation & prototype sprints" },
    { name: "Coding Competitions", slug: "coding-competitions", color: "#FFB347", description: "Algorithmic & competitive programming contests" },
    { name: "Technical Workshops", slug: "technical-workshops", color: "#38BDF8", description: "Hands-on engineering & framework labs" },
    { name: "Seminars", slug: "seminars", color: "#A78BFA", description: "Campus technical seminars and knowledge sharing" },
    { name: "Webinars", slug: "webinars", color: "#34D399", description: "Online technical sessions & alumni talks" },
    { name: "Ideathons", slug: "ideathons", color: "#F472B6", description: "Problem discovery and solution pitching" },
    { name: "Guest Lectures", slug: "guest-lectures", color: "#FB923C", description: "Industry experts and engineering leaders" },
    { name: "Club Activities", slug: "club-activities", color: "#60A5FA", description: "Community meetups, open-source sprints, and showcases" },
  ];

  for (const cat of eventCategories) {
    await prisma.eventCategory.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, color: cat.color, description: cat.description },
      create: cat,
    });
  }

  // 7. Sample Starter Events (clearly labeled starter/sample schedules editable in Admin)
  const hackathonCat = await prisma.eventCategory.findUniqueOrThrow({ where: { slug: "hackathons" } });
  const workshopCat = await prisma.eventCategory.findUniqueOrThrow({ where: { slug: "technical-workshops" } });
  const codingCat = await prisma.eventCategory.findUniqueOrThrow({ where: { slug: "coding-competitions" } });

  const now = new Date();
  const plusDays = (d: number) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

  const starterEvents = [
    {
      title: "IGNITE Campus HackSprint (Sample Event)",
      slug: "ignite-campus-hacksprint-sample",
      summary: "24-hour student innovation challenge focused on campus & civic engineering solutions. (Editable starter event)",
      description:
        "This is a starter sample event created during setup. Administrators can edit, reschedule, or replace it with official GEC Jamui event details.\n\nParticipants form teams of 2 to 4 builders to design, prototype, and pitch software or hardware solutions addressing real campus and regional challenges.",
      categoryId: hackathonCat.id,
      venue: "Main Auditorium & Innovation Lab, GEC Jamui",
      mode: "OFFLINE",
      status: "UPCOMING",
      published: true,
      featured: true,
      startDate: plusDays(14),
      endDate: plusDays(15),
      registrationDeadline: plusDays(12),
      registrationOpen: true,
      allowTeam: true,
      minTeamSize: 1,
      maxTeamSize: 4,
      maxParticipants: 120,
      eligibility: "Open to all undergraduate engineering students across all branches at GEC Jamui.",
      rules: "1. All code must be written during the sprint window.\n2. Open-source libraries are permitted with attribution.\n3. Teams must submit a working repository and short demo.",
      guidelines: "Bring your laptop, college ID, and charger. Mentors will be available throughout the sprint.",
      prizes: "Certificates of Excellence, Leaderboard Points, and Showcase Feature (editable by Admin).",
      organizers: "IGNITE Technical & Innovation Club Core Team",
      faqs: JSON.stringify([
        { question: "Can first-year students participate?", answer: "Yes, students from all years and branches are encouraged to participate." },
        { question: "Is team registration mandatory?", answer: "You can register solo or with a team of up to 4 members." },
      ]),
    },
    {
      title: "Full-Stack Web & Git Engineering Bootcamp (Sample)",
      slug: "fullstack-web-git-bootcamp-sample",
      summary: "Hands-on technical workshop covering Git workflows, TypeScript, React, and REST APIs.",
      description:
        "A practical hands-on workshop introducing modern web architecture, version control collaboration, and deploying full-stack applications.",
      categoryId: workshopCat.id,
      venue: "CSE Seminar Hall, GEC Jamui",
      mode: "HYBRID",
      status: "UPCOMING",
      published: true,
      featured: true,
      startDate: plusDays(7),
      endDate: plusDays(7),
      registrationDeadline: plusDays(6),
      registrationOpen: true,
      allowTeam: false,
      minTeamSize: 1,
      maxTeamSize: 1,
      maxParticipants: 80,
      eligibility: "Open to beginners and intermediate developers.",
      rules: "Install Git and Node.js prior to the session.",
      guidelines: "Hands-on lab session; laptops recommended.",
      prizes: "Participation Certificates & Learning Track Credits",
      organizers: "IGNITE Web Development Team",
      faqs: JSON.stringify([
        { question: "Do I need prior React experience?", answer: "Basic HTML/CSS/JavaScript familiarity is helpful, but beginners are welcome." },
      ]),
    },
    {
      title: "CodeSpark Algorithmic Contest #01 (Sample)",
      slug: "codespark-algorithmic-contest-01",
      summary: "Timed competitive programming round testing data structures, logic, and edge-case precision.",
      description:
        "Sharpen your algorithmic problem-solving skills with 5 curated problems ranging from implementation fundamentals to dynamic programming and graphs.",
      categoryId: codingCat.id,
      venue: "Computer Center Lab 1, GEC Jamui",
      mode: "OFFLINE",
      status: "UPCOMING",
      published: true,
      featured: true,
      startDate: plusDays(21),
      endDate: plusDays(21),
      registrationDeadline: plusDays(19),
      registrationOpen: true,
      allowTeam: false,
      minTeamSize: 1,
      maxTeamSize: 1,
      maxParticipants: 100,
      eligibility: "All GEC Jamui students.",
      rules: "Individual participation. Plagiarism results in immediate disqualification.",
      guidelines: "Languages supported: C, C++, Java, Python.",
      prizes: "Leaderboard Ranking Points & Merit Certificates",
      organizers: "IGNITE Competitive Programming Wing",
      faqs: JSON.stringify([]),
    },
  ];

  for (const ev of starterEvents) {
    await prisma.event.upsert({
      where: { slug: ev.slug },
      update: {},
      create: ev,
    });
  }

  // 8. Learning Categories (all 16 requested)
  const learningCategories = [
    "C Programming",
    "C++",
    "Java",
    "Python",
    "Data Structures and Algorithms",
    "Web Development",
    "Frontend Development",
    "Backend Development",
    "App Development",
    "Artificial Intelligence",
    "Machine Learning",
    "Data Science",
    "Cybersecurity",
    "Git and GitHub",
    "Competitive Programming",
    "Database Management",
  ];

  for (let i = 0; i < learningCategories.length; i++) {
    const name = learningCategories[i];
    const slug = name
      .toLowerCase()
      .replace(/\+/g, "plus")
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-");
    await prisma.learningCategory.upsert({
      where: { slug },
      update: { name, sortOrder: i },
      create: {
        name,
        slug,
        description: `Curated roadmaps, guides, and practice tracks for ${name}.`,
        sortOrder: i,
      },
    });
  }

  const dsaCat = await prisma.learningCategory.findUniqueOrThrow({ where: { slug: "data-structures-and-algorithms" } });
  const webCat = await prisma.learningCategory.findUniqueOrThrow({ where: { slug: "web-development" } });
  const gitCat = await prisma.learningCategory.findUniqueOrThrow({ where: { slug: "git-and-github" } });
  const mlCat = await prisma.learningCategory.findUniqueOrThrow({ where: { slug: "machine-learning" } });
  const secCat = await prisma.learningCategory.findUniqueOrThrow({ where: { slug: "cybersecurity" } });

  const starterResources = [
    {
      title: "Beginner Roadmap: Git, GitHub & Open-Source Collaboration",
      slug: "beginner-roadmap-git-github",
      description: "Master commits, branching, pull requests, merge conflict resolution, and collaborative team workflows.",
      content:
        "## Learning Milestones\n1. Understand working tree, staging area, and commit history.\n2. Create feature branches and write clear commit messages.\n3. Open pull requests, handle code review feedback, and resolve merge conflicts.\n4. Contribute to an IGNITE campus repository.",
      categoryId: gitCat.id,
      difficulty: "BEGINNER",
      resourceType: "ROADMAP",
      docsUrl: "https://git-scm.com/doc",
      authorName: "IGNITE Technical Wing",
      estimatedTime: "4 Hours",
      featured: true,
      published: true,
    },
    {
      title: "Structured DSA Foundation Track (Arrays to Graphs)",
      slug: "structured-dsa-foundation-track",
      description: "Step-by-step roadmap covering complexity analysis, recursion, trees, graphs, and dynamic programming.",
      content:
        "## Track Overview\n- Week 1-2: Time/Space complexity, Arrays, Hashing, Two Pointers.\n- Week 3-4: Stacks, Queues, Linked Lists, Binary Search.\n- Week 5-6: Recursion, Trees, BSTs, Heaps.\n- Week 7-8: Graphs (BFS/DFS/Shortest Path) and Dynamic Programming.",
      categoryId: dsaCat.id,
      difficulty: "INTERMEDIATE",
      resourceType: "ROADMAP",
      docsUrl: "https://cp-algorithms.com/",
      authorName: "IGNITE CP Wing",
      estimatedTime: "8 Weeks",
      featured: true,
      published: true,
    },
    {
      title: "Production Full-Stack Architecture with Next.js & PostgreSQL",
      slug: "production-fullstack-nextjs-postgres",
      description: "Advanced engineering guide on App Router, Prisma schema modeling, authentication, and server validation.",
      content:
        "## Architecture Focus\nBuild secure, maintainable full-stack web apps with relational schemas, Zod validation, HTTP-only sessions, and role-based access control.",
      categoryId: webCat.id,
      difficulty: "ADVANCED",
      resourceType: "TUTORIAL",
      docsUrl: "https://nextjs.org/docs",
      authorName: "IGNITE Web Engineering",
      estimatedTime: "6 Hours",
      featured: true,
      published: true,
    },
    {
      title: "Campus Issue Tracker — Guided Project Idea",
      slug: "campus-issue-tracker-project-idea",
      description: "Build a role-based campus maintenance & academic grievance portal with status tracking and analytics.",
      content:
        "## Project Brief\nDesign database models for tickets, categories, status transitions, and role permissions. Include image attachments and email alerts.",
      categoryId: webCat.id,
      difficulty: "INTERMEDIATE",
      resourceType: "PROJECT_IDEA",
      authorName: "IGNITE Innovation Lab",
      estimatedTime: "2 Weeks",
      featured: false,
      published: true,
    },
    {
      title: "Applied Machine Learning Foundations & Evaluation Metrics",
      slug: "applied-ml-foundations-metrics",
      description: "Learn supervised pipelines, train/validation splits, cross-validation, and avoiding data leakage.",
      content:
        "## Core Topics\nFeature scaling, bias-variance tradeoff, precision/recall/F1, ROC-AUC, and reproducible experiment tracking.",
      categoryId: mlCat.id,
      difficulty: "INTERMEDIATE",
      resourceType: "COURSE",
      docsUrl: "https://scikit-learn.org/stable/user_guide.html",
      authorName: "IGNITE AI/ML Wing",
      estimatedTime: "10 Hours",
      featured: true,
      published: true,
    },
    {
      title: "OWASP Top 10 Web Security Practice Checklist",
      slug: "owasp-top-10-practice-checklist",
      description: "Practice identifying and mitigating broken access control, XSS, SQL injection, and insecure auth.",
      content:
        "## Security Practice\nReview real vulnerability patterns and learn server-side mitigation strategies in modern web stacks.",
      categoryId: secCat.id,
      difficulty: "BEGINNER",
      resourceType: "PRACTICE",
      docsUrl: "https://owasp.org/www-project-top-ten/",
      authorName: "IGNITE Cybersecurity Wing",
      estimatedTime: "3 Hours",
      featured: false,
      published: true,
    },
  ];

  for (const res of starterResources) {
    await prisma.learningResource.upsert({
      where: { slug: res.slug },
      update: {},
      create: res,
    });
  }

  // 9. Club Teams (structure without fabricating real student names)
  const clubTeams = [
    { name: "Faculty Coordinator", slug: "faculty-coordinator", sortOrder: 1, description: "Faculty advisory leadership from GEC Jamui." },
    { name: "Club Lead", slug: "club-lead", sortOrder: 2, description: "Overall student leadership and strategic coordination." },
    { name: "Core Team", slug: "core-team", sortOrder: 3, description: "Executive operations, planning, and technical direction." },
    { name: "Technical Team", slug: "technical-team", sortOrder: 4, description: "Mentorship across algorithms, AI/ML, and systems." },
    { name: "Web Development Team", slug: "web-development-team", sortOrder: 5, description: "Maintainers of IGNITE platforms and web tooling." },
    { name: "Design Team", slug: "design-team", sortOrder: 6, description: "UI/UX, visual identity, and creative assets." },
    { name: "Event Management Team", slug: "event-management-team", sortOrder: 7, description: "Logistics, hackathons, and campus execution." },
    { name: "Marketing and Social Media Team", slug: "marketing-social-media-team", sortOrder: 8, description: "Outreach, documentation, and community storytelling." },
  ];

  for (const t of clubTeams) {
    await prisma.team.upsert({
      where: { slug: t.slug },
      update: { name: t.name, sortOrder: t.sortOrder, description: t.description },
      create: t,
    });
  }

  // 9b. Verified Faculty Coordinators (only seeded if faculty team has no members yet)
  const facultyTeam = await prisma.team.findUnique({ where: { slug: "faculty-coordinator" } });
  if (facultyTeam) {
    const existingFacultyCount = await prisma.teamMember.count({ where: { teamId: facultyTeam.id } });
    if (existingFacultyCount === 0) {
      const facultyList = [
        { name: "Mr. Shritosh Kumar", designation: "HOD CSE", department: "CSE", photoUrl: "/images/faculty/shritosh-kumar.jpg", sortOrder: 0 },
        { name: "Mr. Debesh Shandilya", designation: "Asst. Prof. CSE", department: "CSE", photoUrl: "/images/faculty/debesh-shandilya.jpg", sortOrder: 1 },
        { name: "Mr. Manish Kumar", designation: "Asst. Prof. CSE", department: "CSE", photoUrl: "/images/faculty/manish-kumar.jpg", sortOrder: 2 },
        { name: "Mr. Dharmveer Kumar", designation: "Asst. Prof. CSE", department: "CSE", photoUrl: "/images/faculty/dharmveer-kumar.jpg", sortOrder: 3 },
        { name: "Miss. Kanchan Kumari", designation: "Asst. Prof. CSE", department: "CSE", photoUrl: "/images/faculty/kanchan-kumari.jpg", sortOrder: 4 },
        { name: "Miss. Navodita Saini", designation: "Asst. Prof. CSE", department: "CSE", photoUrl: "/images/faculty/navodita-saini.jpg", sortOrder: 5 },
        { name: "Mr. Prashant Kumar", designation: "Asst. Prof. CSE", department: "CSE", photoUrl: "/images/faculty/prashant-kumar.jpg", sortOrder: 6 },
        { name: "Miss. Jyoti Kumari", designation: "Asst. Prof. CSE", department: "CSE", photoUrl: "/images/faculty/jyoti-kumari.jpg", sortOrder: 7 },
      ];
      await prisma.teamMember.createMany({
        data: facultyList.map((f) => ({
          teamId: facultyTeam.id,
          name: f.name,
          designation: f.designation,
          department: f.department,
          photoUrl: f.photoUrl,
          sortOrder: f.sortOrder,
          published: true,
          featured: false,
          skills: "[]",
        })),
      });
    }
  }

  // 9c. Featured Project: InterviewX (only created if missing)
  const adminOwner = await prisma.user.findUnique({ where: { email: configuredEmail } });
  if (adminOwner) {
    await prisma.project.upsert({
      where: { slug: "interviewx" },
      update: {},
      create: {
        title: "InterviewX",
        slug: "interviewx",
        shortDescription:
          "Production-grade live technical interview platform combining isolated multi-language sandboxes, conflict-free collaborative code editing, and AI-assisted engineering advisory.",
        fullDescription:
          "InterviewX (\"Technical interviews, built on evidence.\") is a production-grade live technical assessment platform engineered with isolated multi-language code execution, deterministic AST scoring, real-time collaboration, and structured AI-assisted engineering advisory.\n\nCore Architecture & Capabilities:\n• Deterministic AST & Syscall Isolation: Ephemeral, memory-bounded (128 MB Cgroup) execution sandbox with Linux seccomp-bpf syscall filtering and a 2500ms hard wall-clock deadline.\n• Differential AST & Complexity Analysis: Multi-language static profiling across Python 3.10, TypeScript, Node.js 20, C++17, and Java 17.\n• Conflict-Free WebSocket Synchrony: Real-time collaborative workspace with vector clocks, server-authoritative timers, and presence heartbeats.\n• Zero-Leak Cryptographic Invariants: Server-side hidden test matrices with HMAC-SHA256 verification and Jose JWT session policies.\n• Amortized Big-O Heuristic Engine: Synthetic workload scaling up to N = 10^5 to surface quadratic regressions.\n• Gemini 1.5 Cognitive Advisory: Structured Zod-validated AI copilot hints and probe suggestions.\n• Tamper-Evident Assessment Dossiers: Reproducible evaluation reports combining AST metrics, test vectors, and psychometric analytics.\n\nDeveloper: Shivam (Shivam Sony) — IGNITE Technical & Innovation Club, GEC Jamui.",
        category: "AI/ML",
        thumbnailUrl: "/images/projects/interviewx.png",
        techStack: JSON.stringify(["Next.js", "TypeScript", "Google Gemini 1.5", "Judge0 CE", "WebSocket", "Jose JWT", "Zod"]),
        contributors: JSON.stringify([{ name: "Shivam", role: "Developer", github: "https://github.com/Shivam0400" }]),
        liveDemoUrl: "https://interviewx-kappa.vercel.app/",
        documentationUrl: "https://interviewx-kappa.vercel.app/security",
        authorId: adminOwner.id,
        status: "APPROVED",
        featured: true,
        published: true,
      },
    });
  }

  // 10. Starter Announcements
  const existingAnnouncement = await prisma.announcement.findFirst();
  if (!existingAnnouncement) {
    await prisma.announcement.create({
      data: {
        title: "Welcome to the IGNITE Technical & Innovation Club Platform",
        content:
          "Our unified community portal for Government Engineering College, Jamui is live. Register as a member to RSVP for upcoming events, submit projects for showcase review, and track your learning roadmaps.",
        priority: "HIGH",
        audience: "ALL",
        published: true,
        pinned: true,
      },
    });
  }

  // 11. Leaderboard Rules (Administrator-configurable)
  const leaderboardRules = [
    { key: "EVENT_ATTENDANCE", label: "Event / Workshop Participation", category: "EVENT", points: 20, description: "Verified check-in at a club event or workshop" },
    { key: "PROJECT_APPROVED", label: "Approved Club Project", category: "PROJECT", points: 50, description: "Submitted and approved original engineering project" },
    { key: "HACKATHON_PODIUM", label: "Hackathon Finalist / Winner", category: "HACKATHON", points: 100, description: "Recognized placement in a club or external hackathon" },
    { key: "CONTEST_TOP_RANK", label: "Coding Contest Top Performer", category: "CODING", points: 60, description: "Top leaderboard placement in CodeSpark rounds" },
    { key: "CLUB_VOLUNTEER", label: "Technical Session / Mentorship", category: "CLUB_ACTIVITY", points: 40, description: "Leading a peer workshop or mentoring a squad" },
  ];

  for (const rule of leaderboardRules) {
    await prisma.leaderboardRule.upsert({
      where: { key: rule.key },
      update: {},
      create: rule,
    });
  }

  // 12. Starter Gallery Album
  await prisma.galleryAlbum.upsert({
    where: { slug: "ignite-brand-showcase" },
    update: {},
    create: {
      title: "IGNITE Visual Identity & Launch (Editable Album)",
      slug: "ignite-brand-showcase",
      description: "Starter gallery album. Administrators can upload event, hackathon, and workshop photography from the Admin Gallery manager.",
      category: "Events",
      coverUrl: "/images/ignite-logo.jpg",
      featured: true,
      published: true,
    },
  });

  console.log("IGNITE database seed completed successfully.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
