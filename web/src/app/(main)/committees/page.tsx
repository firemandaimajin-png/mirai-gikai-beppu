import { Container } from "@/components/layouts/container";
import { siteConfig } from "@/config/site.config";
import { CommitteesView } from "@/features/committee-minutes/server/components/committees-view";
import { getAllMeetingsAndCommittees } from "@/features/committee-minutes/server/loaders/get-all-meetings";

export const metadata = {
  title: `本会議・委員会で話し合われたこと | ${siteConfig.councilName}`,
};

export default async function CommitteesPage() {
  const { plenaryMeetings, allCommitteeMeetings } =
    await getAllMeetingsAndCommittees();

  return (
    <Container className="py-8">
      <CommitteesView
        plenaryMeetings={plenaryMeetings}
        allCommitteeMeetings={allCommitteeMeetings}
      />
    </Container>
  );
}
