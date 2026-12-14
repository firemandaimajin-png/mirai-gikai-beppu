import "server-only";
import { getPublishedArticles } from "@/features/bills/server/loaders/get-articles";
import {
  findBillContentTitlesByIds,
  findBillStatusByIds,
  findBillUpdatedAtByIds,
  findPublicInterviewBillIds,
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
  ] = await Promise.all([
    getPublishedArticles(),
    findBillUpdatedAtByIds(billIds),
    findBillStatusByIds(billIds),
    findTagsByBillIds(billIds),
    findBillContentTitlesByIds(billIds),
    findPublicInterviewBillIds(billIds),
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
  );
}
