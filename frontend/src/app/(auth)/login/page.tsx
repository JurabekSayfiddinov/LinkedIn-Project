"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { Eye, EyeOff } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { getErrorMessage } from "@/lib/api";
import type { LoginData } from "@/types/user";

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((state) => state.login);

  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginData>();

  async function onSubmit(data: LoginData) {
    try {
      setError("");
      await login(data);
      router.replace("/feed");
    } catch (error) {
      setError(getErrorMessage(error));
    }
  }

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-5">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-blue-700 mb-8 text-center">
          CareerConnect
        </h1>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 space-y-5"
        >
          <h2 className="text-3xl font-bold text-slate-900">
            Welcome back
          </h2>

          <p className="text-slate-500">
            Connect with your professional network.
          </p>

          {error && (
            <p className="bg-red-50 text-red-600 p-3 rounded-lg">
              {error}
            </p>
          )}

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
              className="w-full border rounded-lg p-3 mt-2"
              placeholder="Email address"
            />

            <p className="text-sm text-red-500">
              {errors.email?.message}
            </p>
          </div>

          <div>
            <label>Password</label>

            <div className="relative mt-2">
              <input
                type={showPassword ? "text" : "password"}
                {...register("password", {
                  required: "Password is required",
                  minLength: {
                    value: 6,
                    message: "Minimum 6 characters",
                  },
                })}
                className="w-full border rounded-lg p-3 pr-12"
                placeholder="Password"
              />

              <button
                type="button"
                aria-label="Toggle password visibility"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-slate-500"
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>

            <p className="text-sm text-red-500">
              {errors.password?.message}
            </p>
          </div>

          <button
            disabled={isSubmitting}
            className="w-full bg-blue-700 hover:bg-blue-800 text-white rounded-lg py-3 font-semibold disabled:opacity-50"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>

          <p className="text-center text-slate-600">
            New here?{" "}
            <Link
              href="/register"
              className="text-blue-700 font-semibold"
            >
              Join now
            </Link>
          </p>
        </form>
      </div>
    </main>
  );
}