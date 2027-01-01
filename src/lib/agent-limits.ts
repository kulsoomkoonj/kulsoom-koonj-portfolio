export const DEFAULT_MAX_INPUT_LENGTH = 500;
export const DEFAULT_DAILY_REQUEST_CAP = 80;
export const DEFAULT_DAILY_TOKEN_CAP = 50_000;
export const DEFAULT_TOKENS_PER_REQUEST = 800;

type DailyUsage = {
  day: string;
  requests: number;
  tokens: number;
};

const usage: DailyUsage = {
  day: utcDay(),
  requests: 0,
  tokens: 0,
};

function utcDay(now = new Date()) {
  return now.toISOString().slice(0, 10);
}

function readPositiveInt(raw: string | undefined, fallback: number) {
  const value = Number.parseInt(raw?.trim() ?? "", 10);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

export function getMaxInputLength() {
  return readPositiveInt(process.env.AGENT_MAX_INPUT_LENGTH, DEFAULT_MAX_INPUT_LENGTH);
}

export function getDailyRequestCap() {
  return readPositiveInt(process.env.AGENT_DAILY_REQUEST_CAP, DEFAULT_DAILY_REQUEST_CAP);
}

export function getDailyTokenCap() {
  return readPositiveInt(process.env.AGENT_DAILY_TOKEN_CAP, DEFAULT_DAILY_TOKEN_CAP);
}

export function clipInput(value: string, maxLength = getMaxInputLength()) {
  return value.trim().slice(0, maxLength);
}

export function isOverMaxInput(value: string, maxLength = getMaxInputLength()) {
  return value.trim().length > maxLength;
}

function rollDay(now = new Date()) {
  const day = utcDay(now);
  if (usage.day !== day) {
    usage.day = day;
    usage.requests = 0;
    usage.tokens = 0;
  }
}

export function getDailyUsage(now = new Date()) {
  rollDay(now);
  return { day: usage.day, requests: usage.requests, tokens: usage.tokens };
}

export function canUseModel(now = new Date()) {
  rollDay(now);
  return usage.requests < getDailyRequestCap() && usage.tokens < getDailyTokenCap();
}

export function reserveModelRequest(now = new Date()) {
  rollDay(now);
  if (!canUseModel(now)) return false;
  usage.requests += 1;
  return true;
}

export function recordModelTokens(tokens: number, now = new Date()) {
  rollDay(now);
  usage.tokens += Math.max(0, Math.floor(tokens));
}

export function estimateTokens(message: string, historyText: string[] = []) {
  const chars = message.length + historyText.reduce((sum, item) => sum + item.length, 0);
  return Math.max(DEFAULT_TOKENS_PER_REQUEST, Math.ceil(chars / 4) + 600);
}

export function resetDailyUsageForTests(now = new Date()) {
  usage.day = utcDay(now);
  usage.requests = 0;
  usage.tokens = 0;
}
