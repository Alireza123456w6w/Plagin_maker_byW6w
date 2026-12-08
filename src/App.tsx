import { useEffect, useState } from 'react';
import { Download, Globe, Play } from 'lucide-react';
import { AbilitiesShowcase } from './components/AbilitiesShowcase';
import { AbilityTestLab } from './components/AbilityTestLab';
import { ConfigStudio } from './components/ConfigStudio';
import { InstallAndDocs } from './components/InstallAndDocs';
import { YaldaHat3DViewer } from './components/YaldaHat3DViewer';
import { COPY, Language } from './data/i18n';
import {
  CONTACT_URL,
  DEFAULT_YALDA_CONFIG,
  DOWNLOAD_URL,
  GITHUB_REPO_URL,
  PLUGIN_VERSION,
  YaldaConfig,
} from './logic/configEngine';

export default function App() {
  const [lang, setLang] = useState<Language>('en');
  const [activeConfig, setActiveConfig] = useState<YaldaConfig>(DEFAULT_YALDA_CONFIG);
  const [externalConsoleCmd, setExternalConsoleCmd] = useState<{
    id: number;
    cmd: string;
  } | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
  }, [lang]);

  const copy = COPY[lang];

  const handleTestCommandInLab = (cmd: string) => {
    setExternalConsoleCmd({ id: Date.now(), cmd });
    document.getElementById('test-lab')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-[#F4F3F6] flex flex-col">
      {/* Strict 3-Zone Top Navigation Contract */}
      <header className="sticky top-0 z-30 bg-[#0B0B0F]/95 border-b border-white/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#overview"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            YaldaHat
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#B4B4C6]"
          >
            <a
              href="#overview"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {copy.nav.overview}
            </a>
            <a
              href="#test-lab"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {copy.nav.testLab}
            </a>
            <a
              href="#config-studio"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {copy.nav.configStudio}
            </a>
            <a
              href="#install"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {copy.nav.install}
            </a>
            <a
              href="#docs"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {copy.nav.docs}
            </a>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="shrink-0">
            <a
              href={DOWNLOAD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#D92B4B] hover:bg-[#C0203E] text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{copy.nav.downloadCta}</span>
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Split + 3D Voxel Hat Showcase */}
        <section id="overview" className="py-10 sm:py-14 lg:py-16">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
            {/* Hero Workspace Toolbar: Language Switcher + Clean Unboxed Metadata */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-white/10">
              <p className="text-xs sm:text-sm text-[#A8A8BC] tabular-nums">
                {copy.hero.metaLine}
              </p>

              <div
                role="group"
                aria-label="Language switcher"
                className="inline-flex items-center p-1 rounded-lg bg-[#14141E] border border-white/10"
              >
                <span className="px-2 text-[#8E8EA6]" aria-hidden="true">
                  <Globe className="w-3.5 h-3.5" />
                </span>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  aria-pressed={lang === 'en'}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    lang === 'en'
                      ? 'bg-[#D92B4B] text-white'
                      : 'text-[#B4B4C6] hover:text-white'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLang('fa')}
                  aria-pressed={lang === 'fa'}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                    lang === 'fa'
                      ? 'bg-[#D92B4B] text-white'
                      : 'text-[#B4B4C6] hover:text-white'
                  }`}
                >
                  فارسی
                </button>
              </div>
            </div>

            {/* 2-Column Hero Split */}
            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <div className="lg:col-span-5 flex flex-col justify-center">
                <h1
                  className="font-display font-bold tracking-tight text-white leading-[1.12] [text-wrap:balance]"
                  style={{ fontSize: 'clamp(2.15rem, 3.6vw, 3.25rem)' }}
                >
                  {copy.hero.title}
                </h1>
                <p className="mt-5 text-base text-[#B8B8CA] leading-relaxed">
                  {copy.hero.subtitle}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href={DOWNLOAD_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold bg-[#D92B4B] hover:bg-[#C0203E] text-white transition-colors whitespace-nowrap"
                  >
                    <Download className="w-4 h-4" />
                    <span>{copy.hero.primaryCta}</span>
                  </a>
                  <a
                    href="#test-lab"
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-lg text-sm font-medium bg-[#181824] hover:bg-[#232333] text-white border border-white/10 transition-colors whitespace-nowrap"
                  >
                    <Play className="w-4 h-4 text-[#D4A24C]" />
                    <span>{copy.hero.secondaryCta}</span>
                  </a>
                </div>

                <p className="mt-4 text-xs text-[#8E8EA6]">{copy.hero.githubNote}</p>
              </div>

              <div className="lg:col-span-7 flex flex-col">
                <YaldaHat3DViewer copy={copy.viewer3d} />
              </div>
            </div>

            {/* Full-Width 4-Column Spec Strip */}
            <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-white/10">
              {copy.hero.specs.map((spec) => (
                <div
                  key={spec.label}
                  className="bg-[#13131C] border border-white/10 rounded-xl px-4 py-3.5"
                >
                  <div className="text-xs text-[#8E8EA6]">{spec.label}</div>
                  <div className="mt-1 font-mono text-base font-semibold text-white tabular-nums">
                    {spec.value}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 01. Interactive Ability & Console Test Lab */}
        <AbilityTestLab
          config={activeConfig}
          copy={copy.testLab}
          lang={lang}
          externalConsoleCmd={externalConsoleCmd}
          onTriggerReload={() => {
            // Re-sync triggers feedback in lab
          }}
        />

        {/* 02. Five Abilities, Token Yalda & 42-Cube Anatomy */}
        <AbilitiesShowcase
          abilitiesCopy={copy.abilitiesSection}
          layersCopy={copy.viewer3d}
        />

        {/* 03. Live config.yml Studio & Tooltip Preview */}
        <ConfigStudio
          config={activeConfig}
          copy={copy.configStudio}
          lang={lang}
          onApplyConfig={(validated) => setActiveConfig(validated)}
        />

        {/* 04. Installation, Commands, Troubleshooting & GitHub README Export */}
        <InstallAndDocs
          copy={copy.installSection}
          onTestCommandInLab={handleTestCommandInLab}
        />
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-white/10 py-8 bg-[#09090D]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E8EA6]">
          <div className="flex items-center gap-3">
            <span className="font-display font-semibold text-white">YaldaHat</span>
            <span aria-hidden="true">·</span>
            <span>{copy.footer.copyright}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={CONTACT_URL}
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              {copy.footer.contactLink}
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white transition-colors whitespace-nowrap"
            >
              GitHub
            </a>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{copy.footer.versionNote}</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'fa' : 'en')}
              className="text-[#D4A24C] hover:underline whitespace-nowrap"
            >
              {lang === 'en' ? 'مشاهده به فارسی' : 'Switch to English'}
            </button>
          </div>
        </div>
        <div className="sr-only" data-plugin-version={PLUGIN_VERSION} />
      </footer>
    </div>
  );
}
