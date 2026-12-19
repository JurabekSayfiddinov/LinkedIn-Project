"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserPlus,
  Check,
  X,
  UserMinus,
  Send,
} from "lucide-react";

import { networkApi } from "@/lib/network-api";
import { getErrorMessage } from "@/lib/api";
import type {
  ConnectionWithUser,
  PublicUser,
} from "@/types/network";

function UserAvatar({ user }: { user: PublicUser }) {
  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 font-bold text-blue-700">
      {user.avatarUrl ? (
        <img
          src={user.avatarUrl}
          alt={`${user.firstName} ${user.lastName}`}
          className="h-full w-full object-cover"
        />
      ) : (
        <>
          {user.firstName[0]}
          {user.lastName[0]}
        </>
      )}
    </div>
  );
}

function UserInfo({ user }: { user: PublicUser }) {
  return (
    <Link
      href={`/profile/${user.id}`}
      className="flex min-w-0 items-center gap-4"
    >
      <UserAvatar user={user} />

      <div className="min-w-0">
        <h3 className="truncate font-semibold hover:text-blue-600">
          {user.firstName} {user.lastName}
        </h3>

        <p className="text-sm text-slate-500">
          {user.headline || "CareerConnect Member"}
        </p>
      </div>
    </Link>
  );
}

export default function NetworkPage() {
  const [connections, setConnections] = useState<
    ConnectionWithUser[]
  >([]);
  const [sentRequests, setSentRequests] = useState<
  ConnectionWithUser[]
>([]);

  const [requests, setRequests] = useState<
    ConnectionWithUser[]
  >([]);

  const [suggestions, setSuggestions] = useState<PublicUser[]>(
    []
  );

const [tab, setTab] = useState<
  "discover" | "requests" | "sent" | "connections"
>("discover");

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

 const loadNetwork = useCallback(async () => {
  try {
    const [
      connections,
      requests,
      suggestions,
      sentRequests,
    ] = await Promise.all([
      networkApi.getConnections(),
      networkApi.getRequests(),
      networkApi.getSuggestions(),
      networkApi.getSentRequests(),
    ]);

    setConnections(connections);
    setRequests(requests);
    setSuggestions(suggestions);
    setSentRequests(sentRequests);
  } catch (error) {
    setError(getErrorMessage(error));
  } finally {
    setLoading(false);
  }
}, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadNetwork(), 0);
    return () => window.clearTimeout(timer);
  }, [loadNetwork]);

  async function handleAction(action: () => Promise<unknown>) {
    try {
      setBusy(true);
      setError("");

      await action();
      await loadNetwork();
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-500">
        Loading network...
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 text-slate-900">
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        {/* Navigation */}
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5">
          <h1 className="mb-6 text-xl font-bold">
            My Network
          </h1>

          <div className="space-y-2">
            <button
              onClick={() => setTab("discover")}
              className={`flex w-full items-center gap-3 rounded-lg p-3 ${
                tab === "discover"
                  ? "bg-blue-50 text-blue-700"
                  : "hover:bg-slate-50"
              }`}
            >
              <UserPlus size={20} />
              Discover people
            </button>

            <button
              onClick={() => setTab("requests")}
              className={`flex w-full items-center gap-3 rounded-lg p-3 ${
                tab === "requests"
                  ? "bg-blue-50 text-blue-700"
                  : "hover:bg-slate-50"
              }`}
            >
              <Users size={20} />
              Invitations
              <span className="ml-auto font-semibold">
                {requests.length}
              </span>
            </button>

            <button
              onClick={() => setTab("connections")}
              className={`flex w-full items-center gap-3 rounded-lg p-3 ${
                tab === "connections"
                  ? "bg-blue-50 text-blue-700"
                  : "hover:bg-slate-50"
              }`}
            >
              <Users size={20} />
              Connections
              <span className="ml-auto font-semibold">
                {connections.length}
              </span>
            </button>
          </div>
        </aside>

        {/* Content */}
        <section className="space-y-5">
          {error && (
            <div className="rounded-xl bg-red-50 p-4 text-red-600">
              {error}
            </div>
          )}

          {/* Discover */}
          {tab === "discover" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="mb-5 text-xl font-bold">
                People you may know
              </h2>

              {suggestions.length === 0 ? (
                <p className="py-8 text-center text-slate-500">
                  No suggestions available
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {suggestions.map((user) => (
                    <div
                      key={user.id}
                      className="overflow-hidden rounded-xl border border-slate-200"
                    >
                      <div className="h-20 bg-gradient-to-r from-blue-700 to-sky-300" />

                      <div className="-mt-7 flex flex-col items-center p-4 text-center">
                        <UserAvatar user={user} />

                        <Link
                          href={`/profile/${user.id}`}
                          className="mt-3 font-semibold hover:text-blue-600"
                        >
                          {user.firstName} {user.lastName}
                        </Link>

                        <p className="mt-1 min-h-10 text-sm text-slate-500">
                          {user.headline || "CareerConnect Member"}
                        </p>

                        <button
                          disabled={busy}
                          onClick={() =>
                            handleAction(() =>
                              networkApi.sendRequest(user.id)
                            )
                          }
                          className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-blue-600 py-2 font-semibold text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                        >
                          <UserPlus size={16} />
                          Connec
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Invitations */}
          {tab === "requests" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="mb-5 text-xl font-bold">
                Invitations ({requests.length})
              </h2>

              {requests.length === 0 && (
                <p className="py-8 text-center text-slate-500">
                  No pending invitations
                </p>
              )}

              <div className="divide-y divide-slate-100">
                {requests.map((request) => (
                  <div
                    key={request.id}
                    className="flex flex-wrap items-center justify-between gap-4 py-5"
                  >
                    <UserInfo user={request.user} />

                    <div className="flex gap-2">
                      <button
                        disabled={busy}
                        onClick={() =>
                          handleAction(() =>
                            networkApi.declineRequest(request.id)
                          )
                        }
                        className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100 disabled:opacity-50"
                      >
                        <X size={16} />
                        Decline
                      </button>

                      <button
                        disabled={busy}
                        onClick={() =>
                          handleAction(() =>
                            networkApi.acceptRequest(request.id)
                          )
                        }
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        <Check size={16} />
                        Accep
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button
  onClick={() => setTab("sent")}
  className={`flex w-full items-center gap-3 rounded-lg p-3 ${
    tab === "sent"
      ? "bg-blue-50 text-blue-700"
      : "hover:bg-slate-50"
  }`}
>
  <Send size={20} />

  Sent requests

  <span className="ml-auto font-semibold">
    {sentRequests.length}
  </span>
</button>
{/* Sent requests */}
{tab === "sent" && (
  <div className="rounded-2xl border border-slate-200 bg-white p-6">
    <h2 className="mb-5 text-xl font-bold">
      Sent requests ({sentRequests.length})
    </h2>

    {sentRequests.length === 0 && (
      <div className="py-10 text-center">
        <Send
          size={35}
          className="mx-auto text-slate-300"
        />

        <p className="mt-3 text-slate-500">
          No pending sent requests
        </p>
      </div>
    )}

    <div className="divide-y divide-slate-100">
      {sentRequests.map((request) => (
        <div
          key={request.id}
          className="flex flex-wrap items-center justify-between gap-4 py-5"
        >
          <UserInfo user={request.user} />

          <div className="flex items-center gap-3">
            <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-700">
              Pending
            </span>

            <button
              disabled={busy}
              onClick={() =>
                handleAction(() =>
                  networkApi.removeConnection(request.id)
                )
              }
              className="flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
            >
              <X size={16} />
              Cancel
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
)}

          {/* Connections */}
          {tab === "connections" && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="mb-5 text-xl font-bold">
                Connections ({connections.length})
              </h2>

              {connections.length === 0 && (
                <p className="py-8 text-center text-slate-500">
                  You have no connections ye
                </p>
              )}

              <div className="divide-y divide-slate-100">
                {connections.map((connection) => (
                  <div
                    key={connection.id}
                    className="flex flex-wrap items-center justify-between gap-4 py-5"
                  >
                    <UserInfo user={connection.user} />

                    <button
                      disabled={busy}
                      onClick={() =>
                        handleAction(() =>
                          networkApi.removeConnection(connection.id)
                        )
                      }
                      className="flex items-center gap-2 rounded-lg border border-red-200 px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                    >
                      <UserMinus size={16} />
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}