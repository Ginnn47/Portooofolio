"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { BookOpen, Compass, Crown, Handshake, Lightbulb, Sparkles } from "lucide-react";
import { withBasePath } from "@/lib/utils";
import { ExpeditionFiligree, ExpeditionFrame, ExpeditionHeading } from "@/components/ui/ExpeditionChrome";
import {
  CV_ATTRIBUTES,
  SKILL_TREE_EDGES,
  SKILL_TREE_NODES,
  type SkillCategory,
  type SkillNode,
  type SoftIconKey,
} from "@/lib/profile-data";

// Coordinate projection for the 7x5 diamond constellation (matches viewBox 0 0 700 480)
const colToX = (col: number) => 58 + (col - 1) * 97;
const rowToY = (row: number) => 56 + (row - 1) * 92;

function SkillNodeGlyph({ node }: { node: SkillNode }) {
  if (node.iconSrc) {
    return (
      <Image
        src={withBasePath(node.iconSrc)}
        alt=""
        width={64}
        height={64}
        unoptimized
        draggable={false}
        className="st-node-img"
      />
    );
  }

  const iconProps = {
    size: 20,
    strokeWidth: 1.7,
    className: "st-node-lucide",
    "aria-hidden": true as const,
  };

  switch (node.softIcon as SoftIconKey) {
    case "phaser":
      return (
        <svg viewBox="0 0 32 32" className="st-node-svg" aria-hidden="true">
          <g fill="none" stroke="#D8BA80" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12.6 18.8c-1.8-3.4-.3-8.6 4.1-11.4 3.5-2.2 7.2-1.4 8.7 1.3 1.5 2.7.5 6.6-2.9 8.8-2.2 1.4-4.7 2-7.1 2.2" />
            <circle cx="20.4" cy="11.2" r="1.65" fill="#D8BA80" stroke="none" />
            <path d="M11.6 15.8 6.8 20.6" />
            <path d="M13.2 19.2 6.2 26.2" />
            <path d="M16.8 20.2 11.4 25.6" />
          </g>
        </svg>
      );
    case "leadership":
      return <Crown {...iconProps} />;
    case "analysis":
      return <Compass {...iconProps} />;
    case "liaison":
      return <Handshake {...iconProps} />;
    case "storytelling":
      return <Sparkles {...iconProps} />;
    case "documentation":
      return <BookOpen {...iconProps} />;
    case "problem":
    default:
      return <Lightbulb {...iconProps} />;
  }
}

function AttributesPentagon() {
  const cx = 110;
  const cy = 104;
  const maxR = 62;
  const count = CV_ATTRIBUTES.length;

  const pointAt = (index: number, scale: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    return [cx + Math.cos(angle) * maxR * scale, cy + Math.sin(angle) * maxR * scale] as const;
  };

  const ringPoints = (scale: number) =>
    CV_ATTRIBUTES.map((_, i) => pointAt(i, scale).map((n) => n.toFixed(1)).join(",")).join(" ");

  const dataPoints = CV_ATTRIBUTES.map((attr, i) =>
    pointAt(i, attr.value).map((n) => n.toFixed(1)).join(","),
  ).join(" ");

  return (
    <svg className="st-pentagon-svg" viewBox="0 0 220 206" role="img" aria-label="Core attribute balance">
      {[0.34, 0.67, 1].map((scale) => (
        <polygon
          key={scale}
          points={ringPoints(scale)}
          fill="none"
          stroke="rgba(226, 221, 210, 0.22)"
          strokeWidth="0.9"
        />
      ))}

      {CV_ATTRIBUTES.map((attr, i) => {
        const [x, y] = pointAt(i, 1);
        const [lx, ly] = pointAt(i, 1.32);
        return (
          <g key={attr.label}>
            <line
              x1={cx}
              y1={cy}
              x2={x}
              y2={y}
              stroke="rgba(226, 221, 210, 0.18)"
              strokeWidth="0.85"
            />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              className="st-pentagon-label"
            >
              {attr.label.toUpperCase()}
            </text>
          </g>
        );
      })}

      <polygon
        points={dataPoints}
        fill="rgba(216, 186, 128, 0.22)"
        stroke="#E5D2A7"
        strokeWidth="1.35"
      />
      <circle cx={cx} cy={cy} r="2.4" fill="#F4E4BE" />
    </svg>
  );
}

export default function ExpeditionSkillTree() {
  const [selectedId, setSelectedId] = useState<string>("react");
  const [filter, setFilter] = useState<"all" | SkillCategory>("all");

  const nodeMap = useMemo(() => {
    const map = new Map<string, SkillNode>();
    SKILL_TREE_NODES.forEach((node) => map.set(node.id, node));
    return map;
  }, []);

  const activeNode = nodeMap.get(selectedId) ?? SKILL_TREE_NODES[0];

  const connectedIds = useMemo(() => {
    const set = new Set<string>([selectedId]);
    SKILL_TREE_EDGES.forEach(([a, b]) => {
      if (a === selectedId) set.add(b);
      if (b === selectedId) set.add(a);
    });
    return set;
  }, [selectedId]);

  const techCount = SKILL_TREE_NODES.filter((n) => n.category === "tech").length;
  const softCount = SKILL_TREE_NODES.filter((n) => n.category === "soft").length;

  return (
    <section
      className="profile-section profile-skilltree-section"
      id="skill-tree"
      data-profile-section
      aria-labelledby="profile-skilltree-heading"
    >
      <div className="st-stage e33-surface-panel">
        <ExpeditionFrame />

        <div className="st-inner">
          <header className="st-header">
            <div className="st-header-copy">
              <p className="paper-mono-label">05 / CAPABILITIES &amp; SOFT SKILLS</p>
              <h2 className="profile-editorial-heading e33-chapter-heading st-title" id="profile-skilltree-heading">
                <ExpeditionHeading text="Skill Tree" />
              </h2>
              <ExpeditionFiligree className="e33-divider st-header-filigree" />
            </div>

            <div className="st-filter-bar" role="group" aria-label="Filter skill tree branches">
              <button
                type="button"
                className={`st-filter-btn${filter === "all" ? " is-active" : ""}`}
                onClick={() => setFilter("all")}
              >
                All ({SKILL_TREE_NODES.length})
              </button>
              <button
                type="button"
                className={`st-filter-btn${filter === "tech" ? " is-active" : ""}`}
                onClick={() => setFilter("tech")}
              >
                Tech Stack ({techCount})
              </button>
              <button
                type="button"
                className={`st-filter-btn${filter === "soft" ? " is-active" : ""}`}
                onClick={() => setFilter("soft")}
              >
                Soft Skills ({softCount})
              </button>
            </div>
          </header>

          <div className="st-layout">
            {/* Left — Interactive Clair Obscur Diamond Constellation */}
            <div className="st-tree-viewport">
              <div className="st-tree-board" role="region" aria-label="Interactive skill tree graph">
                <svg className="st-edges-svg" viewBox="0 0 700 480" preserveAspectRatio="none" aria-hidden="true">
                  {SKILL_TREE_EDGES.map(([fromId, toId]) => {
                    const from = nodeMap.get(fromId);
                    const to = nodeMap.get(toId);
                    if (!from || !to) return null;
                    const isHot = fromId === selectedId || toId === selectedId;
                    const isDim =
                      filter !== "all" && from.category !== filter && to.category !== filter;
                    return (
                      <line
                        key={`${fromId}-${toId}`}
                        x1={colToX(from.col)}
                        y1={rowToY(from.row)}
                        x2={colToX(to.col)}
                        y2={rowToY(to.row)}
                        className={`st-edge${isHot ? " is-hot" : ""}${isDim ? " is-dim" : ""}`}
                      />
                    );
                  })}
                </svg>

                {SKILL_TREE_NODES.map((node) => {
                  const isSelected = node.id === selectedId;
                  const isLinked = connectedIds.has(node.id);
                  const isDimmed = filter !== "all" && node.category !== filter;
                  const leftPct = (colToX(node.col) / 700) * 100;
                  const topPct = (rowToY(node.row) / 480) * 100;

                  return (
                    <button
                      key={node.id}
                      type="button"
                      className={`st-node${isSelected ? " is-selected" : ""}${isLinked ? " is-linked" : ""}${isDimmed ? " is-dimmed" : ""}`}
                      data-category={node.category}
                      style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                      aria-pressed={isSelected}
                      aria-label={`${node.label} — ${node.branch}`}
                      onClick={() => setSelectedId(node.id)}
                      onMouseEnter={() => setSelectedId(node.id)}
                    >
                      <span className="st-diamond" aria-hidden="true">
                        <span className="st-diamond-inner">
                          <SkillNodeGlyph node={node} />
                        </span>
                      </span>
                      <span className="st-node-tag">{node.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="st-legend" aria-hidden="true">
                <span><i className="st-legend-gem st-legend-gem--tech" /> Tech Stack ({techCount})</span>
                <span><i className="st-legend-gem st-legend-gem--soft" /> Soft Skills &amp; Leadership ({softCount})</span>
                <span>Hover or select any diamond to inspect</span>
              </div>
            </div>

            {/* Right — Expedition 33 Character Sheet + Active Skill Inspector */}
            <aside className="st-sidebar" aria-live="polite">
              <div className="st-char-sheet">
                <div className="st-char-head">
                  <p className="st-char-name">
                    <ExpeditionHeading text="Afrizal Haykal" />
                  </p>
                  <div className="st-char-level-row">
                    <span className="st-char-rank">CUM LAUDE · 2026</span>
                    <span className="st-char-gpa">GPA 3.61 / 4.00</span>
                  </div>
                  <div className="st-char-bar" aria-hidden="true">
                    <span style={{ width: "90.25%" }} />
                  </div>
                </div>

                <div className="st-char-stats">
                  <div>
                    <span>PROJECTS</span>
                    <strong>10+</strong>
                  </div>
                  <div>
                    <span>CERTIFICATIONS</span>
                    <strong>5+</strong>
                  </div>
                  <div>
                    <span>PROGRAMS</span>
                    <strong>20+</strong>
                  </div>
                </div>

                <div className="st-pentagon-wrap">
                  <p className="st-sub-label">
                    <ExpeditionHeading text="Attributes" />
                  </p>
                  <AttributesPentagon />
                </div>
              </div>

              <div className="st-inspector">
                <span className="st-inspector-tier" aria-hidden="true">
                  <span>{activeNode.tier}</span>
                </span>
                <div className="st-inspector-head">
                  <span className="st-inspector-gem" aria-hidden="true">
                    <span className="st-inspector-gem-inner">
                      <SkillNodeGlyph node={activeNode} />
                    </span>
                  </span>
                  <div className="st-inspector-titles">
                    <p className="st-inspector-branch">{activeNode.branch}</p>
                    <h3 className="st-inspector-name">
                      <ExpeditionHeading text={activeNode.label} />
                    </h3>
                  </div>
                </div>
                <p className="st-inspector-summary">{activeNode.summary}</p>
                <p className="st-inspector-applied">
                  <span>Applied in</span> {activeNode.appliedIn}
                </p>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
