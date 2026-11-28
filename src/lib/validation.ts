import { z } from "zod";

export const strongPasswordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(128, "Password is too long")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number")
  .regex(/[^A-Za-z0-9]/, "Password must contain at least one special character");

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name is required").max(100),
    email: z.string().trim().toLowerCase().email("Valid college email is required"),
    personalEmail: z
      .string()
      .trim()
      .toLowerCase()
      .email("Invalid personal email")
      .optional()
      .or(z.literal("")),
    password: strongPasswordSchema,
    confirmPassword: z.string(),
    department: z.string().trim().min(2, "Department is required").max(80),
    academicYear: z.string().trim().min(1, "Year of study is required").max(40),
    rollNumber: z.string().trim().min(2, "Roll number is required").max(40),
    skills: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
    githubUrl: z.string().trim().url("Invalid GitHub URL").optional().or(z.literal("")),
    linkedinUrl: z.string().trim().url("Invalid LinkedIn URL").optional().or(z.literal("")),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
  rememberMe: z.boolean().optional().default(false),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: strongPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "New passwords do not match",
    path: ["confirmPassword"],
  });

export const resetPasswordSchema = z
  .object({
    token: z.string().min(16, "Invalid reset token"),
    newPassword: strongPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  personalEmail: z.string().trim().email().optional().or(z.literal("")),
  department: z.string().trim().min(2).max(80).optional().or(z.literal("")),
  academicYear: z.string().trim().max(40).optional().or(z.literal("")),
  rollNumber: z.string().trim().max(40).optional().or(z.literal("")),
  bio: z.string().trim().max(600).optional().or(z.literal("")),
  skills: z.array(z.string().trim().min(1).max(40)).max(25).default([]),
  githubUrl: z.string().trim().url().optional().or(z.literal("")),
  linkedinUrl: z.string().trim().url().optional().or(z.literal("")),
  portfolioUrl: z.string().trim().url().optional().or(z.literal("")),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  avatarUrl: z.string().trim().max(500).optional().or(z.literal("")),
});

export const contactMessageSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(100),
  email: z.string().trim().toLowerCase().email("Valid email is required"),
  subject: z.string().trim().min(3, "Subject is required").max(150),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(3000),
  website: z.string().max(0).optional(), // Honeypot spam trap
});

export const eventSchema = z.object({
  title: z.string().trim().min(3).max(150),
  slug: z.string().trim().min(2).max(160).optional(),
  summary: z.string().trim().min(10).max(400),
  description: z.string().trim().min(20),
  categoryId: z.string().min(1),
  bannerUrl: z.string().trim().optional().or(z.literal("")),
  venue: z.string().trim().min(2).max(200),
  mode: z.enum(["OFFLINE", "ONLINE", "HYBRID"]).default("OFFLINE"),
  status: z.enum(["UPCOMING", "ONGOING", "COMPLETED", "CANCELLED"]).default("UPCOMING"),
  published: z.boolean().default(false),
  featured: z.boolean().default(false),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  registrationDeadline: z.string().min(1),
  registrationOpen: z.boolean().default(true),
  requireApproval: z.boolean().default(false),
  allowTeam: z.boolean().default(false),
  minTeamSize: z.number().int().min(1).max(10).default(1),
  maxTeamSize: z.number().int().min(1).max(10).default(1),
  maxParticipants: z.number().int().min(1).nullable().optional(),
  eligibility: z.string().optional().or(z.literal("")),
  rules: z.string().optional().or(z.literal("")),
  guidelines: z.string().optional().or(z.literal("")),
  prizes: z.string().optional().or(z.literal("")),
  organizers: z.string().optional().or(z.literal("")),
  faqs: z.array(z.object({ question: z.string(), answer: z.string() })).default([]),
  galleryImages: z.array(z.string()).default([]),
});

export const eventRegistrationSchema = z.object({
  eventId: z.string().min(1),
  registrationType: z.enum(["INDIVIDUAL", "TEAM"]).default("INDIVIDUAL"),
  teamName: z.string().trim().max(100).optional().or(z.literal("")),
  teamMembers: z
    .array(
      z.object({
        name: z.string().trim().min(2),
        email: z.string().trim().email(),
        rollNumber: z.string().trim().optional().default(""),
        department: z.string().trim().optional().default(""),
      })
    )
    .default([]),
  participantName: z.string().trim().min(2).max(100),
  participantEmail: z.string().trim().email(),
  department: z.string().trim().max(80).optional().or(z.literal("")),
  academicYear: z.string().trim().max(40).optional().or(z.literal("")),
  rollNumber: z.string().trim().max(40).optional().or(z.literal("")),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  notes: z.string().trim().max(500).optional().or(z.literal("")),
});

export const projectSubmissionSchema = z.object({
  title: z.string().trim().min(3).max(140),
  shortDescription: z.string().trim().min(10).max(300),
  fullDescription: z.string().trim().min(20).max(8000),
  category: z.enum([
    "Web Development",
    "App Development",
    "AI/ML",
    "Data Science",
    "Cybersecurity",
    "IoT",
    "Open Source",
    "Other Innovations",
  ]),
  thumbnailUrl: z.string().trim().optional().or(z.literal("")),
  images: z.array(z.string()).max(10).default([]),
  techStack: z.array(z.string().trim().min(1).max(40)).min(1).max(20),
  contributors: z
    .array(
      z.object({
        name: z.string().trim().min(2),
        role: z.string().trim().optional().default("Contributor"),
        github: z.string().trim().optional().default(""),
      })
    )
    .default([]),
  githubUrl: z.string().trim().url("Invalid GitHub URL").optional().or(z.literal("")),
  liveDemoUrl: z.string().trim().url("Invalid Live Demo URL").optional().or(z.literal("")),
  documentationUrl: z.string().trim().url("Invalid Docs URL").optional().or(z.literal("")),
});

export const learningResourceSchema = z.object({
  title: z.string().trim().min(3).max(160),
  description: z.string().trim().min(10).max(600),
  content: z.string().optional().or(z.literal("")),
  categoryId: z.string().min(1),
  difficulty: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
  resourceType: z.enum(["ROADMAP", "TUTORIAL", "PROJECT_IDEA", "PRACTICE", "COURSE", "DOCUMENT"]),
  thumbnailUrl: z.string().trim().optional().or(z.literal("")),
  videoUrl: z.string().trim().url().optional().or(z.literal("")),
  docsUrl: z.string().trim().url().optional().or(z.literal("")),
  fileUrl: z.string().trim().optional().or(z.literal("")),
  externalUrl: z.string().trim().url().optional().or(z.literal("")),
  authorName: z.string().trim().min(2).max(100),
  estimatedTime: z.string().trim().max(50).optional().or(z.literal("")),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
});
