import {
  BEDROCK_VERSIONS,
  PLUGIN_VERSION,
  PMMP_VERSION,
  YaldaConfig,
  toRomanLevel,
} from './configEngine';

export interface SimPlayerState {
  hatEquipped: boolean;
  hatDurability: number;
  healthHalfHearts: number; // 0..20 (10 hearts = 20 half hearts)
  hungerPoints: number; // 0..20 (10 shanks = 20)
  exhaustion: number; // 0..4 (4 exhaustion = 1 hunger point)
  positionX: number; // 0..100 arena units
  facing: 1 | -1;
  sneaking: boolean;
  dashCooldownRemaining: number; // seconds
  regenAccumulator: number; // seconds
  tokenCount: number;
  snowballsThrown: number;
  watermelonParticlesSpawned: number;
  lastEventMessage: string | null;
}

export interface SnowballProjectile {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  active: boolean;
}

export interface WatermelonParticle {
  id: number;
  x: number;
  y: number;
  vy: number;
  life: number;
}

export interface ConsoleEntry {
  id: number;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'CMD';
  text: string;
}

export interface ActiveEffectsSummary {
  regenLevel: string | null;
  speedLevel: string | null;
  adrenalineActive: boolean;
  dashReady: boolean;
  dashBlockedReason: 'no_hat' | 'disabled' | 'health_too_high' | 'cooldown' | null;
  movementMultiplier: number;
}

export function createInitialPlayerState(config: YaldaConfig): SimPlayerState {
  return {
    hatEquipped: true,
    hatDurability: config.hat.durability,
    healthHalfHearts: 20,
    hungerPoints: 20,
    exhaustion: 0,
    positionX: 28,
    facing: 1,
    sneaking: false,
    dashCooldownRemaining: 0,
    regenAccumulator: 0,
    tokenCount: 4,
    snowballsThrown: 0,
    watermelonParticlesSpawned: 0,
    lastEventMessage: null,
  };
}

export function getActiveEffects(
  player: SimPlayerState,
  config: YaldaConfig
): ActiveEffectsSummary {
  const hearts = player.healthHalfHearts / 2;

  if (!player.hatEquipped) {
    return {
      regenLevel: null,
      speedLevel: null,
      adrenalineActive: false,
      dashReady: false,
      dashBlockedReason: 'no_hat',
      movementMultiplier: 1,
    };
  }

  const regenLevel =
    config.abilities.winterVitality.enabled && player.healthHalfHearts < 20
      ? toRomanLevel(config.abilities.winterVitality.amplifier)
      : null;

  const adrenalineActive =
    config.abilities.adrenalineRush.enabled &&
    hearts <= config.abilities.adrenalineRush.heartsThreshold;

  let speedAmplifier = -1;
  if (config.abilities.frostStep.enabled) {
    speedAmplifier = Math.max(speedAmplifier, config.abilities.frostStep.amplifier);
  }
  if (adrenalineActive) {
    speedAmplifier = Math.max(speedAmplifier, config.abilities.adrenalineRush.amplifier);
  }

  const speedLevel = speedAmplifier >= 0 ? toRomanLevel(speedAmplifier) : null;
  const movementMultiplier = speedAmplifier >= 0 ? 1 + (speedAmplifier + 1) * 0.2 : 1;

  let dashBlockedReason: ActiveEffectsSummary['dashBlockedReason'] = null;
  if (!config.abilities.desperationDash.enabled) {
    dashBlockedReason = 'disabled';
  } else if (hearts >= config.abilities.desperationDash.heartsThreshold) {
    dashBlockedReason = 'health_too_high';
  } else if (player.dashCooldownRemaining > 0) {
    dashBlockedReason = 'cooldown';
  }

  return {
    regenLevel,
    speedLevel,
    adrenalineActive,
    dashReady: dashBlockedReason === null,
    dashBlockedReason,
    movementMultiplier,
  };
}

export function applyDamage(
  player: SimPlayerState,
  halfHearts: number
): SimPlayerState {
  const nextHealth = Math.max(1, player.healthHalfHearts - Math.max(1, halfHearts));
  const durabilityCost = player.hatEquipped ? 1 : 0;
  return {
    ...player,
    healthHalfHearts: nextHealth,
    hatDurability: Math.max(1, player.hatDurability - durabilityCost),
  };
}

export function triggerSneakDash(
  player: SimPlayerState,
  config: YaldaConfig
): { nextState: SimPlayerState; dashed: boolean; reason: ActiveEffectsSummary['dashBlockedReason'] } {
  const effects = getActiveEffects(player, config);
  if (!effects.dashReady) {
    const msg =
      effects.dashBlockedReason === 'cooldown'
        ? config.messages.dashCooldown.replace(
            '{seconds}',
            player.dashCooldownRemaining.toFixed(1)
          )
        : null;
    return {
      nextState: {
        ...player,
        sneaking: true,
        lastEventMessage: msg ?? player.lastEventMessage,
      },
      dashed: false,
      reason: effects.dashBlockedReason,
    };
  }

  const dashDistance = 12 * config.abilities.desperationDash.strength;
  const nextX = Math.max(6, Math.min(92, player.positionX + player.facing * dashDistance));
  return {
    nextState: {
      ...player,
      sneaking: true,
      positionX: nextX,
      dashCooldownRemaining: config.abilities.desperationDash.cooldownSeconds,
      lastEventMessage: config.messages.dashTriggered,
    },
    dashed: true,
    reason: null,
  };
}

export function eatFoodItem(
  player: SimPlayerState,
  foodId: string,
  config: YaldaConfig
): { nextState: SimPlayerState; snowballSpawned: boolean } {
  const cleanFood = foodId.replace(/^minecraft:/, '').toLowerCase();
  const hungerRestore = cleanFood === 'golden_apple' ? 4 : 4;
  const nextHunger = Math.min(20, player.hungerPoints + hungerRestore);
  const nextHealth =
    cleanFood === 'golden_apple'
      ? Math.min(20, player.healthHalfHearts + 4)
      : player.healthHalfHearts;

  const canSnowflare =
    player.hatEquipped &&
    config.abilities.snowflare.enabled &&
    config.abilities.snowflare.foods.some(
      (f) => f.replace(/^minecraft:/, '').toLowerCase() === cleanFood
    );

  return {
    nextState: {
      ...player,
      hungerPoints: nextHunger,
      healthHalfHearts: nextHealth,
      snowballsThrown: player.snowballsThrown + (canSnowflare ? 1 : 0),
      lastEventMessage: canSnowflare
        ? config.messages.snowflareThrown
        : player.lastEventMessage,
    },
    snowballSpawned: canSnowflare,
  };
}

export function stepSimulationTick(
  player: SimPlayerState,
  config: YaldaConfig,
  dtSeconds: number
): { nextState: SimPlayerState; healedHalfHeart: boolean; hungerSpent: boolean } {
  let nextCooldown = Math.max(0, player.dashCooldownRemaining - dtSeconds);
  let nextHealth = player.healthHalfHearts;
  let nextHunger = player.hungerPoints;
  let nextExhaustion = player.exhaustion;
  let nextRegenAcc = player.regenAccumulator;
  let healedHalfHeart = false;
  let hungerSpent = false;

  if (
    player.hatEquipped &&
    config.abilities.winterVitality.enabled &&
    nextHealth < 20 &&
    nextHunger > 0
  ) {
    // PocketMine Regeneration I heals every ~2.5s (50 ticks), faster at higher amp
    const interval = Math.max(
      0.6,
      2.5 / (config.abilities.winterVitality.amplifier + 1)
    );
    nextRegenAcc += dtSeconds;
    if (nextRegenAcc >= interval) {
      nextRegenAcc -= interval;
      nextHealth = Math.min(20, nextHealth + 1);
      healedHalfHeart = true;

      nextExhaustion += config.abilities.winterVitality.exhaustionPerHalfHeart;
      while (nextExhaustion >= 4 && nextHunger > 0) {
        nextExhaustion -= 4;
        nextHunger = Math.max(0, nextHunger - 1);
        hungerSpent = true;
      }
    }
  } else {
    nextRegenAcc = 0;
  }

  return {
    nextState: {
      ...player,
      healthHalfHearts: nextHealth,
      hungerPoints: nextHunger,
      exhaustion: Number(nextExhaustion.toFixed(2)),
      dashCooldownRemaining: Number(nextCooldown.toFixed(2)),
      regenAccumulator: Number(nextRegenAcc.toFixed(3)),
    },
    healedHalfHeart,
    hungerSpent,
  };
}

export interface CommandExecutionResult {
  outputs: Array<{ level: 'INFO' | 'WARN'; text: string }>;
  nextPlayerState?: SimPlayerState;
  triggerReload?: boolean;
}

export function executePluginCommand(
  rawCommand: string,
  player: SimPlayerState,
  config: YaldaConfig,
  simulatePackConflict: boolean
): CommandExecutionResult {
  const trimmed = rawCommand.trim();
  const normalized = trimmed.startsWith('/') ? trimmed.slice(1) : trimmed;
  const parts = normalized.split(/\s+/).filter(Boolean);
  const root = (parts[0] ?? '').toLowerCase();

  if (root === 'give') {
    const itemArg = (parts[2] ?? '').toLowerCase();
    const amount = Math.max(1, Math.min(64, Number(parts[3] ?? 1) || 1));
    if (itemArg === 'yalda:yalda_hat' || itemArg === 'yalda_hat') {
      return {
        outputs: [
          {
            level: 'INFO',
            text: `Gave [Yalda Hat x1] (yalda:yalda_hat) to ${parts[1] ?? '@p'}.`,
          },
        ],
        nextPlayerState: {
          ...player,
          hatEquipped: true,
          hatDurability: config.hat.durability,
        },
      };
    }
    if (itemArg === 'yalda:token_yalda' || itemArg === 'token_yalda') {
      return {
        outputs: [
          {
            level: 'INFO',
            text: `Gave [Token Yalda x${amount}] (yalda:token_yalda) to ${parts[1] ?? '@p'}.`,
          },
        ],
        nextPlayerState: {
          ...player,
          tokenCount: player.tokenCount + amount,
        },
      };
    }
    return {
      outputs: [
        {
          level: 'WARN',
          text: `Unknown item "${parts[2] ?? ''}". Try yalda:yalda_hat or yalda:token_yalda.`,
        },
      ],
    };
  }

  if (root !== 'yalda' && root !== 'yl') {
    return {
      outputs: [
        {
          level: 'WARN',
          text: `Unknown command "${root}". Try /yalda list, /yalda give, /yalda reload, or /yalda diag.`,
        },
      ],
    };
  }

  const sub = (parts[1] ?? 'list').toLowerCase();

  if (sub === 'list') {
    const status = (on: boolean) => (on ? 'ON' : 'OFF');
    return {
      outputs: [
        {
          level: 'INFO',
          text: `--- YaldaHat v${PLUGIN_VERSION} Items & Abilities ---`,
        },
        {
          level: 'INFO',
          text: `• yalda:yalda_hat (Defense ${config.hat.defense}, Durability ${config.hat.durability})`,
        },
        {
          level: 'INFO',
          text: `  Winter Vitality: ${status(config.abilities.winterVitality.enabled)} | Frost Step: ${status(config.abilities.frostStep.enabled)} | Snowflare: ${status(config.abilities.snowflare.enabled)}`,
        },
        {
          level: 'INFO',
          text: `  Desperation Dash: ${status(config.abilities.desperationDash.enabled)} (<${config.abilities.desperationDash.heartsThreshold} hearts, ${config.abilities.desperationDash.cooldownSeconds}s) | Adrenaline Rush: ${status(config.abilities.adrenalineRush.enabled)}`,
        },
        {
          level: 'INFO',
          text: `• yalda:token_yalda (Stackable collectible emblem)`,
        },
      ],
    };
  }

  if (sub === 'give') {
    const target = parts[2] ?? 'Steve';
    const item = (parts[3] ?? 'all').toLowerCase();
    const rawAmount = Number(parts[4] ?? 1);
    const amount = Number.isFinite(rawAmount) ? Math.max(1, Math.min(36, Math.round(rawAmount))) : 1;

    if (!['hat', 'token', 'all'].includes(item)) {
      return {
        outputs: [
          {
            level: 'WARN',
            text: `Usage: /yalda give <player> <hat|token|all> [1-36]`,
          },
        ],
      };
    }

    const gaveHat = item === 'hat' || item === 'all';
    const gaveToken = item === 'token' || item === 'all';

    return {
      outputs: [
        {
          level: 'INFO',
          text: `Given ${gaveHat ? 'Yalda Hat (x1)' : ''}${gaveHat && gaveToken ? ' + ' : ''}${gaveToken ? `Token Yalda (x${amount})` : ''} to ${target}.`,
        },
      ],
      nextPlayerState: {
        ...player,
        hatEquipped: gaveHat ? true : player.hatEquipped,
        hatDurability: gaveHat ? config.hat.durability : player.hatDurability,
        tokenCount: gaveToken ? player.tokenCount + amount : player.tokenCount,
      },
    };
  }

  if (sub === 'reload') {
    return {
      outputs: [
        {
          level: 'INFO',
          text: `[YaldaHat v${PLUGIN_VERSION}] Reloaded abilities, particles, and messages from plugin_data/YaldaHat/config.yml.`,
        },
        {
          level: 'INFO',
          text: `Note: hat.* and token.* item metadata apply after a full server restart.`,
        },
      ],
      triggerReload: true,
    };
  }

  if (sub === 'diag') {
    const outputs: Array<{ level: 'INFO' | 'WARN'; text: string }> = [
      {
        level: 'INFO',
        text: `=== YaldaHat Diagnostics (v${PLUGIN_VERSION}) ===`,
      },
      {
        level: 'INFO',
        text: `Server: PocketMine-MP ${PMMP_VERSION} (API ${PMMP_VERSION}) | Client: Bedrock ${BEDROCK_VERSIONS}`,
      },
      {
        level: 'INFO',
        text: `Resource Pack: YaldaHat_RP v${PLUGIN_VERSION} | force=${config.resourcePack.force} | Stack order: #1`,
      },
      {
        level: 'INFO',
        text: `Registered items: yalda:yalda_hat (worn 42-cube attachable), yalda:token_yalda`,
      },
      {
        level: 'INFO',
        text: `Registered particle: yalda:watermelon (interval=${config.particles.intervalTicks}t, chance=${config.particles.chance})`,
      },
    ];

    if (simulatePackConflict) {
      outputs.push({
        level: 'WARN',
        text: `CONFLICT DETECTED: Secondary pack "CustomiesExtras_RP" overrides identifier "yalda_hat" and particle "yalda:watermelon"! Move YaldaHat_RP above conflicting packs.`,
      });
    } else {
      outputs.push({
        level: 'INFO',
        text: `Pack clash check: 0 conflicts with Customies or Silver Arsenal.`,
      });
    }
    return { outputs };
  }

  return {
    outputs: [
      {
        level: 'WARN',
        text: `Unknown subcommand "${sub}". Available: list, give, reload, diag`,
      },
    ],
  };
}
