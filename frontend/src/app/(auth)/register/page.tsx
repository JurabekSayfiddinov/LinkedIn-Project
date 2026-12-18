"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { useAuthStore } from "@/store/auth-store";
import { getErrorMessage } from "@/lib/api";
import type { RegisterData } from "@/types/user";

export default function RegisterPage() {
  const router = useRouter();

  const registerUser = useAuthStore(
    (state) => state.register
  );

  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterData>();

  async function onSubmit(data: RegisterData) {
    try {
      setError("");
      await registerUser(data);
      router.replace("/feed");
    } catch (error) {
      setError(getErrorMessage(error));
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-5">
      <div className="w-full max-w-lg">
        <h1 className="text-3xl font-bold text-blue-700 mb-6 text-center">
          CareerConnect
        </h1>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white border border-slate-200 rounded-2xl p-7 space-y-4"
        >
          <h2 className="text-2xl font-bold">
            Create your account
          </h2>

          {error && (
            <p className="bg-red-50 text-red-600 rounded-lg p-3">
              {error}
            </p>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label>First name</label>

              <input
                {...register("firstName", {
                  required: "First name is required",
                })}
                className="w-full border rounded-lg p-3 mt-1"
              />

              <p className="text-red-500 text-sm">
                {errors.firstName?.message}
              </p>
            </div>

            <div>
              <label>Last name</label>

              <input
                {...register("lastName", {
                  required: "Last name is required",
                })}
                className="w-full border rounded-lg p-3 mt-1"
              />

              <p className="text-red-500 text-sm">
                {errors.lastName?.message}
              </p>
            </div>
          </div>

          <div>
            <label>Headline</label>

            <input
              {...register("headline", {
                required: "Headline is required",
              })}
              placeholder="Frontend Developer"
              className="w-full border rounded-lg p-3 mt-1"
            />

            <p className="text-red-500 text-sm">
              {errors.headline?.message}
            </p>
          </div>

          <div>
            <label>Email</label>

            <input
              type="email"
              {...register("email", {
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Invalid email",
                },
              })}
              className="w-full border rounded-lg p-3 mt-1"
            />

            <p className="text-red-500 text-sm">
              {errors.email?.message}
            </p>
          </div>

          <div>
            <label>Password</label>

            <input
              type="password"
              {...register("password", {
                required: "Password is required",
                minLength: {
                  value: 6,
                  message: "Minimum 6 characters",
                },
              })}
              className="w-full border rounded-lg p-3 mt-1"
            />

            <p className="text-red-500 text-sm">
              {errors.password?.message}
            </p>
          </div>

          <button
            disabled={isSubmitting}
            className="w-full bg-blue-700 hover:bg-blue-800 text-white py-3 rounded-lg font-semibold disabled:opacity-50"
          >
            {isSubmitting ? "Creating account..." : "Join now"}
          </button>

          <p className="text-center text-slate-600">
            Already registered?{" "}

            <Link
              href="/login"
              className="text-blue-700 font-semibold"
            >
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}