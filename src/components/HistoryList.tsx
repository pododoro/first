import Link from "next/link";
import {
  formatDateTime,
  formatDuration,
  formatGrindChange,
  formatIssueTag,
  formatRatio,
  formatRating,
} from "@/lib/format";
import { ACTION_TYPE_LABELS, type Bean, type BrewLog, type NextAction } from "@/lib/types";

interface HistoryItem {
  bean?: Bean;
  brewLog: BrewLog;
  nextAction?: NextAction;
}

export function HistoryList({
  items,
  emptyMessage,
}: {
  items: HistoryItem[];
  emptyMessage: string;
}) {
  if (items.length === 0) {
    return (
      <div className="empty-card">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="history-list">
      {items.map(({ bean, brewLog, nextAction }) => (
        <article className="history-item" key={brewLog.id}>
          <div className="history-topline">
            <div className="stack">
              {bean ? <p className="eyebrow">{bean.name}</p> : null}
              <strong>{formatDateTime(brewLog.createdAt)}</strong>
            </div>
            <div className="action-row">
              <span className="rating-badge">{formatRating(brewLog.rating)}</span>
              {nextAction ? (
                <span className="action-badge">{ACTION_TYPE_LABELS[nextAction.actionType]}</span>
              ) : null}
            </div>
          </div>

          <div className="summary-row">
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

          <div className="chip-row">
            {brewLog.issueTags.length > 0 ? (
              brewLog.issueTags.map((issueTag) => (
                <span className="chip" key={issueTag}>
                  {formatIssueTag(issueTag)}
                </span>
              ))
            ) : (
              <span className="soft-pill">문제 태그 없음</span>
            )}
          </div>

          {brewLog.memo ? <p className="status-note">{brewLog.memo}</p> : null}

          <div className="inline-actions">
            <Link
              href={`/brew?beanId=${brewLog.beanId}&fromLogId=${brewLog.id}`}
              className="secondary-button"
            >
              이 기록으로 다시 내리기
            </Link>
            <Link href={`/recommendation/${brewLog.id}`} className="ghost-button">
              추천 보기
            </Link>
            <Link href={`/beans/${brewLog.beanId}`} className="ghost-button">
              원두 상세
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
