/**
 * 기후 점수 기준 변경(보통 +1 → 0) 전후 순위 비교용 덤프 스크립트.
 * 작물 5 × 지역 6 × 기후위험 조합 7 = 210개 시나리오의 전체 순위를 JSON으로 출력합니다.
 * 다른 문항은 모두 '상관없음'(중립)으로 둡니다.
 */
import { getFarmerRecommendation } from '../src/lib/farmerScoring';
import type { FarmerAnswers, RegionAnswer } from '../src/types/farmer';
import type { CropId } from '../src/types/crop';
import type { HazardKey } from '../src/types/variety';

const crops: CropId[] = ['potato', 'corn', 'cabbage', 'apple', 'peach'];
const regions: RegionAnswer[] = ['gangwon-yeongdong', 'gangwon-yeongseo', 'highland', 'central', 'south', 'other'];
const hz: HazardKey[] = ['heat', 'drought', 'wet'];
const combos: HazardKey[][] = [];
for (let m = 1; m < 8; m++) combos.push(hz.filter((_, i) => m & (1 << i)));

const out: unknown[] = [];
for (const cropId of crops)
  for (const region of regions)
    for (const climateRisks of combos) {
      const answers: FarmerAnswers = {
        cropId, region, climateRisks,
        harvestTiming: 'any', cropSeason: null, potatoHarvestTiming: null, harvestMonth: '9',
        tastes: [], usages: [], pestConcerns: [], winterMin: 'unknown', reduceWork: 'none',
      };
      const r = getFarmerRecommendation(answers);
      out.push({
        cropId, region, climateRisks,
        ranked: r.ranked.map((x) => ({
          name: x.variety.name,
          score: x.totalScore,
          // 고른 위험 중 품종 자료에 '약함(원점수 0)'이 직접 근거로 적힌 것
          weakDirect: climateRisks.filter((h) => x.variety.hazards[h].score === 0 && x.variety.hazards[h].evidenceType === 'direct'),
          weakAny: climateRisks.filter((h) => x.variety.hazards[h].score === 0 && x.variety.hazards[h].evidenceType !== 'common'),
        })),
      });
    }
console.log(JSON.stringify(out));
