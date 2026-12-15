import React, { useRef, useState } from 'react';
import { X, Download, Upload, Trash2, Check, FileText } from 'lucide-react';
import { SavedProfile } from '../types/profile';

interface ProfileManagerModalProps {
  open: boolean;
  onClose: () => void;
  profiles: SavedProfile[];
  onLoadProfile: (profile: SavedProfile) => void;
  onUpdateMemo: (id: string, memo: string) => void;
  onDeleteProfile: (id: string) => void;
  onImportProfiles: (imported: SavedProfile[]) => void;
}

export const ProfileManagerModal: React.FC<ProfileManagerModalProps> = ({
  open,
  onClose,
  profiles,
  onLoadProfile,
  onUpdateMemo,
  onDeleteProfile,
  onImportProfiles,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftMemo, setDraftMemo] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(profiles, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `myeongsan-profiles-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (Array.isArray(parsed)) {
        const valid = parsed.filter((p) => p && typeof p.label === 'string' && p.input && typeof p.input.year === 'number');
        onImportProfiles(valid);
        window.alert(`${valid.length}건의 내담자 명반을 가져왔습니다.`);
      } else {
        window.alert('올바른 JSON 백업 파일이 아닙니다.');
      }
    } catch {
      window.alert('파일을 읽는 중 오류가 발생했습니다.');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4 backdrop-blur-[2px]">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-t-2xl sm:rounded-xl border border-[#E2DDD2] bg-white shadow-xl flex flex-col">
        <div className="flex items-center justify-between border-b border-[#E2DDD2] px-5 py-4">
          <div>
            <h2 className="font-serif-kr text-lg font-bold text-[#1A1D24]">내담자 명반 &amp; 상담 메모 관리</h2>
            <p className="text-xs text-[#5A606D] mt-0.5">
              저장된 내담자별 상담 메모를 기록하고 JSON 파일로 백업·복원할 수 있습니다.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-[#5A606D] hover:bg-[#F7F5F0]"
            aria-label="닫기"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Backup / Restore Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DDD2] bg-[#F7F5F0]/60 px-5 py-2.5">
          <span className="text-xs font-semibold text-[#5A606D]">총 {profiles.length}명 저장됨</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              disabled={profiles.length === 0}
              className="inline-flex items-center gap-1 rounded-md border border-[#E2DDD2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1A1D24] hover:bg-[#F7F5F0] disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5 text-[#2B4570]" />
              JSON 백업
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-md border border-[#E2DDD2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1A1D24] hover:bg-[#F7F5F0]"
            >
              <Upload className="h-3.5 w-3.5 text-[#246A56]" />
              JSON 복원
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>

        {/* List */}
        <div className="overflow-y-auto p-5 space-y-3 text-xs">
          {profiles.length === 0 ? (
            <div className="rounded-lg border border-[#E2DDD2] bg-[#F7F5F0]/50 p-8 text-center text-[#5A606D]">
              <FileText className="mx-auto h-6 w-6 mb-2 opacity-60" />
              저장된 내담자 명반이 없습니다. 상단의 <strong>명반 저장</strong> 버튼을 눌러 저장하세요.
            </div>
          ) : (
            profiles.map((p) => {
              const isEditing = editingId === p.id;
              return (
                <div key={p.id} className="rounded-lg border border-[#E2DDD2] bg-white p-3.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-bold text-sm text-[#1A1D24]">{p.label}</span>
                      <span className="ml-2 text-[11px] text-[#5A606D] tabular-nums">
                        {p.input.year}.{p.input.month}.{p.input.day} {String(p.input.hour).padStart(2, '0')}:
                        {String(p.input.minute).padStart(2, '0')} ({p.input.calendarType === 'solar' ? '양' : '음'}·
                        {p.input.gender === 'male' ? '남' : '여'})
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onLoadProfile(p);
                          onClose();
                        }}
                        className="rounded-md bg-[#2B4570] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#223759]"
                      >
                        명반 불러오기
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(`'${p.label}' 명반을 삭제할까요?`)) onDeleteProfile(p.id);
                        }}
                        className="rounded-md border border-[#E2DDD2] p-1 text-[#B83A2D] hover:bg-[#B83A2D]/5"
                        title="삭제"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="space-y-2 pt-1">
                      <textarea
                        value={draftMemo}
                        onChange={(e) => setDraftMemo(e.target.value)}
                        rows={3}
                        placeholder="상담 메모, 주요 질문, 특이사항 등을 기록하세요..."
                        className="w-full rounded-md border border-[#2B4570] p-2 text-xs text-[#1A1D24] focus:outline-none"
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded border border-[#E2DDD2] px-2.5 py-1 text-[11px] text-[#5A606D]"
                        >
                          취소
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateMemo(p.id, draftMemo);
                            setEditingId(null);
                          }}
                          className="inline-flex items-center gap-1 rounded bg-[#246A56] px-2.5 py-1 text-[11px] font-semibold text-white"
                        >
                          <Check className="h-3 w-3" />
                          메모 저장
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-2 rounded-md bg-[#F7F5F0]/60 px-2.5 py-2">
                      <p className="text-[11px] text-[#5A606D] whitespace-pre-wrap">
                        {p.memo?.trim() ? p.memo : '등록된 상담 메모가 없습니다.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(p.id);
                          setDraftMemo(p.memo || '');
                        }}
                        className="shrink-0 text-[11px] font-semibold text-[#2B4570] hover:underline"
                      >
                        메모 편집
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
