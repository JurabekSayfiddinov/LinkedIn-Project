export type JobType = "remote" | "office" | "hybrid";

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: JobType;
  description: string;
  requirements: string[];
  createdAt: string;
  applied: boolean;
}

export interface JobFilters {
  q: string;
  type: JobType | "";
  location: string;
}

export interface ApplyData {
  coverLetter: string;
  cvUrl: string;
}

export interface Application extends ApplyData {
  id: string;
  jobId: string;
  userId: string;
  createdAt: string;
}