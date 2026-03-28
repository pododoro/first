"use client";

import { useState } from "react";
import { FLAVOR_TAG_OPTIONS, type BeanFormInput } from "@/lib/types";

function getTodayInputValue() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function NewBeanForm({
  onCreate,
  title = "새 원두 카드 만들기",
  description = "원두 이름과 기준 레시피만 정하면 첫 추출 기록을 바로 시작할 수 있습니다.",
}: {
  onCreate: (input: BeanFormInput) => void;
  title?: string;
  description?: string;
}) {
  const today = getTodayInputValue();
  const [name, setName] = useState("");
  const [roastDate, setRoastDate] = useState(today);
  const [roastLevelNote, setRoastLevelNote] = useState("");
  const [flavorTags, setFlavorTags] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [doseG, setDoseG] = useState("18");
  const [waterG, setWaterG] = useState("280");
  const [temperatureC, setTemperatureC] = useState("92");
  const [targetTimeSec, setTargetTimeSec] = useState("180");
  const [grindNote, setGrindNote] = useState("");
  const [error, setError] = useState("");

  const toggleFlavorTag = (tag: string) => {
    if (flavorTags.includes(tag)) {
      setFlavorTags((current) => current.filter((value) => value !== tag));
      return;
    }

    if (flavorTags.length >= 3) {
      return;
    }

    setFlavorTags((current) => [...current, tag]);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      setError("원두 이름을 입력해주세요.");
      return;
    }

    if (flavorTags.length < 2 || flavorTags.length > 3) {
      setError("맛 태그는 2~3개 선택해주세요.");
      return;
    }

    const parsedDose = Number(doseG);
    const parsedWater = Number(waterG);
    const parsedTemp = Number(temperatureC);
    const parsedTarget = Number(targetTimeSec);

    if (
      Number.isNaN(parsedDose) ||
      Number.isNaN(parsedWater) ||
      Number.isNaN(parsedTarget) ||
      parsedDose <= 0 ||
      parsedWater <= 0 ||
      parsedTarget <= 0
    ) {
      setError("기준 레시피 수치를 다시 확인해주세요.");
      return;
    }

    onCreate({
      name,
      roastDate,
      roastLevelNote,
      flavorTags,
      note,
      doseG: parsedDose,
      waterG: parsedWater,
      temperatureC: Number.isNaN(parsedTemp) ? undefined : parsedTemp,
      targetTimeSec: parsedTarget,
      grindNote,
    });

    setName("");
    setRoastDate(today);
    setRoastLevelNote("");
    setFlavorTags([]);
    setNote("");
    setDoseG("18");
    setWaterG("280");
    setTemperatureC("92");
    setTargetTimeSec("180");
    setGrindNote("");
    setError("");
  };

  return (
    <form className="form-card form-grid" onSubmit={handleSubmit}>
      <div>
        <p className="eyebrow">New Bean</p>
        <h2>{title}</h2>
        <p className="helper-text">{description}</p>
      </div>

      <div className="form-grid two">
        <div className="field">
          <label htmlFor="bean-name">원두 이름</label>
          <input
            autoFocus
            className="input"
            id="bean-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="예: 에티오피아 워시드"
          />
        </div>

        <div className="field">
          <label htmlFor="roast-date">로스팅 날짜</label>
          <input
            className="input"
            id="roast-date"
            type="date"
            value={roastDate}
            onChange={(event) => setRoastDate(event.target.value)}
          />
        </div>
      </div>

      <div className="form-grid two">
        <div className="field">
          <label htmlFor="roast-level-note">로스팅 메모</label>
          <input
            className="input"
            id="roast-level-note"
            value={roastLevelNote}
            onChange={(event) => setRoastLevelNote(event.target.value)}
            placeholder="예: 미디엄 라이트"
          />
        </div>

        <div className="field">
          <label htmlFor="grind-note">분쇄도 메모</label>
          <input
            className="input"
            id="grind-note"
            value={grindNote}
            onChange={(event) => setGrindNote(event.target.value)}
            placeholder="예: 코만단테 24클릭"
          />
        </div>
      </div>

      <div className="field">
        <span className="fieldset-legend">의도한 맛 태그 (2~3개)</span>
        <p className="helper-text">처음엔 직관적으로 떠오르는 인상 2~3개만 고르면 충분합니다.</p>
        <div className="tag-grid">
          {FLAVOR_TAG_OPTIONS.map((tag) => {
            const isActive = flavorTags.includes(tag);
            const isDisabled = !isActive && flavorTags.length >= 3;

            return (
              <button
                className={`chip${isActive ? " is-active" : ""}${isDisabled ? " is-disabled" : ""}`}
                disabled={isDisabled}
                key={tag}
                onClick={(event) => {
                  event.preventDefault();
                  toggleFlavorTag(tag);
                }}
                type="button"
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      <div className="form-grid two">
        <div className="field">
          <label htmlFor="dose-g">기준 원두량 (g)</label>
          <input
            className="input"
            id="dose-g"
            inputMode="decimal"
            min="0"
            step="0.1"
            type="number"
            value={doseG}
            onChange={(event) => setDoseG(event.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="water-g">기준 물양 (g/ml)</label>
          <input
            className="input"
            id="water-g"
            inputMode="decimal"
            min="0"
            step="0.1"
            type="number"
            value={waterG}
            onChange={(event) => setWaterG(event.target.value)}
          />
        </div>
      </div>

      <div className="form-grid two">
        <div className="field">
          <label htmlFor="temperature-c">물 온도 (선택)</label>
          <input
            className="input"
            id="temperature-c"
            inputMode="decimal"
            min="0"
            step="0.1"
            type="number"
            value={temperatureC}
            onChange={(event) => setTemperatureC(event.target.value)}
            placeholder="예: 92"
          />
        </div>

        <div className="field">
          <label htmlFor="target-time">목표 시간 (초)</label>
          <input
            className="input"
            id="target-time"
            inputMode="numeric"
            min="0"
            type="number"
            value={targetTimeSec}
            onChange={(event) => setTargetTimeSec(event.target.value)}
          />
          <p className="helper-text">예: 180초는 약 3분입니다.</p>
        </div>
      </div>

      <div className="field">
        <label htmlFor="bean-note">원두 메모</label>
        <textarea
          className="textarea"
          id="bean-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder="원두를 처음 마셨을 때 기대한 맛이나 추출 의도를 남겨보세요."
        />
      </div>

      {error ? (
        <p className="status-note" role="alert">
          {error}
        </p>
      ) : null}

      <div className="form-submit-bar">
        <button aria-label="원두 카드 저장" className="primary-button" type="submit">
          원두 카드 저장
        </button>
      </div>
    </form>
  );
}
