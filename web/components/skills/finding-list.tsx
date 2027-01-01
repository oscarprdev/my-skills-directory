import type { Finding } from "@/lib/api";

const SEVERITY: Record<Finding["severity"], string> = { block: "Blocker", warn: "Flag" };

/** What the safety check found. Everything here comes from the skill's author, so it is plain text. */
export function FindingList({ findings, truncated = false }: { findings: Finding[]; truncated?: boolean }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <ul className="flex flex-col gap-2">
        {findings.map((finding) => (
          <li
            key={[finding.rule, finding.file, finding.line, finding.excerpt].join("\n")}
            className="surface flex min-w-0 flex-col gap-1 rounded-2xl p-3"
          >
            <p className="text-sm text-pretty">
              <span className="font-medium">{SEVERITY[finding.severity] ?? "Flag"}</span> · {finding.message}
            </p>
            {finding.file && (
              <p className="font-mono text-xs break-all text-muted-foreground">
                <bdi>{finding.line > 0 ? `${finding.file}:${finding.line}` : finding.file}</bdi>
              </p>
            )}
            {finding.excerpt && (
              <code className="font-mono text-xs break-all whitespace-pre-wrap">
                <bdi>{finding.excerpt}</bdi>
              </code>
            )}
          </li>
        ))}
      </ul>
      {truncated && <p className="text-xs text-muted-foreground">There are more findings than the ones shown.</p>}
    </div>
  );
}
