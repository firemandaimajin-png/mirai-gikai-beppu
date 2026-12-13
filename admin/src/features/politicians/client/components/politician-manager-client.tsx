"use client";

import { useRouter } from "next/navigation";
import { restoreIncumbent } from "../../server/actions/restore-incumbent";
import { savePolitician } from "../../server/actions/save-politician";
import { uploadPoliticianImage } from "../../server/actions/upload-politician-image";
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
      onUpload={uploadPoliticianImage}
      onRestore={(id) => restoreIncumbent({ role: "councillor", id })}
      onRefresh={() => router.refresh()}
      scrollToForm={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    />
  );
}
