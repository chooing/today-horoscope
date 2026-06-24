/**
 * 운세 fallback — API 키가 없거나 Claude 생성/검증이 실패했을 때 쓰는 하드코딩 문구.
 * 직업군별 톤 문장 풀을 12별자리에 결정적으로 배분해 항상 12건(전체 36건)을 보장한다.
 * 순수 모듈: SDK/캐시에 의존하지 않는다.
 */
import { ZODIAC_SIGNS } from './zodiac';
import type { JobGroup } from './jobs';
import type { HoroscopeEntry, HoroscopeSet } from './horoscope.schema';

interface FallbackBank {
  advice: readonly string[];
  keyword: readonly string[];
  luckyItem: readonly string[];
}

/** 직업군별 톤 문장 풀. advice는 각 2~3문장. */
const FALLBACK_BANK: Record<JobGroup, FallbackBank> = {
  planner: {
    advice: [
      '오늘은 우선순위를 다시 정리하기 좋은 날입니다. 가장 중요한 한 가지부터 끝내면 나머지가 가벼워집니다.',
      '이해관계자와의 짧은 정렬이 큰 오해를 막아줍니다. 먼저 묻고, 가정은 기록으로 남겨두세요.',
      '욕심내 일을 늘리기보다 범위를 좁히는 편이 유리합니다. 덜어낸 만큼 마감이 또렷해집니다.',
      '회의는 결정으로 끝맺어야 의미가 있습니다. 다음 행동과 담당자를 분명히 적어두세요.',
      '데이터로 한 번 더 확인하면 설득이 쉬워집니다. 감보다 근거가 오늘의 무기입니다.',
      '작은 합의를 차곡차곡 쌓아가는 하루입니다. 서두르지 말고 신뢰를 먼저 모으세요.',
    ],
    keyword: ['우선순위', '정렬', '범위', '결정', '근거', '합의'],
    luckyItem: ['검은 노트', '포스트잇', '따뜻한 차', '파란 펜', '작은 화이트보드', '손목시계'],
  },
  developer: {
    advice: [
      '오늘은 집중의 흐름을 지키기 좋은 날입니다. 알림을 끄고 한 번에 한 문제만 붙잡으세요.',
      '막힌 버그는 서두를수록 멀어집니다. 가설을 적고 하나씩 지워가면 길이 보입니다.',
      '코드리뷰에서 좋은 질문 하나가 큰 결함을 막아줍니다. 작게 나눠 올리면 리뷰가 빨라집니다.',
      '리팩터링은 작은 단위로 끊어가세요. 테스트가 초록불일 때마다 한 걸음씩 안전하게 나아갑니다.',
      '잠깐의 휴식이 더 빠른 디버깅을 부릅니다. 화면에서 눈을 떼면 답이 떠오를 수 있습니다.',
      '문서를 한 줄 남기는 습관이 미래의 나를 구합니다. 오늘 내린 결정의 이유를 적어두세요.',
    ],
    keyword: ['집중', '가설', '리뷰', '테스트', '여백', '기록'],
    luckyItem: ['블랙 커피', '기계식 키보드', '노이즈 캔슬링', '듀얼 모니터', '러버덕', '다크 테마'],
  },
  designer: {
    advice: [
      '오늘은 영감을 모으기 좋은 날입니다. 좋아 보이는 것들을 가볍게 수집해 두면 곧 쓸모가 생깁니다.',
      '피드백은 방어가 아니라 재료로 받아들이세요. 한 발 물러나 보면 더 나은 안이 보입니다.',
      '디테일 하나가 완성도를 가릅니다. 간격과 정렬을 한 번 더 다듬어 보세요.',
      '과감히 덜어낼수록 메시지가 또렷해집니다. 꼭 필요한 요소만 화면에 남기세요.',
      '색과 대비를 점검하기 좋은 날입니다. 작은 대비 조정이 가독성을 크게 끌어올립니다.',
      '사용자의 첫인상을 상상해 보세요. 처음 3초에 무엇이 보일지 기준으로 정리하면 길이 잡힙니다.',
    ],
    keyword: ['영감', '피드백', '디테일', '여백', '대비', '첫인상'],
    luckyItem: ['색연필', '무드보드', '아이패드', '필름 카메라', '컬러칩', '아날로그 노트'],
  },
};

/** 한 직업군의 12별자리 fallback 운세(정확히 12건)를 결정적으로 생성한다. */
export function getFallbackHoroscopes(job: JobGroup): HoroscopeSet {
  const bank = FALLBACK_BANK[job];
  return ZODIAC_SIGNS.map((sign, i): HoroscopeEntry => ({
    sign,
    job,
    advice: bank.advice[i % bank.advice.length],
    // 별자리마다 조합이 덜 겹치도록 오프셋을 달리한다.
    keyword: bank.keyword[(i + 2) % bank.keyword.length],
    luckyItem: bank.luckyItem[(i + 4) % bank.luckyItem.length],
  }));
}
