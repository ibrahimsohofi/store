"use client";

import { LogOut, Loader2 } from "lucide-react";
import { useTransition } from "react";
import { logoutAction } from "@/app/account-actions";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { Button } from "@/components/ui/button";

/** Signs the customer out and sends them back to the home page. */
export function LogoutButton({ className }: { className?: string }) {
  const { t } = useLanguage();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className={className}
      disabled={pending}
      onClick={() => startTransition(async () => void (await logoutAction()))}
    >
      {pending ? <Loader2 className="animate-spin" /> : <LogOut className="rtl:rotate-180" />}
      {t("account.settings.logout")}
    </Button>
  );
}
