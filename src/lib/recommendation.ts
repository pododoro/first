import {
  type BaseRecipe,
  type BrewLog,
  type NextAction,
  type NextActionType,
} from "@/lib/types";

export interface RecommendationDraft {
  actionType: NextActionType;
  actionLabel: string;
  actionReason: string;
}

type TimeState = "short" | "near" | "long";

const ACTION_LABEL_TEMPLATES: Record<
  NextActionType,
  {
    default: string;
    repeated?: string;
    reverse?: string;
    focused?: string;
  }
> = {
  grind_finer: {
    default: "다음 잔에서는 분쇄도를 한 단계 더 곱게 해보세요.",
    repeated: "이번엔 분쇄도를 한 단계만 더 곱게 가보세요.",
    reverse: "이번엔 분쇄도를 다시 한 단계 곱게 돌려보세요.",
  },
  grind_coarser: {
    default: "다음 잔에서는 분쇄도를 한 단계 더 굵게 해보세요.",
    repeated: "이번엔 분쇄도를 한 단계만 더 굵게 가보세요.",
    reverse: "이번엔 분쇄도를 다시 한 단계 굵게 돌려보세요.",
  },
  reduce_water: {
    default: "다음 잔에서는 물양을 10~15g 줄여보세요.",
    focused: "이번엔 물양만 10~15g 줄여 농도를 확인해보세요.",
  },
  keep_recipe: {
    default: "다음 잔도 같은 레시피로 한 번 더 확인해보세요.",
  },
  favorite_recipe: {
    default: "이번 레시피는 기준점 후보로 저장해두세요.",
  },
};

function createRecommendation(
  actionType: NextActionType,
  actionLabel: string,
  actionReason: string,
): RecommendationDraft {
  return {
    actionType,
    actionLabel,
    actionReason,
  };
}

function getTimeState(timeDelta: number): TimeState {
  if (timeDelta <= -10) {
    return "short";
  }

  if (timeDelta >= 10) {
    return "long";
  }

  return "near";
}

function isFavoriteCandidate(brewLog: BrewLog, timeState: TimeState) {
  return brewLog.rating === 5 && brewLog.issueTags.includes("good") && timeState === "near";
}

function getRatingLead(rating: number) {
  if (rating <= 2) {
    return "만족도가 낮고";
  }

  if (rating === 3) {
    return "크게 실패한 잔은 아니지만";
  }

  return "만족도가 충분히 높아";
}

function getIssueBlend(brewLog: BrewLog) {
  const hasIssue = (tag: BrewLog["issueTags"][number]) => brewLog.issueTags.includes(tag);

  if (hasIssue("too_sour") && hasIssue("low_aroma")) {
    return "산미와 향이 함께 가볍게 남아";
  }

  if (hasIssue("too_bitter") && hasIssue("muddy")) {
    return "쓴맛과 답답함이 함께 남아";
  }

  if (hasIssue("weak") && hasIssue("low_aroma")) {
    return "맛이 퍼지고 향이 얇게 느껴져";
  }

  if (hasIssue("too_sour") && hasIssue("weak")) {
    return "산미는 앞서고 바디는 가볍게 남아";
  }

  if (hasIssue("too_bitter") && hasIssue("low_aroma")) {
    return "쓴맛은 남고 향은 닫혀";
  }

  if (hasIssue("weak") && hasIssue("muddy")) {
    return "맛은 퍼지고 질감은 답답하게 남아";
  }

  if (hasIssue("too_sour")) {
    return "산미가 먼저 남아";
  }

  if (hasIssue("too_bitter")) {
    return "쓴맛이 먼저 남아";
  }

  if (hasIssue("weak")) {
    return "맛 중심이 조금 퍼져";
  }

  if (hasIssue("muddy")) {
    return "질감이 답답하게 남아";
  }

  if (hasIssue("low_aroma")) {
    return "향이 조금 닫혀";
  }

  if (brewLog.issueTags.length > 1) {
    return "여러 신호가 한쪽으로 모여";
  }

  return undefined;
}

function getActionLabel(actionType: NextActionType, brewLog: BrewLog) {
  const template = ACTION_LABEL_TEMPLATES[actionType];

  switch (actionType) {
    case "grind_finer":
      if (brewLog.grindChange === "finer" && template.repeated) {
        return template.repeated;
      }

      if (brewLog.grindChange === "coarser" && template.reverse) {
        return template.reverse;
      }

      return template.default;

    case "grind_coarser":
      if (brewLog.grindChange === "coarser" && template.repeated) {
        return template.repeated;
      }

      if (brewLog.grindChange === "finer" && template.reverse) {
        return template.reverse;
      }

      return template.default;

    case "reduce_water":
      if (brewLog.grindChange !== "same" && template.focused) {
        return template.focused;
      }

      return template.default;

    default:
      return template.default;
  }
}

function buildFinerReason(brewLog: BrewLog, timeState: TimeState) {
  const ratingLead = getRatingLead(brewLog.rating);
  const issueBlend = getIssueBlend(brewLog);

  if (brewLog.grindChange === "finer") {
    if (timeState === "short") {
      return `${ratingLead} 이미 더 곱게 움직였는데도 추출 시간이 아직 기준보다 조금 빠릅니다. 한 단계 정도는 더 붙여볼 여지가 있습니다.`;
    }

    return `${ratingLead} 이미 더 곱게 움직였는데도 ${issueBlend ?? "표현이 아직 가볍게 남아"} 덜 풀린 쪽에 가깝습니다.`;
  }

  if (brewLog.grindChange === "coarser") {
    return `${ratingLead} 이번 잔에서 더 굵게 움직였더니 ${issueBlend ?? "표현이 더 가벼워져"} 다시 곱게 돌려 기준점에 붙이는 편이 맞습니다.`;
  }

  if (timeState === "short") {
    return `${ratingLead} ${issueBlend ?? "표현이 가볍게 남아"} 추출 시간이 기준보다 조금 빨라 덜 풀린 쪽에 가깝습니다.`;
  }

  return `${ratingLead} ${issueBlend ?? "산미가 먼저 남아"} 추출을 조금 더 붙여보는 편이 좋겠습니다.`;
}

function buildCoarserReason(brewLog: BrewLog, timeState: TimeState) {
  const ratingLead = getRatingLead(brewLog.rating);
  const issueBlend = getIssueBlend(brewLog);

  if (brewLog.grindChange === "coarser") {
    if (timeState === "long") {
      return `${ratingLead} 이미 더 굵게 움직였는데도 추출 시간이 아직 기준보다 조금 깁니다. 한 단계 정도는 더 풀어볼 여지가 있습니다.`;
    }

    return `${ratingLead} 이미 더 굵게 움직였는데도 ${issueBlend ?? "무게감이 아직 남아"} 과한 쪽이 완전히 풀리진 않았습니다.`;
  }

  if (brewLog.grindChange === "finer") {
    return `${ratingLead} 이번 잔에서 더 곱게 움직였더니 ${issueBlend ?? "무게감이 과해져"} 다시 굵게 돌려 균형을 보는 편이 맞습니다.`;
  }

  if (timeState === "long") {
    return `${ratingLead} ${issueBlend ?? "맛이 무겁게 남아"} 추출 시간이 기준보다 조금 길어 과한 쪽에 가깝습니다.`;
  }

  return `${ratingLead} ${issueBlend ?? "쓴맛이 먼저 남아"} 강도를 조금 풀어보는 편이 좋겠습니다.`;
}

function buildReduceWaterReason(brewLog: BrewLog, timeState: TimeState) {
  const ratingLead = getRatingLead(brewLog.rating);
  const issueBlend = getIssueBlend(brewLog);

  if (brewLog.grindChange !== "same") {
    return `${ratingLead} 분쇄도는 이미 움직였는데도 ${issueBlend ?? "맛이 조금 퍼져"} 이번엔 물양만 줄여 농도 쪽을 먼저 확인하는 편이 좋습니다.`;
  }

  if (timeState === "long") {
    return `${ratingLead} 추출 시간은 충분했는데도 ${issueBlend ?? "맛이 조금 퍼져"} 물양을 줄여 농도를 먼저 세워보는 편이 좋겠습니다.`;
  }

  if (timeState === "near") {
    return `${ratingLead} ${issueBlend ?? "맛 중심이 조금 퍼져"} 이번엔 물양만 살짝 줄여 차이를 좁게 확인해보는 편이 좋겠습니다.`;
  }

  return `${ratingLead} ${issueBlend ?? "표현이 얇게 남아"} 물양만 조금 줄여 맛의 중심을 먼저 세워보는 편이 좋겠습니다.`;
}

function buildKeepRecipeReason(brewLog: BrewLog, timeState: TimeState) {
  if (brewLog.issueTags.includes("good")) {
    if (timeState !== "near") {
      return "좋았던 잔이지만 추출 시간이 기준과 조금 달라, 바로 기준점으로 고정하기보다 같은 조건으로 한 번 더 내려 재현되는지 보는 편이 좋습니다.";
    }

    return "좋았던 잔이지만 아직 기준점으로 단정하기보다, 같은 조건으로 한 번 더 내려 비슷한 만족도로 나오는지 확인해보는 편이 좋습니다.";
  }

  if (brewLog.issueTags.length > 0) {
    return "전반적으로 좋고 치명적인 문제는 없어, 지금은 값을 더 흔들기보다 같은 조건으로 한 번 더 확인해보는 편이 좋습니다.";
  }

  return "만족도가 충분히 높아, 지금은 값을 더 흔들기보다 같은 레시피가 다시 비슷하게 나오는지 한 번 더 확인해보는 편이 좋습니다.";
}

function buildFavoriteReason() {
  return "만족도가 높고 추출 시간도 기준에 가까워, 우선 기준점 후보로 저장해두고 다음에도 비슷하게 나오는지 확인해볼 만합니다.";
}

export function generateRecommendation(
  brewLog: BrewLog,
  baseRecipe?: BaseRecipe,
): RecommendationDraft {
  const targetTimeSec = baseRecipe?.targetTimeSec ?? brewLog.actualTimeSec;
  const timeDelta = brewLog.actualTimeSec - targetTimeSec;
  const timeState = getTimeState(timeDelta);
  const hasIssue = (tag: BrewLog["issueTags"][number]) => brewLog.issueTags.includes(tag);

  if (isFavoriteCandidate(brewLog, timeState)) {
    return createRecommendation(
      "favorite_recipe",
      getActionLabel("favorite_recipe", brewLog),
      buildFavoriteReason(),
    );
  }

  if (brewLog.rating <= 3 && hasIssue("too_sour")) {
    return createRecommendation(
      "grind_finer",
      getActionLabel("grind_finer", brewLog),
      buildFinerReason(brewLog, timeState),
    );
  }

  if (brewLog.rating <= 3 && hasIssue("too_bitter")) {
    return createRecommendation(
      "grind_coarser",
      getActionLabel("grind_coarser", brewLog),
      buildCoarserReason(brewLog, timeState),
    );
  }

  if (brewLog.rating <= 3 && hasIssue("weak")) {
    return createRecommendation(
      "reduce_water",
      getActionLabel("reduce_water", brewLog),
      buildReduceWaterReason(brewLog, timeState),
    );
  }

  if (brewLog.rating <= 3 && hasIssue("muddy")) {
    return createRecommendation(
      "grind_coarser",
      getActionLabel("grind_coarser", brewLog),
      buildCoarserReason(brewLog, timeState),
    );
  }

  if (brewLog.rating <= 3 && hasIssue("low_aroma") && timeState === "short") {
    return createRecommendation(
      "grind_finer",
      getActionLabel("grind_finer", brewLog),
      buildFinerReason(brewLog, timeState),
    );
  }

  if (brewLog.rating <= 3 && hasIssue("low_aroma")) {
    return createRecommendation(
      "reduce_water",
      getActionLabel("reduce_water", brewLog),
      buildReduceWaterReason(brewLog, timeState),
    );
  }

  if (brewLog.rating >= 4) {
    return createRecommendation(
      "keep_recipe",
      getActionLabel("keep_recipe", brewLog),
      buildKeepRecipeReason(brewLog, timeState),
    );
  }

  if (timeState === "short") {
    return createRecommendation(
      "grind_finer",
      getActionLabel("grind_finer", brewLog),
      buildFinerReason(brewLog, timeState),
    );
  }

  if (timeState === "long") {
    return createRecommendation(
      "grind_coarser",
      getActionLabel("grind_coarser", brewLog),
      buildCoarserReason(brewLog, timeState),
    );
  }

  return createRecommendation(
    "reduce_water",
    getActionLabel("reduce_water", brewLog),
    buildReduceWaterReason(brewLog, timeState),
  );
}

export function withRecommendationMeta(
  draft: RecommendationDraft,
  brewLogId: string,
  id: string,
  createdAt: string,
): NextAction {
  return {
    id,
    brewLogId,
    actionType: draft.actionType,
    actionLabel: draft.actionLabel,
    actionReason: draft.actionReason,
    createdAt,
  };
}
