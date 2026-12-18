"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { X } from "lucide-react";
import { getErrorMessage } from "@/lib/api";
import type { FormValues } from "@/types/profile";

export interface Field {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
}

interface Props {
  title: string;
  fields: Field[];
  initialValues?: FormValues;
  onClose: () => void;
  onSave: (data: FormValues) => Promise<void>;
}

export default function ProfileDialog({
  title,
  fields,
  initialValues = {},
  onClose,
  onSave,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  const [values, setValues] = useState<FormValues>(
    initialValues
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = ref.current;

    dialog?.showModal();

    return () => dialog?.close();
  }, []);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      await onSave(values);

      onClose();
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-600";

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();

        if (!loading) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-lg max-h-[90vh] rounded-2xl bg-white text-slate-900 p-0 shadow-2xl backdrop:bg-black/50"
    >
      <div className="flex items-center justify-between border-b border-slate-200 p-5">
        <h2 className="text-xl font-bold">{title}</h2>

        <button
          aria-label="Close dialog"
          disabled={loading}
          onClick={onClose}
        >
          <X />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 p-5"
      >
        {error && (
          <p className="rounded-lg bg-red-50 p-3 text-red-600">
            {error}
          </p>
        )}

        {fields.map((field) => (
          <label key={field.name} className="block">
            <span className="text-sm font-medium">
              {field.label}
            </span>

            {field.type === "textarea" ? (
              <textarea
                value={values[field.name] ?? ""}
                required={field.required}
                onChange={(e) =>
                  setValues((old) => ({
                    ...old,
                    [field.name]: e.target.value,
                  }))
                }
                rows={4}
                className={`${inputClass} mt-2`}
              />
            ) : (
              <input
                type={field.type || "text"}
                required={field.required}
                value={values[field.name] ?? ""}
                onChange={(e) =>
                  setValues((old) => ({
                    ...old,
                    [field.name]: e.target.value,
                  }))
                }
                className={`${inputClass} mt-2`}
              />
            )}
          </label>
        ))}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-blue-700 py-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save changes"}
        </button>
      </form>
    </dialog>
  );
}