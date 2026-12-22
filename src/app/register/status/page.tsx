"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { AuthShell, AuthTitle } from "@/components/auth-shell";
import { DocumentUpload } from "@/components/document-upload";
import { button, Notice } from "@/components/ds";
import { api } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";

export interface AccountStatusData {
  userType: string;
  accountStatus: "PENDING" | "VERIFIED" | "REJECTED";
  rejectionReason: string | null;
  isAdmin: boolean;
  hasDocument: boolean;
}

export default function AccountStatusPage() {
  const { t } = useI18n();
  const router = useRouter();
  const { status } = useSession();
  const [account, setAccount] = useState<AccountStatusData | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    api<AccountStatusData>("/api/account/status").then((r) => {
      setFailed(!r.ok);
      if (r.data) setAccount(r.data);
    });
  }, []);
  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login?next=/register/status");
    if (status === "authenticated") load();
  }, [status, router, load]);

  const key = !account ? null
    : account.accountStatus === "VERIFIED" ? "Verified"
    : account.accountStatus === "REJECTED" ? "Rejected"
    : account.hasDocument ? "Pending" : "NoDoc";

  return (
    <AuthShell>
      {failed ? (
        <Notice action={<button onClick={load} className={button("secondary")}>{t("site.common.retry")}</button>}>{t("site.common.loadError")}</Notice>
      ) : !key ? <p className="text-ink-soft">{t("site.common.loading")}</p> : (
        <>
          <AuthTitle title={t(`site.auth.status${key}`)} text={t(`site.auth.status${key}Text`)} />
          {key === "Rejected" && account?.rejectionReason && (
            <div className="mb-6 rounded-[20px] border border-danger bg-white p-5">
              <p className="text-sm font-semibold text-danger">{t("site.auth.reason")}</p>
              <p className="mt-1 text-dark-purple">{account.rejectionReason}</p>
            </div>
          )}
          {(key === "NoDoc" || key === "Rejected") && (
            <>
              <p className="mb-4 text-ink-soft">{t(`site.auth.docText.${account!.userType}`)}</p>
              <DocumentUpload onDone={load} />
            </>
          )}
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/community" className={button(key === "Pending" || key === "Verified" ? "primary" : "secondary")}>{t("site.auth.goCommunity")}</Link>
            {key === "Pending" && <button onClick={load} className={button("ghost")}>{t("site.auth.checkAgain")}</button>}
          </div>
        </>
      )}
    </AuthShell>
  );
}
