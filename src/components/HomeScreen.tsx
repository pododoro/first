"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { BeanCard } from "@/components/BeanCard";
import { NewBeanForm } from "@/components/NewBeanForm";
import { useCoffee } from "@/components/CoffeeProvider";
import { isSeedOnlyStore } from "@/data/seed";
import {
  getBaseRecipeForBean,
  getBestLogForBean,
  getFavoriteLogs,
  getLastActionForBean,
  getLatestBean,
} from "@/lib/storage";

export function HomeScreen() {
  const {
    store,
    hydrated,
    createBean,
    resetToEmptyData,
    resetToSeedData,
  } = useCoffee();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const firstBeanFormRef = useRef<HTMLDivElement | null>(null);

  const latestBean = getLatestBean(store);
  const favoriteLogs = getFavoriteLogs(store);
  const isEmptyStore = store.beans.length === 0;
  const isSeedStarter = isSeedOnlyStore(store);
  const showBeanForm = isFormOpen || isEmptyStore;

  const handleStartWithMyData = () => {
    resetToEmptyData();
    setIsFormOpen(true);
  };

  const handleRestoreSamples = () => {
    resetToSeedData();
    setIsFormOpen(false);
  };

  const handleClearAllData = () => {
    const approved = window.confirm(
      "현재 원두와 추출 기록을 모두 비우고 첫 화면부터 다시 시작할까요?",
    );

    if (!approved) {
      return;
    }

    resetToEmptyData();
    setIsFormOpen(true);
  };

  useEffect(() => {
    if (!isEmptyStore || !showBeanForm) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      firstBeanFormRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isEmptyStore, showBeanForm]);

  return (
    <main className="page">
      <section className="hero">
        <div className="hero-card">
          <p className="eyebrow">Coffee Advisor MVP</p>
          <h1>좋았던 레시피는 다시 쓰고, 실패한 레시피는 다음 잔에서 바로 개선하세요.</h1>
          <p>
            기준 레시피를 저장하고, 추출 기록을 남기고, 다음 액션 하나만 추천받는
            실행형 커피 어드바이저입니다.
          </p>
          <div className="pill-row">
            <span className="pill">원두 카드 {store.beans.length}개</span>
            <span className="pill">추출 기록 {store.brewLogs.length}개</span>
            <span className="pill">좋았던 레시피 {favoriteLogs.length}개</span>
          </div>
        </div>

        <aside className="hero-aside stack">
          <div className="stack">
            <p className="eyebrow">Quick Start</p>
            <h2>
              {isEmptyStore
                ? "첫 원두 카드 하나면 바로 시작할 수 있습니다."
                : isSeedStarter
                  ? "샘플을 둘러본 뒤, 내 기록으로 바꿔 시작할 수 있습니다."
                  : "첫 흐름은 아주 짧습니다."}
            </h2>
            <p className="status-note">
              1. 원두 카드 저장
              <br />
              2. 기준 레시피로 추출
              <br />
              3. 기록 저장
              <br />
              4. 다음 액션 1개 확인
            </p>
          </div>

          <div className="meta-grid">
            <div className="metric">
              <span>{isSeedStarter ? "현재 데이터" : "최근 추출 원두"}</span>
              <strong>
                {isSeedStarter
                  ? "샘플 기록으로 둘러보는 중"
                  : latestBean?.name ?? "아직 추출 기록 없음"}
              </strong>
            </div>
            <div className="metric">
              <span>로컬 저장 상태</span>
              <strong>{hydrated ? "저장 준비 완료" : "초기화 중"}</strong>
            </div>
          </div>

          <div className="inline-actions">
            {isSeedStarter ? (
              <button className="primary-button" onClick={handleStartWithMyData} type="button">
                내 원두로 시작
              </button>
            ) : isEmptyStore ? (
              <button className="primary-button" onClick={() => setIsFormOpen(true)} type="button">
                첫 원두 입력
              </button>
            ) : (
              <button
                className="primary-button"
                onClick={() => setIsFormOpen((current) => !current)}
                type="button"
              >
                {showBeanForm ? "폼 닫기" : "새 원두 추가"}
              </button>
            )}
            <Link href="/history" className="ghost-button">
              기록 모아보기
            </Link>
          </div>

          {isSeedStarter ? (
            <p className="helper-text">
              현재 보이는 기록은 사용법을 보여주는 샘플입니다. 실제로 쓰기 시작할 때는
              내 원두로 시작을 눌러 비운 상태에서 시작하세요.
            </p>
          ) : null}
        </aside>
      </section>

      {isSeedStarter ? (
        <section className="section-card stack">
          <div>
            <p className="eyebrow">Starter Mode</p>
            <h2>샘플을 둘러봤다면 이제 실제 데이터로 시작하세요</h2>
          </div>
          <p className="status-note">
            샘플은 추천 흐름을 빠르게 이해하기 위한 예시입니다. 실제 사용을 시작하면,
            비어 있는 상태에서 내 원두 카드와 기준 레시피를 먼저 저장하는 편이 좋습니다.
          </p>
          <div className="inline-actions">
            <button className="primary-button" onClick={handleStartWithMyData} type="button">
              샘플 비우고 첫 원두 입력
            </button>
          </div>
        </section>
      ) : null}

      {isEmptyStore ? (
        <section className="section-card stack">
          <div>
            <p className="eyebrow">First Bean</p>
            <h2>첫 원두 카드만 만들면 바로 기록을 시작할 수 있습니다.</h2>
          </div>
          <p className="status-note">
            이름, 맛 태그, 기준 레시피만 정하면 충분합니다. 완벽하게 쓰기보다 일단 한 잔을
            남기는 것이 더 중요합니다.
          </p>
          <div className="inline-actions">
            <span className="soft-pill">첫 원두 입력 중</span>
            <button className="ghost-button" onClick={handleRestoreSamples} type="button">
              샘플 둘러보기
            </button>
          </div>
        </section>
      ) : null}

      {showBeanForm ? (
        <div ref={firstBeanFormRef}>
          <NewBeanForm
            description={
              isEmptyStore
                ? "이 폼을 채우면 바로 첫 추출 기록으로 넘어갈 준비가 됩니다."
                : "새 원두 카드와 기준 레시피를 저장해 다음 추출의 출발점을 만드세요."
            }
            onCreate={(input) => {
              createBean(input);
              setIsFormOpen(false);
            }}
            title={isEmptyStore ? "첫 원두 카드 만들기" : "새 원두 카드 만들기"}
          />
        </div>
      ) : null}

      {!isEmptyStore && !isSeedStarter ? (
        <section className="section-card stack">
          <div>
            <p className="eyebrow">Data Control</p>
            <h2>로컬 데이터 정리</h2>
          </div>
          <p className="status-note">
            이 앱은 현재 브라우저의 localStorage에만 저장됩니다. 필요하면 비운 상태로
            다시 시작하거나, 샘플 데이터로 돌아가 흐름을 다시 볼 수 있습니다.
          </p>
          <div className="inline-actions">
            <button className="ghost-button" onClick={handleClearAllData} type="button">
              로컬 데이터 비우기
            </button>
            <button className="ghost-button" onClick={handleRestoreSamples} type="button">
              샘플 다시 불러오기
            </button>
          </div>
        </section>
      ) : null}

      {store.beans.length > 0 ? (
        <section className="section-card stack">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Bean List</p>
              <h2>원두별 기준점부터 시작하세요</h2>
            </div>
          </div>

          <div className="bean-grid">
            {store.beans.map((bean) => (
              <BeanCard
                bean={bean}
                bestLog={getBestLogForBean(store, bean.id)}
                key={bean.id}
                lastAction={getLastActionForBean(store, bean.id)}
                recipe={getBaseRecipeForBean(store, bean.id)}
              />
            ))}
          </div>
        </section>
      ) : null}
    </main>
  );
}
