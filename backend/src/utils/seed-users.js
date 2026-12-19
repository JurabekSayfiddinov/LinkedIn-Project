import bcrypt from "bcrypt";
import { randomUUID } from "node:crypto";
import { readData, writeData } from "./db.js";

const mockUsers = [
  {
    firstName: "Alex",
    lastName: "Morgan",
    email: "alex@example.test",
    headline: "Frontend Developer at NovaTech",
    location: "Dushanbe, Tajikistan",
    about: "Frontend developer passionate about modern web technologies.",
    skills: ["React", "Next.js", "TypeScript"],
  },
  {
    firstName: "Daniel",
    lastName: "Lee",
    email: "daniel@example.test",
    headline: "Backend Developer at CloudCore",
    location: "Dubai, UAE",
    about: "Backend engineer building scalable REST APIs.",
    skills: ["Node.js", "Express.js", "PostgreSQL"],
  },
  {
    firstName: "Sarah",
    lastName: "Wilson",
    email: "sarah@example.test",
    headline: "UI/UX Designer at Pixel Studio",
    location: "London, UK",
    about: "Designer focused on creating intuitive digital products.",
    skills: ["Figma", "UI Design", "Prototyping"],
  },
  {
    firstName: "James",
    lastName: "Brown",
    email: "james@example.test",
    headline: "Fullstack Developer at Orbit Digital",
    location: "Berlin, Germany",
    about: "Fullstack developer interested in web applications.",
    skills: ["React", "Node.js", "Docker"],
  },
  {
    firstName: "Emily",
    lastName: "Davis",
    email: "emily@example.test",
    headline: "Project Manager at BrightCode",
    location: "Dubai, UAE",
    about: "Managing software projects and development teams.",
    skills: ["Agile", "Scrum", "Project Management"],
  },
];

const users = await readData("users.json");

let count = 0;

for (const mockUser of mockUsers) {
  const exists = users.some(
    (user) => user.email === mockUser.email
  );

  if (exists) continue;

  users.push({
    id: randomUUID(),
    ...mockUser,
    passwordHash: await bcrypt.hash("DemoPass123!", 10),
    avatarUrl: "",
    coverUrl: "",
    experience: [],
    education: [],
    createdAt: new Date().toISOString(),
  });

  count++;
}

await writeData("users.json", users);

console.log(`${count} mock users added successfully`);