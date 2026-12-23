"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";

export type BranchLeaf = {
  id: string;
  code: string;
  label: string;
  meta?: string;
};

export type BranchGroup = {
  id: string;
  code: string;
  label: string;
  leaves: BranchLeaf[];
};

type BranchedMenuProps = {
  rootLabel?: string;
  groups: BranchGroup[];
  activeLeafId: string;
  onSelectLeaf: (leafId: string) => void;
  className?: string;
};

export default function BranchedMenu({
  rootLabel = "WORK INDEX",
  groups,
  activeLeafId,
  onSelectLeaf,
  className = "",
}: BranchedMenuProps) {
  const initialExpanded =
    groups.find((group) => group.leaves.some((leaf) => leaf.id === activeLeafId))?.id ?? groups[0]?.id ?? null;
  const [expandedGroupId, setExpandedGroupId] = useState<string | null>(initialExpanded);

  return (
    <nav className={`branched-menu ${className}`.trim()} aria-label="Branched project menu">
      <div className="branched-root">
        <span className="branched-root-dot" aria-hidden="true" />
        <span className="branched-root-label">{rootLabel}</span>
      </div>

      <ul className="branched-groups">
        {groups.map((group) => {
          const isExpanded =
            expandedGroupId === group.id || group.leaves.some((leaf) => leaf.id === activeLeafId);
          return (
            <li key={group.id} className={`branched-group${isExpanded ? " is-expanded" : ""}`}>
              <button
                type="button"
                className="branched-group-trigger"
                onClick={() =>
                  setExpandedGroupId((current) => (current === group.id ? null : group.id))
                }
                aria-expanded={isExpanded}
              >
                <span className="branched-connector" aria-hidden="true" />
                <ChevronRight size={13} className="branched-chevron" aria-hidden="true" />
                <span className="branched-group-code">{group.code}</span>
                <span className="branched-group-label">{group.label}</span>
                <span className="branched-group-count">({String(group.leaves.length).padStart(2, "0")})</span>
              </button>

              <div className="branched-leaves-shell" aria-hidden={!isExpanded}>
                <ul className="branched-leaves">
                  {group.leaves.map((leaf) => {
                    const isActive = leaf.id === activeLeafId;
                    return (
                      <li key={leaf.id} className="branched-leaf-item">
                        <button
                          type="button"
                          className={`branched-leaf${isActive ? " is-active" : ""}`}
                          onClick={() => {
                            setExpandedGroupId(group.id);
                            onSelectLeaf(leaf.id);
                          }}
                          aria-current={isActive ? "true" : undefined}
                        >
                          <span className="branched-leaf-elbow" aria-hidden="true" />
                          <span className="branched-leaf-code">{leaf.code}</span>
                          <span className="branched-leaf-label">{leaf.label}</span>
                          {leaf.meta && <span className="branched-leaf-meta">{leaf.meta}</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
