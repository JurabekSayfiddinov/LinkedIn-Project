"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProfileConnectionActions from "@/features/profile/profile-connection-actions";
import {
  Pencil,
  Plus,
  Trash2,
  MapPin,
  Building2,
  GraduationCap,
  X,
} from "lucide-react";

import { useAuthStore } from "@/store/auth-store";
import { getErrorMessage } from "@/lib/api";
import * as profileApi from "@/lib/profile-api";

import ProfileDialog, {
  type Field,
} from "@/features/profile/profile-dialog";

import type { User } from "@/types/user";
import type { Profile, FormValues } from "@/types/profile";

interface DialogState {
  title: string;
  fields: Field[];
  initialValues?: FormValues;
  save: (data: FormValues) => Promise<User>;
}

interface ProfileResult {
  id: string;
  profile?: Profile;
  error?: string;
}

const profileFields: Field[] = [
  { name: "firstName", label: "First name", required: true },
  { name: "lastName", label: "Last name", required: true },
  { name: "headline", label: "Headline", required: true },
  { name: "location", label: "Location" },
  { name: "about", label: "About", type: "textarea" },
  { name: "avatarUrl", label: "Avatar URL", type: "url" },
  { name: "coverUrl", label: "Cover URL", type: "url" },
];

const experienceFields: Field[] = [
  { name: "title", label: "Job title", required: true },
  { name: "company", label: "Company", required: true },
  {
    name: "startDate",
    label: "Start date",
    type: "month",
    required: true,
  },
  { name: "endDate", label: "End date", type: "month" },
  {
    name: "description",
    label: "Description",
    type: "textarea",
  },
];

const educationFields: Field[] = [
  { name: "school", label: "School", required: true },
  { name: "degree", label: "Degree", required: true },
  { name: "startYear", label: "Start year", required: true },
  { name: "endYear", label: "End year" },
];

const cardClass =
  "rounded-2xl border border-slate-200 bg-white p-6";

const iconClass =
  "rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-blue-700";

export default function ProfilePage() {
  const { id } = useParams<{ id: string }>();

  const currentUser = useAuthStore((state) => state.user);

  const [result, setResult] = useState<ProfileResult | null>(null);

  const [dialog, setDialog] = useState<DialogState | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isOwnProfile = currentUser?.id === id;

  useEffect(() => {
    const controller = new AbortController();

    profileApi
      .getProfile(id, controller.signal)
      .then((profile) => {
        if (!controller.signal.aborted) {
          setResult({ id, profile });
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setResult({
            id,
            error: getErrorMessage(error),
          });
        }
      });

    return () => controller.abort();
  }, [id]);

  // Нав кардани Profile ва Auth Store
  function updateLocalUser(updatedUser: User) {
    setResult((previous) => {
      if (
        !previous?.profile ||
        previous.id !== updatedUser.id
      ) {
        return previous;
      }

      return {
        ...previous,
        profile: {
          ...previous.profile,
          ...updatedUser,
        },
      };
    });

    if (currentUser?.id === updatedUser.id) {
      useAuthStore.setState({
        user: updatedUser,
      });
    }
  }

  // DELETE
  async function handleDelete(
    action: () => Promise<User>
  ) {
    if (!window.confirm("Are you sure you want to delete this?")) {
      return;
    }

    try {
      setSaving(true);
      setError("");

      const updatedUser = await action();

      updateLocalUser(updatedUser);
    } catch (error) {
      setError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  if (!result || result.id !== id) {
    return (
      <div className="py-20 text-center text-slate-500">
        Loading profile...
      </div>
    );
  }

  if (result.error || !result.profile) {
    return (
      <div className="rounded-xl bg-red-50 p-5 text-red-600">
        {result.error || "Profile not found"}
      </div>
    );
  }

  const profile = result.profile;

  return (
    <div className="mx-auto max-w-4xl space-y-5">

      {error && (
        <p className="rounded-xl bg-red-50 p-4 text-red-600">
          {error}
        </p>
      )}

      {/* PROFILE CARD */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

        {/* COVER */}
        <div className="relative h-44 bg-linear-to-r from-slate-900 via-blue-800 to-blue-500 sm:h-60">
          {profile.coverUrl && (
            <img
              key={profile.coverUrl}
              src={profile.coverUrl}
              alt="Profile cover"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
              className="h-full w-full object-cover"
            />
          )}
        </div>

        <div className="relative px-5 pb-6 sm:px-8">

          {/* AVATAR */}
          <div className="relative -mt-14 flex h-28 w-28 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-blue-100 text-3xl font-bold text-blue-700 sm:h-36 sm:w-36">

            {profile.firstName[0]}
            {profile.lastName[0]}

            {profile.avatarUrl && (
              <img
                key={profile.avatarUrl}
                src={profile.avatarUrl}
                alt="Profile avatar"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
          </div>

         
          {isOwnProfile && (
            <button
              disabled={saving}
              onClick={() =>
                setDialog({
                  title: "Edit profile",
                  fields: profileFields,
                  initialValues: {
                    firstName: profile.firstName,
                    lastName: profile.lastName,
                    headline: profile.headline,
                    location: profile.location,
                    about: profile.about,
                    avatarUrl: profile.avatarUrl,
                    coverUrl: profile.coverUrl,
                  },
                  save: profileApi.updateProfile,
                })
              }
              className="absolute right-5 top-16 flex items-center gap-2 rounded-lg border border-blue-600 px-3 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50 sm:right-8"
            >
              <Pencil size={16} />
              Edit profile
            </button>
          )}

          <h1 className="mt-5 text-3xl font-bold text-slate-900">
            {profile.firstName} {profile.lastName}
          </h1>

          <p className="mt-2 text-lg text-slate-700">
            {profile.headline}
          </p>

          {profile.location && (
            <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
              <MapPin size={16} />

              {profile.location}
            </div>
          )}

          <p className="mt-4 font-semibold text-blue-700">
            {profile.connectionsCount} connections
          </p>

          {!isOwnProfile && profile.connection && (
            <ProfileConnectionActions
    key={profile.id}
    profile={profile}
    onUpdated={(updated) =>
      setResult((previous) =>
        previous?.id === updated.id
          ? { id: updated.id, profile: updated }
          : previous
      )
    }
  />
          )}
        </div>
      </section>

      {/* ABOUT */}
      <section className={cardClass}>
        <h2 className="text-xl font-bold">
          About
        </h2>

        <p className="mt-4 whitespace-pre-wrap leading-relaxed text-slate-600">
          {profile.about || "No bio added yet."}
        </p>
      </section>

      {/* EXPERIENCE */}
      <section className={cardClass}>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">
            Experience
          </h2>

          {isOwnProfile && (
            <button
              aria-label="Add experience"
              disabled={saving}
              className={iconClass}
              onClick={() =>
                setDialog({
                  title: "Add experience",
                  fields: experienceFields,
                  save: profileApi.addExperience,
                })
              }
            >
              <Plus />
            </button>
          )}
        </div>

        {profile.experience.length === 0 && (
          <p className="mt-4 text-sm text-slate-500">
            No experience added.
          </p>
        )}

        <div className="mt-4 divide-y divide-slate-200">
          {profile.experience.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-4 py-4"
            >
              <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                <Building2 size={25} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="font-semibold">
                  {item.title}
                </h3>

                <p className="text-slate-700">
                  {item.company}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {item.startDate} — {item.endDate || "Present"}
                </p>

                <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                  {item.description}
                </p>
              </div>

              {isOwnProfile && (
                <div className="flex gap-1">
                  <button
                    aria-label="Edit experience"
                    disabled={saving}
                    className={iconClass}
                    onClick={() =>
                      setDialog({
                        title: "Edit experience",
                        fields: experienceFields,
                        initialValues: {
                          title: item.title,
                          company: item.company,
                          startDate: item.startDate,
                          endDate: item.endDate,
                          description: item.description,
                        },

                        save: (data) =>
                          profileApi.updateExperience(
                            item.id,
                            data
                          ),
                      })
                    }
                  >
                    <Pencil size={18} />
                  </button>

                  <button
                    aria-label="Delete experience"
                    disabled={saving}
                    className={`${iconClass} hover:text-red-600`}
                    onClick={() =>
                      handleDelete(() =>
                        profileApi.deleteExperience(item.id)
                      )
                    }
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* EDUCATION */}
      <section className={cardClass}>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">
            Education
          </h2>

          {isOwnProfile && (
            <button
              aria-label="Add education"
              disabled={saving}
              className={iconClass}
              onClick={() =>
                setDialog({
                  title: "Add education",
                  fields: educationFields,
                  save: profileApi.addEducation,
                })
              }
            >
              <Plus />
            </button>
          )}
        </div>

        {profile.education.length === 0 && (
          <p className="mt-4 text-sm text-slate-500">
            No education added.
          </p>
        )}

        <div className="mt-4 divide-y divide-slate-200">
          {profile.education.map((item) => (
            <div
              key={item.id}
              className="flex items-start gap-4 py-4"
            >
              <div className="rounded-xl bg-slate-100 p-3 text-slate-600">
                <GraduationCap size={25} />
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="font-semibold">
                  {item.school}
                </h3>

                <p className="text-slate-700">
                  {item.degree}
                </p>

                <p className="text-sm text-slate-500">
                  {item.startYear} — {item.endYear || "Present"}
                </p>
              </div>

              {isOwnProfile && (
                <button
                  aria-label="Delete education"
                  disabled={saving}
                  className={`${iconClass} hover:text-red-600`}
                  onClick={() =>
                    handleDelete(() =>
                      profileApi.deleteEducation(item.id)
                    )
                  }
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* SKILLS */}
      <section className={cardClass}>
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">
            Skills
          </h2>

          {isOwnProfile && (
            <button
              aria-label="Add skill"
              disabled={saving}
              className={iconClass}
              onClick={() =>
                setDialog({
                  title: "Add skill",
                  fields: [
                    {
                      name: "skill",
                      label: "Skill name",
                      required: true,
                    },
                  ],
                  save: (data) =>
                    profileApi.addSkill(data.skill),
                })
              }
            >
              <Plus />
            </button>
          )}
        </div>

        {profile.skills.length === 0 && (
          <p className="mt-4 text-sm text-slate-500">
            No skills added.
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {profile.skills.map((skill) => (
            <div
              key={skill}
              className="flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700"
            >
              {skill}

              {isOwnProfile && (
                <button
                  aria-label={`Remove ${skill}`}
                  disabled={saving}
                  className="hover:text-red-600"
                  onClick={() =>
                    handleDelete(() =>
                      profileApi.deleteSkill(skill)
                    )
                  }
                >
                  <X size={15} />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* MODAL */}
      {dialog && isOwnProfile && (
        <ProfileDialog
          title={dialog.title}
          fields={dialog.fields}
          initialValues={dialog.initialValues}
          onClose={() => setDialog(null)}
          onSave={async (data) => {
            const updatedUser = await dialog.save(data);

            updateLocalUser(updatedUser);
          }}
        />
      )}
    </div>
  );
}