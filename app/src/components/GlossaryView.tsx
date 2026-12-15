import React, { useMemo, useState } from 'react';
import { ArrowLeft, Search, BookOpen } from 'lucide-react';
import { GLOSSARY_ENTRIES, GlossaryCategory, GlossaryEntry } from '../data/glossaryData';

const CATEGORIES: GlossaryCategory[] = [
  '전체',
  '기본 개념',
  '12궁',
  '14주성',
  '보좌·살성·잡성',
  '시운·사화',
  '묘왕지평한함',
];

interface GlossaryViewProps {
  focusedTerm: GlossaryEntry | null;
  canGoBack: boolean;
  previousTabLabel?: string;
  onGoBack: () => void;
  onClearFocus: () => void;
}

export const GlossaryView: React.FC<GlossaryViewProps> = ({
  focusedTerm,
  canGoBack,
  previousTabLabel,
  onGoBack,
  onClearFocus,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<GlossaryCategory>('전체');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GLOSSARY_ENTRIES.filter((item) => {
      if (category !== '전체' && item.category !== category) return false;
      if (!q) return true;
      return (
        item.term.toLowerCase().includes(q) ||
        (item.hanja && item.hanja.toLowerCase().includes(q)) ||
        item.summary.toLowerCase().includes(q) ||
        item.detail.toLowerCase().includes(q) ||
        item.aliases?.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  return (
    <div className="space-y-4">
      {/* Header + Back Button */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DDD2] pb-3">
        <div>
          <h3 className="font-serif-kr text-base font-bold text-[#1A1D24]">
            남파 자미두수 용어사전
          </h3>
          <p className="text-xs text-[#5A606D] mt-0.5">
            명반·해석 화면에서 용어를 클릭하면 해당 설명으로 바로 연결됩니다.
          </p>
        </div>

        {canGoBack && (
          <button
            type="button"
            onClick={onGoBack}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2B4570] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#223759]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {previousTabLabel ? `${previousTabLabel}(으)로 돌아가기` : '돌아가기'}
          </button>
        )}
      </div>

      {/* Focused Term Highlight Card */}
      {focusedTerm && (
        <div className="rounded-xl border-2 border-[#2B4570] bg-[#2B4570]/[0.04] p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded bg-[#2B4570] px-2 py-0.5 text-[10px] font-bold text-white">
                선택한 용어
              </span>
              <h4 className="font-serif-kr text-base font-bold text-[#1A1D24]">
                {focusedTerm.term}
                {focusedTerm.hanja && (
                  <span className="ml-1.5 text-xs font-normal text-[#5A606D]">
                    ({focusedTerm.hanja})
                  </span>
                )}
              </h4>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="rounded bg-white border border-[#E2DDD2] px-2 py-0.5 text-[10px] text-[#5A606D]">
                {focusedTerm.category}
              </span>
              <button
                type="button"
                onClick={onClearFocus}
                className="text-[11px] text-[#5A606D] hover:text-[#1A1D24] underline"
              >
                해제
              </button>
            </div>
          </div>
          <p className="mt-2 text-xs font-semibold text-[#2B4570]">{focusedTerm.summary}</p>
          <p className="mt-1 text-xs leading-relaxed text-[#1A1D24]">{focusedTerm.detail}</p>
        </div>
      )}

      {/* Search & Category Filter */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#5A606D]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="용어, 한자, 별 이름(예: 자미, 공궁, 삼방사정, 두군) 검색..."
            className="w-full rounded-lg border border-[#E2DDD2] bg-white pl-8 pr-3 py-2 text-xs text-[#1A1D24] placeholder:text-[#5A606D]/70 focus:border-[#2B4570] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-md border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                category === cat
                  ? 'border-[#2B4570] bg-[#2B4570] text-white'
                  : 'border-[#E2DDD2] bg-white text-[#5A606D] hover:bg-[#F7F5F0]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Glossary List */}
      <div className="space-y-2">
        {filtered.length === 0 ? (
          <div className="rounded-lg border border-[#E2DDD2] bg-[#F7F5F0]/50 p-6 text-center text-xs text-[#5A606D]">
            <BookOpen className="mx-auto h-5 w-5 mb-1.5 opacity-60" />
            검색어와 일치하는 용어가 없습니다.
          </div>
        ) : (
          filtered.map((item) => {
            const isFocused = focusedTerm?.id === item.id;
            return (
              <div
                key={item.id}
                className={`rounded-lg border p-3 transition-colors ${
                  isFocused
                    ? 'border-[#2B4570] bg-[#2B4570]/[0.03]'
                    : 'border-[#E2DDD2] bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-xs text-[#1A1D24]">{item.term}</span>
                    {item.hanja && (
                      <span className="text-[11px] text-[#5A606D]">({item.hanja})</span>
                    )}
                  </div>
                  <span className="rounded bg-[#F7F5F0] px-1.5 py-0.5 text-[10px] font-medium text-[#5A606D]">
                    {item.category}
                  </span>
                </div>
                <div className="mt-1 text-xs font-medium text-[#2B4570]">{item.summary}</div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#5A606D]">{item.detail}</p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export const TermLink: React.FC<{
  term: string;
  label?: string;
  onOpenGlossary: (term: string) => void;
  className?: string;
}> = ({ term, label, onOpenGlossary, className = '' }) => (
  <button
    type="button"
    onClick={(e) => {
      e.stopPropagation();
      onOpenGlossary(term);
    }}
    title={`'${term}' 용어사전 보기`}
    className={`inline cursor-pointer underline decoration-dotted decoration-[#2B4570]/50 underline-offset-2 hover:text-[#2B4570] hover:decoration-[#2B4570] ${className}`}
  >
    {label ?? term}
  </button>
);
