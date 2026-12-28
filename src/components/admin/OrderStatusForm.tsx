"use client";

import { useRef } from "react";
import { updateStatusAction } from "@/app/admin/actions";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/order-statuses";

export function OrderStatusForm({ id, status }: { id: number; status: OrderStatus }) {
  const formRef = useRef<HTMLFormElement>(null);
  const { t } = useLanguage();

  return (
    <form ref={formRef} action={updateStatusAction}>
      <input type="hidden" name="id" value={id} />
      <select
        name="status"
        defaultValue={status}
        aria-label={t("admin.table.status")}
        onChange={() => formRef.current?.requestSubmit()}
        className="h-9 w-full rounded-lg border border-border bg-card px-2.5 text-xs font-semibold text-foreground focus:border-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
      >
        {ORDER_STATUSES.map((option) => (
          <option key={option} value={option}>
            {t(`order.status.${option}` as "order.status.pending")}
          </option>
        ))}
      </select>
    </form>
  );
}
