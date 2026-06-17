import { prisma } from "./prisma";
import { searchTalent } from "./search";
import type { SkillLevel } from "@prisma/client";

export interface TeamRequirement {
  role: string;
  skill: string;
  level?: SkillLevel;
}

export interface TeamSuggestion {
  role: string;
  profileId: string;
  fullName: string;
  studentId: string;
  profileImage: string | null;
  matchingSkills: { name: string; level: SkillLevel }[];
  score: number;
}

export interface TeamBuildResult {
  suggestions: TeamSuggestion[];
  coverage: number;
  missingRoles: string[];
}

export async function suggestTeam(
  requirements: TeamRequirement[],
  excludeProfileIds: string[] = []
): Promise<TeamBuildResult> {
  const suggestions: TeamSuggestion[] = [];
  const usedProfileIds = new Set(excludeProfileIds);
  const missingRoles: string[] = [];

  for (const req of requirements) {
    const results = await searchTalent({
      query: `${req.skill} ${req.role}`,
      skill: req.skill,
      level: req.level,
      limit: 10,
    });

    const available = results.filter((r) => !usedProfileIds.has(r.profileId));

    if (available.length === 0) {
      missingRoles.push(req.role);
      continue;
    }

    const best = available[0];
    usedProfileIds.add(best.profileId);

    suggestions.push({
      role: req.role,
      profileId: best.profileId,
      fullName: best.fullName,
      studentId: best.studentId,
      profileImage: best.profileImage,
      matchingSkills: best.skills
        .filter((s) => s.name.toLowerCase().includes(req.skill.toLowerCase()))
        .map((s) => ({ name: s.name, level: s.level })),
      score: best.score,
    });
  }

  const coverage = requirements.length > 0
    ? (suggestions.length / requirements.length) * 100
    : 0;

  return { suggestions, coverage, missingRoles };
}

export async function getSkillDistribution() {
  const skills = await prisma.studentSkill.findMany({
    include: { skill: true },
  });

  const distribution: Record<string, { BEGINNER: number; INTERMEDIATE: number; ADVANCED: number; total: number }> = {};

  for (const s of skills) {
    if (!distribution[s.skill.name]) {
      distribution[s.skill.name] = { BEGINNER: 0, INTERMEDIATE: 0, ADVANCED: 0, total: 0 };
    }
    distribution[s.skill.name][s.level]++;
    distribution[s.skill.name].total++;
  }

  return Object.entries(distribution)
    .map(([name, counts]) => ({ name, ...counts }))
    .sort((a, b) => b.total - a.total);
}

export async function getTechnologyStats() {
  const projects = await prisma.project.findMany({
    select: { technologies: true },
  });

  const techCount: Record<string, number> = {};
  for (const project of projects) {
    for (const tech of project.technologies) {
      techCount[tech] = (techCount[tech] || 0) + 1;
    }
  }

  return Object.entries(techCount)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);
}

export async function getTopContributors(limit = 10) {
  const profiles = await prisma.studentProfile.findMany({
    include: {
      _count: {
        select: {
          projects: true,
          certificates: true,
          workshopContribs: true,
          eventRegistrations: true,
        },
      },
    },
  });

  return profiles
    .map((p) => ({
      id: p.id,
      fullName: p.fullName,
      studentId: p.studentId,
      profileImage: p.profileImage,
      projectCount: p._count.projects,
      certificateCount: p._count.certificates,
      workshopCount: p._count.workshopContribs,
      eventCount: p._count.eventRegistrations,
      totalScore:
        p._count.projects * 3 +
        p._count.certificates * 2 +
        p._count.workshopContribs * 2 +
        p._count.eventRegistrations,
    }))
    .sort((a, b) => b.totalScore - a.totalScore)
    .slice(0, limit);
}

export async function getDashboardStats() {
  const [
    totalMembers,
    totalProjects,
    totalEvents,
    activeProjects,
    upcomingEvents,
    totalSkills,
  ] = await Promise.all([
    prisma.studentProfile.count(),
    prisma.project.count(),
    prisma.event.count(),
    prisma.project.count({
      where: { updatedAt: { gte: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) } },
    }),
    prisma.event.count({ where: { status: "UPCOMING" } }),
    prisma.skill.count(),
  ]);

  const registrations = await prisma.eventRegistration.count({
    where: { status: "ATTENDED" },
  });

  return {
    totalMembers,
    totalProjects,
    totalEvents,
    activeProjects,
    upcomingEvents,
    totalSkills,
    totalAttendances: registrations,
  };
}
