import React from 'react';
import { X, RotateCcw } from 'lucide-react';
import { DEFAULT_DOSAPHONE_SETTINGS, DosaphoneSettings } from '../data/nampaData';

interface DosaphoneModalProps {
  open: boolean;
  onClose: () => void;
  settings: DosaphoneSettings;
  onChange: (next: DosaphoneSettings) => void;
}

export const DosaphoneModal: React.FC<DosaphoneModalProps> = ({
  open,
  onClose,
  settings,
  onChange,
}) => {
  if (!open) return null;

  const update = <K extends keyof DosaphoneSettings>(key: K, value: DosaphoneSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4 backdrop-blur-[2px]">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-t-2xl sm:rounded-xl border border-[#E2DDD2] bg-white shadow-xl flex flex-col">
        <div className="flex items-center justify-between border-b border-[#E2DDD2] px-5 py-4">
          <div>
            <h2 className="font-serif-kr text-lg font-bold text-[#1A1D24]">자미두수설정 (남파 기준)</h2>
            <p className="text-xs text-[#5A606D] mt-0.5">
              자미두수설정 10항목과 유월 포국 기준을 포함해 명반·점수를 계산합니다.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onChange(DEFAULT_DOSAPHONE_SETTINGS)}
              className="inline-flex items-center gap-1 rounded-md border border-[#E2DDD2] px-2.5 py-1.5 text-xs font-medium text-[#5A606D] hover:bg-[#F7F5F0]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              기본값 복원
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1.5 text-[#5A606D] hover:bg-[#F7F5F0]"
              aria-label="닫기"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-5 space-y-3 text-sm">
          <SettingRow
            index={1}
            title="야자시(23:00~23:59) 음력날짜 처리"
            options={[
              { label: '입력된 음력날짜 그대로 사용', active: settings.yajasiSameDay, onClick: () => update('yajasiSameDay', true) },
              { label: '다음 음력날짜로 변환 사용', active: !settings.yajasiSameDay, onClick: () => update('yajasiSameDay', false) },
            ]}
          />
          <SettingRow
            index={2}
            title="윤달일 경우 월의 선정방법"
            options={[
              { label: '윤월 16일 이상은 다음달 계산', active: settings.leapMonthNextIfAfter15, onClick: () => update('leapMonthNextIfAfter15', true) },
              { label: '윤월인 경우 해당 월로 계산', active: !settings.leapMonthNextIfAfter15, onClick: () => update('leapMonthNextIfAfter15', false) },
            ]}
          />
          <SettingRow
            index={3}
            title="성의 묘왕지평한함 표시방법"
            options={[
              { label: '글자로 표시 (묘·왕·지·평·한·함)', active: settings.brightnessAsText, onClick: () => update('brightnessAsText', true) },
              { label: '기호로 표시 (◎·○·×)', active: !settings.brightnessAsText, onClick: () => update('brightnessAsText', false) },
            ]}
          />
          <SettingRow
            index={4}
            title="천형성 / 천요성의 묘왕지평한함"
            options={[
              { label: '중국식 (남파 도표 기본)', active: settings.xingYaoStyle === 'chinese', onClick: () => update('xingYaoStyle', 'chinese') },
              { label: '한국식', active: settings.xingYaoStyle === 'korean', onClick: () => update('xingYaoStyle', 'korean') },
            ]}
          />
          <SettingRow
            index={5}
            title="화성·영성 계산방식 (사유축년)"
            options={[
              { label: '화성 묘궁 · 영성 술궁', active: settings.huoLingSiYouChou === 'mao_xu', onClick: () => update('huoLingSiYouChou', 'mao_xu') },
              { label: '화성 술궁 · 영성 묘궁', active: settings.huoLingSiYouChou === 'xu_mao', onClick: () => update('huoLingSiYouChou', 'xu_mao') },
            ]}
          />
          <SettingRow
            index={6}
            title="화성·영성 생시 이동 방식"
            options={[
              { label: '기궁에서 생시까지 이동', active: settings.huoLingMoveByHour, onClick: () => update('huoLingMoveByHour', true) },
              { label: '기궁에서 고정', active: !settings.huoLingMoveByHour, onClick: () => update('huoLingMoveByHour', false) },
            ]}
          />
          <SettingRow
            index={7}
            title="대한 시작궁 설정방식"
            options={[
              { label: '명궁에서 순·역행', active: settings.decadalStart === 'ming', onClick: () => update('decadalStart', 'ming') },
              { label: '부모궁/형제궁에서 순·역행', active: settings.decadalStart === 'parent_sibling', onClick: () => update('decadalStart', 'parent_sibling') },
            ]}
          />
          <SettingRow
            index={8}
            title="대한의 기준나이 계산방식"
            options={[
              { label: '출생 1살, 음력 1월 1일 증가', active: settings.ageCountMethod === 'lunar_new_year', onClick: () => update('ageCountMethod', 'lunar_new_year') },
              { label: '출생 1살, 음력 생일에 증가', active: settings.ageCountMethod === 'lunar_birthday', onClick: () => update('ageCountMethod', 'lunar_birthday') },
            ]}
          />
          <SettingRow
            index={9}
            title="세전(태세) 12신 이름선택"
            options={[
              { label: '태세·태양·상문·태음·관부·사부...', active: settings.suiqianStyle === 'taese_taeyang', onClick: () => update('suiqianStyle', 'taese_taeyang') },
              { label: '태세·회기·상문·관색·관부·소모...', active: settings.suiqianStyle === 'taese_hoegi', onClick: () => update('suiqianStyle', 'taese_hoegi') },
            ]}
          />
          <SettingRow
            index={10}
            title="내궁 / 외궁 바탕색깔 구분"
            options={[
              { label: '구분 안함', active: !settings.highlightInnerOuterPalace, onClick: () => update('highlightInnerOuterPalace', false) },
              { label: '내궁·외궁 색깔 구분', active: settings.highlightInnerOuterPalace, onClick: () => update('highlightInnerOuterPalace', true) },
            ]}
          />
          <SettingRow
            index={11}
            title="유월(이달) 포국 기준"
            options={[
              { label: '두군(斗君) 기준 (표준)', active: settings.monthlyMethod === 'dujun', onClick: () => update('monthlyMethod', 'dujun') },
              { label: '유년 명궁에서 음력월 순행', active: settings.monthlyMethod === 'lunar_month_one', onClick: () => update('monthlyMethod', 'lunar_month_one') },
            ]}
          />
        </div>

        <div className="border-t border-[#E2DDD2] bg-[#F7F5F0]/60 px-5 py-3 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-[#2B4570] px-4 py-2 text-sm font-medium text-white hover:bg-[#223759]"
          >
            적용 완료
          </button>
        </div>
      </div>
    </div>
  );
};

interface SettingRowProps {
  index: number;
  title: string;
  options: { label: string; active: boolean; onClick: () => void }[];
}

const SettingRow: React.FC<SettingRowProps> = ({ index, title, options }) => (
  <div className="rounded-lg border border-[#E2DDD2] p-3">
    <div className="mb-2 text-xs font-semibold text-[#1A1D24]">
      {index}. {title}
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      {options.map((opt) => (
        <button
          key={opt.label}
          type="button"
          onClick={opt.onClick}
          className={`rounded-md border px-3 py-2 text-left text-xs transition-colors ${
            opt.active
              ? 'border-[#2B4570] bg-[#2B4570]/8 font-semibold text-[#2B4570]'
              : 'border-[#E2DDD2] bg-white text-[#5A606D] hover:bg-[#F7F5F0]'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  </div>
);
