"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { BrewLogForm } from "@/components/BrewLogForm";
import { useCoffee } from "@/components/CoffeeProvider";
import {
  formatDuration,
  formatIssueTag,
  formatRatio,
  formatRating,
} from "@/lib/format";
import {
  buildDraftFromBaseRecipe,
  buildDraftFromLog,
  getBaseRecipeForBean,
  getBeanById,
  getBrewLogById,
} from "@/lib/storage";

export function BrewScreen() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { store, createBrewLog, hydrated } = useCoffee();
  const beanId = searchParams.get("beanId");
  const fromLogId = searchParams.get("fromLogId");

  if (!beanId) {
    return (
      <main className="page">
        <div className="empty-card">
          <p>어떤 원두로 기록할지 먼저 선택해주세요.</p>
        </div>
      </main>
    );
  }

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

  const baseRecipe = getBaseRecipeForBean(store, bean.id);
  const requestedSourceLog = fromLogId ? getBrewLogById(store, fromLogId) : undefined;
  const sourceLog =
    requestedSourceLog && requestedSourceLog.beanId === bean.id ? requestedSourceLog : undefined;
  const initialDraft =
    sourceLog
      ? buildDraftFromLog(sourceLog)
      : buildDraftFromBaseRecipe(bean.id, baseRecipe);

  return (
    <main className="page">
      <section className="section-card stack">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Brew Log</p>
            <h2>
              {sourceLog
                ? "이전 기록을 복사해 오늘의 추출을 다시 시작합니다."
                : "기준 레시피에서 오늘의 결과를 기록합니다."}
            </h2>
          </div>
          <p className="status-note">{hydrated ? "로컬 저장 연결됨" : "저장소 초기화 중"}</p>
        </div>

        {sourceLog ? (
          <div className="card stack">
            <div>
              <p className="eyebrow">Replay Flow</p>
              <h3>이전 기록 값은 채워두고, 오늘의 결과만 다시 입력합니다.</h3>
            </div>

            <div className="summary-row">
              <div className="summary-block">
                <span className="mini-label">복사된 레시피</span>
                <strong>{formatRatio(sourceLog.actualDoseG, sourceLog.actualWaterG)}</strong>
              </div>
              <div className="summary-block">
                <span className="mini-label">복사된 시간</span>
                <strong>{formatDuration(sourceLog.actualTimeSec)}</strong>
              </div>
              <div className="summary-block">
                <span className="mini-label">이전 만족도</span>
                <strong>{formatRating(sourceLog.rating)}</strong>
              </div>
            </div>

            <div className="chip-row">
              {sourceLog.issueTags.length > 0 ? (
                sourceLog.issueTags.map((issueTag) => (
                  <span className="chip" key={issueTag}>
                    {formatIssueTag(issueTag)}
                  </span>
                ))
              ) : (
                <span className="soft-pill">이전 문제 태그 없음</span>
              )}
            </div>

            <p className="helper-text">
              만족도와 문제 태그는 새로 입력합니다. 이전 기록은 출발점일 뿐, 오늘 잔의
              결과를 다시 남겨주세요.
            </p>
          </div>
        ) : null}

        {!sourceLog && fromLogId ? (
          <p className="status-note">
            선택한 이전 기록을 찾지 못해 기준 레시피로 시작합니다.
          </p>
        ) : null}

        {!sourceLog && !fromLogId ? (
          <p className="status-note">
            기준 레시피 값을 먼저 채워두었습니다. 추출 후 실제 값만 짧게 수정해 저장하면
            됩니다.
          </p>
        ) : null}

        <BrewLogForm
          baseRecipe={baseRecipe}
          bean={bean}
          initialDraft={initialDraft}
          key={`${bean.id}-${sourceLog?.id ?? "base"}-${hydrated ? "ready" : "loading"}`}
          onSubmit={(draft) => {
            const result = createBrewLog(draft);
            router.push(`/recommendation/${result.brewLog.id}`);
          }}
        />
      </section>
    </main>
  );
}
