import "server-only";

import type { ElectionSocialLink } from "@mirai-gikai/shared/election/mayor-election";
import { ExternalLink, UserRound } from "lucide-react";
import { ELECTION_SOCIAL_ICON_MAP } from "@/lib/electionConstants";

export function formatUpdatedAtJa(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).format(date);
}

export function CandidateAvatar({
  avatarUrl,
  name,
  sizeClass = "size-20 sm:size-24",
}: {
  avatarUrl: string | null;
  name: string;
  sizeClass?: string;
}) {
  return (
    <div
      className={`${sizeClass} shrink-0 aspect-square overflow-hidden rounded-xl border border-mirai-border bg-mirai-surface-light`}
    >
      {avatarUrl ? (
        <img
          src={avatarUrl}
          alt={`${name}の似顔絵`}
          className="size-full object-cover"
        />
      ) : (
        <div className="flex size-full flex-col items-center justify-center gap-1 p-1.5 text-center text-mirai-text-muted">
          <UserRound className="size-7 stroke-1" aria-hidden="true" />
          <span className="text-[10px] font-medium leading-tight">
            似顔絵作成中
          </span>
        </div>
      )}
    </div>
  );
}

export function CandidateSocialLinks({
  links,
}: {
  links: readonly ElectionSocialLink[];
}) {
  if (links.length === 0) {
    return <p className="text-xs text-mirai-text-muted">公式HP・SNS：未掲載</p>;
  }
  return (
    <div className="flex flex-wrap gap-1.5">
      {links.map((link, idx) => {
        const Icon = ELECTION_SOCIAL_ICON_MAP[link.type];
        return (
          <a
            key={`${link.type}-${link.url}-${idx}`}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-mirai-border bg-mirai-surface px-2.5 py-1 text-[11px] font-medium text-mirai-text transition-colors hover:border-primary hover:text-primary"
          >
            <Icon className="size-3 shrink-0" aria-hidden="true" />
            <span>{link.label || link.type}</span>
            <ExternalLink className="size-2.5 shrink-0" aria-hidden="true" />
          </a>
        );
      })}
    </div>
  );
}
