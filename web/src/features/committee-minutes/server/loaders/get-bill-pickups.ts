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
  findPublishedStandaloneBills,
  findTagsByBillIds,
} from "@/features/bills/server/repositories/bill-repository";
import {
  addBillPickupCategories,
  addBillPickupInterviewConfigs,
  addBillPickupStatuses,
  addBillPickupTagCategories,
  addBillPickupTitles,
  addBillPickupUpdatedAt,
  buildBillPickupItems,
  mergePublishedStandaloneBills,
  sortBillPickupItemsByLatestReferenceDate,
} from "../../shared/utils/build-bill-pickup-items";
import { getAllMeetingsAndCommittees } from "./get-all-meetings";

export async function getBillPickups() {
  const [{ plenaryMeetings, committeeMeetings }, standaloneBills] =
    await Promise.all([
      getAllMeetingsAndCommittees(),
      findPublishedStandaloneBills(),
    ]);
  const items = mergePublishedStandaloneBills(
    buildBillPickupItems([...plenaryMeetings, ...committeeMeetings]),
    standaloneBills.map((bill) => {
      const contents = Array.isArray(bill.bill_contents)
        ? bill.bill_contents
        : [];
      const normalContent =
        contents.find((c) => c.difficulty_level === "normal") ?? contents[0];
      return {
        id: bill.id,
        name: bill.name,
        billNumber: bill.bill_number || null,
        status: bill.status ?? null,
        updatedAt: bill.updated_at ?? null,
        title: normalContent?.title ?? null,
        summary: normalContent?.summary ?? null,
      };
    })
  );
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
    addBillPickupInterviewConfigs(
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
      ),
      publicInterviewBillIds
    )
  ).map((item) => ({
    ...item,
    hasInterviewConfig: publicInterviewBillIds.has(item.billId),
    topicVoices: topicVoicesByBillId.get(item.billId) ?? [],
  }));
}
