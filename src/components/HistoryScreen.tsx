"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { HistoryList } from "@/components/HistoryList";
import { useCoffee } from "@/components/CoffeeProvider";
import { getActionForLog, getBeanById, getRecentLogs } from "@/lib/storage";

export function HistoryScreen() {
  const searchParams = useSearchParams();
  const { store } = useCoffee();
  const selectedBeanId = searchParams.get("beanId");
  const selectedBean = selectedBeanId ? getBeanById(store, selectedBeanId) : undefined;
  const logs = getRecentLogs(store).filter((brewLog) =>
    selectedBeanId ? brewLog.beanId === selectedBeanId : true,
  );

  const historyItems = logs.map((brewLog) => ({
    bean: getBeanById(store, brewLog.beanId),
    brewLog,
    nextAction: getActionForLog(store, brewLog),
  }));

  return (
    <main className="page">
      <section className="section-card stack">
        <div className="section-heading">
          <div>
            <p className="eyebrow">History</p>
            <h2>{selectedBean ? `${selectedBean.name} 기록 보기` : "모든 추출 기록"}</h2>
          </div>
          <Link href="/review" className="ghost-button">
            추천 검토
          </Link>
        </div>

        <p className="helper-text mobile-scroll-hint">
          원두 필터는 좌우로 넘기며 볼 수 있습니다.
        </p>

        <div className="chip-row scroll-row">
          <Link className={`chip${selectedBeanId ? "" : " is-active"}`} href="/history">
            전체
          </Link>
          {store.beans.map((bean) => (
            <Link
              className={`chip${selectedBeanId === bean.id ? " is-active" : ""}`}
              href={`/history?beanId=${bean.id}`}
              key={bean.id}
            >
              {bean.name}
            </Link>
          ))}
        </div>

        <HistoryList emptyMessage="아직 저장된 기록이 없습니다." items={historyItems} />
      </section>
    </main>
  );
}
