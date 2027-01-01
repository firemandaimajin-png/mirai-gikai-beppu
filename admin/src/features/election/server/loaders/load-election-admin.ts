import "server-only";

import { DEFAULT_ELECTION_SLUG } from "@mirai-gikai/shared/election/mayor-election";
import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import {
  fetchAllElectionSettingsAdmin,
  fetchElectionCandidatesAdmin,
  fetchElectionSettingsAdmin,
} from "../repositories/election-repository";

export async function loadElectionAdmin(requestedSlug?: string) {
  await requireAdmin();
  const allSettings = await fetchAllElectionSettingsAdmin();

  if (requestedSlug === "__new__") {
    return {
      allSettings,
      settings: null,
      candidates: [],
      interviewConfig: null,
      isNew: true,
    };
  }

  const targetSlug =
    requestedSlug ||
    allSettings.find((s) => s.slug === DEFAULT_ELECTION_SLUG)?.slug ||
    allSettings[0]?.slug ||
    DEFAULT_ELECTION_SLUG;

  const [settings, candidates] = await Promise.all([
    fetchElectionSettingsAdmin(targetSlug),
    fetchElectionCandidatesAdmin(targetSlug),
  ]);

  return {
    allSettings,
    settings,
    candidates,
    interviewConfig: null,
    isNew: false,
  };
}
