import { describe, expect, it } from 'vitest';
import { DEFAULT_DOSAPHONE_SETTINGS, computeHuoLingBranches } from '../data/nampaData';
import { ChartInput, computeZiWeiChart, getSanFangSiZheng } from './ziweiEngine';

const BASE_INPUT: ChartInput = {
  calendarType: 'solar',
  year: 1990,
  month: 5,
  day: 15,
  hour: 12,
  minute: 0,
  isLeapMonth: false,
  gender: 'male',
  targetYear: 2026,
  targetMonth: 12,
  targetDay: 15,
};

describe('ziweiEngine', () => {
  it('computes Saju 4 pillars, lunar date, and 12 palaces accurately', () => {
    const chart = computeZiWeiChart(BASE_INPUT, DEFAULT_DOSAPHONE_SETTINGS);
    expect(chart.solarDateStr).toBe('1990-05-15');
    expect(chart.lunarDateStr).toBe('1990-4-21');
    expect(chart.saju.map((p) => p.ganZhi)).toEqual(['壬午', '庚辰', '辛巳', '庚午']);
    expect(chart.fiveElementsClass).toBe('토오국');
    expect(chart.yinYangGender).toBe('양남');
    expect(chart.palaces).toHaveLength(12);
    expect(chart.dailyInfo.stem).toBeTruthy();
    expect(chart.dailyInfo.branch).toBeTruthy();
  });

  it('populates borrowedMajorStars for empty palaces and computes sanFangScore', () => {
    const chart = computeZiWeiChart(BASE_INPUT, DEFAULT_DOSAPHONE_SETTINGS);
    const emptyPalace = chart.palaces.find((p) => p.stars.every((s) => s.type !== 'major'));
    expect(emptyPalace).toBeDefined();
    if (emptyPalace) {
      const sf = getSanFangSiZheng(emptyPalace.index);
      const expectedSanFang =
        chart.palaces[sf.self].monthlyScore +
        chart.palaces[sf.opposite].monthlyScore +
        chart.palaces[sf.trines[0]].monthlyScore +
        chart.palaces[sf.trines[1]].monthlyScore;
      expect(emptyPalace.sanFangScore).toBe(expectedSanFang);
      const oppHasMajor = chart.palaces[sf.opposite].stars.some((s) => s.type === 'major');
      if (oppHasMajor) {
        expect(emptyPalace.borrowedMajorStars.length).toBeGreaterThan(0);
      }
    }
  });

  it('applies huoLingSiYouChou and huoLingMoveByHour settings to 화성·영성 placement', () => {
    // 1981 = 辛酉年 (사유축년)
    const siYouInput: ChartInput = { ...BASE_INPUT, year: 1981, month: 6, day: 10, hour: 12 };
    const chartMaoXu = computeZiWeiChart(siYouInput, {
      ...DEFAULT_DOSAPHONE_SETTINGS,
      huoLingSiYouChou: 'mao_xu',
      huoLingMoveByHour: true,
    });
    const chartXuMao = computeZiWeiChart(siYouInput, {
      ...DEFAULT_DOSAPHONE_SETTINGS,
      huoLingSiYouChou: 'xu_mao',
      huoLingMoveByHour: true,
    });
    const huoMaoXu = chartMaoXu.palaces.find((p) => p.stars.some((s) => s.name === '화성'))?.branch;
    const huoXuMao = chartXuMao.palaces.find((p) => p.stars.some((s) => s.name === '화성'))?.branch;
    expect(huoMaoXu).toBeDefined();
    expect(huoXuMao).toBeDefined();
    expect(huoMaoXu).not.toBe(huoXuMao);

    // Fixed at start palace when huoLingMoveByHour = false
    const fixedRes = computeHuoLingBranches('酉', 6, 'mao_xu', false);
    expect(fixedRes).toEqual({ huo: '묘', ling: '술' });
  });

  it('shifts decadalRange and decadalInfo when decadalStart is parent_sibling', () => {
    const chartMing = computeZiWeiChart(BASE_INPUT, {
      ...DEFAULT_DOSAPHONE_SETTINGS,
      decadalStart: 'ming',
    });
    const chartParent = computeZiWeiChart(BASE_INPUT, {
      ...DEFAULT_DOSAPHONE_SETTINGS,
      decadalStart: 'parent_sibling',
    });
    expect(chartParent.decadalInfo.branch).not.toBe(chartMing.decadalInfo.branch);
  });

  it('supports switching monthlyMethod between dujun and lunar_month_one', () => {
    const chartDujun = computeZiWeiChart(BASE_INPUT, {
      ...DEFAULT_DOSAPHONE_SETTINGS,
      monthlyMethod: 'dujun',
    });
    const chartLunarOne = computeZiWeiChart(BASE_INPUT, {
      ...DEFAULT_DOSAPHONE_SETTINGS,
      monthlyMethod: 'lunar_month_one',
    });
    expect(chartDujun.palaces.map((p) => p.monthlyName)).not.toEqual(
      chartLunarOne.palaces.map((p) => p.monthlyName)
    );
  });
});
