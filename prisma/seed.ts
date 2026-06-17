import { PrismaClient, SkillLevel, Role, EventType, EventStatus } from "@prisma/client";
import bcrypt from "bcryptjs";
import { indexStudentProfile, indexProject } from "../src/lib/indexer";

const prisma = new PrismaClient();

const SKILLS = [
  { name: "React", category: "Frontend" },
  { name: "Node.js", category: "Backend" },
  { name: "Python", category: "Programming" },
  { name: "Flutter", category: "Mobile" },
  { name: "Cybersecurity", category: "Security" },
  { name: "Machine Learning", category: "AI" },
  { name: "PostgreSQL", category: "Database" },
  { name: "TypeScript", category: "Programming" },
  { name: "Docker", category: "DevOps" },
  { name: "UI/UX Design", category: "Design" },
  { name: "Java", category: "Programming" },
  { name: "C++", category: "Programming" },
  { name: "TensorFlow", category: "AI" },
  { name: "Ethical Hacking", category: "Security" },
  { name: "Next.js", category: "Frontend" },
];

async function main() {
  console.log("Seeding database...");

  const passwordHash = await bcrypt.hash("password123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@hebron.edu" },
    update: {},
    create: {
      email: "admin@hebron.edu",
      passwordHash,
      role: Role.ADMIN,
      profile: {
        create: {
          fullName: "Ahmad Al-Khatib",
          studentId: "HU-2020-001",
          bio: "IT Club President and full-stack developer passionate about building community-driven tech platforms.",
          githubUrl: "https://github.com/ahmad-khatib",
          joinedClubDate: new Date("2020-09-01"),
        },
      },
    },
    include: { profile: true },
  });

  const students = [
    {
      email: "sara@hebron.edu",
      fullName: "Sara Mahmoud",
      studentId: "HU-2022-042",
      bio: "Frontend developer specializing in React and Next.js. Love building beautiful user interfaces.",
      skills: [
        { name: "React", level: SkillLevel.ADVANCED },
        { name: "TypeScript", level: SkillLevel.INTERMEDIATE },
        { name: "Next.js", level: SkillLevel.ADVANCED },
        { name: "UI/UX Design", level: SkillLevel.INTERMEDIATE },
      ],
    },
    {
      email: "omar@hebron.edu",
      fullName: "Omar Hassan",
      studentId: "HU-2022-078",
      bio: "Backend engineer with expertise in Node.js and PostgreSQL. Building scalable APIs.",
      skills: [
        { name: "Node.js", level: SkillLevel.ADVANCED },
        { name: "PostgreSQL", level: SkillLevel.ADVANCED },
        { name: "Docker", level: SkillLevel.INTERMEDIATE },
        { name: "Python", level: SkillLevel.INTERMEDIATE },
      ],
    },
    {
      email: "layla@hebron.edu",
      fullName: "Layla Nasser",
      studentId: "HU-2023-015",
      bio: "AI enthusiast working on machine learning projects. TensorFlow and Python expert.",
      skills: [
        { name: "Python", level: SkillLevel.ADVANCED },
        { name: "Machine Learning", level: SkillLevel.ADVANCED },
        { name: "TensorFlow", level: SkillLevel.INTERMEDIATE },
        { name: "Java", level: SkillLevel.BEGINNER },
      ],
    },
    {
      email: "youssef@hebron.edu",
      fullName: "Youssef Ibrahim",
      studentId: "HU-2023-033",
      bio: "Mobile developer building cross-platform apps with Flutter. Cybersecurity hobbyist.",
      skills: [
        { name: "Flutter", level: SkillLevel.ADVANCED },
        { name: "Cybersecurity", level: SkillLevel.INTERMEDIATE },
        { name: "Ethical Hacking", level: SkillLevel.BEGINNER },
        { name: "Dart", level: SkillLevel.INTERMEDIATE },
      ],
    },
    {
      email: "nour@hebron.edu",
      fullName: "Nour Khalil",
      studentId: "HU-2023-056",
      bio: "Full-stack developer and workshop organizer. Passionate about teaching web development.",
      skills: [
        { name: "React", level: SkillLevel.INTERMEDIATE },
        { name: "Node.js", level: SkillLevel.INTERMEDIATE },
        { name: "TypeScript", level: SkillLevel.INTERMEDIATE },
        { name: "Next.js", level: SkillLevel.BEGINNER },
      ],
    },
    {
      email: "khaled@hebron.edu",
      fullName: "Khaled Darwish",
      studentId: "HU-2024-012",
      bio: "Cybersecurity student focused on network security and penetration testing basics.",
      skills: [
        { name: "Cybersecurity", level: SkillLevel.ADVANCED },
        { name: "Ethical Hacking", level: SkillLevel.INTERMEDIATE },
        { name: "Python", level: SkillLevel.INTERMEDIATE },
        { name: "C++", level: SkillLevel.BEGINNER },
      ],
    },
  ];

  for (const skill of SKILLS) {
    await prisma.skill.upsert({
      where: { name: skill.name },
      update: {},
      create: skill,
    });
  }

  await prisma.skill.upsert({
    where: { name: "Dart" },
    update: {},
    create: { name: "Dart", category: "Mobile" },
  });

  const profiles = [admin.profile!];

  for (const student of students) {
    const user = await prisma.user.upsert({
      where: { email: student.email },
      update: {},
      create: {
        email: student.email,
        passwordHash,
        profile: {
          create: {
            fullName: student.fullName,
            studentId: student.studentId,
            bio: student.bio,
            joinedClubDate: new Date("2023-09-01"),
          },
        },
      },
      include: { profile: true },
    });

    if (user.profile) {
      profiles.push(user.profile);
      for (const s of student.skills) {
        const skill = await prisma.skill.findFirst({ where: { name: s.name } });
        if (skill) {
          await prisma.studentSkill.upsert({
            where: { profileId_skillId: { profileId: user.profile.id, skillId: skill.id } },
            update: { level: s.level },
            create: { profileId: user.profile.id, skillId: skill.id, level: s.level },
          });
        }
      }
    }
  }

  const projects = [
    {
      title: "Campus Navigator App",
      description: "A Flutter mobile app helping students navigate Hebron University campus with indoor maps and real-time location tracking.",
      technologies: ["Flutter", "Dart", "Firebase"],
      ownerEmail: "youssef@hebron.edu",
      githubUrl: "https://github.com/example/campus-navigator",
    },
    {
      title: "AI Study Assistant",
      description: "Machine learning powered study assistant that recommends resources based on student performance and learning patterns using TensorFlow.",
      technologies: ["Python", "TensorFlow", "React", "FastAPI"],
      ownerEmail: "layla@hebron.edu",
      githubUrl: "https://github.com/example/ai-study-assistant",
    },
    {
      title: "Club Event Manager",
      description: "Full-stack event management platform for university clubs built with Next.js, PostgreSQL, and real-time notifications.",
      technologies: ["Next.js", "React", "Node.js", "PostgreSQL"],
      ownerEmail: "sara@hebron.edu",
      demoUrl: "https://example.com/events",
    },
    {
      title: "Network Security Scanner",
      description: "Cybersecurity tool for educational purposes that scans network vulnerabilities and provides remediation suggestions.",
      technologies: ["Python", "Cybersecurity", "Linux"],
      ownerEmail: "khaled@hebron.edu",
      githubUrl: "https://github.com/example/net-scanner",
    },
    {
      title: "E-Learning Portal API",
      description: "RESTful API backend for an e-learning platform with course management, authentication, and progress tracking.",
      technologies: ["Node.js", "PostgreSQL", "Docker", "TypeScript"],
      ownerEmail: "omar@hebron.edu",
      githubUrl: "https://github.com/example/elearning-api",
    },
  ];

  for (const proj of projects) {
    const owner = await prisma.user.findUnique({
      where: { email: proj.ownerEmail },
      include: { profile: true },
    });
    if (!owner?.profile) continue;

    const existing = await prisma.project.findFirst({
      where: { title: proj.title, ownerId: owner.profile.id },
    });
    if (!existing) {
      await prisma.project.create({
        data: {
          title: proj.title,
          description: proj.description,
          technologies: proj.technologies,
          githubUrl: proj.githubUrl || null,
          demoUrl: proj.demoUrl || null,
          ownerId: owner.profile.id,
          members: { create: { profileId: owner.profile.id, role: "Owner" } },
        },
      });
    }
  }

  const events = [
    {
      title: "Introduction to React Hooks",
      description: "Hands-on workshop covering useState, useEffect, useContext, and custom hooks with live coding exercises.",
      type: EventType.WORKSHOP,
      location: "CS Building, Room 201",
      startDate: new Date("2026-06-15T10:00:00"),
      endDate: new Date("2026-06-15T14:00:00"),
      maxParticipants: 40,
    },
    {
      title: "Spring Hackathon 2026",
      description: "48-hour hackathon to build innovative solutions for campus life. Teams of 3-4 members. Prizes for top 3 projects.",
      type: EventType.HACKATHON,
      location: "Innovation Lab",
      startDate: new Date("2026-07-01T09:00:00"),
      endDate: new Date("2026-07-03T18:00:00"),
      maxParticipants: 80,
    },
    {
      title: "Cybersecurity Basics Workshop",
      description: "Learn fundamental cybersecurity concepts including encryption, network security, and ethical hacking principles.",
      type: EventType.WORKSHOP,
      location: "CS Building, Room 105",
      startDate: new Date("2026-06-20T13:00:00"),
      endDate: new Date("2026-06-20T17:00:00"),
      maxParticipants: 30,
    },
    {
      title: "Monthly Club Meeting - June",
      description: "Regular monthly meeting to discuss upcoming events, project updates, and member announcements.",
      type: EventType.MEETING,
      location: "Club Room",
      startDate: new Date("2026-06-10T16:00:00"),
      endDate: new Date("2026-06-10T18:00:00"),
    },
  ];

  for (const event of events) {
    const existing = await prisma.event.findFirst({ where: { title: event.title } });
    if (!existing) {
      await prisma.event.create({ data: { ...event, status: EventStatus.UPCOMING } });
    }
  }

  for (const profile of profiles) {
    await prisma.certificate.create({
      data: {
        title: "AWS Cloud Practitioner",
        issuer: "Amazon Web Services",
        description: "Foundational cloud computing certification",
        issueDate: new Date("2025-03-15"),
        profileId: profile.id,
      },
    }).catch(() => {});

    await prisma.workshopContribution.create({
      data: {
        title: "Git & GitHub Workshop",
        description: "Conducted a workshop on version control basics for 30+ club members",
        eventDate: new Date("2025-11-10"),
        profileId: profile.id,
      },
    }).catch(() => {});
  }

  console.log("Indexing data into ChromaDB...");
  try {
    for (const profile of profiles) {
      await indexStudentProfile(profile.id);
    }
    const allProjects = await prisma.project.findMany();
    for (const project of allProjects) {
      await indexProject(project.id);
    }
    console.log("ChromaDB indexing complete.");
  } catch (error) {
    console.warn("ChromaDB indexing skipped (server may not be running):", error);
  }

  console.log("Seed complete!");
  console.log("Admin login: admin@hebron.edu / password123");
  console.log("Student login: sara@hebron.edu / password123");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
