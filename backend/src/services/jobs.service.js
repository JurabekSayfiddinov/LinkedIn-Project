import { randomUUID } from "node:crypto";
import { readData, writeData } from "../utils/db.js";

function createError(message, status) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export async function getJobs(userId, query = {}) {
  let jobs = await readData("jobs.json");
  const applications = await readData("applications.json");

  const { q, type, location } = query;

  if (typeof q === "string" && q.trim()) {
    jobs = jobs.filter((job) =>
      `${job.title} ${job.company} ${job.description}`
        .toLowerCase()
        .includes(q.trim().toLowerCase())
    );
  }

  if (typeof type === "string" && type) {
    jobs = jobs.filter((job) => job.type === type);
  }

  if (typeof location === "string" && location.trim()) {
    jobs = jobs.filter((job) =>
      job.location
        .toLowerCase()
        .includes(location.trim().toLowerCase())
    );
  }

  return jobs.map((job) => ({
    ...job,
    applied: applications.some(
      (application) =>
        application.jobId === job.id &&
        application.userId === userId
    ),
  }));
}

export async function getJobById(id, userId) {
  const jobs = await getJobs(userId);

  const job = jobs.find((job) => job.id === id);

  if (!job) {
    throw createError("Job not found", 404);
  }

  return job;
}

let applicationQueue = Promise.resolve();

export function applyForJob(jobId, userId, data) {
  const operation = applicationQueue.then(async () => {
    await getJobById(jobId, userId);

    const applications = await readData("applications.json");

    const exists = applications.some(
      (item) =>
        item.jobId === jobId &&
        item.userId === userId
    );

    if (exists) {
      throw createError("You already applied", 409);
    }

    const { coverLetter = "", cvUrl = "" } = data || {};

    if (
      typeof coverLetter !== "string" ||
      typeof cvUrl !== "string"
    ) {
      throw createError("Invalid application data", 400);
    }

    if (cvUrl.trim()) {
      try {
        const url = new URL(cvUrl.trim());

        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error();
        }
      } catch {
        throw createError("Invalid CV URL", 400);
      }
    }

    const application = {
      id: randomUUID(),
      jobId,
      userId,
      coverLetter: coverLetter.trim(),
      cvUrl: cvUrl.trim(),
      createdAt: new Date().toISOString(),
    };

    applications.push(application);

    await writeData("applications.json", applications);

    return application;
  });

  applicationQueue = operation.catch(() => {});

  return operation;
}