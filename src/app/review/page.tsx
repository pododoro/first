import { Suspense } from "react";
import { RecommendationReviewScreen } from "@/components/RecommendationReviewScreen";

export default async function ReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ preset?: string }>;
}) {
  const { preset } = await searchParams;

  return (
    <Suspense
      fallback={
        <main className="page">
          <div className="empty-card">
            <p>추천 검토 화면을 불러오는 중입니다.</p>
          </div>
        </main>
      }
    >
      <RecommendationReviewScreen preset={preset} />
    </Suspense>
  );
}
