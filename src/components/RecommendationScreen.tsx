"use client";

import Link from "next/link";
import { BaseRecipeCard } from "@/components/BaseRecipeCard";
import { RecommendationCard } from "@/components/RecommendationCard";
import { useCoffee } from "@/components/CoffeeProvider";
import {
  formatDuration,
  formatGrindChange,
  formatIssueTag,
  formatRatio,
  formatRating,
} from "@/lib/format";
import {
  getBaseRecipeForBean,
  getBeanById,
  getBrewLogById,
  getNextActionForBrewLog,
} from "@/lib/storage";

export function RecommendationScreen({ brewLogId }: { brewLogId: string }) {
  const { store } = useCoffee();
  const brewLog = getBrewLogById(store, brewLogId);

  if (!brewLog) {
    return (
      <main className="page">
        <div className="empty-card">
          <p>추천을 찾을 수 없습니다.</p>
        </div>
      </main>
    );
  }

  const bean = getBeanById(store, brewLog.beanId);
  const action = getNextActionForBrewLog(store, brewLog.id);
  const baseRecipe = getBaseRecipeForBean(store, brewLog.beanId);

  if (!bean || !action) {
    return (
      <main className="page">
        <div className="empty-card">
          <p>추천에 필요한 데이터가 부족합니다.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <section className="grid two">
        <RecommendationCard action={action} beanName={bean.name} />
        <div className="section-card stack recommendation-summary-card">
          <div>
            <p className="eyebrow">Last Brew</p>
            <h2>이번 기록 요약</h2>
            <p className="helper-text">추천은 이번 기록을 기준으로 다음 한 잔의 수정 포인트를 고릅니다.</p>
          </div>

          <div className="summary-row">
            <div className="summary-block">
              <span className="mini-label">만족도</span>
              <strong>{formatRating(brewLog.rating)}</strong>
            </div>
            <div className="summary-block">
              <span className="mini-label">레시피</span>
              <strong>{formatRatio(brewLog.actualDoseG, brewLog.actualWaterG)}</strong>
            </div>
            <div className="summary-block">
              <span className="mini-label">시간</span>
              <strong>{formatDuration(brewLog.actualTimeSec)}</strong>
            </div>
            <div className="summary-block">
              <span className="mini-label">분쇄도 변화</span>
              <strong>{formatGrindChange(brewLog.grindChange)}</strong>
            </div>
          </div>

          <div className="stack">
            <span className="mini-label">이번에 남긴 태그</span>
            <div className="chip-row">
              {brewLog.issueTags.length > 0 ? (
                brewLog.issueTags.map((issueTag) => (
                  <span className="chip" key={issueTag}>
                    {formatIssueTag(issueTag)}
                  </span>
                ))
              ) : (
                <span className="soft-pill">선택한 문제 태그 없음</span>
              )}
            </div>
          </div>

          {brewLog.memo ? <p className="status-note">{brewLog.memo}</p> : null}

          <div className="stack">
            <Link
              href={`/brew?beanId=${bean.id}&fromLogId=${brewLog.id}`}
              className="primary-button"
            >
              이 기록을 복사해 다시 내리기
            </Link>
            <div className="split-actions">
              <Link href={`/beans/${bean.id}`} className="secondary-button">
                원두 상세
              </Link>
              <Link href={`/history?beanId=${bean.id}`} className="ghost-button">
                기록 전체
              </Link>
            </div>
          </div>
        </div>
      </section>

      <BaseRecipeCard recipe={baseRecipe} title="기준 레시피와 비교" />
    </main>
  );
}
