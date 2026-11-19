import React, { useEffect } from 'react';
import { Download, X } from 'lucide-react';
import { DEREN_PROFILE } from '../data/derenProfile';

interface CvModalProps {
  open: boolean;
  onClose: () => void;
}

export const CvModal: React.FC<CvModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Deren Cukur Curriculum Vitae"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1917]/60 backdrop-blur-xs p-4 sm:p-8"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl h-[85vh] bg-[#FAF7F2] border border-[#1C1917]/15 rounded-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-[#1C1917]/10">
          <div>
            <h2 className="font-editorial text-2xl font-medium text-[#1C1917]">
              {DEREN_PROFILE.fullName} — Curriculum Vitae
            </h2>
            <p className="text-xs text-[#665F58]">
              {DEREN_PROFILE.headline} · {DEREN_PROFILE.location}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={DEREN_PROFILE.cvPdfPath}
              download="Deren_Cukur_CV.pdf"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#1C1917] text-[#FAF7F2] rounded-lg hover:bg-[#332E2A] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </a>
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
        <div className="flex-1 bg-[#F3EEE5]">
          <iframe
            title="Deren Cukur CV PDF"
            src={DEREN_PROFILE.cvPdfPath}
            className="w-full h-full border-0"
          />
        </div>
      </div>
    </div>
  );
};
