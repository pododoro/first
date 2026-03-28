import { Suspense } from "react";
import { BrewScreen } from "@/components/BrewScreen";

export default function BrewPage() {
  return (
    <Suspense fallback={<main className="page"><div className="empty-card"><p>추출 화면을 준비하는 중입니다.</p></div></main>}>
      <BrewScreen />
    </Suspense>
  );
}
