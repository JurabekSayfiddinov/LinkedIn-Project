"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { X, Send } from "lucide-react";

import { jobsApi } from "@/lib/jobs-api";
import { getErrorMessage } from "@/lib/api";
import type { Job } from "@/types/job";

interface Props {
  job: Job;
  onClose: () => void;
  onApplied: (jobId: string) => void;
}

export default function ApplyDialog({
  job,
  onClose,
  onApplied,
}: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [coverLetter, setCoverLetter] = useState("");
  const [cvUrl, setCvUrl] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => dialog?.close();
  }, []);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      setLoading(true);
      setError("");

      await jobsApi.applyForJob(job.id, {
        coverLetter,
        cvUrl,
      });

      onApplied(job.id);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();

        if (!loading) onClose();
      }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-lg rounded-2xl bg-white p-6 text-slate-900 shadow-xl backdrop:bg-black/50"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold">
            Apply for {job.title}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {job.company}
          </p>
        </div>

        <button
          type="button"
          aria-label="Close dialog"
          disabled={loading}
          onClick={onClose}
          className="rounded-lg p-2 hover:bg-slate-100"
        >
          <X size={20} />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-5"
      >
        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-red-600">
            {error}
          </p>
        )}

        <label className="block">
          <span className="mb-2 block text-sm font-semibold">
            Cover letter
          </span>

          <textarea
            value={coverLetter}
            onChange={(e) =>
              setCoverLetter(e.target.value)
            }
            rows={6}
            placeholder="Tell us why you are a good fit..."
            className="w-full resize-none rounded-xl border border-slate-300 p-3 outline-none focus:border-blue-600"
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold">
            CV / Resume URL
          </span>

          <input
            type="url"
            value={cvUrl}
            onChange={(e) =>
              setCvUrl(e.target.value)
            }
            placeholder="https://..."
            className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:border-blue-600"
          />
        </label>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onClose}
            className="rounded-lg border border-slate-300 px-4 py-2 font-medium"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Send size={16} />

            {loading ? "Sending..." : "Submit application"}
          </button>
        </div>
      </form>
    </dialog>
  );
}