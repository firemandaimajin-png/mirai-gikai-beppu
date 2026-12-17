import "server-only";
import { createAdminClient } from "@mirai-gikai/supabase";
import {
  fetchFeaturedTopicVoices,
  getPublishedArticles,
} from "@/features/bills/server/loaders/get-articles";
import {
  findBillContentTitlesByIds,
  findBillStatusByIds,
  findBillUpdatedAtByIds,
  findPublicInterviewBillIds,
  findTagsByBillIds,
} from "@/features/bills/server/repositories/bill-repository";
import {
  addBillPickupCategories,
  addBillPickupStatuses,
  addBillPickupTagCategories,
  addBillPickupTitles,
  addBillPickupUpdatedAt,
  buildBillPickupItems,
  sortBillPickupItemsByLatestReferenceDate,
} from "../../shared/utils/build-bill-pickup-items";
import { getAllMeetingsAndCommittees } from "./get-all-meetings";

export async function getBillPickups() {
  const { plenaryMeetings, committeeMeetings } =
    await getAllMeetingsAndCommittees();
  const items = buildBillPickupItems([
    ...plenaryMeetings,
    ...committeeMeetings,
  ]);
  const billIds = items.map((item) => item.billId);
  const [
    articles,
    dates,
    statuses,
    tagsByBillId,
    titles,
    publicInterviewBillIds,
    topicVoicesByBillId,
  ] = await Promise.all([
    getPublishedArticles(),
    findBillUpdatedAtByIds(billIds),
    findBillStatusByIds(billIds),
    findTagsByBillIds(billIds),
    findBillContentTitlesByIds(billIds),
    findPublicInterviewBillIds(billIds),
    fetchFeaturedTopicVoices(createAdminClient()),
  ]);
  const tagLabelsByBillId = new Map<string, string[]>();
  for (const [billId, tags] of tagsByBillId) {
    tagLabelsByBillId.set(
      billId,
      tags.map((tag) => tag.label)
    );
  }
  return sortBillPickupItemsByLatestReferenceDate(
    addBillPickupStatuses(
      addBillPickupUpdatedAt(
        addBillPickupTitles(
          addBillPickupTagCategories(
            addBillPickupCategories(items, articles),
            tagLabelsByBillId
          ),
          titles
        ),
        dates
      ),
      statuses
    )
  ).map((item) => ({
    ...item,
    hasInterviewConfig: publicInterviewBillIds.has(item.billId),
    topicVoices: topicVoicesByBillId.get(item.billId) ?? [],
  }));
}
