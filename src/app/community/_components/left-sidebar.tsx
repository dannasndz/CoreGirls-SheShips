"use client";

import Link from "next/link";
import { Plus, Users } from "lucide-react";
import { Card } from "@/components/ds";
import { ItemsSkeleton } from "@/components/ds/skeleton";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { GroupData } from "./helpers";
import { UserAvatar } from "./user-avatar";

interface LeftSidebarProps {
  user: { id: string; name: string; userType: string };
  groups: GroupData[] | null | undefined; // undefined: cargando, null: no se pudo cargar
  topics: string[];
  activeTopic: string | null;
  onTopic: (topic: string | null) => void;
  onCreateGroup: () => void;
}

export function LeftSidebar({ user, groups, topics, activeTopic, onTopic, onCreateGroup }: LeftSidebarProps) {
  const { t } = useI18n();
  return (
    <>
      <Card className="text-center">
        <span className="inline-block rounded-full ring-2 ring-girly-purple ring-offset-2"><UserAvatar user={{ id: user.id, username: user.name }} size={80} linked={false} /></span>
        <p className="mt-3 break-words font-heading text-xl font-bold text-dark-purple">{user.name}</p>
        {user.userType && <p className="text-sm text-ink-soft">{t(`site.userType.${user.userType}`)}</p>}
        <Link href="/profile" className="mt-3 inline-block py-1 font-semibold text-strong-purple hover:underline">{t("site.community.myProfile")}</Link>
      </Card>

      {topics.length > 0 && (
        <Card>
          <h2 className="mb-3 text-lg font-bold text-dark-purple">{t("site.community.topics")}</h2>
          <div className="flex flex-wrap gap-2">
            {topics.map((tag) => (
              <button key={tag} aria-pressed={activeTopic === tag} onClick={() => onTopic(activeTopic === tag ? null : tag)}
                className={cn("max-w-full truncate rounded-full px-3 py-1 text-sm font-semibold", activeTopic === tag ? "bg-strong-purple text-white" : "bg-lilac text-strong-purple hover:bg-[#e6caff]")}>
                {tag}
              </button>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-lg font-bold text-dark-purple">{t("site.community.groups")}</h2>
          <button onClick={onCreateGroup} aria-label={t("community.newGroup")} className="rounded-full p-2 text-strong-purple hover:bg-lilac-soft"><Plus size={18} /></button>
        </div>
        {groups === undefined ? <ItemsSkeleton /> : groups === null ? <p className="text-sm text-ink-soft">{t("site.common.loadError")}</p> : groups.length === 0 ? <p className="text-sm text-ink-soft">{t("sidebar.noGroups")}</p> : (
          <ul>
            {groups.slice(0, 6).map((g) => (
              <li key={g.id}>
                <Link href={`/community/groups/${g.id}`} className="flex items-center gap-2 py-1.5 text-dark-purple hover:text-strong-purple">
                  <Users size={16} className="shrink-0 text-strong-purple" aria-hidden /><span className="truncate">{g.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}
