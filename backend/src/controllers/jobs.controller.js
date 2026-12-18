import * as jobsService from "../services/jobs.service.js";

export async function getJobs(req, res) {
  const jobs = await jobsService.getJobs(
    req.user.id,
    req.query
  );

  res.status(200).json(jobs);
}

export async function getJobById(req, res) {
  const job = await jobsService.getJobById(
    req.params.id,
    req.user.id
  );

  res.status(200).json(job);
}

export async function applyForJob(req, res) {
  const application = await jobsService.applyForJob(
    req.params.id,
    req.user.id,
    req.body
  );

  res.status(201).json(application);
}