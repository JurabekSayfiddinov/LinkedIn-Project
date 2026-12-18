"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Search, MapPin } from "lucide-react";

import { searchUsers } from "@/lib/search-api";
import { getErrorMessage } from "@/lib/api";
import type { PublicUser } from "@/types/network";

interface SearchResult {
  query: string;
  users: PublicUser[];
  error?: string;
}

function SearchContent() {
  const searchParams = useSearchParams();
  const query = (searchParams.get("q") || "").trim();

  const [result, setResult] =
    useState<SearchResult | null>(null);

  useEffect(() => {
    if (!query) return;

    const controller = new AbortController();

    searchUsers(query, controller.signal)
      .then((users) => {
        if (!controller.signal.aborted) {
          setResult({ query, users });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult({
            query,
            users: [],
            error: getErrorMessage(error),
          });
        }
      });

    return () => controller.abort();
  }, [query]);

  const loading = !!query && result?.query !== query;
  const users = result?.query === query ? result.users : [];
  const error = result?.query === query ? result.error : "";

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 text-slate-900">
        <div className="flex items-center gap-3">
          <Search size={26} className="text-blue-600" />

          <h1 className="text-2xl font-bold">
            Search results
          </h1>
        </div>

        {query && (
          <p className="mt-2 text-sm text-slate-500">
            Results for &quot;{query}&quot;
          </p>
        )}

        {!query ? (
          <p className="py-16 text-center text-slate-500">
            Search for people by name or profession.
          </p>
        ) : loading ? (
          <p className="py-16 text-center text-slate-500">
            Searching...
          </p>
        ) : error ? (
          <p className="mt-5 rounded-lg bg-red-50 p-4 text-red-600">
            {error}
          </p>
        ) : users.length === 0 ? (
          <p className="py-16 text-center text-slate-500">
            No users found.
          </p>
        ) : (
          <>
            <p className="my-5 text-sm text-slate-500">
              {users.length} people found
            </p>

            <div className="divide-y divide-slate-200">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="flex flex-wrap items-center justify-between gap-4 py-6"
                >
                  <div className="flex items-center gap-4">
                    <Link
                      href={`/profile/${user.id}`}
                      className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-xl font-bold text-blue-700"
                    >
                      {user.firstName[0]}
                      {user.lastName[0]}

                      {user.avatarUrl && (
                        <img
                          src={user.avatarUrl}
                          alt={`${user.firstName} ${user.lastName}`}
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                          className="absolute inset-0 h-full w-full object-cover"
                        />
                      )}
                    </Link>

                    <div>
                      <Link
                        href={`/profile/${user.id}`}
                        className="text-lg font-semibold hover:text-blue-600"
                      >
                        {user.firstName} {user.lastName}
                      </Link>

                      <p className="text-sm text-slate-600">
                        {user.headline || "CareerConnect Member"}
                      </p>

                      {user.location && (
                        <p className="mt-1 flex items-center gap-1 text-sm text-slate-400">
                          <MapPin size={14} />
                          {user.location}
                        </p>
                      )}
                    </div>
                  </div>

                  <Link
                    href={`/profile/${user.id}`}
                    className="rounded-full border border-blue-600 px-5 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50"
                  >
                    View profile
                  </Link>
                </div>
              ))}
            </div>
          </>
        )}
      </section>
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading...</p>}>
      <SearchContent />
    </Suspense>
  );
}