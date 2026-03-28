import { createSeedStore } from "@/data/seed";
import { generateRecommendation, withRecommendationMeta } from "@/lib/recommendation";
import {
  type BaseRecipe,
  type Bean,
  type BeanFormInput,
  type BrewLog,
  type BrewLogDraft,
  type CoffeeStore,
  type NextAction,
} from "@/lib/types";

export const STORAGE_KEY = "coffee-advisor-mvp/store/v1";

export function createEmptyStore(): CoffeeStore {
  return {
    beans: [],
    baseRecipes: [],
    brewLogs: [],
    nextActions: [],
  };
}

function syncNextActions(store: CoffeeStore): CoffeeStore {
  const existingActionMap = new Map(
    store.nextActions.map((action) => [action.brewLogId, action]),
  );

  const nextActions = [...store.brewLogs]
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
    .map((brewLog) => {
      const baseRecipe = brewLog.baseRecipeId
        ? getBaseRecipeById(store, brewLog.baseRecipeId)
        : getBaseRecipeForBean(store, brewLog.beanId);
      const recommendation = generateRecommendation(brewLog, baseRecipe);
      const existing = existingActionMap.get(brewLog.id);

      return withRecommendationMeta(
        recommendation,
        brewLog.id,
        existing?.id ?? createId("action"),
        existing?.createdAt ?? brewLog.createdAt,
      );
    });

  return {
    ...store,
    nextActions,
  };
}

export function createId(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now().toString(36)}-${Math.random()
    .toString(36)
    .slice(2, 8)}`;
}

export function readStore(): CoffeeStore {
  if (typeof window === "undefined") {
    return createSeedStore();
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seed = createSeedStore();
    writeStore(seed);
    return seed;
  }

  try {
    const parsed = JSON.parse(raw) as CoffeeStore;
    if (
      Array.isArray(parsed.beans) &&
      Array.isArray(parsed.baseRecipes) &&
      Array.isArray(parsed.brewLogs) &&
      Array.isArray(parsed.nextActions)
    ) {
      return syncNextActions(parsed);
    }
  } catch {
    // fall through to seed data
  }

  const seed = createSeedStore();
  writeStore(seed);
  return seed;
}

export function writeStore(store: CoffeeStore) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export function clearStoredCoffeeData() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(STORAGE_KEY);
}

export function addBean(store: CoffeeStore, input: BeanFormInput) {
  const now = new Date().toISOString();
  const beanId = createId("bean");
  const recipeId = createId("recipe");

  const bean: Bean = {
    id: beanId,
    name: input.name.trim(),
    roastDate: input.roastDate,
    roastLevelNote: input.roastLevelNote?.trim() || undefined,
    flavorTags: input.flavorTags,
    note: input.note?.trim() || undefined,
    createdAt: now,
    updatedAt: now,
  };

  const baseRecipe: BaseRecipe = {
    id: recipeId,
    beanId,
    doseG: input.doseG,
    waterG: input.waterG,
    temperatureC: input.temperatureC,
    grindNote: input.grindNote?.trim() || undefined,
    targetTimeSec: input.targetTimeSec,
    createdAt: now,
    updatedAt: now,
  };

  return {
    bean,
    baseRecipe,
    store: {
      ...store,
      beans: [bean, ...store.beans],
      baseRecipes: [baseRecipe, ...store.baseRecipes],
    },
  };
}

export function addBrewLog(store: CoffeeStore, draft: BrewLogDraft) {
  const now = new Date().toISOString();
  const brewLog: BrewLog = {
    id: createId("brew"),
    beanId: draft.beanId,
    baseRecipeId: draft.baseRecipeId,
    actualDoseG: draft.actualDoseG,
    actualWaterG: draft.actualWaterG,
    actualTimeSec: draft.actualTimeSec,
    grindChange: draft.grindChange,
    rating: draft.rating,
    issueTags: draft.issueTags,
    memo: draft.memo?.trim() || undefined,
    createdAt: now,
    updatedAt: now,
  };

  const baseRecipe = draft.baseRecipeId
    ? getBaseRecipeById(store, draft.baseRecipeId)
    : getBaseRecipeForBean(store, draft.beanId);
  const recommendation = generateRecommendation(brewLog, baseRecipe);
  const nextAction = withRecommendationMeta(
    recommendation,
    brewLog.id,
    createId("action"),
    now,
  );

  return {
    brewLog,
    nextAction,
    store: {
      ...store,
      brewLogs: [brewLog, ...store.brewLogs],
      nextActions: [nextAction, ...store.nextActions],
    },
  };
}

export function getBeanById(store: CoffeeStore, beanId: string) {
  return store.beans.find((bean) => bean.id === beanId);
}

export function getBaseRecipeForBean(store: CoffeeStore, beanId: string) {
  return store.baseRecipes.find((recipe) => recipe.beanId === beanId);
}

export function getBaseRecipeById(store: CoffeeStore, recipeId: string) {
  return store.baseRecipes.find((recipe) => recipe.id === recipeId);
}

export function getBrewLogById(store: CoffeeStore, brewLogId: string) {
  return store.brewLogs.find((brewLog) => brewLog.id === brewLogId);
}

export function getNextActionForBrewLog(store: CoffeeStore, brewLogId: string) {
  return store.nextActions.find((nextAction) => nextAction.brewLogId === brewLogId);
}

export function getLogsForBean(store: CoffeeStore, beanId: string) {
  return [...store.brewLogs]
    .filter((brewLog) => brewLog.beanId === beanId)
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
}

export function getBestLogForBean(store: CoffeeStore, beanId: string) {
  return [...store.brewLogs]
    .filter((brewLog) => brewLog.beanId === beanId)
    .sort((left, right) => {
      if (right.rating !== left.rating) {
        return right.rating - left.rating;
      }

      return right.createdAt.localeCompare(left.createdAt);
    })[0];
}

export function getLastActionForBean(store: CoffeeStore, beanId: string) {
  const latestLog = getLogsForBean(store, beanId)[0];
  if (!latestLog) {
    return undefined;
  }

  return getNextActionForBrewLog(store, latestLog.id);
}

export function getRecentLogs(store: CoffeeStore) {
  return [...store.brewLogs].sort((left, right) =>
    right.createdAt.localeCompare(left.createdAt),
  );
}

export function buildDraftFromBaseRecipe(beanId: string, recipe?: BaseRecipe): BrewLogDraft {
  return {
    beanId,
    baseRecipeId: recipe?.id,
    actualDoseG: recipe?.doseG ?? 18,
    actualWaterG: recipe?.waterG ?? 280,
    actualTimeSec: recipe?.targetTimeSec ?? 180,
    grindChange: "same",
    rating: 3,
    issueTags: [],
    memo: "",
  };
}

export function buildDraftFromLog(log: BrewLog): BrewLogDraft {
  return {
    beanId: log.beanId,
    baseRecipeId: log.baseRecipeId,
    actualDoseG: log.actualDoseG,
    actualWaterG: log.actualWaterG,
    actualTimeSec: log.actualTimeSec,
    grindChange: log.grindChange,
    rating: 3,
    issueTags: [],
    memo: "",
  };
}

export function getBeanMap(store: CoffeeStore) {
  return Object.fromEntries(store.beans.map((bean) => [bean.id, bean]));
}

export function getRecipeMap(store: CoffeeStore) {
  return Object.fromEntries(store.baseRecipes.map((recipe) => [recipe.id, recipe]));
}

export function getActionMap(store: CoffeeStore) {
  return Object.fromEntries(store.nextActions.map((action) => [action.brewLogId, action]));
}

export function getFavoriteLogs(store: CoffeeStore) {
  return [...store.brewLogs]
    .filter((brewLog) => brewLog.rating >= 4)
    .sort((left, right) => {
      if (right.rating !== left.rating) {
        return right.rating - left.rating;
      }

      return right.createdAt.localeCompare(left.createdAt);
    });
}

export function getLatestBean(store: CoffeeStore) {
  const latestLog = getRecentLogs(store)[0];
  if (!latestLog) {
    return undefined;
  }

  return getBeanById(store, latestLog.beanId);
}

export function getActionForLog(store: CoffeeStore, brewLog: BrewLog): NextAction | undefined {
  return store.nextActions.find((action) => action.brewLogId === brewLog.id);
}
