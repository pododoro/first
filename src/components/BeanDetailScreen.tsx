"use client";

import Link from "next/link";
import { BaseRecipeCard } from "@/components/BaseRecipeCard";
import { HistoryList } from "@/components/HistoryList";
import { RecommendationCard } from "@/components/RecommendationCard";
import { useCoffee } from "@/components/CoffeeProvider";
import { formatDateTime, formatRating } from "@/lib/format";
import {
  getActionForLog,
  getBaseRecipeForBean,
  getBeanById,
  getBestLogForBean,
  getLastActionForBean,
  getLogsForBean,
} from "@/lib/storage";

export function BeanDetailScreen({ beanId }: { beanId: string }) {
  const { store } = useCoffee();
  const bean = getBeanById(store, beanId);

  if (!bean) {
    return (
      <main className="page">
        <div className="empty-card">
          <p>선택한 원두를 찾을 수 없습니다.</p>
        </div>
      </main>
    );
  }

  const recipe = getBaseRecipeForBean(store, bean.id);
  const logs = getLogsForBean(store, bean.id);
  const latestLog = logs[0];
  const bestLog = getBestLogForBean(store, bean.id);
  const bestAction = bestLog ? getActionForLog(store, bestLog) : undefined;
  const lastAction = getLastActionForBean(store, bean.id);
  const historyItems = logs.map((brewLog) => ({
    brewLog,
    nextAction: getActionForLog(store, brewLog),
  }));
  const recentItems = historyItems.filter(({ brewLog }) => brewLog.id !== bestLog?.id);

  return (
    <main className="page">
      <section className="hero">
        <div className="hero-card">
          <p className="eyebrow">Bean Detail</p>
          <h1>{bean.name}</h1>
          <p>
            기준 레시피는 정답이 아니라 출발점입니다. 이번 원두에서 좋았던 조건을
            재현하고, 별로였던 잔은 다음 액션 하나로 보정합니다.
          </p>
          <div className="chip-row">
            {bean.flavorTags.map((tag) => (
              <span className="pill" key={tag}>
                {tag}
              </span>
            ))}
          </div>
          <div className="inline-actions">
            <Link href={`/brew?beanId=${bean.id}`} className="primary-button">
              기준 레시피로 기록 시작
            </Link>
            {bestLog ? (
              <Link
                href={`/brew?beanId=${bean.id}&fromLogId=${bestLog.id}`}
                className="secondary-button"
              >
                가장 좋았던 기록으로 다시 내리기
              </Link>
            ) : null}
          </div>
        </div>

        <aside className="hero-aside stack">
          <div className="meta-grid">
            <div className="metric">
              <span>로스팅 날짜</span>
              <strong>{bean.roastDate}</strong>
            </div>
            <div className="metric">
              <span>로스팅 메모</span>
              <strong>{bean.roastLevelNote || "미입력"}</strong>
            </div>
            <div className="metric">
              <span>누적 추출 수</span>
              <strong>{logs.length}회</strong>
            </div>
            <div className="metric">
              <span>가장 최근 기록</span>
              <strong>
                {latestLog
                  ? `${formatDateTime(latestLog.createdAt)} · ${formatRating(latestLog.rating)}`
                  : "아직 없음"}
              </strong>
            </div>
            <div className="metric">
              <span>최고 평점 기록</span>
              <strong>
                {bestLog
                  ? `${formatDateTime(bestLog.createdAt)} · ${formatRating(bestLog.rating)}`
                  : "아직 없음"}
              </strong>
            </div>
          </div>
          {bean.note ? <p className="status-note">{bean.note}</p> : null}
        </aside>
      </section>

      <div className="grid two">
        <BaseRecipeCard recipe={recipe} />
        {lastAction ? (
          <RecommendationCard action={lastAction} beanName={bean.name} />
        ) : (
          <div className="empty-card">
            <p>아직 추천이 없습니다. 첫 추출 기록을 남겨보세요.</p>
          </div>
        )}
      </div>

      <div className="grid two">
        <section className="section-card stack best-record-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Best Record</p>
              <h2>가장 만족도가 높았던 기록</h2>
              <p className="helper-text">다시 내리기 기준점으로 쓰는 기록입니다.</p>
            </div>
          </div>

          <HistoryList
            emptyMessage="아직 다시 내리기 기준점이 될 기록이 없습니다."
            items={bestLog ? [{ brewLog: bestLog, nextAction: bestAction }] : []}
          />
        </section>

        <section className="section-card stack recent-record-panel">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Recent Records</p>
              <h2>최근 기록</h2>
              <p className="helper-text">지금 이 원두가 어떤 방향으로 변하고 있는지 보는 기록입니다.</p>
            </div>
            <Link href={`/history?beanId=${bean.id}`} className="ghost-button">
              전체 기록 보기
            </Link>
          </div>

          <HistoryList
            emptyMessage={
              bestLog
                ? "현재는 최고 기록 외에 아직 비교할 최근 기록이 없습니다."
                : "아직 이 원두의 추출 기록이 없습니다."
            }
            items={recentItems.slice(0, 4)}
          />
        </section>
      </div>

      <section className="section-card stack">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Bean Pattern</p>
            <h2>기록을 읽는 기준</h2>
          </div>
        </div>
        <p className="status-note">
          최고 기록은 다시 내리기 기준점으로, 최근 기록은 현재 흐름을 읽는 용도로
          나눠서 봅니다. 추천은 언제나 다음 잔에서 바꿔볼 한 가지 액션만 제안합니다.
        </p>
      </section>
    </main>
  );
}
