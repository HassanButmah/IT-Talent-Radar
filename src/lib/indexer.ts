import { prisma } from "./prisma";
import { upsertDocuments } from "./chroma";

export async function indexStudentProfile(profileId: string) {
  const profile = await prisma.studentProfile.findUnique({
    where: { id: profileId },
    include: {
      skills: { include: { skill: true } },
      certificates: true,
      workshopContribs: true,
    },
  });

  if (!profile) return;

  await upsertDocuments("profiles", [{
    id: `profile-${profile.id}`,
    text: `${profile.fullName} ${profile.bio} Student ID: ${profile.studentId}`,
    metadata: {
      profileId: profile.id,
      fullName: profile.fullName,
      studentId: profile.studentId,
    },
  }]);

  for (const ss of profile.skills) {
    await upsertDocuments("skills", [{
      id: `skill-${ss.id}`,
      text: `${profile.fullName} has skill ${ss.skill.name} (${ss.skill.category}) at ${ss.level} level. ${ss.skill.description}`,
      metadata: {
        profileId: profile.id,
        skillId: ss.skill.id,
        skillName: ss.skill.name,
        level: ss.level,
        fullName: profile.fullName,
      },
    }]);
  }

  for (const cert of profile.certificates) {
    await upsertDocuments("certificates", [{
      id: `cert-${cert.id}`,
      text: `${profile.fullName} certificate: ${cert.title} from ${cert.issuer}. ${cert.description}`,
      metadata: {
        profileId: profile.id,
        title: cert.title,
        issuer: cert.issuer,
        fullName: profile.fullName,
      },
    }]);
  }

  for (const ws of profile.workshopContribs) {
    await upsertDocuments("workshops", [{
      id: `workshop-${ws.id}`,
      text: `${profile.fullName} workshop contribution: ${ws.title}. ${ws.description}`,
      metadata: {
        profileId: profile.id,
        title: ws.title,
        fullName: profile.fullName,
      },
    }]);
  }
}

export async function indexProject(projectId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      owner: true,
      members: { include: { profile: true } },
      skills: { include: { skill: true } },
    },
  });

  if (!project) return;

  const memberNames = project.members.map((m) => m.profile.fullName).join(", ");
  const skillNames = project.skills.map((s) => s.skill.name).join(", ");

  await upsertDocuments("projects", [{
    id: project.id,
    text: `Project: ${project.title}. ${project.description}. Technologies: ${project.technologies.join(", ")}. Skills: ${skillNames}. Owner: ${project.owner.fullName}. Team: ${memberNames}`,
    metadata: {
      title: project.title,
      profileId: project.ownerId,
      ownerName: project.owner.fullName,
      technologies: project.technologies.join(", "),
    },
  }]);
}

export async function reindexAll() {
  const profiles = await prisma.studentProfile.findMany({ select: { id: true } });
  for (const p of profiles) {
    await indexStudentProfile(p.id);
  }

  const projects = await prisma.project.findMany({ select: { id: true } });
  for (const p of projects) {
    await indexProject(p.id);
  }
}
