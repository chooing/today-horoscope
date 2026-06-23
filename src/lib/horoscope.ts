/**
 * 운세 데이터 계층 — Claude(claude-haiku-4-5)로 직업군별 12별자리 운세를 생성하고
 * Next Data Cache('use cache')로 날짜·직업군 단위로 캐싱한다.
 *
 * 설계:
 * - `generateHoroscopesForJob`는 순수 코어. 키 없음·생성 실패·검증 실패 시 절대 throw하지 않고
 *   `getFallbackHoroscopes(job)`로 떨어진다. (단위 테스트 대상)
 * - `getDailyHoroscope`는 그 코어를 감싸는 얇은 캐시 래퍼. 서버 공유 캐시라 같은 날·같은 직업군
 *   방문자 전원이 동일 콘텐츠를 본다(인당 요청 없음, DB 불필요).
 */
import Anthropic from '@anthropic-ai/sdk';
import { cacheLife } from 'next/cache';
import { ZODIAC_SIGNS, ZODIAC_LABELS, type ZodiacSign } from './zodiac';
import { JOB_LABELS, type JobGroup } from './jobs';
import { horoscopeSetSchema, type HoroscopeEntry, type HoroscopeSet } from './horoscope.schema';
import { getFallbackHoroscopes } from './fallback';

const MODEL = 'claude-haiku-4-5';
const MAX_TOKENS = 2048;

/** 직업군별 톤 가이드(System 프롬프트에 삽입). */
const JOB_TONE: Record<JobGroup, string> = {
  planner: '기획자에게는 우선순위 설정, 이해관계자 조율, 의사결정과 범위 관리 관점에서 조언한다.',
  developer: '개발자에게는 집중력, 디버깅, 코드리뷰, 안전한 리팩터링 관점에서 조언한다.',
  designer: '디자이너에게는 영감, 피드백 수용, 디테일과 완성도 관점에서 조언한다.',
};

function buildSystemPrompt(job: JobGroup): string {
  return [
    `너는 직장인을 위한 따뜻하고 가벼운 "오늘의 운세" 작가다. 대상 직업군: ${JOB_LABELS[job]}.`,
    JOB_TONE[job],
    '운세는 무해하고 긍정적이며, 단정적 예언이나 불안을 조장하는 표현은 피한다.',
    '건강/금전/의료/법률에 대한 확정적 조언은 하지 않는다.',
    'advice는 2~3개의 한국어 문장, keyword는 한 단어, luckyItem은 짧은 사물명으로 쓴다.',
  ].join(' ');
}

function buildUserPrompt(dateKey: string, job: JobGroup): string {
  const signList = ZODIAC_SIGNS.map((sign) => `${sign}(${ZODIAC_LABELS[sign]})`).join(', ');
  return [
    `${dateKey} 날짜의 ${JOB_LABELS[job]} 대상 운세를 12별자리 전체에 대해 작성한다.`,
    `별자리(영문 키): ${signList}.`,
    '아래 JSON 스키마를 따르는 배열만 출력한다. 설명·코드펜스 없이 JSON 배열만 출력한다.',
    `각 원소: {"sign": <영문 별자리 키>, "job": "${job}", "advice": <2~3문장>, "keyword": <한 단어>, "luckyItem": <사물명>}.`,
    '정확히 12개 원소, 별자리 중복 없이 모두 포함한다.',
  ].join(' ');
}

/** 모델 응답 텍스트에서 JSON 본문만 추출(코드펜스 허용). */
function extractJson(text: string): unknown {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  const body = (fenced ? fenced[1] : text).trim();
  return JSON.parse(body);
}

/** 12별자리를 정확히 한 번씩, 모두 해당 job으로 커버하는지 검증. 아니면 null. */
function normalizeSet(entries: HoroscopeEntry[], job: JobGroup): HoroscopeSet | null {
  const signs = new Set<ZodiacSign>();
  for (const entry of entries) {
    if (entry.job !== job) return null;
    signs.add(entry.sign);
  }
  if (signs.size !== ZODIAC_SIGNS.length) return null;
  return entries;
}

/**
 * 한 직업군의 12별자리 운세를 생성한다. 어떤 실패 경로에서도 throw하지 않고 fallback을 반환한다.
 * @param dateKey 'YYYY-MM-DD'
 */
export async function generateHoroscopesForJob(
  dateKey: string,
  job: JobGroup,
): Promise<HoroscopeSet> {
  // 키가 없으면 SDK를 건드리지 않고 즉시 fallback (예외 catch에 의존하지 않음).
  if (!process.env.ANTHROPIC_API_KEY) {
    return getFallbackHoroscopes(job);
  }

  try {
    const client = new Anthropic();
    const response = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: buildSystemPrompt(job),
      messages: [{ role: 'user', content: buildUserPrompt(dateKey, job) }],
    });

    const text = response.content
      .filter((block): block is Anthropic.TextBlock => block.type === 'text')
      .map((block) => block.text)
      .join('');

    const parsed = horoscopeSetSchema.safeParse(extractJson(text));
    if (!parsed.success) return getFallbackHoroscopes(job);

    return normalizeSet(parsed.data, job) ?? getFallbackHoroscopes(job);
  } catch {
    return getFallbackHoroscopes(job);
  }
}

/** Date(로컬)를 'YYYY-MM-DD' 캐시 키로 정규화. Date 객체를 캐시 키로 직접 쓰지 않기 위함. */
function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** 캐시 래퍼: (dateKey, job) 단위로 하루 캐싱. 모든 방문자가 동일 콘텐츠를 공유한다. */
async function cachedHoroscope(dateKey: string, job: JobGroup): Promise<HoroscopeSet> {
  'use cache';
  cacheLife('days'); // ≈ 1일 revalidate
  return generateHoroscopesForJob(dateKey, job);
}

/** 공개 API — 해당 직업군의 12별자리 운세(날짜별 캐시). */
export function getDailyHoroscope(date: Date, job: JobGroup): Promise<HoroscopeSet> {
  return cachedHoroscope(toDateKey(date), job);
}
