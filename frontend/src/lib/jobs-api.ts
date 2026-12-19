import { api } from "@/lib/api";

import type {
  Job,
  JobFilters,
  ApplyData,
  Application,
} from "@/types/job";

export const jobsApi = {
  async getJobs(
    filters: JobFilters,
    signal?: AbortSignal
  ) {
    const { data } = await api.get<Job[]>("/api/jobs", {
      params: filters,
      signal,
    });

    return data;
  },

  async getJobById(id: string) {
    const { data } = await api.get<Job>(`/api/jobs/${id}`);

    return data;
  },

  async applyForJob(id: string, values: ApplyData) {
    const { data } = await api.post<Application>(
      `/api/jobs/${id}/apply`,
      values
    );

    return data;
  },
};