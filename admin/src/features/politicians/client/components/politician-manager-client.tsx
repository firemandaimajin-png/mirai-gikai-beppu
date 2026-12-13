"use client";

import { useRouter } from "next/navigation";
import { uploadHomepageImage } from "@/features/homepage/server/actions/upload-homepage-image";
import { restoreIncumbent } from "../../server/actions/restore-incumbent";
import { savePolitician } from "../../server/actions/save-politician";
import type { PoliticianProfileRecord } from "../../shared/utils/politician-profile";
import { PoliticianManager } from "./politician-manager";

export function PoliticianManagerClient({
  politicians,
}: {
  politicians: PoliticianProfileRecord[];
}) {
  const router = useRouter();
  return (
    <PoliticianManager
      politicians={politicians}
      onSave={savePolitician}
      onUpload={uploadHomepageImage}
      onRestore={(id) => restoreIncumbent({ role: "councillor", id })}
      onRefresh={() => router.refresh()}
      scrollToForm={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    />
  );
}
