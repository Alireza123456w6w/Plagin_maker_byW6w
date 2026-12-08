import { useMemo, useState } from 'react';
import { Check, Copy, Download, RefreshCw, RotateCcw, ShieldAlert } from 'lucide-react';
import { BilingualStrings } from '../data/i18n';
import {
  DEFAULT_YALDA_CONFIG,
  YaldaConfig,
  parseMinecraftFormatting,
  resolveTooltipLore,
  serializeConfigToYaml,
  validateAndClampConfig,
} from '../logic/configEngine';

interface ConfigStudioProps {
  config: YaldaConfig;
  copy: BilingualStrings['configStudio'];
  lang: 'en' | 'fa';
  onApplyConfig: (validated: YaldaConfig) => void;
}

type StudioTab = 'abilities' | 'item' | 'particles' | 'yaml';

export function ConfigStudio({
  config,
  copy,
  lang,
  onApplyConfig,
}: ConfigStudioProps) {
  const [draft, setDraft] = useState<YaldaConfig>(config);
  const [activeTab, setActiveTab] = useState<StudioTab>('abilities');
  const [copied, setCopied] = useState(false);
  const [reloadSuccess, setReloadSuccess] = useState(false);

  const { config: validatedConfig, warnings } = useMemo(
    () => validateAndClampConfig(draft),
    [draft]
  );

  const yamlOutput = useMemo(
    () => serializeConfigToYaml(validatedConfig),
    [validatedConfig]
  );

  const tooltipTitleSegments = useMemo(
    () => parseMinecraftFormatting(validatedConfig.hat.displayName),
    [validatedConfig.hat.displayName]
  );

  const tooltipLoreLines = useMemo(
    () => resolveTooltipLore(validatedConfig).map((line) => parseMinecraftFormatting(line)),
    [validatedConfig]
  );

  const handleApplyAndReload = () => {
    setDraft(validatedConfig);
    onApplyConfig(validatedConfig);
    setReloadSuccess(true);
    window.setTimeout(() => setReloadSuccess(false), 3000);
  };

  const handleReset = () => {
    const fresh = structuredClone(DEFAULT_YALDA_CONFIG);
    setDraft(fresh);
    onApplyConfig(fresh);
  };

  const handleCopyYaml = async () => {
    try {
      await navigator.clipboard.writeText(yamlOutput);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored in headless environments
    }
  };

  const handleDownloadYaml = () => {
    const blob = new Blob([yamlOutput], { type: 'text/yaml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'config.yml';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="config-studio" className="py-16 lg:py-20 border-t border-white/10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {copy.sectionTitle}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#A8A8BC] leading-relaxed">
              {copy.sectionSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleApplyAndReload}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-[#D92B4B] hover:bg-[#C0203E] text-white transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{copy.applyReloadBtn}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-[#191924] hover:bg-[#232333] text-[#D6D6E4] border border-white/10 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{copy.resetDefaultBtn}</span>
            </button>
          </div>
        </div>

        {reloadSuccess && (
          <div className="mt-4 px-4 py-2.5 rounded-lg bg-[#162921] border border-[#2F9E44]/40 text-xs text-[#A7F3D0]">
            {lang === 'fa'
              ? 'تنظیمات اعتبارسنجی و در آزمایشگاه تست اعمال شد.'
              : 'Validated config reloaded into the Test Lab.'}
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 Columns: Tabbed Config Form */}
          <div className="lg:col-span-7 bg-[#13131C] border border-white/10 rounded-xl overflow-hidden">
            {/* Segmented Tab Bar */}
            <div className="p-2 border-b border-white/10 flex flex-wrap gap-1 bg-[#0F0F16]">
              {(
                [
                  ['abilities', copy.tabs.abilities],
                  ['item', copy.tabs.item],
                  ['particles', copy.tabs.particles],
                  ['yaml', copy.tabs.yaml],
                ] as const
              ).map(([tabKey, label]) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setActiveTab(tabKey)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    activeTab === tabKey
                      ? 'bg-[#222232] text-white'
                      : 'text-[#9B9BB0] hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="p-5 space-y-5">
              {activeTab === 'abilities' && (
                <div className="space-y-5">
                  {/* Winter Vitality */}
                  <div className="pb-4 border-b border-white/10 space-y-3">
                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="text-sm font-semibold text-white">
                        {copy.labels.winterVitality}
                      </span>
                      <input
                        type="checkbox"
                        checked={draft.abilities.winterVitality.enabled}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            abilities: {
                              ...draft.abilities,
                              winterVitality: {
                                ...draft.abilities.winterVitality,
                                enabled: e.target.checked,
                              },
                            },
                          })
                        }
                        className="accent-[#D92B4B]"
                      />
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="text-xs text-[#A8A8BC] space-y-1">
                        <span className="block">{copy.labels.regenAmp}</span>
                        <input
                          type="number"
                          dir="ltr"
                          value={draft.abilities.winterVitality.amplifier}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              abilities: {
                                ...draft.abilities,
                                winterVitality: {
                                  ...draft.abilities.winterVitality,
                                  amplifier: Number(e.target.value),
                                },
                              },
                            })
                          }
                          className="w-full bg-[#0B0B11] border border-white/15 rounded-lg px-3 py-2 font-mono text-white"
                        />
                      </label>
                      <label className="text-xs text-[#A8A8BC] space-y-1">
                        <span className="block">{copy.labels.exhaustionCost}</span>
                        <input
                          type="number"
                          dir="ltr"
                          step="0.5"
                          value={draft.abilities.winterVitality.exhaustionPerHalfHeart}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              abilities: {
                                ...draft.abilities,
                                winterVitality: {
                                  ...draft.abilities.winterVitality,
                                  exhaustionPerHalfHeart: Number(e.target.value),
                                },
                              },
                            })
                          }
                          className="w-full bg-[#0B0B11] border border-white/15 rounded-lg px-3 py-2 font-mono text-white"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Frost Step & Snowflare */}
                  <div className="pb-4 border-b border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2.5">
                      <label className="flex items-center justify-between cursor-pointer">
                        <span className="text-sm font-semibold text-white">
                          {copy.labels.frostStep}
                        </span>
                        <input
                          type="checkbox"
                          checked={draft.abilities.frostStep.enabled}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              abilities: {
                                ...draft.abilities,
                                frostStep: {
                                  ...draft.abilities.frostStep,
                                  enabled: e.target.checked,
                                },
                              },
                            })
                          }
                          className="accent-[#D92B4B]"
                        />
                      </label>
                      <label className="text-xs text-[#A8A8BC] space-y-1 block">
                        <span className="block">{copy.labels.speedAmp}</span>
                        <input
                          type="number"
                          dir="ltr"
                          value={draft.abilities.frostStep.amplifier}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              abilities: {
                                ...draft.abilities,
                                frostStep: {
                                  ...draft.abilities.frostStep,
                                  amplifier: Number(e.target.value),
                                },
                              },
                            })
                          }
                          className="w-full bg-[#0B0B11] border border-white/15 rounded-lg px-3 py-2 font-mono text-white"
                        />
                      </label>
                    </div>

                    <div className="space-y-2.5">
                      <label className="flex items-center justify-between cursor-pointer">
                        <span className="text-sm font-semibold text-white">
                          {copy.labels.snowflare}
                        </span>
                        <input
                          type="checkbox"
                          checked={draft.abilities.snowflare.enabled}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              abilities: {
                                ...draft.abilities,
                                snowflare: {
                                  ...draft.abilities.snowflare,
                                  enabled: e.target.checked,
                                },
                              },
                            })
                          }
                          className="accent-[#D92B4B]"
                        />
                      </label>
                      <label className="text-xs text-[#A8A8BC] space-y-1 block">
                        <span className="block">{copy.labels.snowflareFoods}</span>
                        <input
                          type="text"
                          dir="ltr"
                          value={draft.abilities.snowflare.foods.join(', ')}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              abilities: {
                                ...draft.abilities,
                                snowflare: {
                                  ...draft.abilities.snowflare,
                                  foods: e.target.value
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                },
                              },
                            })
                          }
                          className="w-full bg-[#0B0B11] border border-white/15 rounded-lg px-3 py-2 font-mono text-white"
                        />
                      </label>
                    </div>
                  </div>

                  {/* Desperation Dash & Adrenaline Rush */}
                  <div className="space-y-4">
                    <label className="flex items-center justify-between cursor-pointer">
                      <span className="text-sm font-semibold text-white">
                        {copy.labels.desperationDash}
                      </span>
                      <input
                        type="checkbox"
                        checked={draft.abilities.desperationDash.enabled}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            abilities: {
                              ...draft.abilities,
                              desperationDash: {
                                ...draft.abilities.desperationDash,
                                enabled: e.target.checked,
                              },
                            },
                          })
                        }
                        className="accent-[#D92B4B]"
                      />
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label className="text-xs text-[#A8A8BC] space-y-1">
                        <span className="block">{copy.labels.dashHearts}</span>
                        <input
                          type="number"
                          dir="ltr"
                          step="0.5"
                          value={draft.abilities.desperationDash.heartsThreshold}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              abilities: {
                                ...draft.abilities,
                                desperationDash: {
                                  ...draft.abilities.desperationDash,
                                  heartsThreshold: Number(e.target.value),
                                },
                              },
                            })
                          }
                          className="w-full bg-[#0B0B11] border border-white/15 rounded-lg px-3 py-2 font-mono text-white"
                        />
                      </label>
                      <label className="text-xs text-[#A8A8BC] space-y-1">
                        <span className="block">{copy.labels.dashStrength}</span>
                        <input
                          type="number"
                          dir="ltr"
                          step="0.05"
                          value={draft.abilities.desperationDash.strength}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              abilities: {
                                ...draft.abilities,
                                desperationDash: {
                                  ...draft.abilities.desperationDash,
                                  strength: Number(e.target.value),
                                },
                              },
                            })
                          }
                          className="w-full bg-[#0B0B11] border border-white/15 rounded-lg px-3 py-2 font-mono text-white"
                        />
                      </label>
                      <label className="text-xs text-[#A8A8BC] space-y-1">
                        <span className="block">{copy.labels.dashCooldown}</span>
                        <input
                          type="number"
                          dir="ltr"
                          value={draft.abilities.desperationDash.cooldownSeconds}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              abilities: {
                                ...draft.abilities,
                                desperationDash: {
                                  ...draft.abilities.desperationDash,
                                  cooldownSeconds: Number(e.target.value),
                                },
                              },
                            })
                          }
                          className="w-full bg-[#0B0B11] border border-white/15 rounded-lg px-3 py-2 font-mono text-white"
                        />
                      </label>
                    </div>

                    <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <label className="inline-flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={draft.abilities.adrenalineRush.enabled}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              abilities: {
                                ...draft.abilities,
                                adrenalineRush: {
                                  ...draft.abilities.adrenalineRush,
                                  enabled: e.target.checked,
                                },
                              },
                            })
                          }
                          className="accent-[#D92B4B]"
                        />
                        <span className="text-sm font-semibold text-white">
                          {copy.labels.adrenalineRush}
                        </span>
                      </label>
                      <label className="flex items-center gap-2 text-xs text-[#A8A8BC]">
                        <span>{copy.labels.adrenalineHearts}</span>
                        <input
                          type="number"
                          dir="ltr"
                          step="0.5"
                          value={draft.abilities.adrenalineRush.heartsThreshold}
                          onChange={(e) =>
                            setDraft({
                              ...draft,
                              abilities: {
                                ...draft.abilities,
                                adrenalineRush: {
                                  ...draft.abilities.adrenalineRush,
                                  heartsThreshold: Number(e.target.value),
                                },
                              },
                            })
                          }
                          className="w-24 bg-[#0B0B11] border border-white/15 rounded-lg px-3 py-1.5 font-mono text-white"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'item' && (
                <div className="space-y-4">
                  <label className="text-xs text-[#A8A8BC] space-y-1 block">
                    <span className="block">{copy.labels.hatName}</span>
                    <input
                      type="text"
                      dir="ltr"
                      value={draft.hat.displayName}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          hat: { ...draft.hat, displayName: e.target.value },
                        })
                      }
                      className="w-full bg-[#0B0B11] border border-white/15 rounded-lg px-3 py-2 font-mono text-white"
                    />
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="text-xs text-[#A8A8BC] space-y-1 block">
                      <span className="block">{copy.labels.hatDefense}</span>
                      <input
                        type="number"
                        dir="ltr"
                        value={draft.hat.defense}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            hat: { ...draft.hat, defense: Number(e.target.value) },
                          })
                        }
                        className="w-full bg-[#0B0B11] border border-white/15 rounded-lg px-3 py-2 font-mono text-white"
                      />
                    </label>
                    <label className="text-xs text-[#A8A8BC] space-y-1 block">
                      <span className="block">{copy.labels.hatDurability}</span>
                      <input
                        type="number"
                        dir="ltr"
                        value={draft.hat.durability}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            hat: { ...draft.hat, durability: Number(e.target.value) },
                          })
                        }
                        className="w-full bg-[#0B0B11] border border-white/15 rounded-lg px-3 py-2 font-mono text-white"
                      />
                    </label>
                  </div>
                  <label className="flex items-center justify-between pt-2 border-t border-white/10 cursor-pointer">
                    <span className="text-sm font-medium text-white">
                      {copy.labels.forcePack}
                    </span>
                    <input
                      type="checkbox"
                      checked={draft.resourcePack.force}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          resourcePack: { force: e.target.checked },
                        })
                      }
                      className="accent-[#D92B4B]"
                    />
                  </label>
                </div>
              )}

              {activeTab === 'particles' && (
                <div className="space-y-4">
                  <label className="flex items-center justify-between cursor-pointer">
                    <span className="text-sm font-semibold text-white">
                      {copy.labels.particlesEnabled}
                    </span>
                    <input
                      type="checkbox"
                      checked={draft.particles.enabled}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          particles: { ...draft.particles, enabled: e.target.checked },
                        })
                      }
                      className="accent-[#D92B4B]"
                    />
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="text-xs text-[#A8A8BC] space-y-1">
                      <span className="block">{copy.labels.particleInterval}</span>
                      <input
                        type="number"
                        dir="ltr"
                        value={draft.particles.intervalTicks}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            particles: {
                              ...draft.particles,
                              intervalTicks: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full bg-[#0B0B11] border border-white/15 rounded-lg px-3 py-2 font-mono text-white"
                      />
                    </label>
                    <label className="text-xs text-[#A8A8BC] space-y-1">
                      <span className="block">{copy.labels.particleChance}</span>
                      <input
                        type="number"
                        dir="ltr"
                        step="0.05"
                        value={draft.particles.chance}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            particles: {
                              ...draft.particles,
                              chance: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full bg-[#0B0B11] border border-white/15 rounded-lg px-3 py-2 font-mono text-white"
                      />
                    </label>
                    <label className="text-xs text-[#A8A8BC] space-y-1">
                      <span className="block">{copy.labels.particleRadius}</span>
                      <input
                        type="number"
                        dir="ltr"
                        step="0.05"
                        value={draft.particles.radius}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            particles: {
                              ...draft.particles,
                              radius: Number(e.target.value),
                            },
                          })
                        }
                        className="w-full bg-[#0B0B11] border border-white/15 rounded-lg px-3 py-2 font-mono text-white"
                      />
                    </label>
                  </div>
                  <label className="flex items-center justify-between pt-2 border-t border-white/10 cursor-pointer">
                    <span className="text-sm font-medium text-white">
                      {copy.labels.visibleToWearer}
                    </span>
                    <input
                      type="checkbox"
                      checked={draft.particles.visibleToWearer}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          particles: {
                            ...draft.particles,
                            visibleToWearer: e.target.checked,
                          },
                        })
                      }
                      className="accent-[#D92B4B]"
                    />
                  </label>
                </div>
              )}

              {activeTab === 'yaml' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={handleCopyYaml}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#1F1F2E] hover:bg-[#2A2A3D] text-white border border-white/10 transition-colors whitespace-nowrap"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-[#6EE7B7]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? copy.copiedLabel : copy.copyYamlBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadYaml}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#D4A24C] hover:bg-[#E2B25C] text-[#111118] transition-colors whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{copy.downloadYamlBtn}</span>
                    </button>
                  </div>
                  <pre
                    dir="ltr"
                    className="p-4 rounded-lg bg-[#09090E] border border-white/10 font-mono text-xs text-[#D6D6E4] overflow-x-auto max-h-[380px]"
                  >
                    {yamlOutput}
                  </pre>
                </div>
              )}
            </div>
          </div>

          {/* Right 5 Columns: Live Bedrock Tooltip + Validator */}
          <div className="lg:col-span-5 space-y-5">
            {/* Minecraft Bedrock Item Tooltip Mockup */}
            <div className="bg-[#13131C] border border-white/10 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-white">{copy.tooltipTitle}</h3>
                <button
                  type="button"
                  onClick={handleCopyYaml}
                  className="text-xs text-[#D4A24C] hover:underline whitespace-nowrap"
                >
                  {copied ? copy.copiedLabel : copy.copyYamlBtn}
                </button>
              </div>

              <div
                dir="ltr"
                data-testid="bedrock-tooltip-preview"
                className="bg-[#100010] border-2 border-[#3C0080] rounded-md p-3.5 font-mono text-xs space-y-1 shadow-lg"
              >
                <div className="text-sm">
                  {tooltipTitleSegments.map((seg, i) => (
                    <span
                      key={i}
                      style={{ color: seg.color, fontWeight: seg.bold ? 700 : 400 }}
                    >
                      {seg.text}
                    </span>
                  ))}
                </div>
                <div className="text-[#9CA3AF] text-[11px] pb-1">
                  Protection IV · Unbreaking III · Mending
                </div>
                {tooltipLoreLines.map((segments, lineIdx) => (
                  <div key={lineIdx} className="leading-snug">
                    {segments.map((seg, i) => (
                      <span
                        key={i}
                        style={{ color: seg.color, fontWeight: seg.bold ? 700 : 400 }}
                      >
                        {seg.text}
                      </span>
                    ))}
                  </div>
                ))}
                <div className="pt-1.5 text-[#5555FF] text-[11px]">
                  +{validatedConfig.hat.defense} Armor · {validatedConfig.hat.durability} Durability
                </div>
              </div>
            </div>

            {/* Validator Warnings Box */}
            <div className="bg-[#13131C] border border-white/10 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <ShieldAlert className="w-4 h-4 text-[#D4A24C]" />
                <h3 className="text-sm font-semibold text-white">{copy.warningsTitle}</h3>
              </div>

              {warnings.length === 0 ? (
                <p className="text-xs text-[#86EFAC] leading-relaxed">{copy.noWarnings}</p>
              ) : (
                <ul className="space-y-2">
                  {warnings.map((w, idx) => (
                    <li
                      key={`${w.field}-${idx}`}
                      className="text-xs text-[#FCD34D] bg-[#241B0E] border border-[#D4A24C]/30 rounded-lg px-3 py-2"
                    >
                      {lang === 'fa' ? w.reasonFa : w.reasonEn}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
