import { Suspense } from "react";
import { HistoryScreen } from "@/components/HistoryScreen";

export default function HistoryPage() {
  return (
    <Suspense fallback={<main className="page"><div className="empty-card"><p>기록 화면을 준비하는 중입니다.</p></div></main>}>
      <HistoryScreen />
    </Suspense>
  );
}
