import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Apple,
  Compass,
  Heart,
  RotateCcw,
  Shield,
  Snowflake,
  Sparkles,
  Terminal,
  Zap,
} from 'lucide-react';
import { BilingualStrings, Language } from '../data/i18n';
import {
  BEDROCK_VERSIONS,
  PLUGIN_VERSION,
  PMMP_VERSION,
  YaldaConfig,
  parseMinecraftFormatting,
} from '../logic/configEngine';
import {
  ConsoleEntry,
  SimPlayerState,
  SnowballProjectile,
  WatermelonParticle,
  applyDamage,
  createInitialPlayerState,
  eatFoodItem,
  executePluginCommand,
  getActiveEffects,
  stepSimulationTick,
  triggerSneakDash,
} from '../logic/yaldaSimulation';

interface AbilityTestLabProps {
  config: YaldaConfig;
  copy: BilingualStrings['testLab'];
  lang: Language;
  externalConsoleCmd: { id: number; cmd: string } | null;
  onTriggerReload: () => void;
}

export function AbilityTestLab({
  config,
  copy,
  lang,
  externalConsoleCmd,
  onTriggerReload,
}: AbilityTestLabProps) {
  const [player, setPlayer] = useState<SimPlayerState>(() =>
    createInitialPlayerState(config)
  );
  const [snowballs, setSnowballs] = useState<SnowballProjectile[]>([]);
  const [particles, setParticles] = useState<WatermelonParticle[]>([]);
  const [dashTrailX, setDashTrailX] = useState<number | null>(null);
  const [dummyHits, setDummyHits] = useState(0);
  const [simulateConflict, setSimulateConflict] = useState(false);
  const [cmdInput, setCmdInput] = useState('/yalda diag');
  const [consoleLog, setConsoleLog] = useState<ConsoleEntry[]>([
    {
      id: 1,
      timestamp: '03:11:42',
      level: 'INFO',
      text: `Loading YaldaHat v${PLUGIN_VERSION} for PocketMine-MP ${PMMP_VERSION} (Bedrock ${BEDROCK_VERSIONS})`,
    },
    {
      id: 2,
      timestamp: '03:11:42',
      level: 'INFO',
      text: `Resource pack ready: YaldaHat_RP (v${PLUGIN_VERSION}, force=${config.resourcePack.force})`,
    },
    {
      id: 3,
      timestamp: '03:11:42',
      level: 'INFO',
      text: `Registered the Yalda Hat and Token Yalda.`,
    },
  ]);

  const nextIdRef = useRef(10);
  const configRef = useRef(config);
  configRef.current = config;

  const playerRef = useRef(player);
  playerRef.current = player;

  const pushLog = (entries: Array<{ level: 'INFO' | 'WARN' | 'CMD'; text: string }>) => {
    const now = new Date().toTimeString().slice(0, 8);
    setConsoleLog((prev) => [
      ...prev.slice(-24),
      ...entries.map((e) => ({
        id: ++nextIdRef.current,
        timestamp: now,
        level: e.level,
        text: e.text,
      })),
    ]);
  };

  // Simulation loop: 100ms tick for Winter Vitality, Cooldown, Snowballs & Watermelon Particles
  useEffect(() => {
    let tickCounter = 0;
    const timer = window.setInterval(() => {
      tickCounter++;
      const cfg = configRef.current;

      setPlayer((prev) => {
        const res = stepSimulationTick(prev, cfg, 0.1);
        return res.nextState;
      });

      // Move snowball projectiles
      setSnowballs((prev) =>
        prev
          .map((b) => {
            const nx = b.x + b.vx * 0.1;
            const ny = b.y + b.vy * 0.1;
            const nvy = b.vy - 18 * 0.1;
            const hitDummy = Math.abs(nx - 84) < 5 && ny > 10 && ny < 56;
            if (hitDummy) {
              setDummyHits((h) => h + 1);
            }
            return {
              ...b,
              x: nx,
              y: ny,
              vy: nvy,
              active: !hitDummy && nx > 0 && nx < 98 && ny > 6,
            };
          })
          .filter((b) => b.active)
      );

      // Spawn & drift watermelon particles
      const intervalSteps = Math.max(2, Math.round(cfg.particles.intervalTicks / 2));
      const pState = playerRef.current;
      const shouldSpawn =
        pState.hatEquipped &&
        cfg.particles.enabled &&
        cfg.particles.visibleToWearer &&
        tickCounter % intervalSteps === 0 &&
        Math.random() <= cfg.particles.chance;

      setParticles((prev) => {
        const updated = prev
          .map((pt) => ({
            ...pt,
            y: pt.y - pt.vy * 0.1,
            life: pt.life - 0.1,
          }))
          .filter((pt) => pt.life > 0 && pt.y > 6);

        if (shouldSpawn) {
          const spread = cfg.particles.radius * 7;
          updated.push({
            id: ++nextIdRef.current,
            x: pState.positionX + (Math.random() * 2 - 1) * spread,
            y: pState.sneaking ? 44 : 50,
            vy: 6 + Math.random() * 4,
            life: 2.2,
          });
        }
        return updated.slice(-14);
      });
    }, 100);

    return () => window.clearInterval(timer);
  }, []);

  // Respond to external command requests from Troubleshooting section
  useEffect(() => {
    if (!externalConsoleCmd) return;
    handleRunCommand(externalConsoleCmd.cmd);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalConsoleCmd]);

  const activeEffects = useMemo(
    () => getActiveEffects(player, config),
    [player, config]
  );

  const handleToggleHat = () => {
    setPlayer((prev) => ({
      ...prev,
      hatEquipped: !prev.hatEquipped,
      sneaking: false,
    }));
  };

  const handleDamage = (halfHearts: number) => {
    setPlayer((prev) => applyDamage(prev, halfHearts));
  };

  const handleSetHearts = (targetHalfHearts: number) => {
    setPlayer((prev) => ({
      ...prev,
      healthHalfHearts: targetHalfHearts,
    }));
  };

  const handleEat = (food: 'apple' | 'golden_apple') => {
    const res = eatFoodItem(player, food, config);
    setPlayer(res.nextState);
    if (res.snowballSpawned) {
      setSnowballs((prev) => [
        ...prev,
        {
          id: ++nextIdRef.current,
          x: res.nextState.positionX + res.nextState.facing * 4,
          y: res.nextState.sneaking ? 34 : 40,
          vx: res.nextState.facing * 52,
          vy: 12,
          active: true,
        },
      ]);
    }
  };

  const handleSneakDash = () => {
    const prevX = player.positionX;
    const res = triggerSneakDash(player, config);
    setPlayer(res.nextState);
    if (res.dashed) {
      setDashTrailX(prevX);
      window.setTimeout(() => setDashTrailX(null), 450);
    } else if (res.reason) {
      pushLog([{ level: 'WARN', text: copy.reasons[res.reason] }]);
    }
    window.setTimeout(() => {
      setPlayer((p) => ({ ...p, sneaking: false }));
    }, 350);
  };

  const handleStepMove = (dir: -1 | 1) => {
    const step = 7 * activeEffects.movementMultiplier;
    setPlayer((prev) => ({
      ...prev,
      facing: dir,
      positionX: Math.max(8, Math.min(82, prev.positionX + dir * step)),
    }));
  };

  const handleRunCommand = (rawCmd: string) => {
    const clean = rawCmd.trim();
    if (!clean) return;
    pushLog([{ level: 'CMD', text: `> ${clean}` }]);
    const res = executePluginCommand(clean, playerRef.current, configRef.current, simulateConflict);
    pushLog(res.outputs);
    if (res.nextPlayerState) {
      setPlayer(res.nextPlayerState);
    }
    if (res.triggerReload) {
      onTriggerReload();
    }
  };

  const formattedEvent = useMemo(() => {
    if (!player.lastEventMessage) return null;
    return parseMinecraftFormatting(player.lastEventMessage);
  }, [player.lastEventMessage]);

  const isRtl = lang === 'fa';

  return (
    <section id="test-lab" className="py-16 lg:py-20 border-t border-white/10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="max-w-3xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {copy.sectionTitle}
          </h2>
          <p className="mt-2 text-sm sm:text-base text-[#A8A8BC] leading-relaxed">
            {copy.sectionSubtitle}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 7 Columns: Interactive Arena + Player HUD */}
          <div className="lg:col-span-7 flex flex-col bg-[#13131C] border border-white/10 rounded-xl overflow-hidden">
            <div className="px-5 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Compass className="w-4 h-4 text-[#D4A24C]" />
                <h3 className="text-sm font-semibold text-white">{copy.arenaTitle}</h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleHat}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    player.hatEquipped
                      ? 'bg-[#D92B4B] text-white hover:bg-[#C0203E]'
                      : 'bg-[#222232] text-[#E4E4EE] hover:bg-[#2E2E42]'
                  }`}
                >
                  {player.hatEquipped ? copy.unequipHat : copy.equipHat}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlayer(createInitialPlayerState(config));
                    setSnowballs([]);
                    setDummyHits(0);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#1C1C28] text-[#C8C8D8] hover:text-white border border-white/10 transition-colors whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{copy.resetArena}</span>
                </button>
              </div>
            </div>

            {/* Interactive 2D Bedrock Arena Stage */}
            <div
              dir="ltr"
              data-testid="test-arena-stage"
              className="relative h-64 bg-gradient-to-b from-[#0E1120] via-[#13182B] to-[#1A2034] overflow-hidden select-none border-b border-white/10"
            >
              {/* Subtle snow sky stars */}
              <div className="absolute inset-0 opacity-35 pointer-events-none">
                <div className="absolute top-6 left-[14%] w-1 h-1 bg-white rounded-full" />
                <div className="absolute top-12 left-[38%] w-1 h-1 bg-[#FFD166] rounded-full" />
                <div className="absolute top-5 left-[66%] w-1.5 h-1.5 bg-white rounded-full" />
                <div className="absolute top-16 left-[84%] w-1 h-1 bg-[#E63956] rounded-full" />
              </div>

              {/* Active Effects & Popup Bar */}
              <div className="absolute top-3 inset-x-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-3 text-[#D0D0DF] font-mono tabular-nums">
                  {activeEffects.regenLevel && (
                    <span className="text-[#6EE7B7]">Regen {activeEffects.regenLevel}</span>
                  )}
                  {activeEffects.speedLevel && (
                    <span className="text-[#7DD3FC]">Speed {activeEffects.speedLevel}</span>
                  )}
                  {activeEffects.adrenalineActive && (
                    <span className="text-[#F87171] font-semibold">Adrenaline Panic!</span>
                  )}
                </div>

                {formattedEvent && (
                  <div className="bg-[#0B0B11]/85 border border-white/10 px-2.5 py-1 rounded text-xs font-mono">
                    {formattedEvent.map((seg, idx) => (
                      <span
                        key={idx}
                        style={{
                          color: seg.color,
                          fontWeight: seg.bold ? 700 : 500,
                        }}
                      >
                        {seg.text}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Dash afterimage trail */}
              {dashTrailX !== null && (
                <div
                  className="absolute bottom-8 h-16 w-8 rounded bg-[#D92B4B]/40 border border-[#D4A24C]/60 transition-opacity"
                  style={{ left: `${dashTrailX}%`, transform: 'translateX(-50%)' }}
                />
              )}

              {/* Watermelon Particles (yalda:watermelon) */}
              {particles.map((pt) => (
                <div
                  key={pt.id}
                  aria-hidden="true"
                  className="absolute w-3 h-2 rounded-b-full bg-[#E63956] border-b-2 border-[#35A854]"
                  style={{
                    left: `${pt.x}%`,
                    bottom: `${pt.y}%`,
                    opacity: Math.min(1, pt.life),
                    transform: 'translate(-50%, 50%)',
                  }}
                />
              ))}

              {/* Snowflare Snowball Projectiles */}
              {snowballs.map((sb) => (
                <div
                  key={sb.id}
                  data-testid="snowball-projectile"
                  className="absolute w-3.5 h-3.5 rounded-full bg-white border border-[#BAE6FD]"
                  style={{
                    left: `${sb.x}%`,
                    bottom: `${sb.y}%`,
                    transform: 'translate(-50%, 50%)',
                  }}
                />
              ))}

              {/* Target Snowman Dummy at x = 84% */}
              <div
                className="absolute bottom-8 flex flex-col items-center"
                style={{ left: '84%', transform: 'translateX(-50%)' }}
              >
                <span className="mb-1 text-[10px] font-mono tabular-nums text-[#C8C8D8] bg-black/50 px-1.5 py-0.5 rounded">
                  Hits: {dummyHits}
                </span>
                <div className="w-7 h-7 rounded-sm bg-[#D9822B] border border-[#9C5414]" />
                <div className="w-8 h-9 rounded-sm bg-[#E2E8F0] border border-[#94A3B8]" />
                <div className="w-10 h-10 rounded-sm bg-[#CBD5E1] border border-[#94A3B8]" />
              </div>

              {/* Simulated Player Character */}
              <div
                data-testid="sim-player"
                className="absolute bottom-8 flex flex-col items-center transition-all duration-150"
                style={{
                  left: `${player.positionX}%`,
                  transform: `translateX(-50%) scaleY(${player.sneaking ? 0.84 : 1})`,
                }}
              >
                {/* Yalda Hat 2D Pixel Silhouette when worn */}
                {player.hatEquipped && (
                  <div className="relative flex flex-col items-center -mb-1 z-10">
                    <div className="w-7 h-3 bg-[#B81D38] rounded-t-md border-t border-r border-[#D92B4B]" />
                    <div className="w-10 h-1.5 bg-[#F3ECE2] border-b-2 border-[#E5B24C] rounded-xs" />
                    <div className="absolute -top-0.5 -left-1.5 w-2.5 h-2.5 bg-[#E62E4D] rounded-xs border border-[#E5B24C]" />
                    <div className="absolute -top-0.5 -right-1.5 w-2.5 h-2 bg-[#35A854] border-t-2 border-[#E63956]" />
                  </div>
                )}
                {/* Head */}
                <div className="w-7 h-7 bg-[#C79B74] border border-[#7A583B] relative">
                  <div className="w-full h-2 bg-[#3B281E]" />
                  <div
                    className={`absolute top-3 w-1.5 h-1 bg-[#1E3A8A] ${
                      player.facing === 1 ? 'right-1' : 'left-1'
                    }`}
                  />
                </div>
                {/* Torso */}
                <div className="w-7 h-8 bg-[#0EA5E9] border border-[#0369A1]" />
                {/* Legs */}
                <div className="w-7 h-7 bg-[#312E81] border border-[#1E1B4B]" />
              </div>

              {/* Ground Block Strip */}
              <div className="absolute bottom-0 inset-x-0 h-8 bg-[#23324A] border-t-4 border-[#E2E8F0]/80" />
            </div>

            {/* Minecraft Bedrock Status HUD */}
            <div className="p-4 sm:p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Hearts & Armor */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#B6B6C8]">
                    <span className="inline-flex items-center gap-1.5">
                      <Heart className="w-3.5 h-3.5 text-[#EF4444]" />
                      <span className="font-mono tabular-nums">
                        {(player.healthHalfHearts / 2).toFixed(1)} / 10.0
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-mono tabular-nums">
                      <Shield className="w-3.5 h-3.5 text-[#94A3B8]" />
                      <span>
                        {copy.hudDefense}: {player.hatEquipped ? config.hat.defense : 0}
                      </span>
                    </span>
                  </div>
                  <div dir="ltr" className="flex items-center gap-1" aria-label="Health hearts">
                    {Array.from({ length: 10 }).map((_, i) => {
                      const hpForHeart = player.healthHalfHearts - i * 2;
                      const full = hpForHeart >= 2;
                      const half = hpForHeart === 1;
                      return (
                        <div
                          key={i}
                          className="w-4 h-4 rounded-xs border border-white/15 bg-[#1C1C28] overflow-hidden flex"
                        >
                          <div
                            className={`h-full ${
                              full ? 'w-full bg-[#EF4444]' : half ? 'w-1/2 bg-[#EF4444]' : 'w-0'
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Hunger & Exhaustion */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-[#B6B6C8]">
                    <span className="font-mono tabular-nums">
                      {(player.hungerPoints / 2).toFixed(1)} / 10.0
                    </span>
                    <span className="font-mono tabular-nums">
                      {copy.hudExhaustion}: {player.exhaustion.toFixed(1)} / 4.0
                    </span>
                  </div>
                  <div dir="ltr" className="flex items-center gap-1" aria-label="Hunger shanks">
                    {Array.from({ length: 10 }).map((_, i) => {
                      const val = player.hungerPoints - i * 2;
                      const full = val >= 2;
                      const half = val === 1;
                      return (
                        <div
                          key={i}
                          className="w-4 h-4 rounded-xs border border-white/15 bg-[#1C1C28] overflow-hidden flex"
                        >
                          <div
                            className={`h-full ${
                              full ? 'w-full bg-[#D97706]' : half ? 'w-1/2 bg-[#D97706]' : 'w-0'
                            }`}
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Quick Test Controls */}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleDamage(2)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#1F1F2E] hover:bg-[#2B2B3F] text-[#E4E4EE] border border-white/10 transition-colors whitespace-nowrap"
                >
                  {copy.damageSmall}
                </button>
                <button
                  type="button"
                  onClick={() => handleDamage(6)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#1F1F2E] hover:bg-[#2B2B3F] text-[#E4E4EE] border border-white/10 transition-colors whitespace-nowrap"
                >
                  {copy.damageMedium}
                </button>
                <button
                  type="button"
                  onClick={() => handleSetHearts(4)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#1F1F2E] hover:bg-[#2B2B3F] text-[#FCD34D] border border-white/10 transition-colors whitespace-nowrap"
                >
                  {copy.setTwoHearts}
                </button>
                <button
                  type="button"
                  onClick={() => handleSetHearts(2)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#1F1F2E] hover:bg-[#2B2B3F] text-[#FCA5A5] border border-white/10 transition-colors whitespace-nowrap"
                >
                  {copy.setOneHeart}
                </button>
                <button
                  type="button"
                  onClick={() => handleSetHearts(20)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#1F1F2E] hover:bg-[#2B2B3F] text-[#6EE7B7] border border-white/10 transition-colors whitespace-nowrap"
                >
                  {copy.healFull}
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleEat('apple')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#D92B4B]/15 hover:bg-[#D92B4B]/25 text-[#FDA4AF] border border-[#D92B4B]/30 transition-colors whitespace-nowrap"
                >
                  <Apple className="w-3.5 h-3.5" />
                  <span>{copy.eatApple}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleEat('golden_apple')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#D4A24C]/15 hover:bg-[#D4A24C]/25 text-[#FDE68A] border border-[#D4A24C]/30 transition-colors whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{copy.eatGoldenApple}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSneakDash}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#D4A24C] hover:bg-[#E2B25C] text-[#111118] transition-colors whitespace-nowrap"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{copy.sneakDash}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleStepMove(-1)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#1B1B26] hover:bg-[#272738] text-[#D2D2E0] border border-white/10 transition-colors whitespace-nowrap"
                >
                  {copy.moveLeft}
                </button>
                <button
                  type="button"
                  onClick={() => handleStepMove(1)}
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#1B1B26] hover:bg-[#272738] text-[#D2D2E0] border border-white/10 transition-colors whitespace-nowrap"
                >
                  {copy.moveRight}
                </button>
              </div>

              {/* Compact Telemetry Summary Table (Unboxed Hairline Dividers) */}
              <div className="pt-2 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className="text-[#8E8EA6] block">{copy.hudHelmetSlot}</span>
                  <span className="font-mono text-white mt-0.5 block">
                    {player.hatEquipped ? 'yalda:yalda_hat' : copy.hudEmpty}
                  </span>
                </div>
                <div>
                  <span className="text-[#8E8EA6] block">{copy.hudDurability}</span>
                  <span className="font-mono tabular-nums text-white mt-0.5 block">
                    {player.hatDurability} / {config.hat.durability}
                  </span>
                </div>
                <div>
                  <span className="text-[#8E8EA6] block">{copy.hudDashCd}</span>
                  <span className="font-mono tabular-nums text-white mt-0.5 block">
                    {player.dashCooldownRemaining > 0
                      ? `${player.dashCooldownRemaining.toFixed(1)}s`
                      : copy.hudReady}
                  </span>
                </div>
                <div>
                  <span className="text-[#8E8EA6] block">
                    {copy.hudSnowballs} · {copy.hudTokens}
                  </span>
                  <span className="font-mono tabular-nums text-white mt-0.5 block">
                    {player.snowballsThrown} · {player.tokenCount}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right 5 Columns: PocketMine-MP 5.22.0 Console Emulator */}
          <div className="lg:col-span-5 flex flex-col bg-[#101017] border border-white/10 rounded-xl overflow-hidden">
            <div className="px-4 py-3.5 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[#D92B4B]" />
                <h3 className="text-sm font-semibold text-white">{copy.consoleTitle}</h3>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-[#C4C4D4] cursor-pointer">
                <input
                  type="checkbox"
                  checked={simulateConflict}
                  onChange={(e) => setSimulateConflict(e.target.checked)}
                  className="accent-[#D92B4B] rounded"
                />
                <span>{copy.conflictToggle}</span>
              </label>
            </div>

            {/* Console Output Log */}
            <div
              dir="ltr"
              data-testid="pmmp-console-log"
              className="flex-1 min-h-[260px] max-h-[340px] overflow-y-auto p-4 font-mono text-xs space-y-1.5 bg-[#0A0A0F]"
            >
              {consoleLog.map((entry) => (
                <div key={entry.id} className="leading-relaxed break-words">
                  <span className="text-[#6B6B82]">[{entry.timestamp}] </span>
                  <span
                    className={
                      entry.level === 'WARN'
                        ? 'text-[#FBBF24]'
                        : entry.level === 'CMD'
                        ? 'text-[#7DD3FC]'
                        : 'text-[#A7F3D0]'
                    }
                  >
                    [{entry.level}]
                  </span>{' '}
                  <span className="text-[#E4E4EE]">{entry.text}</span>
                </div>
              ))}
            </div>

            {/* Quick Command Buttons */}
            <div className="px-4 py-2.5 border-t border-white/10 bg-[#13131C]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-[#8E8EA6] me-1">
                  {copy.quickCmdsLabel}
                </span>
                {[
                  '/yalda list',
                  '/yalda diag',
                  '/yalda give Steve token 8',
                  '/yalda reload',
                  '/give @p yalda:yalda_hat',
                ].map((qcmd) => (
                  <button
                    key={qcmd}
                    type="button"
                    dir="ltr"
                    onClick={() => handleRunCommand(qcmd)}
                    className="px-2 py-1 rounded bg-[#1D1D2B] hover:bg-[#29293D] text-[11px] font-mono text-[#D6D6E6] transition-colors whitespace-nowrap"
                  >
                    {qcmd}
                  </button>
                ))}
              </div>
            </div>

            {/* Command Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleRunCommand(cmdInput);
              }}
              className="p-3 border-t border-white/10 flex items-center gap-2 bg-[#14141E]"
            >
              <input
                type="text"
                dir="ltr"
                value={cmdInput}
                onChange={(e) => setCmdInput(e.target.value)}
                placeholder={copy.consolePlaceholder}
                aria-label={copy.consoleTitle}
                className="flex-1 bg-[#0B0B11] border border-white/15 focus:border-[#D92B4B] outline-none rounded-lg px-3 py-2 text-xs font-mono text-white"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#D92B4B] hover:bg-[#C0203E] text-white transition-colors whitespace-nowrap shrink-0"
              >
                {copy.runBtn}
              </button>
            </form>

            {/* Quick ability summary footer inside console column */}
            <div className="px-4 py-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#9A9AB0]">
              <span className="inline-flex items-center gap-1.5">
                <Snowflake className="w-3.5 h-3.5 text-[#7DD3FC]" />
                <span>
                  {isRtl
                    ? `نسخه پلاگین ${PLUGIN_VERSION} تایید شده`
                    : `Plugin v${PLUGIN_VERSION} verified`}
                </span>
              </span>
              <span className="font-mono tabular-nums">
                {activeEffects.dashReady ? copy.hudReady : `${player.dashCooldownRemaining.toFixed(1)}s`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
