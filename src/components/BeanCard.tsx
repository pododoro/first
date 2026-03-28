import Link from "next/link";
import {
  formatDateTime,
  formatRatio,
  formatRating,
  formatShortDate,
} from "@/lib/format";
import type { BaseRecipe, Bean, BrewLog, NextAction } from "@/lib/types";

export function BeanCard({
  bean,
  recipe,
  bestLog,
  lastAction,
}: {
  bean: Bean;
  recipe?: BaseRecipe;
  bestLog?: BrewLog;
  lastAction?: NextAction;
}) {
  return (
    <article className="bean-card">
      <div className="stack">
        <div className="history-topline">
          <div className="stack">
            <p className="eyebrow">Bean Card</p>
            <h3>{bean.name}</h3>
          </div>
          {bestLog ? <span className="rating-badge">{formatRating(bestLog.rating)}</span> : null}
        </div>
        <p className="status-note">
          로스팅 {formatShortDate(bean.roastDate)}
          {bean.roastLevelNote ? ` · ${bean.roastLevelNote}` : ""}
        </p>
        <div className="chip-row">
          {bean.flavorTags.map((tag) => (
            <span className="chip" key={tag}>
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="meta-grid">
        <div className="metric">
          <span>출발 레시피</span>
          <strong>{recipe ? formatRatio(recipe.doseG, recipe.waterG) : "미설정"}</strong>
        </div>
        <div className="metric">
          <span>최근 추천</span>
          <strong>{lastAction?.actionLabel ?? "아직 추천 없음"}</strong>
        </div>
        <div className="metric">
          <span>베스트 기록</span>
          <strong>{bestLog ? formatDateTime(bestLog.createdAt) : "아직 기록 없음"}</strong>
        </div>
        <div className="metric">
          <span>다음 액션</span>
          <strong>{lastAction?.actionReason ?? "첫 추출을 남겨보세요."}</strong>
        </div>
      </div>

      <div className="inline-actions">
        <Link href={`/beans/${bean.id}`} className="primary-button">
          상세 보기
        </Link>
        <Link href={`/brew?beanId=${bean.id}`} className="ghost-button">
          추출 기록 시작
        </Link>
      </div>
    </article>
  );
}
