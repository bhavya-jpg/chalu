import { CircleCheck, FolderPlus, CircleHelp, Pencil } from "lucide-react";
import { labels, states } from "@shared/copy";
import type { Card } from "@shared/types";
export function ProofRow({
  row,
  changed,
  edit,
}: {
  row: Card["documents"][number];
  changed: boolean;
  edit: () => void;
}) {
  const Icon = { yes: CircleCheck, no: FolderPlus, unsure: CircleHelp }[
    row.state
  ];
  return (
    <button
      onClick={edit}
      className={"proof " + row.state + (changed ? " flash" : "")}
    >
      <Icon />
      <b>{labels[row.key]}</b>
      <span>{states[row.state]}</span>
      <Pencil size={17} />
    </button>
  );
}
