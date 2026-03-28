export type GrindChange = "same" | "finer" | "coarser";

export type IssueTag =
  | "too_sour"
  | "too_bitter"
  | "weak"
  | "muddy"
  | "low_aroma"
  | "good";

export type NextActionType =
  | "grind_finer"
  | "grind_coarser"
  | "reduce_water"
  | "keep_recipe"
  | "favorite_recipe";

export interface Bean {
  id: string;
  name: string;
  roastDate: string;
  roastLevelNote?: string;
  flavorTags: string[];
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BaseRecipe {
  id: string;
  beanId: string;
  doseG: number;
  waterG: number;
  temperatureC?: number;
  grindNote?: string;
  targetTimeSec: number;
  createdAt: string;
  updatedAt: string;
}

export interface BrewLog {
  id: string;
  beanId: string;
  baseRecipeId?: string;
  actualDoseG: number;
  actualWaterG: number;
  actualTimeSec: number;
  grindChange: GrindChange;
  rating: number;
  issueTags: IssueTag[];
  memo?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NextAction {
  id: string;
  brewLogId: string;
  actionType: NextActionType;
  actionLabel: string;
  actionReason: string;
  createdAt: string;
}

export interface CoffeeStore {
  beans: Bean[];
  baseRecipes: BaseRecipe[];
  brewLogs: BrewLog[];
  nextActions: NextAction[];
}

export interface BeanFormInput {
  name: string;
  roastDate: string;
  roastLevelNote?: string;
  flavorTags: string[];
  note?: string;
  doseG: number;
  waterG: number;
  temperatureC?: number;
  grindNote?: string;
  targetTimeSec: number;
}

export interface BrewLogDraft {
  beanId: string;
  baseRecipeId?: string;
  actualDoseG: number;
  actualWaterG: number;
  actualTimeSec: number;
  grindChange: GrindChange;
  rating: number;
  issueTags: IssueTag[];
  memo?: string;
}

export const ISSUE_TAG_LABELS: Record<IssueTag, string> = {
  too_sour: "너무 셔요",
  too_bitter: "너무 써요",
  weak: "밍밍해요",
  muddy: "텁텁해요",
  low_aroma: "향이 약해요",
  good: "좋았어요",
};

export const ISSUE_TAG_OPTIONS = Object.keys(ISSUE_TAG_LABELS) as IssueTag[];

export const GRIND_CHANGE_LABELS: Record<GrindChange, string> = {
  same: "그대로",
  finer: "더 곱게",
  coarser: "더 굵게",
};

export const FLAVOR_TAG_OPTIONS = [
  "초콜릿",
  "견과",
  "카라멜",
  "꿀",
  "자스민",
  "복숭아",
  "홍차",
  "시트러스",
  "베리",
  "오렌지",
  "허브",
  "열대과일",
];

export const ACTION_TYPE_LABELS: Record<NextActionType, string> = {
  grind_finer: "분쇄도를 더 곱게",
  grind_coarser: "분쇄도를 더 굵게",
  reduce_water: "물양 줄이기",
  keep_recipe: "같은 레시피로 재확인",
  favorite_recipe: "기준점 후보 저장",
};

export const ACTION_CHECKPOINT_LABELS: Record<NextActionType, string> = {
  grind_finer:
    "추출 시간이 기준에 조금 더 가까워지고, 산미가 덜 날카롭게 들리는지 확인하세요.",
  grind_coarser:
    "추출 시간이 조금 짧아지고, 쓴맛이나 답답함이 줄어드는지 확인하세요.",
  reduce_water:
    "맛의 중심이 또렷해지고, 향이 더 선명하게 느껴지는지 확인하세요.",
  keep_recipe:
    "같은 레시피로 한 번 더 내렸을 때도 비슷한 만족도와 맛 흐름이 나오는지 확인하세요.",
  favorite_recipe:
    "다음에도 비슷한 만족도로 다시 나오는지 보면서, 기준점으로 굳혀도 될지 확인하세요.",
};
