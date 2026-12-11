import { useState } from 'react';
import { ArrowUpRight, Mail, Mic, Phone } from 'lucide-react';
import { CvModal } from './components/CvModal';
import { VoiceConciergePanel } from './components/VoiceConciergePanel';
import { DEREN_PROFILE, type CvLanguage } from './data/derenProfile';

export default function App() {
  const [cvModalOpen, setCvModalOpen] = useState(false);
  const [cvInitialLang, setCvInitialLang] = useState<CvLanguage | null>(null);
  const [startSignal, setStartSignal] = useState(0);

  const openCvModal = (lang: CvLanguage | null = null) => {
    setCvInitialLang(lang);
    setCvModalOpen(true);
  };

  const handleHeroSpeakClick = () => {
    setStartSignal((n) => n + 1);
    document.getElementById('concierge')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1917]">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="border-b border-[#1C1917]/10 bg-[#FAF7F2]">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-10 py-5 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-editorial text-2xl font-medium tracking-tight text-[#1C1917] whitespace-nowrap shrink-0"
          >
            {DEREN_PROFILE.fullName}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm text-[#665F58]"
          >
            <a
              href="#concierge"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
            >
              Voice Concierge
            </a>
            <a
              href="#experience"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
            >
              Experience
            </a>
            <a
              href="#education"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
            >
              Education
            </a>
            <a
              href="#profile"
              className="hover:text-[#1C1917] transition-colors whitespace-nowrap shrink-0"
            >
              Competencies
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => openCvModal(null)}
              className="px-5 py-2.5 text-xs font-medium bg-[#1C1917] text-[#FAF7F2] rounded-lg hover:bg-[#332E2A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917]"
            >
              View CV PDF
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="max-w-[1200px] mx-auto px-6 sm:px-10">
        {/* Hero Split */}
        <section className="pt-12 pb-12 lg:pt-16 lg:pb-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
            <div className="space-y-6">
              <p className="text-xs tracking-wide text-[#8C6D46]">
                {DEREN_PROFILE.headline}
              </p>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.5rem] font-normal leading-[1.08] tracking-tight text-[#1C1917] text-balance">
                Meet Deren Çukur, through{' '}
                <span className="italic">{DEREN_PROFILE.assistantName}</span>.
              </h1>

              <p className="text-[15px] sm:text-base leading-[1.7] text-[#665F58] max-w-[46ch]">
                {DEREN_PROFILE.profileSummary}
              </p>

              <p className="text-sm leading-relaxed text-[#665F58] max-w-[46ch]">
                {DEREN_PROFILE.assistantName} is Deren’s personal voice concierge—fluent in
                English, Turkish, French, Spanish, Chinese, Korean, and Portuguese.
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleHeroSpeakClick}
                  className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-medium bg-[#1C1917] text-[#FAF7F2] rounded-lg hover:bg-[#332E2A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1C1917]"
                >
                  <Mic className="w-4 h-4" />
                  <span>Speak with {DEREN_PROFILE.assistantName}</span>
                </button>

                <a
                  href="#experience"
                  className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-medium text-[#1C1917] hover:text-[#8C6D46] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Read dossier</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>

              <div className="pt-5 border-t border-[#1C1917]/10 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#665F58]">
                <span>{DEREN_PROFILE.location}</span>
                <span aria-hidden="true">·</span>
                <a
                  href={`mailto:${DEREN_PROFILE.email}`}
                  className="hover:text-[#1C1917] transition-colors"
                >
                  {DEREN_PROFILE.email}
                </a>
                <span aria-hidden="true">·</span>
                <a
                  href={`tel:${DEREN_PROFILE.phone.replace(/\s+/g, '')}`}
                  className="hover:text-[#1C1917] transition-colors tabular-nums"
                >
                  {DEREN_PROFILE.phone}
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <VoiceConciergePanel triggerStartSignal={startSignal} />
          </div>
        </section>

        {/* Full-Width 4-Column Key Facts Strip */}
        <section
          aria-label="Key Availability & Languages"
          className="border-y border-[#1C1917]/10 py-8 grid grid-cols-2 lg:grid-cols-4 gap-8"
        >
          <div>
            <p className="text-xs text-[#665F58] mb-1.5">Alternance Rhythm</p>
            <p className="font-editorial text-xl sm:text-2xl text-[#1C1917] tabular-nums">
              1 wk school / 2 wks company
            </p>
          </div>
          <div>
            <p className="text-xs text-[#665F58] mb-1.5">Academic Focus</p>
            <p className="font-editorial text-xl sm:text-2xl text-[#1C1917]">
              Marketing &amp; Media · Paris
            </p>
          </div>
          <div>
            <p className="text-xs text-[#665F58] mb-1.5">Deren’s Languages</p>
            <p className="font-editorial text-xl sm:text-2xl text-[#1C1917]">
              TR · EN · FR · ES · PT
            </p>
          </div>
          <div>
            <p className="text-xs text-[#665F58] mb-1.5">Concierge Fluency</p>
            <p className="font-editorial text-xl sm:text-2xl text-[#1C1917] tabular-nums">
              7 Languages Live
            </p>
          </div>
        </section>

        {/* Experience Section */}
        <section id="experience" className="py-16 lg:py-20 border-b border-[#1C1917]/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="text-xs text-[#8C6D46] mb-2">Dossier</p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-[#1C1917] tracking-tight">
                Experience
              </h2>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#1C1917]/10">
              {DEREN_PROFILE.experiences.map((exp) => (
                <article key={exp.organization} className="py-8 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-baseline justify-between gap-4 mb-2">
                    <h3 className="font-editorial text-2xl sm:text-[1.75rem] font-medium text-[#1C1917]">
                      <span className="text-[#8C6D46] mr-2.5 tabular-nums">{exp.index}</span>
                      {exp.organization}
                    </h3>
                    <p className="text-xs text-[#665F58] tabular-nums">
                      {exp.location} · {exp.period}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-[#1C1917]/80 mb-4">{exp.role}</p>
                  <ul className="space-y-2 text-[15px] leading-relaxed text-[#665F58]">
                    {exp.highlights.map((line) => (
                      <li key={line} className="flex items-start gap-3">
                        <span aria-hidden="true" className="text-[#8C6D46] mt-0.5">
                          —
                        </span>
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Education & Additional Training */}
        <section id="education" className="py-16 lg:py-20 border-b border-[#1C1917]/10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="text-xs text-[#8C6D46] mb-2">Academic Monograph</p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-[#1C1917] tracking-tight">
                Education &amp; Training
              </h2>
            </div>

            <div className="lg:col-span-8 space-y-10">
              <div className="divide-y divide-[#1C1917]/10">
                {DEREN_PROFILE.education.map((edu) => (
                  <article key={edu.institution} className="py-6 first:pt-0 last:pb-0">
                    <div className="flex flex-wrap items-baseline justify-between gap-4 mb-1.5">
                      <h3 className="font-editorial text-2xl font-medium text-[#1C1917]">
                        <span className="text-[#8C6D46] mr-2.5 tabular-nums">{edu.index}</span>
                        {edu.institution}
                      </h3>
                      <p className="text-xs text-[#665F58] tabular-nums">
                        {edu.location} · {edu.period}
                      </p>
                    </div>
                    <p className="text-[15px] font-medium text-[#1C1917]/85">{edu.degree}</p>
                    {edu.detail && (
                      <p className="text-sm leading-relaxed text-[#665F58] mt-1.5">
                        {edu.detail}
                      </p>
                    )}
                  </article>
                ))}
              </div>

              <div className="pt-8 border-t border-[#1C1917]/10">
                <h3 className="text-xs tracking-wide text-[#8C6D46] mb-5">
                  Additional Training
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  {DEREN_PROFILE.additionalTraining.map((item) => (
                    <div key={item.institution} className="space-y-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <h4 className="font-editorial text-xl font-medium text-[#1C1917]">
                          {item.institution}
                        </h4>
                        <span className="text-xs text-[#665F58] tabular-nums shrink-0">
                          {item.period}
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-[#665F58]">{item.program}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Skills, Languages, Volunteering */}
        <section id="profile" className="py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            <div className="lg:col-span-4 space-y-4">
              <p className="text-xs text-[#8C6D46]">Capabilities</p>
              <h2 className="font-editorial text-3xl sm:text-4xl font-normal text-[#1C1917] tracking-tight">
                Skills, Languages &amp; Civic Engagement
              </h2>
              <p className="text-sm leading-relaxed text-[#665F58]">
                A cross-cultural foundation spanning Paris, Brussels, Turkey, the UK, and
                Brazil.
              </p>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-8">
              <div className="space-y-3">
                <h3 className="text-xs tracking-wide text-[#8C6D46]">Core Skills</h3>
                <ul className="space-y-2 text-sm text-[#1C1917]">
                  {DEREN_PROFILE.skills.map((skill) => (
                    <li key={skill} className="py-1 border-b border-[#1C1917]/10">
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs tracking-wide text-[#8C6D46]">Deren’s Languages</h3>
                <ul className="space-y-2 text-sm">
                  {DEREN_PROFILE.derenLanguages.map((lang) => (
                    <li
                      key={lang.language}
                      className="py-1 border-b border-[#1C1917]/10 flex items-baseline justify-between gap-2"
                    >
                      <span className="text-[#1C1917]">{lang.language}</span>
                      <span className="text-xs text-[#665F58]">{lang.level}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs tracking-wide text-[#8C6D46]">
                  International &amp; Leadership
                </h3>
                <ul className="space-y-4 text-sm">
                  {DEREN_PROFILE.volunteering.map((vol) => (
                    <li key={vol.organization} className="pb-3 border-b border-[#1C1917]/10">
                      <p className="font-medium text-[#1C1917]">{vol.organization}</p>
                      <p className="text-xs text-[#665F58] tabular-nums mt-0.5">
                        {vol.period ? `${vol.detail} · ${vol.period}` : vol.detail}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Minimalist Footer */}
      <footer className="border-t border-[#1C1917]/10 bg-[#F3EEE5]">
        <div className="max-w-[1200px] mx-auto px-6 sm:px-10 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-editorial text-xl text-[#1C1917]">
              {DEREN_PROFILE.fullName}
            </p>
            <p className="text-xs text-[#665F58] mt-1">
              {DEREN_PROFILE.location} · {DEREN_PROFILE.alternance}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-xs text-[#665F58]">
            <a
              href={`mailto:${DEREN_PROFILE.email}`}
              className="inline-flex items-center gap-1.5 hover:text-[#1C1917] transition-colors"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{DEREN_PROFILE.email}</span>
            </a>
            <a
              href={`tel:${DEREN_PROFILE.phone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 hover:text-[#1C1917] transition-colors tabular-nums"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{DEREN_PROFILE.phone}</span>
            </a>
            <button
              type="button"
              onClick={() => openCvModal('en')}
              className="text-[#1C1917] underline underline-offset-4 hover:text-[#8C6D46] transition-colors"
            >
              English CV (PDF)
            </button>
            <button
              type="button"
              onClick={() => openCvModal('fr')}
              className="text-[#1C1917] underline underline-offset-4 hover:text-[#8C6D46] transition-colors"
            >
              French CV (PDF)
            </button>
          </div>
        </div>
      </footer>

      <CvModal
        open={cvModalOpen}
        initialLanguage={cvInitialLang}
        onClose={() => setCvModalOpen(false)}
      />
    </div>
  );
}
