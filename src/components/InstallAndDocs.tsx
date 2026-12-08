import { useState } from 'react';
import { Check, CheckSquare, Copy, Download, ExternalLink, MessageSquare, Square, Terminal } from 'lucide-react';
import { BilingualStrings } from '../data/i18n';
import {
  CONTACT_URL,
  CREATOR_AVATAR_URL,
  CREATOR_NAME,
  DOWNLOAD_URL,
  GITHUB_REPO_URL,
  PLUGIN_VERSION,
} from '../logic/configEngine';

interface InstallAndDocsProps {
  copy: BilingualStrings['installSection'];
  onTestCommandInLab: (cmd: string) => void;
}

const GITHUB_README_EN = `# Yalda Hat for PocketMine-MP (v1.0.1)

A festive **Yalda Hat** helmet for Shab-e Yalda: a 42-cube 3D hat worn on the head, five abilities, drifting watermelon slice particles, and a collectible **Token Yalda** item.

- **Plugin version:** 1.0.1
- **Creator:** ${CREATOR_NAME}
- **Contact / Suggestions:** ${CONTACT_URL}
- **Server software:** PocketMine-MP 5.22.0 (API 5.22.0)
- **Game client:** Minecraft Bedrock 1.21.50 / 1.21.51
- **Dependencies:** None (embedded resource pack; compatible with Customies & Silver Arsenal)

## Download & Installation
1. Download \`YaldaHat.phar\` (v1.0.1): ${DOWNLOAD_URL}
2. Stop your PocketMine-MP server and place \`YaldaHat.phar\` inside \`plugins/\`.
3. Start the server and verify \`Resource pack ready\` and \`Registered the Yalda Hat and Token Yalda.\`
4. Rejoin on Bedrock 1.21.50/1.21.51 and accept the resource pack (\`resource-pack.force: true\`).
`;

const GITHUB_README_FA = `# کلاه شب یلدا برای پاکت‌ماین (YaldaHat v1.0.1)

پلاگین **کلاه شب یلدا** برای PocketMine-MP: کلاه سه‌بعدی ۴۲ مکعبی روی سر، پنج قابلیت زنده مبارزه و بقا، ذرات معلق قاچ هندوانه و آیتم کلکسیونی **توکن یلدا**.

- **نسخه پلاگین:** 1.0.1
- **سازنده:** ${CREATOR_NAME}
- **راه‌های ارتباطی و پیشنهادات:** ${CONTACT_URL}
- **نرم‌افزار سرور:** PocketMine-MP 5.22.0 (API 5.22.0)
- **نسخه بازی:** Minecraft Bedrock 1.21.50 / 1.21.51
- **پیش‌نیاز:** ندارد (ریسورس‌پک داخلی؛ سازگار با Customies و Silver Arsenal)

## دانلود و نصب
1. فایل \`YaldaHat.phar\` (نسخه ۱.۰.۱) را دانلود کنید: ${DOWNLOAD_URL}
2. سرور را متوقف کرده و فایل را در پوشه \`plugins/\` قرار دهید.
3. سرور را روشن کنید و پیام ثبت شدن کلاه و توکن را در کنسول ببینید.
4. با ماینکرافت بدراک وارد شوید و ریسورس‌پک را بپذیرید.
`;

export function InstallAndDocs({
  copy,
  onTestCommandInLab,
}: InstallAndDocsProps) {
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});
  const [copiedReadme, setCopiedReadme] = useState<'en' | 'fa' | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const toggleStep = (idx: number) => {
    setCheckedSteps((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const copyMarkdown = async (langKey: 'en' | 'fa') => {
    const content = langKey === 'en' ? GITHUB_README_EN : GITHUB_README_FA;
    try {
      await navigator.clipboard.writeText(content);
      setCopiedReadme(langKey);
      window.setTimeout(() => setCopiedReadme(null), 2000);
    } catch {
      // Clipboard fallback ignored in headless browsers
    }
  };

  return (
    <section id="install" className="py-16 lg:py-20 border-t border-white/10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-14">
        {/* Header + Download Banner */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {copy.sectionTitle}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#A8A8BC] leading-relaxed">
              {copy.sectionSubtitle}
            </p>

            {/* Interactive 4-Step Checklist */}
            <div className="mt-6 space-y-3">
              {copy.steps.map((step, idx) => {
                const done = Boolean(checkedSteps[idx]);
                return (
                  <div
                    key={step.title}
                    className={`rounded-xl border p-4 transition-colors ${
                      done
                        ? 'bg-[#13201B] border-[#2F9E44]/40'
                        : 'bg-[#13131C] border-white/10'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleStep(idx)}
                      className="w-full flex items-start gap-3 text-start"
                    >
                      {done ? (
                        <CheckSquare className="w-5 h-5 text-[#6EE7B7] shrink-0 mt-0.5" />
                      ) : (
                        <Square className="w-5 h-5 text-[#7E7E98] shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-white">
                          0{idx + 1}. {step.title}
                        </div>
                        <p className="text-xs text-[#A8A8BC] mt-1 leading-relaxed">
                          {step.detail}
                        </p>
                        {step.code && (
                          <pre
                            dir="ltr"
                            className="mt-2 p-2.5 rounded-lg bg-[#0A0A0F] border border-white/10 font-mono text-xs text-[#D6D6E4] overflow-x-auto"
                          >
                            {step.code}
                          </pre>
                        )}
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right 5 Columns: Direct Download + GitHub Kit */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div className="bg-[#13131C] border border-white/10 rounded-xl p-6 flex flex-col justify-between gap-5">
              <div>
                <div className="text-xs font-mono text-[#D4A24C] tabular-nums">
                  YaldaHat.phar · v{PLUGIN_VERSION}
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-white">
                  {copy.downloadCardTitle}
                </h3>
                <p className="mt-2 text-sm text-[#B4B4C6] leading-relaxed">
                  {copy.downloadCardDesc}
                </p>
              </div>

              <a
                href={DOWNLOAD_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold bg-[#D92B4B] hover:bg-[#C0203E] text-white transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>{copy.downloadBtn}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
            </div>

            {/* GitHub Bilingual README Export */}
            <div className="bg-[#13131C] border border-white/10 rounded-xl p-6 space-y-4">
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  {copy.githubKitTitle}
                </h3>
                <p className="mt-1 text-xs text-[#A8A8BC] leading-relaxed">
                  {copy.githubKitDesc}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => copyMarkdown('en')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#1F1F2E] hover:bg-[#2B2B3F] text-white border border-white/10 transition-colors whitespace-nowrap"
                >
                  {copiedReadme === 'en' ? (
                    <Check className="w-3.5 h-3.5 text-[#6EE7B7]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copy.copyReadmeEn}</span>
                </button>

                <button
                  type="button"
                  onClick={() => copyMarkdown('fa')}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#1F1F2E] hover:bg-[#2B2B3F] text-white border border-white/10 transition-colors whitespace-nowrap"
                >
                  {copiedReadme === 'fa' ? (
                    <Check className="w-3.5 h-3.5 text-[#6EE7B7]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copy.copyReadmeFa}</span>
                </button>
              </div>

              <div className="pt-2 border-t border-white/10">
                <a
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="inline-flex items-center gap-1.5 text-xs font-mono text-[#D4A24C] hover:underline"
                >
                  <span>Alireza123456w6w/Plagin_maker_byW6w</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>

            {/* Creator W6W & Contact Card */}
            <div className="bg-[#13131C] border border-white/10 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-xl overflow-hidden border border-white/15 bg-[#1B1B26] shrink-0 flex items-center justify-center">
                  {!avatarFailed ? (
                    <img
                      src={CREATOR_AVATAR_URL}
                      alt={`${CREATOR_NAME} avatar`}
                      referrerPolicy="no-referrer"
                      onError={() => setAvatarFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-display text-sm font-bold text-[#D4A24C]">
                      {CREATOR_NAME}
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-xs text-[#8E8EA6]">{copy.creatorTitle}</div>
                  <h3 className="font-display text-lg font-bold text-white mt-0.5">
                    {CREATOR_NAME}
                  </h3>
                  <p className="text-xs text-[#A8A8BC] mt-0.5">{copy.creatorRole}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-2">
                <a
                  href={CONTACT_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-[#D4A24C] hover:bg-[#E2B25C] text-[#111118] transition-colors whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>{copy.contactLabel}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
                <a
                  href={GITHUB_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#1F1F2E] hover:bg-[#2B2B3F] text-white border border-white/10 transition-colors whitespace-nowrap"
                >
                  <span>{copy.repoLabel}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Commands & Permissions Table */}
        <div id="docs" className="pt-4">
          <h3 className="font-display text-xl sm:text-2xl font-bold text-white">
            {copy.commandsTitle}
          </h3>
          <div className="mt-4 overflow-x-auto border border-white/10 rounded-xl bg-[#13131C]">
            <table className="w-full text-start border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/10 text-[#9A9AB0] bg-[#0F0F16]">
                  {copy.commandsCols.map((col) => (
                    <th key={col} className="py-3 px-4 font-semibold text-start whitespace-nowrap">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {copy.commands.map(([cmd, desc, perm, def]) => (
                  <tr key={cmd} className="hover:bg-white/[0.02]">
                    <td dir="ltr" className="py-3 px-4 font-mono text-[#FDE68A] whitespace-nowrap">
                      {cmd}
                    </td>
                    <td className="py-3 px-4 text-[#D6D6E4]">{desc}</td>
                    <td dir="ltr" className="py-3 px-4 font-mono text-[#A8A8BC] whitespace-nowrap">
                      {perm}
                    </td>
                    <td className="py-3 px-4 text-[#A8A8BC] whitespace-nowrap">{def}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-[#A8A8BC] leading-relaxed">{copy.aliasNote}</p>
        </div>

        {/* Troubleshooting & Changelog Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Troubleshooting */}
          <div className="lg:col-span-7 bg-[#13131C] border border-white/10 rounded-xl p-6">
            <h3 className="font-display text-xl font-bold text-white">
              {copy.troubleTitle}
            </h3>
            <div className="mt-4 divide-y divide-white/10">
              {copy.troubles.map((item) => (
                <div key={item.problem} className="py-3.5 first:pt-1 last:pb-0 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-white">{item.problem}</h4>
                    {item.testCmd && (
                      <button
                        type="button"
                        dir="ltr"
                        onClick={() => onTestCommandInLab(item.testCmd!)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#1F1F2E] hover:bg-[#2B2B3F] text-[11px] font-mono text-[#7DD3FC] transition-colors whitespace-nowrap"
                      >
                        <Terminal className="w-3 h-3" />
                        <span>{item.testCmd}</span>
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-[#A8A8BC] leading-relaxed">{item.fix}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Changelog + Developers */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-[#13131C] border border-white/10 rounded-xl p-6">
              <h3 className="font-display text-xl font-bold text-white">
                {copy.changelogTitle}
              </h3>
              <div className="mt-4 space-y-4">
                {copy.changelog.map((entry) => (
                  <div key={entry.version} className="pb-3 last:pb-0 border-b last:border-b-0 border-white/10">
                    <div className="font-mono text-xs font-semibold text-[#D4A24C] tabular-nums">
                      v{entry.version}
                    </div>
                    <p className="mt-1 text-xs text-[#C4C4D4] leading-relaxed">
                      {entry.notes}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-[#13131C] border border-white/10 rounded-xl p-6 space-y-3">
              <h3 className="font-display text-lg font-bold text-white">
                {copy.devTitle}
              </h3>
              <p className="text-xs text-[#A8A8BC] leading-relaxed">{copy.devNote}</p>
              <pre
                dir="ltr"
                className="p-3 rounded-lg bg-[#0A0A0F] border border-white/10 font-mono text-[11px] text-[#E4E4EE] overflow-x-auto"
              >
                php -d phar.readonly=0 build_phar.php YaldaHat_Source YaldaHat.phar
              </pre>
              <p className="text-xs text-[#8E8EA6] pt-1">{copy.licenseNote}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
