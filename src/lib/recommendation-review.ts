import { ACTION_TYPE_LABELS, type CoffeeStore, type IssueTag, type NextActionType } from "@/lib/types";

export type RecommendationPattern = "first" | "repeat" | "reverse" | "shift";
export type FollowUpStatus = "no_follow_up" | "followed" | "not_followed" | "unclear";

export interface RecommendationReviewEntry {
  beanId: string;
  beanName: string;
  brewLogId: string;
  createdAt: string;
  rating: number;
  issueTags: IssueTag[];
  actionType: NextActionType;
  actionLabel: string;
  actionReason: string;
  actualDoseG: number;
  actualWaterG: number;
  actualTimeSec: number;
  grindChange: "same" | "finer" | "coarser";
  nextLog?: {
    id: string;
    rating: number;
    actualDoseG: number;
    actualWaterG: number;
    actualTimeSec: number;
    grindChange: "same" | "finer" | "coarser";
    createdAt: string;
  };
  ratingDelta?: number;
  followUpStatus: FollowUpStatus;
  pattern: RecommendationPattern;
  previousActionType?: NextActionType;
}

export interface RecommendationFocusSummary {
  key: "too_sour" | "too_bitter" | "weak" | "low_aroma" | "rating_3";
  label: string;
  count: number;
  followUpCount: number;
  improvedCount: number;
  flatCount: number;
  worsenedCount: number;
  repeatCount: number;
  reverseCount: number;
  topActionType?: NextActionType;
}

export interface RecommendationReviewSnapshot {
  totalLogCount: number;
  reviewedCount: number;
  followUpCount: number;
  improvedCount: number;
  flatCount: number;
  worsenedCount: number;
  repeatCount: number;
  reverseCount: number;
  entries: RecommendationReviewEntry[];
  focusSummaries: RecommendationFocusSummary[];
}

function isReverseAction(previous: NextActionType, current: NextActionType) {
  return (
    (previous === "grind_finer" && current === "grind_coarser") ||
    (previous === "grind_coarser" && current === "grind_finer")
  );
}

function getPattern(
  previousActionType: NextActionType | undefined,
  currentActionType: NextActionType,
): RecommendationPattern {
  if (!previousActionType) {
    return "first";
  }

  if (previousActionType === currentActionType) {
    return "repeat";
  }

  if (isReverseAction(previousActionType, currentActionType)) {
    return "reverse";
  }

  return "shift";
}

function isNearlySame(left: number, right: number, tolerance: number) {
  return Math.abs(left - right) <= tolerance;
}

function getFollowUpStatus(entry: {
  actionType: NextActionType;
  actualDoseG: number;
  actualWaterG: number;
  nextLog?: {
    actualDoseG: number;
    actualWaterG: number;
    grindChange: "same" | "finer" | "coarser";
  };
}): FollowUpStatus {
  const { actionType, actualDoseG, actualWaterG, nextLog } = entry;

  if (!nextLog) {
    return "no_follow_up";
  }

  if (actionType === "grind_finer") {
    if (nextLog.grindChange === "finer") {
      return "followed";
    }

    if (nextLog.grindChange === "coarser") {
      return "not_followed";
    }

    return "unclear";
  }

  if (actionType === "grind_coarser") {
    if (nextLog.grindChange === "coarser") {
      return "followed";
    }

    if (nextLog.grindChange === "finer") {
      return "not_followed";
    }

    return "unclear";
  }

  if (actionType === "reduce_water") {
    if (nextLog.actualWaterG < actualWaterG - 0.1) {
      return "followed";
    }

    if (nextLog.actualWaterG > actualWaterG + 0.1) {
      return "not_followed";
    }

    return "unclear";
  }

  const keptRecipe =
    isNearlySame(nextLog.actualDoseG, actualDoseG, 0.2) &&
    isNearlySame(nextLog.actualWaterG, actualWaterG, 2) &&
    nextLog.grindChange === "same";

  if (keptRecipe) {
    return "followed";
  }

  if (
    !isNearlySame(nextLog.actualDoseG, actualDoseG, 0.6) ||
    !isNearlySame(nextLog.actualWaterG, actualWaterG, 12) ||
    nextLog.grindChange !== "same"
  ) {
    return "not_followed";
  }

  return "unclear";
}

function buildFocusSummary(
  key: RecommendationFocusSummary["key"],
  label: string,
  entries: RecommendationReviewEntry[],
  matches: (entry: RecommendationReviewEntry) => boolean,
): RecommendationFocusSummary {
  const filtered = entries.filter(matches);
  const actionCounts = new Map<NextActionType, number>();

  filtered.forEach((entry) => {
    actionCounts.set(entry.actionType, (actionCounts.get(entry.actionType) ?? 0) + 1);
  });

  const topActionType = [...actionCounts.entries()].sort((left, right) => right[1] - left[1])[0]?.[0];

  return {
    key,
    label,
    count: filtered.length,
    followUpCount: filtered.filter((entry) => entry.ratingDelta !== undefined).length,
    improvedCount: filtered.filter((entry) => (entry.ratingDelta ?? 0) > 0).length,
    flatCount: filtered.filter((entry) => entry.ratingDelta === 0).length,
    worsenedCount: filtered.filter((entry) => (entry.ratingDelta ?? 0) < 0).length,
    repeatCount: filtered.filter((entry) => entry.pattern === "repeat").length,
    reverseCount: filtered.filter((entry) => entry.pattern === "reverse").length,
    topActionType,
  };
}

export function buildRecommendationReview(
  store: CoffeeStore,
  limit = 20,
): RecommendationReviewSnapshot {
  const beanMap = new Map(store.beans.map((bean) => [bean.id, bean]));
  const actionMap = new Map(store.nextActions.map((action) => [action.brewLogId, action]));
  const logsByBean = new Map(
    store.beans.map((bean) => [
      bean.id,
      store.brewLogs
        .filter((brewLog) => brewLog.beanId === bean.id)
        .sort((left, right) => left.createdAt.localeCompare(right.createdAt)),
    ]),
  );

  const entries = store.brewLogs
    .slice()
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
    .slice(0, limit)
    .flatMap((brewLog) => {
      const bean = beanMap.get(brewLog.beanId);
      const action = actionMap.get(brewLog.id);
      const beanLogs = logsByBean.get(brewLog.beanId) ?? [];
      const index = beanLogs.findIndex((candidate) => candidate.id === brewLog.id);
      const previousLog = index > 0 ? beanLogs[index - 1] : undefined;
      const nextLog = index >= 0 && index < beanLogs.length - 1 ? beanLogs[index + 1] : undefined;
      const previousActionType = previousLog ? actionMap.get(previousLog.id)?.actionType : undefined;

      if (!bean || !action) {
        return [];
      }

      const mappedNextLog = nextLog
        ? {
            id: nextLog.id,
            rating: nextLog.rating,
            actualDoseG: nextLog.actualDoseG,
            actualWaterG: nextLog.actualWaterG,
            actualTimeSec: nextLog.actualTimeSec,
            grindChange: nextLog.grindChange,
            createdAt: nextLog.createdAt,
          }
        : undefined;

      const ratingDelta = mappedNextLog ? mappedNextLog.rating - brewLog.rating : undefined;

      return [
        {
          beanId: brewLog.beanId,
          beanName: bean.name,
          brewLogId: brewLog.id,
          createdAt: brewLog.createdAt,
          rating: brewLog.rating,
          issueTags: brewLog.issueTags,
          actionType: action.actionType,
          actionLabel: action.actionLabel,
          actionReason: action.actionReason,
          actualDoseG: brewLog.actualDoseG,
          actualWaterG: brewLog.actualWaterG,
          actualTimeSec: brewLog.actualTimeSec,
          grindChange: brewLog.grindChange,
          nextLog: mappedNextLog,
          ratingDelta,
          followUpStatus: getFollowUpStatus({
            actionType: action.actionType,
            actualDoseG: brewLog.actualDoseG,
            actualWaterG: brewLog.actualWaterG,
            nextLog: mappedNextLog,
          }),
          pattern: getPattern(previousActionType, action.actionType),
          previousActionType,
        },
      ] satisfies RecommendationReviewEntry[];
    });

  return {
    totalLogCount: store.brewLogs.length,
    reviewedCount: entries.length,
    followUpCount: entries.filter((entry) => entry.ratingDelta !== undefined).length,
    improvedCount: entries.filter((entry) => (entry.ratingDelta ?? 0) > 0).length,
    flatCount: entries.filter((entry) => entry.ratingDelta === 0).length,
    worsenedCount: entries.filter((entry) => (entry.ratingDelta ?? 0) < 0).length,
    repeatCount: entries.filter((entry) => entry.pattern === "repeat").length,
    reverseCount: entries.filter((entry) => entry.pattern === "reverse").length,
    entries,
    focusSummaries: [
      buildFocusSummary("too_sour", "너무 셔요", entries, (entry) =>
        entry.issueTags.includes("too_sour"),
      ),
      buildFocusSummary("too_bitter", "너무 써요", entries, (entry) =>
        entry.issueTags.includes("too_bitter"),
      ),
      buildFocusSummary("weak", "밍밍해요", entries, (entry) => entry.issueTags.includes("weak")),
      buildFocusSummary("low_aroma", "향이 약해요", entries, (entry) =>
        entry.issueTags.includes("low_aroma"),
      ),
      buildFocusSummary("rating_3", "만족도 3점", entries, (entry) => entry.rating === 3),
    ],
  };
}

export function getTopActionLabel(actionType?: NextActionType) {
  return actionType ? ACTION_TYPE_LABELS[actionType] : undefined;
}
