import "server-only";

import { revalidatePath } from "next/cache";
import {
  invalidateWebCache,
  WEB_CACHE_TAGS,
} from "@/lib/utils/cache-invalidation";

export async function revalidateElectionPages(includeHomepage: boolean) {
  revalidatePath("/election");
  const tags = includeHomepage
    ? [WEB_CACHE_TAGS.ELECTION, WEB_CACHE_TAGS.HOMEPAGE]
    : [WEB_CACHE_TAGS.ELECTION];
  const invalidated = await invalidateWebCache(tags);
  return invalidated
    ? undefined
    : "保存は完了しましたが、公開サイトのキャッシュ更新に失敗しました。公開ページの反映を確認してください。";
}
