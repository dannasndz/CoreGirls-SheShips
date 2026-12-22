"use client";

import { EditProfileSkeleton } from "@/components/ds/skeleton";
import { LoadError } from "@/components/load-error";
import { EditProfile } from "../_components/EditProfile";
import { useOwnProfile } from "../_components/use-own-profile";

export default function EditProfilePage() {
  const { profile, failed, retry } = useOwnProfile("/profile/edit");
  if (profile) return <EditProfile initial={profile} />;
  return failed ? <LoadError page onRetry={retry} /> : <EditProfileSkeleton />;
}
