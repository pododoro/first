import {
  GRIND_CHANGE_LABELS,
  ISSUE_TAG_LABELS,
  type GrindChange,
  type IssueTag,
} from "@/lib/types";

export function formatShortDate(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-");
    return `${year}.${month}.${day}`;
  }

  return new Intl.DateTimeFormat("ko-KR", {
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

export function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

export function formatDuration(totalSeconds: number) {
  const safe = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

export function formatDurationInput(totalSeconds: number) {
  return formatDuration(totalSeconds);
}

export function parseDurationInput(value: string) {
  const normalized = value.trim();
  if (!normalized) {
    return undefined;
  }

  if (/^\d+$/.test(normalized)) {
    const seconds = Number(normalized);
    return Number.isFinite(seconds) ? seconds : undefined;
  }

  if (/^\d{1,2}:\d{1,2}$/.test(normalized)) {
    const [minutesRaw, secondsRaw] = normalized.split(":");
    const minutes = Number(minutesRaw);
    const seconds = Number(secondsRaw);

    if (!Number.isFinite(minutes) || !Number.isFinite(seconds) || seconds >= 60) {
      return undefined;
    }

    return minutes * 60 + seconds;
  }

  return undefined;
}

export function formatRatio(doseG: number, waterG: number) {
  return `${doseG}g / ${waterG}g`;
}

export function formatIssueTag(tag: IssueTag) {
  return ISSUE_TAG_LABELS[tag];
}

export function formatGrindChange(value: GrindChange) {
  return GRIND_CHANGE_LABELS[value];
}

export function formatRating(value: number) {
  return `${value} / 5`;
}
