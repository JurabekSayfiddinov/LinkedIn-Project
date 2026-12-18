"use client";

import { useState } from "react";
import { UserPlus, Check } from "lucide-react";

import { networkApi } from "@/lib/network-api";
import { getProfile } from "@/lib/profile-api";
import { getErrorMessage } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";
import type { Profile } from "@/types/profile";

interface Props {
  profile: Profile;
  onUpdated: (profile: Profile) => void;
}

export default function ProfileConnectionActions({
  profile,
  onUpdated,
}: Props) {
  const user = useAuthStore((state) => state.user);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const connection = profile.connection;

  async function handleAction(
    action: () => Promise<unknown>
  ) {
    try {
      setLoading(true);
      setError("");

      await action();

      const updated = await getProfile(profile.id);

      onUpdated(updated);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  const buttonClass =
    "rounded-full border border-blue-600 px-5 py-2 font-semibold text-blue-600 hover:bg-blue-50 disabled:opacity-50";

  if (!user || user.id === profile.id) {
    return null;
  }

  return (
    <div className="mt-4 space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        {(!connection || connection.status === "declined") && (
          <button
            disabled={loading}
            onClick={() =>
              handleAction(() =>
                networkApi.sendRequest(profile.id)
              )
            }
            className="flex items-center gap-2 rounded-full bg-blue-600 px-6 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <UserPlus size={18} />
            Connect
          </button>
        )}

        {connection?.status === "pending" &&
          connection.senderId === user.id && (
            <>
              <span className="rounded-full bg-slate-100 px-5 py-2 text-slate-600">
                Pending
              </span>

              <button
                disabled={loading}
                className={buttonClass}
                onClick={() =>
                  handleAction(() =>
                    networkApi.removeConnection(connection.id)
                  )
                }
              >
                Cancel
              </button>
            </>
          )}

        {connection?.status === "pending" &&
          connection.receiverId === user.id && (
            <>
              <button
                disabled={loading}
                className="rounded-full bg-blue-600 px-5 py-2 font-semibold text-white disabled:opacity-50"
                onClick={() =>
                  handleAction(() =>
                    networkApi.acceptRequest(connection.id)
                  )
                }
              >
                Accept
              </button>

              <button
                disabled={loading}
                className={buttonClass}
                onClick={() =>
                  handleAction(() =>
                    networkApi.declineRequest(connection.id)
                  )
                }
              >
                Decline
              </button>
            </>
          )}

        {connection?.status === "accepted" && (
          <span className="flex items-center gap-2 rounded-full bg-green-50 px-5 py-2 font-semibold text-green-700">
            <Check size={18} />
            Connected
          </span>
        )}
      </div>

      {error && (
        <p className="text-sm text-red-600">{error}</p>
      )}
    </div>
  );
}