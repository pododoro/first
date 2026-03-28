"use client";

import Link from "next/link";
import { useCoffee } from "@/components/CoffeeProvider";
import { createReviewStore } from "@/data/review-seed";
import {
  formatDateTime,
  formatDuration,
  formatGrindChange,
  formatIssueTag,
  formatRatio,
  formatRating,
} from "@/lib/format";
import {
  buildRecommendationReview,
  getTopActionLabel,
  type FollowUpStatus,
  type RecommendationPattern,
} from "@/lib/recommendation-review";
import { ACTION_TYPE_LABELS } from "@/lib/types";

function getPatternLabel(pattern: RecommendationPattern) {
  switch (pattern) {
    case "first":
      return "첫 추천";
    case "repeat":
      return "반복 추천";
    case "reverse":
      return "되돌리기 추천";
    default:
      return "방향 전환";
  }
}

function getPatternClass(pattern: RecommendationPattern) {
  switch (pattern) {
    case "repeat":
      return "review-flag-repeat";
    case "reverse":
      return "review-flag-reverse";
    default:
      return "review-flag-neutral";
  }
}

function getFollowUpLabel(status: FollowUpStatus) {
  switch (status) {
    case "followed":
      return "다음 기록에 반영됨";
    case "not_followed":
      return "다음 기록에 미반영";
    case "unclear":
      return "다음 기록 반영 불명";
    default:
      return "아직 다음 기록 없음";
  }
}

function getFollowUpClass(status: FollowUpStatus) {
  switch (status) {
    case "followed":
      return "review-flag-followed";
    case "not_followed":
      return "review-flag-missed";
    case "unclear":
      return "review-flag-neutral";
    default:
      return "review-flag-pending";
  }
}

function getDeltaLabel(delta?: number) {
  if (delta === undefined) {
    return "후속 없음";
  }

  if (delta > 0) {
    return `다음 rating +${delta}`;
  }

  if (delta < 0) {
    return `다음 rating ${delta}`;
  }

  return "다음 rating 유지";
}

function getDeltaClass(delta?: number) {
  if (delta === undefined) {
    return "delta-badge delta-pending";
  }

  if (delta > 0) {
    return "delta-badge delta-up";
  }

  if (delta < 0) {
    return "delta-badge delta-down";
  }

  return "delta-badge delta-flat";
}

export function RecommendationReviewScreen({ preset }: { preset?: string }) {
  const { store } = useCoffee();
  const sourceStore = preset === "review" ? createReviewStore() : store;
  const review = buildRecommendationReview(sourceStore, 20);

  if (review.reviewedCount === 0) {
    return (
      <main className="page">
        <div className="empty-card">
          <p>추천 검토를 위한 추출 기록이 아직 없습니다.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <section className="section-card stack">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Recommendation Review</p>
            <h2>최신 로그 기준 추천 품질 검토</h2>
          </div>
          <div className="inline-actions">
            <Link href="/review?preset=review" className="primary-button">
              검토용 로그 15개 불러오기
            </Link>
            <Link href="/history" className="ghost-button">
              기록 보기
            </Link>
          </div>
        </div>

        <p className="helper-text">
          최근 {review.reviewedCount}개 로그를 기준으로 추천 결과와 다음 기록의 rating 변화를
          같이 봅니다. 로그가 10개 이상 쌓이면 패턴이 더 또렷해집니다.
        </p>
        <p className="status-note">
          검토용 로그 세트는 내부 QA용 preset입니다. 실제 localStorage를 덮지 않고, 이 화면에서만
          15개 누적 로그 기준으로 추천 품질을 비교해볼 수 있습니다.
        </p>

        <div className="meta-grid">
          <div className="metric">
            <span>검토 로그</span>
            <strong>
              {review.reviewedCount} / {review.totalLogCount}
            </strong>
          </div>
          <div className="metric">
            <span>후속 기록 있음</span>
            <strong>{review.followUpCount}건</strong>
          </div>
          <div className="metric">
            <span>rating 개선</span>
            <strong>{review.improvedCount}건</strong>
          </div>
          <div className="metric">
            <span>rating 하락</span>
            <strong>{review.worsenedCount}건</strong>
          </div>
          <div className="metric">
            <span>반복 추천</span>
            <strong>{review.repeatCount}건</strong>
          </div>
          <div className="metric">
            <span>되돌리기 추천</span>
            <strong>{review.reverseCount}건</strong>
          </div>
        </div>
      </section>

      <section className="section-card stack">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Focus Cases</p>
            <h2>체감 검토가 필요한 케이스</h2>
          </div>
        </div>

        <div className="review-grid">
          {review.focusSummaries.map((summary) => (
            <article className="card stack review-case-card" key={summary.key}>
              <div>
                <p className="eyebrow">Case</p>
                <h3>{summary.label}</h3>
              </div>

              <div className="chip-row">
                <span className="soft-pill">검토 {summary.count}건</span>
                <span className="soft-pill">후속 {summary.followUpCount}건</span>
                <span className="soft-pill">개선 {summary.improvedCount}건</span>
                <span className="soft-pill">하락 {summary.worsenedCount}건</span>
              </div>

              <div className="summary-row">
                <div className="summary-block">
                  <span className="mini-label">대표 추천</span>
                  <strong>{getTopActionLabel(summary.topActionType) ?? "아직 없음"}</strong>
                </div>
                <div className="summary-block">
                  <span className="mini-label">반복 / 되돌리기</span>
                  <strong>
                    {summary.repeatCount} / {summary.reverseCount}
                  </strong>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="section-card stack">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Latest Logs</p>
            <h2>추천과 다음 기록을 같이 보기</h2>
          </div>
        </div>

        <div className="history-list">
          {review.entries.map((entry) => (
            <article className="history-item" key={entry.brewLogId}>
              <div className="history-topline">
                <div className="stack">
                  <p className="eyebrow">{entry.beanName}</p>
                  <strong>{formatDateTime(entry.createdAt)}</strong>
                </div>
                <div className="action-row">
                  <span className="rating-badge">{formatRating(entry.rating)}</span>
                  <span className="action-badge">{ACTION_TYPE_LABELS[entry.actionType]}</span>
                  <span className={getDeltaClass(entry.ratingDelta)}>{getDeltaLabel(entry.ratingDelta)}</span>
                </div>
              </div>

              <div className="review-flags">
                <span className={`review-flag ${getPatternClass(entry.pattern)}`}>
                  {getPatternLabel(entry.pattern)}
                </span>
                <span className={`review-flag ${getFollowUpClass(entry.followUpStatus)}`}>
                  {getFollowUpLabel(entry.followUpStatus)}
                </span>
              </div>

              <div className="chip-row">
                {entry.issueTags.length > 0 ? (
                  entry.issueTags.map((issueTag) => (
                    <span className="chip" key={issueTag}>
                      {formatIssueTag(issueTag)}
                    </span>
                  ))
                ) : (
                  <span className="soft-pill">문제 태그 없음</span>
                )}
              </div>

              <div className="summary-row">
                <div className="summary-block">
                  <span className="mini-label">이번 레시피</span>
                  <strong>{formatRatio(entry.actualDoseG, entry.actualWaterG)}</strong>
                </div>
                <div className="summary-block">
                  <span className="mini-label">이번 시간</span>
                  <strong>{formatDuration(entry.actualTimeSec)}</strong>
                </div>
                <div className="summary-block">
                  <span className="mini-label">분쇄도 변화</span>
                  <strong>{formatGrindChange(entry.grindChange)}</strong>
                </div>
              </div>

              <div className="review-recommendation-block">
                <div className="summary-block">
                  <span className="mini-label">추천 액션</span>
                  <strong>{entry.actionLabel}</strong>
                </div>
                <p className="status-note">{entry.actionReason}</p>
              </div>

              {entry.nextLog ? (
                <div className="review-followup">
                  <div className="summary-row">
                    <div className="summary-block">
                      <span className="mini-label">다음 기록</span>
                      <strong>{formatDateTime(entry.nextLog.createdAt)}</strong>
                    </div>
                    <div className="summary-block">
                      <span className="mini-label">다음 rating</span>
                      <strong>{formatRating(entry.nextLog.rating)}</strong>
                    </div>
                    <div className="summary-block">
                      <span className="mini-label">다음 분쇄도</span>
                      <strong>{formatGrindChange(entry.nextLog.grindChange)}</strong>
                    </div>
                    <div className="summary-block">
                      <span className="mini-label">다음 물양</span>
                      <strong>{entry.nextLog.actualWaterG}g</strong>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="helper-text">
                  아직 다음 기록이 없어, 이 추천이 실제로 rating 변화를 만들었는지는 보류 상태입니다.
                </p>
              )}

              <div className="inline-actions">
                <Link href={`/recommendation/${entry.brewLogId}`} className="secondary-button">
                  추천 보기
                </Link>
                <Link
                  href={`/brew?beanId=${entry.beanId}&fromLogId=${entry.brewLogId}`}
                  className="ghost-button"
                >
                  이 기록으로 다시 내리기
                </Link>
                <Link href={`/beans/${entry.beanId}`} className="ghost-button">
                  원두 상세
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
