"use client";

import Link from "next/link";
import { Users, Plus } from "lucide-react";
import { GroupData } from "./helpers";
import { GroupCardsSkeleton } from "@/components/ds/skeleton";
import { LoadError } from "@/components/load-error";
import { useI18n } from "@/lib/i18n";

interface GroupsListProps {
  groups: GroupData[] | null | undefined; // undefined: cargando, null: no se pudo cargar
  onCreateGroup: () => void;
  onRetry: () => void;
}

export function GroupsList({ groups, onCreateGroup, onRetry }: GroupsListProps) {
  const { t } = useI18n();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-dark-purple font-[family-name:var(--font-bricolage)]">
          {t("community.allGroups")}
        </h2>
        <button
          onClick={onCreateGroup}
          className="flex items-center gap-2 px-4 py-2 rounded-full border-2 border-girly-purple text-girly-purple font-semibold text-sm hover:bg-girly-purple hover:text-white transition"
        >
          <Plus size={16} />
          {t("community.newGroup")}
        </button>
      </div>

      {groups === undefined && <GroupCardsSkeleton />}
      {groups === null && <LoadError onRetry={onRetry} />}
      {groups?.length === 0 && (
        <div className="rounded-[20px] bg-white border border-line p-8 text-center">
          <p className="text-ink-soft text-sm">
            {t("community.noGroups")}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {groups?.map((g) => (
          <Link
            key={g.id}
            href={`/community/groups/${g.id}`}
            className="rounded-[20px] bg-white border border-line p-5 hover:border-girly-purple transition space-y-2"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-girly-purple/10 flex items-center justify-center">
                <Users size={20} className="text-girly-purple" />
              </div>
              <h3 className="text-xl font-bold text-dark-purple truncate">
                {g.name}
              </h3>
            </div>
            {g.description && (
              <p className="text-lg text-ink-soft line-clamp-2">
                {g.description}
              </p>
            )}
            <p className="text-xs text-ink-soft">
              {g._count.members}{" "}
              {g._count.members !== 1 ? t("community.members") : t("community.member")}{" "}
              &middot;{" "}
              {g._count.posts}{" "}
              {g._count.posts !== 1 ? t("community.posts") : t("community.post")}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
