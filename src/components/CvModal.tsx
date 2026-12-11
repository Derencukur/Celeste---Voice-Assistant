import React, { useEffect, useState } from 'react';
import { ArrowLeft, Download, FileText, X } from 'lucide-react';
import { DEREN_PROFILE, type CvLanguage } from '../data/derenProfile';

interface CvModalProps {
  open: boolean;
  initialLanguage?: CvLanguage | null;
  onClose: () => void;
}

export const CvModal: React.FC<CvModalProps> = ({
  open,
  initialLanguage = null,
  onClose,
}) => {
  const [selectedLang, setSelectedLang] = useState<CvLanguage | null>(initialLanguage);

  useEffect(() => {
    if (open) {
      setSelectedLang(initialLanguage);
    }
  }, [open, initialLanguage]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const activePdf = selectedLang ? DEREN_PROFILE.cvPdfs[selectedLang] : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Deren Çukur Curriculum Vitae"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 backdrop-blur-xs p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className={`w-full ${
          activePdf ? 'max-w-4xl h-[85vh]' : 'max-w-xl'
        } bg-[#FAF7F2] border border-[#1C1917]/15 rounded-2xl flex flex-col overflow-hidden transition-all`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-4 border-b border-[#1C1917]/10">
          <div className="flex items-center gap-3 min-w-0">
            {activePdf && (
              <button
                type="button"
                onClick={() => setSelectedLang(null)}
                aria-label="Choose another CV language"
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#1C1917]/15 text-[#1C1917] hover:bg-[#F3EEE5] transition-colors shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div className="min-w-0">
              <h2 className="font-editorial text-2xl font-medium text-[#1C1917] truncate">
                {DEREN_PROFILE.fullName} — Curriculum Vitae
              </h2>
              <p className="text-xs text-[#665F58] truncate">
                {activePdf
                  ? `${activePdf.label} · ${activePdf.subtitle}`
                  : `${DEREN_PROFILE.headline} · ${DEREN_PROFILE.location}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {activePdf && (
              <>
                <div
                  role="tablist"
                  aria-label="CV PDF Language"
                  className="inline-flex items-center p-1 bg-[#F3EEE5] border border-[#1C1917]/10 rounded-lg"
                >
                  {(['en', 'fr'] as CvLanguage[]).map((code) => {
                    const isActive = selectedLang === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setSelectedLang(code)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                          isActive
                            ? 'bg-[#1C1917] text-[#FAF7F2]'
                            : 'text-[#665F58] hover:text-[#1C1917]'
                        }`}
                      >
                        {code === 'en' ? 'English' : 'Français'}
                      </button>
                    );
                  })}
                </div>

                <a
                  href={activePdf.path}
                  download={activePdf.downloadName}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#1C1917] text-[#FAF7F2] rounded-lg hover:bg-[#332E2A] transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </a>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close CV viewer"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#1C1917]/15 text-[#1C1917] hover:bg-[#F3EEE5] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {activePdf ? (
          <div className="flex-1 bg-[#F3EEE5]">
            <iframe
              key={activePdf.path}
              title={`Deren Çukur — ${activePdf.label}`}
              src={activePdf.path}
              className="w-full h-full border-0"
            />
          </div>
        ) : (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="space-y-1.5">
              <p className="text-xs tracking-wide text-[#8C6D46]">Select Edition</p>
              <h3 className="font-editorial text-2xl sm:text-3xl font-normal text-[#1C1917]">
                Choose a CV language to view
              </h3>
              <p className="text-sm text-[#665F58]">
                Select the English or French PDF version of Deren Çukur’s curriculum vitae.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(['en', 'fr'] as CvLanguage[]).map((code) => {
                const pdf = DEREN_PROFILE.cvPdfs[code];
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setSelectedLang(code)}
                    className="group text-left p-5 bg-[#F3EEE5] hover:bg-[#EAE3D6] border border-[#1C1917]/12 hover:border-[#8C6D46]/50 rounded-xl transition-colors flex flex-col justify-between gap-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-editorial text-2xl font-medium text-[#1C1917]">
                          {pdf.label}
                        </p>
                        <p className="text-xs text-[#665F58] mt-1">{pdf.subtitle}</p>
                      </div>
                      <FileText className="w-5 h-5 text-[#8C6D46] shrink-0 mt-1" />
                    </div>

                    <span className="inline-flex items-center justify-center px-4 py-2 text-xs font-medium bg-[#1C1917] text-[#FAF7F2] rounded-lg group-hover:bg-[#332E2A] transition-colors w-fit">
                      {code === 'en' ? 'View English PDF' : 'View French PDF'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
