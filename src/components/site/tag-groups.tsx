import type { Dictionary } from "@/i18n";

export function TagGroups({ dict }: { dict: Dictionary }) {
  const groups = [
    { label: dict.home.rolesLabel, items: dict.home.roles },
    { label: dict.home.processesLabel, items: dict.home.processes },
  ];

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-2">
      {groups.map((group) => (
        <div key={group.label}>
          <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
            {group.label}
          </h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {group.items.map((item) => (
              <li
                key={item}
                className="border border-foreground/35 bg-card px-3 py-1.5 text-sm"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
