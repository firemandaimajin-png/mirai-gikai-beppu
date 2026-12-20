import { shouldShowElectionOnTop } from "@mirai-gikai/shared/elections/election-utils";
import { ArrowRight, Vote } from "lucide-react";
import Link from "next/link";
import { findTopElection } from "../repositories/election-repository";

export async function TopElectionBanner() {
  const election = await findTopElection();
  if (!shouldShowElectionOnTop(election) || !election) {
    return null;
  }

  return (
    <Link
      href={`/elections/${election.slug}`}
      className="block rounded-2xl border-2 border-brand-accent bg-brand-light p-5 transition-colors hover:bg-mirai-surface-warm"
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="rounded-full bg-white p-2.5 text-primary-accent">
            <Vote className="h-5 w-5" />
          </div>
          <div>
            <span className="inline-block rounded-full bg-mirai-badge-yellow px-2.5 py-0.5 text-xs font-bold text-mirai-text">
              選挙特設ページ
            </span>
            <h2 className="mt-1 text-lg font-bold text-mirai-text">
              {election.title}
            </h2>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-primary-accent">
          候補者・争点を見る
          <ArrowRight className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
