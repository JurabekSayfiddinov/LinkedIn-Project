import { readData, writeData } from "./db.js";

const jobs = [
  {
    id: "demo-job-1",
    title: "Frontend Developer",
    company: "NovaTech",
    location: "Dushanbe, Tajikistan",
    type: "office",
    description: "Build modern web applications using React and Next.js.",
    requirements: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
  },
  {
    id: "demo-job-2",
    title: "Backend Developer",
    company: "CloudCore",
    location: "Dushanbe, Tajikistan",
    type: "hybrid",
    description: "Develop REST APIs and backend services.",
    requirements: ["Node.js", "Express.js", "REST API", "JWT"],
  },
  {
    id: "demo-job-3",
    title: "Fullstack Developer",
    company: "Orbit Digital",
    location: "Dubai, UAE",
    type: "remote",
    description: "Build scalable fullstack web applications.",
    requirements: ["React", "Node.js", "TypeScript", "Git"],
  },
  {
    id: "demo-job-4",
    title: "UI/UX Designer",
    company: "Pixel Studio",
    location: "Tashkent, Uzbekistan",
    type: "hybrid",
    description: "Design modern and user-friendly digital products.",
    requirements: ["Figma", "UI Design", "Prototyping"],
  },
  {
    id: "demo-job-5",
    title: "Junior Frontend Developer",
    company: "BrightCode",
    location: "Dubai, UAE",
    type: "remote",
    description: "Develop responsive websites and frontend interfaces.",
    requirements: ["HTML", "CSS", "JavaScript", "React"],
  },
  {
  id: "demo-job-6",
  title: "Python Developer",
  company: "DataOrbit",
  location: "Dushanbe, Tajikistan",
  type: "hybrid",
  description: "Develop backend applications and APIs.",
  requirements: ["Python", "Django", "SQL"],
},
{
  id: "demo-job-7",
  title: "QA Engineer",
  company: "TestFlow",
  location: "Dubai, UAE",
  type: "remote",
  description: "Test software applications and identify bugs.",
  requirements: ["Postman", "Manual Testing", "Git"],
},
{
  id: "demo-job-8",
  title: "DevOps Engineer",
  company: "ScaleCloud",
  location: "Berlin, Germany",
  type: "office",
  description: "Manage cloud infrastructure and deployments.",
  requirements: ["Docker", "Linux", "CI/CD", "AWS"],
},
];

const existingJobs = await readData("jobs.json");

const newJobs = jobs
  .filter(
    (job) => !existingJobs.some((item) => item.id === job.id)
  )
  .map((job) => ({
    ...job,
    createdAt: new Date().toISOString(),
  }));

await writeData("jobs.json", [
  ...existingJobs,
  ...newJobs,
]);

console.log(`${newJobs.length} jobs added successfully`);