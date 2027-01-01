import { ElectionAdminView } from "@/features/election/server/components/election-admin-view";

export default async function ElectionAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ slug?: string }>;
}) {
  const { slug } = await searchParams;
  return <ElectionAdminView slug={slug} />;
}
