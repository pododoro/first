import { formatDuration, formatRatio } from "@/lib/format";
import type { BaseRecipe } from "@/lib/types";

export function BaseRecipeCard({
  recipe,
  title = "기준 레시피",
}: {
  recipe?: BaseRecipe;
  title?: string;
}) {
  if (!recipe) {
    return (
      <section className="card stack">
        <div>
          <p className="eyebrow">Base Recipe</p>
          <h2>{title}</h2>
        </div>
        <p className="status-note">아직 기준 레시피가 없습니다.</p>
      </section>
    );
  }

  return (
    <section className="card stack">
      <div>
        <p className="eyebrow">Base Recipe</p>
        <h2>{title}</h2>
      </div>
      <div className="meta-grid">
        <div className="metric">
          <span>원두 / 물</span>
          <strong>{formatRatio(recipe.doseG, recipe.waterG)}</strong>
        </div>
        <div className="metric">
          <span>목표 시간</span>
          <strong>{formatDuration(recipe.targetTimeSec)}</strong>
        </div>
        <div className="metric">
          <span>물 온도</span>
          <strong>{recipe.temperatureC ? `${recipe.temperatureC}°C` : "미입력"}</strong>
        </div>
        <div className="metric">
          <span>분쇄 메모</span>
          <strong>{recipe.grindNote || "메모 없음"}</strong>
        </div>
      </div>
    </section>
  );
}
