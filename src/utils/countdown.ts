export interface LaunchConfig {
  targetIso: string;
  testingWindowDays: number;
  releaseNote: string;
}

export interface RemainingTime {
  totalMs: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isLaunched: boolean;
}

const STORAGE_KEY = 'habibi_clock_launch_config_v1';

export function getDefaultLaunchConfig(): LaunchConfig {
  const defaultTarget = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000);
  defaultTarget.setMinutes(0, 0, 0);
  return {
    targetIso: defaultTarget.toISOString(),
    testingWindowDays: 14,
    releaseNote: 'Google Play Closed Testing',
  };
}

export function loadLaunchConfig(): LaunchConfig {
  if (typeof window === 'undefined') {
    return getDefaultLaunchConfig();
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const launchParam = params.get('launch');
    const windowParam = params.get('window');

    if (launchParam) {
      const parsed = new Date(launchParam);
      if (!Number.isNaN(parsed.getTime())) {
        return {
          targetIso: parsed.toISOString(),
          testingWindowDays: windowParam ? Math.min(90, Math.max(1, Number(windowParam) || 14)) : 14,
          releaseNote: 'Google Play Closed Testing',
        };
      }
    }

    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored) as Partial<LaunchConfig>;
      if (parsed.targetIso && !Number.isNaN(new Date(parsed.targetIso).getTime())) {
        return {
          targetIso: parsed.targetIso,
          testingWindowDays: Math.min(90, Math.max(1, Number(parsed.testingWindowDays) || 14)),
          releaseNote: parsed.releaseNote?.trim() || 'Google Play Closed Testing',
        };
      }
    }
  } catch {
    // Ignore storage/URL errors
  }

  const fallback = getDefaultLaunchConfig();
  saveLaunchConfig(fallback);
  return fallback;
}

export function saveLaunchConfig(config: LaunchConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
}

export function getRemainingTime(targetIso: string, nowMs: number): RemainingTime {
  const targetMs = new Date(targetIso).getTime();
  const diff = Math.max(0, targetMs - nowMs);

  if (diff <= 0 || Number.isNaN(targetMs)) {
    return {
      totalMs: 0,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isLaunched: true,
    };
  }

  // Compute exact calendar months first, then remaining days/hours/minutes/seconds
  const cursor = new Date(nowMs);
  let months = 0;
  while (months < 120) {
    const next = new Date(cursor.getTime());
    next.setMonth(next.getMonth() + 1);
    if (next.getTime() <= targetMs) {
      cursor.setTime(next.getTime());
      months += 1;
    } else {
      break;
    }
  }

  const remainderMs = Math.max(0, targetMs - cursor.getTime());
  const totalSeconds = Math.floor(remainderMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    totalMs: diff,
    months,
    days,
    hours,
    minutes,
    seconds,
    isLaunched: false,
  };
}

export function buildShareableCountdownUrl(config: LaunchConfig): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set('launch', config.targetIso);
  url.searchParams.set('window', String(config.testingWindowDays));
  return url.toString();
}

export function toLocalDateTimeInputValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatReleaseDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Coming Soon';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}
