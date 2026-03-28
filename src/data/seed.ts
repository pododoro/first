import { generateRecommendation, withRecommendationMeta } from "@/lib/recommendation";
import { type BaseRecipe, type Bean, type BrewLog, type CoffeeStore } from "@/lib/types";

const beans: Bean[] = [
  {
    id: "bean-ethiopia-sunrise",
    name: "에티오피아 선라이즈",
    roastDate: "2026-03-24",
    roastLevelNote: "라이트 로스트",
    flavorTags: ["자스민", "복숭아", "홍차"],
    note: "맑은 산미와 화사한 향을 목표로 잡은 원두",
    createdAt: "2026-03-24T09:00:00+09:00",
    updatedAt: "2026-03-24T09:00:00+09:00",
  },
  {
    id: "bean-colombia-honey",
    name: "콜롬비아 허니 리저브",
    roastDate: "2026-03-21",
    roastLevelNote: "미디엄 라이트",
    flavorTags: ["카라멜", "오렌지", "꿀"],
    note: "단맛 중심으로 안정적인 기준점을 만들기 좋은 원두",
    createdAt: "2026-03-21T08:40:00+09:00",
    updatedAt: "2026-03-21T08:40:00+09:00",
  },
  {
    id: "bean-guatemala-night",
    name: "과테말라 나이트 배럴",
    roastDate: "2026-03-18",
    roastLevelNote: "미디엄",
    flavorTags: ["초콜릿", "견과", "흑설탕"],
    note: "묵직한 단맛과 긴 여운을 노리는 저녁용 원두",
    createdAt: "2026-03-18T20:10:00+09:00",
    updatedAt: "2026-03-18T20:10:00+09:00",
  },
];

const baseRecipes: BaseRecipe[] = [
  {
    id: "recipe-ethiopia-sunrise",
    beanId: "bean-ethiopia-sunrise",
    doseG: 20,
    waterG: 300,
    temperatureC: 93,
    grindNote: "코만단테 24클릭",
    targetTimeSec: 165,
    createdAt: "2026-03-24T09:00:00+09:00",
    updatedAt: "2026-03-24T09:00:00+09:00",
  },
  {
    id: "recipe-colombia-honey",
    beanId: "bean-colombia-honey",
    doseG: 18,
    waterG: 280,
    temperatureC: 92,
    grindNote: "코만단테 22클릭",
    targetTimeSec: 175,
    createdAt: "2026-03-21T08:40:00+09:00",
    updatedAt: "2026-03-21T08:40:00+09:00",
  },
  {
    id: "recipe-guatemala-night",
    beanId: "bean-guatemala-night",
    doseG: 20,
    waterG: 310,
    temperatureC: 91,
    grindNote: "코만단테 25클릭",
    targetTimeSec: 185,
    createdAt: "2026-03-18T20:10:00+09:00",
    updatedAt: "2026-03-18T20:10:00+09:00",
  },
];

const brewLogs: BrewLog[] = [
  {
    id: "brew-ethiopia-1",
    beanId: "bean-ethiopia-sunrise",
    baseRecipeId: "recipe-ethiopia-sunrise",
    actualDoseG: 20,
    actualWaterG: 300,
    actualTimeSec: 146,
    grindChange: "same",
    rating: 2,
    issueTags: ["too_sour", "low_aroma"],
    memo: "향이 열리기 전에 끝나버린 느낌",
    createdAt: "2026-03-25T08:15:00+09:00",
    updatedAt: "2026-03-25T08:15:00+09:00",
  },
  {
    id: "brew-ethiopia-2",
    beanId: "bean-ethiopia-sunrise",
    baseRecipeId: "recipe-ethiopia-sunrise",
    actualDoseG: 20,
    actualWaterG: 300,
    actualTimeSec: 168,
    grindChange: "finer",
    rating: 5,
    issueTags: ["good"],
    memo: "꽃향과 복숭아가 또렷했고 가장 균형이 좋았음",
    createdAt: "2026-03-26T08:10:00+09:00",
    updatedAt: "2026-03-26T08:10:00+09:00",
  },
  {
    id: "brew-colombia-1",
    beanId: "bean-colombia-honey",
    baseRecipeId: "recipe-colombia-honey",
    actualDoseG: 18,
    actualWaterG: 290,
    actualTimeSec: 173,
    grindChange: "same",
    rating: 3,
    issueTags: ["weak"],
    memo: "단맛은 있지만 전체 인상이 얇았음",
    createdAt: "2026-03-26T10:05:00+09:00",
    updatedAt: "2026-03-26T10:05:00+09:00",
  },
  {
    id: "brew-guatemala-1",
    beanId: "bean-guatemala-night",
    baseRecipeId: "recipe-guatemala-night",
    actualDoseG: 20,
    actualWaterG: 310,
    actualTimeSec: 183,
    grindChange: "same",
    rating: 4,
    issueTags: ["good"],
    memo: "묵직하지만 탁하지 않고 저녁용으로 좋았음",
    createdAt: "2026-03-27T20:20:00+09:00",
    updatedAt: "2026-03-27T20:20:00+09:00",
  },
];

export const SEED_BEAN_IDS = beans.map((bean) => bean.id);
export const SEED_RECIPE_IDS = baseRecipes.map((recipe) => recipe.id);
export const SEED_BREW_LOG_IDS = brewLogs.map((brewLog) => brewLog.id);

export function createSeedStore(): CoffeeStore {
  const nextActions = brewLogs.map((brewLog, index) => {
    const baseRecipe = baseRecipes.find((recipe) => recipe.id === brewLog.baseRecipeId);
    const recommendation = generateRecommendation(brewLog, baseRecipe);

    return withRecommendationMeta(
      recommendation,
      brewLog.id,
      `action-seed-${index + 1}`,
      brewLog.createdAt,
    );
  });

  return {
    beans,
    baseRecipes,
    brewLogs,
    nextActions,
  };
}

export function isSeedOnlyStore(store: CoffeeStore) {
  if (store.beans.length === 0) {
    return false;
  }

  if (
    store.beans.length !== SEED_BEAN_IDS.length ||
    store.baseRecipes.length !== SEED_RECIPE_IDS.length ||
    store.brewLogs.length !== SEED_BREW_LOG_IDS.length
  ) {
    return false;
  }

  return (
    store.beans.every((bean) => SEED_BEAN_IDS.includes(bean.id)) &&
    store.baseRecipes.every((recipe) => SEED_RECIPE_IDS.includes(recipe.id)) &&
    store.brewLogs.every((brewLog) => SEED_BREW_LOG_IDS.includes(brewLog.id))
  );
}
