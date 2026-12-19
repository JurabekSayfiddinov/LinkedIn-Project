"use client";

import { useEffect, useState } from "react";
import {
  Search,
  MapPin,
  Building2,
  BriefcaseBusiness,
  CheckCircle2,
  Check,
} from "lucide-react";

import { jobsApi } from "@/lib/jobs-api";
import { getErrorMessage } from "@/lib/api";

import ApplyDialog from "@/features/jobs/apply-dialog";

import type {
  Job,
  JobFilters,
  JobType,
} from "@/types/job";

const jobTypes: {
  label: string;
  value: JobType | "";
}[] = [
  { label: "All jobs", value: "" },
  { label: "Remote", value: "remote" },
  { label: "Office", value: "office" },
  { label: "Hybrid", value: "hybrid" },
];

const typeStyles: Record<JobType, string> = {
  remote: "bg-green-50 text-green-700",
  office: "bg-blue-50 text-blue-700",
  hybrid: "bg-purple-50 text-purple-700",
};

interface JobsResult {
  key: string;
  jobs: Job[];
  error?: string;
}

export default function JobsPage() {
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");

  const [filters, setFilters] = useState<JobFilters>({
    q: "",
    type: "",
    location: "",
  });

  const [result, setResult] =
    useState<JobsResult | null>(null);

  const [selectedId, setSelectedId] =
    useState<string | null>(null);

  const [applyJob, setApplyJob] =
    useState<Job | null>(null);

  const [success, setSuccess] = useState("");

  const filtersKey = JSON.stringify(filters);

  useEffect(() => {
    const controller = new AbortController();

    jobsApi
      .getJobs(filters, controller.signal)
      .then((jobs) => {
        if (!controller.signal.aborted) {
          setResult({
            key: JSON.stringify(filters),
            jobs,
          });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult({
            key: JSON.stringify(filters),
            jobs: [],
            error: getErrorMessage(error),
          });
        }
      });

    return () => controller.abort();
  }, [filters]);

  const loading = result?.key !== filtersKey;

  const jobs = loading ? [] : result?.jobs || [];

  const error = loading ? "" : result?.error;

  const selectedJob =
    jobs.find((job) => job.id === selectedId) ||
    jobs[0];

  function handleApplied(jobId: string) {
    setResult((previous) => {
      if (!previous) return previous;

      return {
        ...previous,
        jobs: previous.jobs.map((job) =>
          job.id === jobId
            ? { ...job, applied: true }
            : job
        ),
      };
    });

    setApplyJob(null);

    setSuccess("Application submitted successfully!");
  }

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 text-slate-900">

      {/* SEARCH */}
      <section className="rounded-2xl bg-slate-900 p-8 text-white">
        <div className="mb-3 flex items-center gap-3">
          <BriefcaseBusiness className="text-blue-300" />

          <span className="text-sm text-blue-200">
            CareerConnect Jobs
          </span>
        </div>

        <h1 className="text-3xl font-bold">
          Find your next opportunity
        </h1>

        <form
          onSubmit={(event) => {
            event.preventDefault();

            setSuccess("");

            setFilters((previous) => ({
              ...previous,
              q: search.trim(),
              location: location.trim(),
            }));
          }}
          className="mt-7 grid gap-3 md:grid-cols-[1fr_1fr_auto]"
        >
          <div className="flex items-center gap-3 rounded-xl bg-white px-4 text-slate-700">
            <Search size={19} />

            <input
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              aria-label="Job title or company"
              placeholder="Job title or company"
              className="w-full min-w-0 py-3 outline-none"
            />
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-white px-4 text-slate-700">
            <MapPin size={19} />

            <input
              value={location}
              onChange={(e) =>
                setLocation(e.target.value)
              }
              aria-label="Location"
              placeholder="Location"
              className="w-full min-w-0 py-3 outline-none"
            />
          </div>

          <button
            type="submit"
            className="rounded-xl bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500"
          >
            Search jobs
          </button>
        </form>
      </section>

      {/* FILTERS */}
      <div className="flex flex-wrap gap-2">
        {jobTypes.map((type) => (
          <button
            key={type.label}
            aria-pressed={filters.type === type.value}
            onClick={() => {
              setSuccess("");

              setFilters((previous) => ({
                ...previous,
                type: type.value,
              }));
            }}
            className={`rounded-full border px-5 py-2 text-sm font-semibold transition ${
              filters.type === type.value
                ? "border-blue-600 bg-blue-600 text-white"
                : "border-slate-200 bg-white text-slate-600 hover:bg-blue-50"
            }`}
          >
            {type.label}
          </button>
        ))}
      </div>

      {success && (
        <div className="flex items-center gap-2 rounded-xl bg-green-50 p-4 text-green-700">
          <CheckCircle2 size={20} />
          {success}
        </div>
      )}

      {error && (
        <p className="rounded-xl bg-red-50 p-4 text-red-600">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-20 text-center text-slate-500">
          Loading jobs...
        </p>
      ) : jobs.length === 0 ? (
        <div className="rounded-2xl bg-white py-20 text-center">
          <BriefcaseBusiness
            size={40}
            className="mx-auto text-slate-300"
          />

          <h2 className="mt-4 font-semibold">
            No jobs found
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Try a different search or filter.
          </p>
        </div>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[360px_1fr]">

          {/* JOBS LIST */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 p-5">
              <h2 className="text-lg font-bold">
                Job opportunities
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {jobs.length} results
              </p>
            </div>

            <div className="divide-y divide-slate-100">
              {jobs.map((job) => (
                <button
                  key={job.id}
                  aria-pressed={selectedJob?.id === job.id}
                  onClick={() =>
                    setSelectedId(job.id)
                  }
                  className={`w-full border-l-4 p-5 text-left transition ${
                    selectedJob?.id === job.id
                      ? "border-blue-600 bg-blue-50"
                      : "border-transparent hover:bg-slate-50"
                  }`}
                >
                  <div className="flex gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                      <Building2 size={23} />
                    </div>

                    <div>
                      <h3 className="font-bold text-blue-700">
                        {job.title}
                      </h3>

                      <p className="mt-1 text-sm">
                        {job.company}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {job.location}
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${typeStyles[job.type]}`}
                        >
                          {job.type}
                        </span>

                        {job.applied && (
                          <span className="flex items-center gap-1 text-xs text-green-600">
                            <Check size={14} />
                            Applied
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* JOB DETAILS */}
          {selectedJob && (
            <section className="rounded-2xl border border-slate-200 bg-white p-7 lg:sticky lg:top-24">

              <div className="flex flex-wrap items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                  <Building2 size={30} />
                </div>

                <div>
                  <h2 className="text-2xl font-bold">
                    {selectedJob.title}
                  </h2>

                  <p className="mt-1 text-slate-600">
                    {selectedJob.company}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3 text-sm">
                <span className="flex items-center gap-1 text-slate-500">
                  <MapPin size={17} />

                  {selectedJob.location}
                </span>

                <span
                  className={`rounded-full px-3 py-1 font-medium capitalize ${typeStyles[selectedJob.type]}`}
                >
                  {selectedJob.type}
                </span>
              </div>

              <button
                disabled={selectedJob.applied}
                onClick={() =>
                  setApplyJob(selectedJob)
                }
                className={`mt-6 flex items-center gap-2 rounded-xl px-6 py-3 font-semibold ${
                  selectedJob.applied
                    ? "cursor-not-allowed bg-green-50 text-green-700"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}
              >
                {selectedJob.applied ? (
                  <>
                    <CheckCircle2 size={19} />
                    Applied
                  </>
                ) : (
                  "Apply now"
                )}
              </button>

              <div className="my-7 border-t border-slate-200" />

              <h3 className="text-xl font-bold">
                About the job
              </h3>

              <p className="mt-4 whitespace-pre-wrap leading-relaxed text-slate-600">
                {selectedJob.description}
              </p>

              <h3 className="mt-8 text-xl font-bold">
                Requirements
              </h3>

              <div className="mt-4 space-y-3">
                {selectedJob.requirements.map(
                  (requirement, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-3 text-slate-600"
                    >
                      <CheckCircle2
                        size={18}
                        className="shrink-0 text-green-600"
                      />

                      {requirement}
                    </div>
                  )
                )}
              </div>
            </section>
          )}
        </div>
      )}

      {/* APPLY DIALOG */}
      {applyJob && (
        <ApplyDialog
          key={applyJob.id}
          job={applyJob}
          onClose={() => setApplyJob(null)}
          onApplied={handleApplied}
        />
      )}
    </main>
  );
}
