import { ACTION_CHECKPOINT_LABELS, type NextAction } from "@/lib/types";

export function RecommendationCard({
  action,
  beanName,
}: {
  action: NextAction;
  beanName?: string;
}) {
  return (
    <section className="recommendation-card">
      <div className="recommendation-hero">
        <p className="eyebrow">{beanName ? `${beanName} · Next Action` : "Next Action"}</p>
        <div className="recommendation-stack">
          <section className="recommendation-section recommendation-section-primary">
            <span className="mini-label">다음 액션</span>
            <h2>{action.actionLabel}</h2>
          </section>

          <section className="recommendation-section">
            <span className="mini-label">이유</span>
            <p className="recommendation-reason">{action.actionReason}</p>
          </section>

          <section className="recommendation-section">
            <span className="mini-label">다음 체크 포인트</span>
            <p className="recommendation-reason">
              {ACTION_CHECKPOINT_LABELS[action.actionType]}
            </p>
          </section>
        </div>
      </div>
      <p className="helper-text recommendation-footer">
        다음 잔에서는 이 추천 한 가지만 바꾸고, 나머지 조건은 최대한 그대로 비교해보세요.
      </p>
    </section>
  );
}
