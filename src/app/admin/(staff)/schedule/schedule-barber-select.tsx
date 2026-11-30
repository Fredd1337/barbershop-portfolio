"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { CabinetSelect } from "../../../../components/ui/cabinet-select";

export function ScheduleBarberSelect({
  selectedId,
  options,
  exceptions,
}: {
  selectedId: number;
  options: { value: string; label: string }[];
  exceptions: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <fieldset disabled={pending} aria-busy={pending} className="min-w-0">
      <CabinetSelect
        key={selectedId}
        name="barberId"
        label="Майстер"
        defaultValue={String(selectedId)}
        options={options}
        onValueChange={(id) => {
          const query = new URLSearchParams({ barberId: id });
          if (exceptions) query.set("tab", "exceptions");
          startTransition(() =>
            router.push(`/admin/schedule?${query}`, { scroll: false }),
          );
        }}
      />
    </fieldset>
  );
}
