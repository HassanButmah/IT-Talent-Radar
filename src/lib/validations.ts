import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  fullName: z.string().min(2, "Name is required"),
  studentId: z.string().min(3, "Student ID is required"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

export const profileSchema = z.object({
  fullName: z.string().min(2).optional(),
  bio: z.string().max(1000).optional(),
  githubUrl: z.string().url().optional().or(z.literal("")),
  linkedinUrl: z.string().url().optional().or(z.literal("")),
  portfolioUrl: z.string().url().optional().or(z.literal("")),
});

export const projectSchema = z.object({
  title: z.string().min(2, "Title is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  technologies: z.array(z.string()).min(1, "At least one technology required"),
  githubUrl: z.string().url().optional().or(z.literal("")),
  demoUrl: z.string().url().optional().or(z.literal("")),
});

export const skillSchema = z.object({
  skillName: z.string().min(1),
  level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
});

export const certificateSchema = z.object({
  title: z.string().min(2),
  issuer: z.string().min(2),
  description: z.string().optional(),
  issueDate: z.string(),
});

export const workshopSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(10),
  eventDate: z.string().optional(),
});

export const eventSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(10),
  type: z.enum(["WORKSHOP", "HACKATHON", "MEETING"]),
  location: z.string().optional(),
  startDate: z.string(),
  endDate: z.string(),
  maxParticipants: z.number().optional(),
});

export const teamRequirementSchema = z.object({
  requirements: z.array(
    z.object({
      role: z.string().min(1),
      skill: z.string().min(1),
      level: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]).optional(),
    })
  ).min(1),
});

export const assistantSchema = z.object({
  question: z.string().min(3, "Question is too short").max(500),
});

export function parseBody<T>(schema: z.ZodSchema<T>, data: unknown): T {
  return schema.parse(data);
}
