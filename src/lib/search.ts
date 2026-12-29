import { prisma } from "./prisma";
import { multiCollectionSearch, type SearchResult } from "./chroma";
import type { SkillLevel } from "@prisma/client";

export interface TalentSearchResult {
  profileId: string;
  fullName: string;
  studentId: string;
  bio: string;
  profileImage: string | null;
  skills: { name: string; level: SkillLevel; category: string }[];
  score: number;
  matchSource: string[];
}

export interface ProjectSearchResult {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  ownerName: string;
  owner: { fullName: string; profileImage: string | null };
  images: string[];
  githubUrl: string | null;
  demoUrl: string | null;
  score: number;
}

function mergeScores(
  structuredIds: Map<string, number>,
  semanticResults: SearchResult[],
  weight = 0.6,
): Map<string, { score: number; sources: string[] }> {
  const merged = new Map<string, { score: number; sources: string[] }>();

  for (const [id, score] of structuredIds) {
    merged.set(id, { score: score * (1 - weight), sources: ["structured"] });
  }

  for (const result of semanticResults) {
    const profileId = String(
      result.metadata.profileId || result.metadata.studentId || result.id,
    );
    const existing = merged.get(profileId);
    const semanticScore = result.score * weight;

    if (existing) {
      existing.score += semanticScore;
      existing.sources.push("semantic");
    } else {
      merged.set(profileId, { score: semanticScore, sources: ["semantic"] });
    }
  }

  return merged;
}

export async function searchTalent(options: {
  query?: string;
  skill?: string;
  level?: SkillLevel;
  limit?: number;
}): Promise<TalentSearchResult[]> {
  const { query, skill, level, limit: requested = 20 } = options;
  const limit = Number.isFinite(requested)
    ? Math.min(100, Math.max(1, requested))
    : 20;
  const structuredScores = new Map<string, number>();

  const whereClause: Record<string, unknown> = {};
  if (skill || level) {
    whereClause.skills = {
      some: {
        ...(skill
          ? { skill: { name: { contains: skill, mode: "insensitive" } } }
          : {}),
        ...(level ? { level } : {}),
      },
    };
  }

  const profiles = await prisma.studentProfile.findMany({
    where: whereClause,
    include: {
      skills: { include: { skill: true } },
    },
  });

  for (const profile of profiles) {
    if (
      query &&
      ![
        profile.fullName,
        profile.bio,
        ...profile.skills.map((s) => s.skill.name),
      ]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    )
      continue;
    let score = 0.5;
    if (skill) {
      const matchingSkill = profile.skills.find((s) =>
        s.skill.name.toLowerCase().includes(skill.toLowerCase()),
      );
      if (matchingSkill) {
        score +=
          matchingSkill.level === "ADVANCED"
            ? 0.4
            : matchingSkill.level === "INTERMEDIATE"
              ? 0.25
              : 0.1;
      }
    }
    structuredScores.set(profile.id, score);
  }

  let semanticSkills: SearchResult[] = [];
  let semanticProfiles: SearchResult[] = [];

  if (query) {
    const semantic = await multiCollectionSearch(query, limit);
    semanticSkills = semantic.skills;
    semanticProfiles = semantic.profiles;
  }

  const merged = mergeScores(structuredScores, [
    ...semanticSkills,
    ...semanticProfiles,
  ]);

  const eligible = new Set(profiles.map((p) => p.id));
  const sorted = [...merged.entries()]
    .filter(([id]) => eligible.has(id))
    .sort((a, b) => b[1].score - a[1].score)
    .slice(0, limit);

  const profileIds = sorted.map(([id]) => id);
  const fullProfiles = await prisma.studentProfile.findMany({
    where: { id: { in: profileIds } },
    include: { skills: { include: { skill: true } } },
  });

  const profileMap = new Map(fullProfiles.map((p) => [p.id, p]));

  return sorted
    .map(([profileId, { score, sources }]) => {
      const profile = profileMap.get(profileId);
      if (!profile) return null;
      return {
        profileId: profile.id,
        fullName: profile.fullName,
        studentId: profile.studentId,
        bio: profile.bio,
        profileImage: profile.profileImage,
        skills: profile.skills.map((s) => ({
          name: s.skill.name,
          level: s.level,
          category: s.skill.category,
        })),
        score,
        matchSource: sources,
      };
    })
    .filter((r): r is TalentSearchResult => r !== null);
}

export async function searchProjects(options: {
  query?: string;
  technology?: string;
  limit?: number;
}): Promise<ProjectSearchResult[]> {
  const { query, technology, limit: requested = 20 } = options;
  const limit = Number.isFinite(requested)
    ? Math.min(100, Math.max(1, requested))
    : 20;

  const where: Record<string, unknown> = {};
  if (technology) {
    where.technologies = { has: technology };
  }

  if (query) {
    const term = { contains: query.trim(), mode: "insensitive" };
    where.OR = [
      { title: term },
      { description: term },
      { owner: { fullName: term } },
      { technologies: { has: query.trim() } },
    ];
  }
  const projects = await prisma.project.findMany({
    where,
    include: { owner: true },
    take: limit,
  });

  const results: ProjectSearchResult[] = projects.map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description,
    technologies: p.technologies,
    ownerName: p.owner.fullName,
    owner: { fullName: p.owner.fullName, profileImage: p.owner.profileImage },
    images: p.images,
    githubUrl: p.githubUrl,
    demoUrl: p.demoUrl,
    score: 0.5,
  }));

  if (query) {
    const { semanticSearch } = await import("./chroma");
    const semantic = await semanticSearch("projects", query, limit);

    for (const sem of semantic) {
      const existing = results.find((r) => r.id === sem.id);
      if (existing) {
        existing.score += sem.score;
      } else {
        const project = await prisma.project.findUnique({
          where: { id: sem.id },
          include: { owner: true },
        });
        if (
          project &&
          sem.score > 0.4 &&
          (!technology || project.technologies.includes(technology))
        ) {
          results.push({
            owner: {
              fullName: project.owner.fullName,
              profileImage: project.owner.profileImage,
            },
            images: project.images,
            githubUrl: project.githubUrl,
            demoUrl: project.demoUrl,
            id: project.id,
            title: project.title,
            description: project.description,
            technologies: project.technologies,
            ownerName: project.owner.fullName,
            score: sem.score,
          });
        }
      }
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, limit);
}

export async function ragQuery(question: string): Promise<{
  answer: string;
  sources: {
    type: string;
    text: string;
    metadata: Record<string, string | number | boolean>;
  }[];
}> {
  const semantic = await multiCollectionSearch(question, 8);
  const allResults = [
    ...semantic.skills.map((r) => ({ ...r, type: "skill" })),
    ...semantic.projects.map((r) => ({ ...r, type: "project" })),
    ...semantic.profiles.map((r) => ({ ...r, type: "profile" })),
    ...semantic.certificates.map((r) => ({ ...r, type: "certificate" })),
    ...semantic.workshops.map((r) => ({ ...r, type: "workshop" })),
  ].sort((a, b) => b.score - a.score);

  const topSources = allResults.slice(0, 6);
  const sources = topSources.map((s) => ({
    type: s.type,
    text: s.text,
    metadata: s.metadata,
  }));

  if (topSources.length === 0) {
    return {
      answer:
        "I couldn't find relevant information in the club database for your question. Try rephrasing or check if the data has been indexed.",
      sources: [],
    };
  }

  const contextParts: string[] = [];
  const profileIds = new Set<string>();
  const projectTitles: string[] = [];

  for (const source of topSources) {
    contextParts.push(`[${source.type}] ${source.text}`);

    if (source.metadata.profileId) {
      profileIds.add(String(source.metadata.profileId));
    }
    if (source.type === "project" && source.metadata.title) {
      projectTitles.push(String(source.metadata.title));
    }
  }

  const profiles =
    profileIds.size > 0
      ? await prisma.studentProfile.findMany({
          where: { id: { in: [...profileIds] } },
          include: { skills: { include: { skill: true } } },
        })
      : [];

  let answer = "";

  const lowerQ = question.toLowerCase();

  if (
    lowerQ.includes("who") ||
    lowerQ.includes("best") ||
    lowerQ.includes("developer")
  ) {
    if (profiles.length > 0) {
      answer = `Based on club data, here are the most relevant members:\n\n`;
      for (const p of profiles) {
        const skillNames = p.skills
          .map((s) => `${s.skill.name} (${s.level})`)
          .join(", ");
        answer += `• **${p.fullName}** (${p.studentId})${skillNames ? ` — Skills: ${skillNames}` : ""}\n`;
        if (p.bio) answer += `  ${p.bio.slice(0, 120)}...\n`;
      }
    } else {
      answer = `Found relevant matches in the knowledge base:\n\n`;
      for (const s of topSources.slice(0, 4)) {
        answer += `• ${s.text.slice(0, 200)}\n`;
      }
    }
  } else if (lowerQ.includes("project")) {
    answer = `Here are relevant club projects:\n\n`;
    for (const s of topSources.filter((r) => r.type === "project")) {
      answer += `• ${s.text.slice(0, 250)}\n`;
    }
    if (projectTitles.length === 0 && topSources.length > 0) {
      for (const s of topSources.slice(0, 4)) {
        answer += `• ${s.text.slice(0, 200)}\n`;
      }
    }
  } else if (lowerQ.includes("workshop")) {
    answer = `Here are relevant workshops and contributions:\n\n`;
    for (const s of topSources.filter((r) => r.type === "workshop")) {
      answer += `• ${s.text.slice(0, 250)}\n`;
    }
    if (topSources.filter((r) => r.type === "workshop").length === 0) {
      for (const s of topSources.slice(0, 4)) {
        answer += `• ${s.text.slice(0, 200)}\n`;
      }
    }
  } else {
    answer = `Based on the IT Talent Radar knowledge base:\n\n`;
    for (const s of topSources) {
      answer += `• [${s.type}] ${s.text.slice(0, 200)}\n`;
    }
  }

  return { answer, sources };
}
