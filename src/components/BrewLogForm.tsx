"use client";

import { useState } from "react";
import { BaseRecipeCard } from "@/components/BaseRecipeCard";
import {
  formatDuration,
  formatDurationInput,
  parseDurationInput,
} from "@/lib/format";
import {
  GRIND_CHANGE_LABELS,
  ISSUE_TAG_LABELS,
  ISSUE_TAG_OPTIONS,
  type BaseRecipe,
  type Bean,
  type BrewLogDraft,
  type GrindChange,
  type IssueTag,
} from "@/lib/types";

const RATING_HELPERS: Record<number, string> = {
  1: "다시 손보고 싶어요",
  2: "아쉬움이 커요",
  3: "아직 기준점 찾는 중이에요",
  4: "다시 마셔도 괜찮아요",
  5: "이대로 다시 만들고 싶어요",
};

function toggleIssueTag(current: IssueTag[], value: IssueTag): IssueTag[] {
  if (current.includes(value)) {
    return current.filter((tag) => tag !== value);
  }

  if (value === "good") {
    return ["good"];
  }

  const next = current.filter((tag) => tag !== "good");

  if (next.length >= 2) {
    return current;
  }

  return [...next, value];
}

function removeIssueTag(current: IssueTag[], value: IssueTag): IssueTag[] {
  return current.filter((tag) => tag !== value);
}

function getTimeHelperText(
  actualTimeInput: string,
  targetTimeSec?: number,
) {
  const parsedTime = parseDurationInput(actualTimeInput);
  if (parsedTime === undefined) {
    return "예: 2:45 또는 165";
  }

  if (!targetTimeSec) {
    return `해석된 시간 ${formatDuration(parsedTime)}`;
  }

  const delta = parsedTime - targetTimeSec;
  if (Math.abs(delta) <= 5) {
    return `해석된 시간 ${formatDuration(parsedTime)} · 기준 시간과 거의 같습니다.`;
  }

  return `해석된 시간 ${formatDuration(parsedTime)} · 기준보다 ${Math.abs(delta)}초 ${delta < 0 ? "빠름" : "김"}`;
}

export function BrewLogForm({
  bean,
  baseRecipe,
  initialDraft,
  onSubmit,
}: {
  bean: Bean;
  baseRecipe?: BaseRecipe;
  initialDraft: BrewLogDraft;
  onSubmit: (draft: BrewLogDraft) => void;
}) {
  const [actualDoseG, setActualDoseG] = useState(String(initialDraft.actualDoseG));
  const [actualWaterG, setActualWaterG] = useState(String(initialDraft.actualWaterG));
  const [actualTimeInput, setActualTimeInput] = useState(
    formatDurationInput(initialDraft.actualTimeSec),
  );
  const [grindChange, setGrindChange] = useState<GrindChange>(initialDraft.grindChange);
  const [rating, setRating] = useState(initialDraft.rating);
  const [issueTags, setIssueTags] = useState<IssueTag[]>(initialDraft.issueTags);
  const [memo, setMemo] = useState(initialDraft.memo ?? "");
  const [error, setError] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const parsedDose = Number(actualDoseG);
    const parsedWater = Number(actualWaterG);
    const parsedTime = parseDurationInput(actualTimeInput);

    if (
      Number.isNaN(parsedDose) ||
      Number.isNaN(parsedWater) ||
      parsedTime === undefined ||
      parsedDose <= 0 ||
      parsedWater <= 0 ||
      parsedTime <= 0
    ) {
      setError("실제 추출 값을 다시 확인해주세요.");
      return;
    }

    if (issueTags.length > 2) {
      setError("문제 태그는 최대 2개까지 선택할 수 있습니다.");
      return;
    }

    onSubmit({
      beanId: bean.id,
      baseRecipeId: baseRecipe?.id,
      actualDoseG: parsedDose,
      actualWaterG: parsedWater,
      actualTimeSec: parsedTime,
      grindChange,
      rating,
      issueTags,
      memo,
    });
  };

  return (
    <div className="grid two">
      <BaseRecipeCard recipe={baseRecipe} title="이번 추출의 출발점" />

      <form className="form-card form-grid" onSubmit={handleSubmit}>
        <div>
          <p className="eyebrow">{bean.name}</p>
          <h2>추출 기록 입력</h2>
          <p className="helper-text">
            입력은 짧게, 추천은 한 번에 하나만. 이번 잔의 결과만 정확히 남기면 됩니다.
          </p>
        </div>

        <div className="form-grid two">
          <div className="field">
            <label htmlFor="actual-dose">실제 원두량 (g)</label>
            <input
              className="input"
              id="actual-dose"
              min="0"
              inputMode="decimal"
              step="0.1"
              type="number"
              value={actualDoseG}
              onChange={(event) => {
                setActualDoseG(event.target.value);
                setError("");
              }}
            />
          </div>
          <div className="field">
            <label htmlFor="actual-water">실제 물양 (g/ml)</label>
            <input
              className="input"
              id="actual-water"
              min="0"
              inputMode="decimal"
              step="0.1"
              type="number"
              value={actualWaterG}
              onChange={(event) => {
                setActualWaterG(event.target.value);
                setError("");
              }}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="actual-time">실제 시간 (분:초 또는 초)</label>
          <input
            className="input"
            enterKeyHint="next"
            id="actual-time"
            inputMode="text"
            placeholder="예: 2:45 또는 165"
            value={actualTimeInput}
            onBlur={() => {
              const parsedTime = parseDurationInput(actualTimeInput);
              if (parsedTime !== undefined) {
                setActualTimeInput(formatDurationInput(parsedTime));
              }
            }}
            onChange={(event) => {
              setActualTimeInput(event.target.value);
              setError("");
            }}
          />
          <p className="helper-text">{getTimeHelperText(actualTimeInput, baseRecipe?.targetTimeSec)}</p>
        </div>

        <div className="field">
          <span className="fieldset-legend">분쇄도 변화</span>
          <div className="segmented">
            {(Object.entries(GRIND_CHANGE_LABELS) as [GrindChange, string][]).map(
              ([value, label]) => (
                <button
                  className={grindChange === value ? "is-active" : ""}
                  key={value}
                  onClick={(event) => {
                    event.preventDefault();
                    setGrindChange(value);
                    setError("");
                  }}
                  type="button"
                >
                  {label}
                </button>
              ),
            )}
          </div>
        </div>

        <div className="field">
          <span className="fieldset-legend">만족도</span>
          <div className="rating-row">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                className={rating === value ? "is-active" : ""}
                key={value}
                onClick={(event) => {
                  event.preventDefault();
                  setRating(value);
                  setError("");
                }}
                type="button"
              >
                {value}
              </button>
            ))}
          </div>
          <p className="helper-text">{RATING_HELPERS[rating]}</p>
        </div>

        <div className="field">
          <span className="fieldset-legend">이번 잔에서 먼저 느껴진 점 (최대 2개)</span>
          <p className="helper-text">
            문제 태그는 최대 2개까지 고를 수 있고, <strong>좋았어요</strong>는 단독 선택으로
            정리됩니다.
          </p>
          <div className="issue-grid">
            {ISSUE_TAG_OPTIONS.map((issueTag) => {
              const isActive = issueTags.includes(issueTag);
              const isDisabled =
                !isActive &&
                ((issueTag === "good" && issueTags.length > 0) ||
                  (issueTag !== "good" &&
                    (issueTags.includes("good") || issueTags.length >= 2)));

              return (
                <button
                  className={`${isActive ? "is-active" : ""}${isDisabled ? " is-disabled" : ""}`}
                  disabled={isDisabled}
                  key={issueTag}
                  onClick={(event) => {
                    event.preventDefault();
                    setIssueTags((current) => toggleIssueTag(current, issueTag));
                    setError("");
                  }}
                  type="button"
                >
                  {ISSUE_TAG_LABELS[issueTag]}
                </button>
              );
            })}
          </div>
          {issueTags.length > 0 ? (
            <div className="selected-tags">
              <div className="chip-row">
                {issueTags.map((tag) => (
                  <button
                    className="chip chip-dismiss"
                    key={tag}
                    onClick={(event) => {
                      event.preventDefault();
                      setIssueTags((current) => removeIssueTag(current, tag));
                      setError("");
                    }}
                    type="button"
                  >
                    {ISSUE_TAG_LABELS[tag]}
                    <span aria-hidden="true" className="tag-dismiss">
                      ×
                    </span>
                  </button>
                ))}
              </div>
              <button
                className="text-button"
                onClick={(event) => {
                  event.preventDefault();
                  setIssueTags([]);
                  setError("");
                }}
                type="button"
              >
                선택 전체 지우기
              </button>
            </div>
          ) : null}
          <p className="helper-text">
            {issueTags.length === 0
              ? "문제가 뚜렷하지 않다면 비워둘 수 있습니다."
              : "선택된 태그는 아래 × 버튼으로 바로 뺄 수 있습니다."}
          </p>
        </div>

        <div className="field">
          <label htmlFor="memo">한 줄 메모</label>
          <textarea
            className="textarea"
            id="memo"
            value={memo}
            onChange={(event) => {
              setMemo(event.target.value);
              setError("");
            }}
            placeholder="예: 단맛은 좋았는데 끝맛이 조금 짧았음"
          />
        </div>

        {error ? (
          <p className="status-note" role="alert">
            {error}
          </p>
        ) : null}

        <div className="form-submit-bar">
          <button
            aria-label="기록을 저장하고 다음 추천을 확인하기"
            className="primary-button"
            type="submit"
          >
            기록 저장하고 추천 받기
          </button>
        </div>
      </form>
    </div>
  );
}
