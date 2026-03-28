import { RecommendationScreen } from "@/components/RecommendationScreen";

export default async function RecommendationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <RecommendationScreen brewLogId={id} />;
}
