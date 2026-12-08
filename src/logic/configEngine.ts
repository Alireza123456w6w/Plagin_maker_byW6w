export const PLUGIN_VERSION = '1.0.1' as const;
export const PMMP_VERSION = '5.22.0' as const;
export const BEDROCK_VERSIONS = '1.21.50 / 1.21.51' as const;
export const DOWNLOAD_URL =
  'https://drive.google.com/file/d/1PxFlRdARaMh0IBkjBY4YkMvnb-X7QBEM/view?usp=drivesdk' as const;
export const GITHUB_REPO_URL =
  'https://github.com/Alireza123456w6w/Plagin_maker_byW6w' as const;
export const CREATOR_NAME = 'W6W' as const;
export const CONTACT_URL = 'https://offers-pishnahadat.vercel.app' as const;
export const CREATOR_AVATAR_URL =
  './assets/aistudio/InShot_20260506_210720149_bfe90d59.jpg' as const;

export interface YaldaConfig {
  hat: {
    displayName: string;
    defense: number;
    durability: number;
    enchantments: string[];
    lore: string[];
  };
  token: {
    displayName: string;
    lore: string[];
  };
  abilities: {
    winterVitality: {
      enabled: boolean;
      amplifier: number; // 0 = Regen I, 1 = Regen II, etc.
      exhaustionPerHalfHeart: number;
    };
    frostStep: {
      enabled: boolean;
      amplifier: number; // 0 = Speed I, 1 = Speed II
    };
    snowflare: {
      enabled: boolean;
      foods: string[];
    };
    desperationDash: {
      enabled: boolean;
      heartsThreshold: number; // triggers when below this many hearts (e.g. 3)
      strength: number;
      cooldownSeconds: number;
    };
    adrenalineRush: {
      enabled: boolean;
      heartsThreshold: number; // triggers at or below this many hearts (e.g. 1)
      amplifier: number; // 2 = Speed III
    };
  };
  particles: {
    enabled: boolean;
    intervalTicks: number;
    chance: number;
    radius: number;
    visibleToWearer: boolean;
  };
  messages: {
    dashTriggered: string;
    dashCooldown: string;
    adrenalineActive: string;
    snowflareThrown: string;
  };
  resourcePack: {
    force: boolean;
  };
}

export interface ConfigValidationWarning {
  field: string;
  originalValue: string | number;
  correctedValue: string | number;
  reasonEn: string;
  reasonFa: string;
}

export const DEFAULT_YALDA_CONFIG: YaldaConfig = {
  hat: {
    displayName: '§c§lYalda Hat §6✦',
    defense: 2,
    durability: 275,
    enchantments: ['protection:4', 'unbreaking:3', 'mending:1'],
    lore: [
      '§7Shab-e Yalda Festive Crown',
      '§a• Winter Vitality: §fRegen {regen} (costs hunger)',
      '§b• Frost Step: §fSpeed {speed}',
      '§f• Snowflare: §7Eat an apple to launch a snowball',
      '§e• Desperation Dash: §7Sneak below {dash_hearts} hearts',
      '§c• Adrenaline Rush: §7Panic Speed III at <= {adrenaline_hearts} heart',
    ],
  },
  token: {
    displayName: '§6§lToken §c§lYalda',
    lore: [
      '§7Collectible Shab-e Yalda Emblem',
      '§8Trade in shops, quests & seasonal events',
    ],
  },
  abilities: {
    winterVitality: {
      enabled: true,
      amplifier: 0,
      exhaustionPerHalfHeart: 4,
    },
    frostStep: {
      enabled: true,
      amplifier: 0,
    },
    snowflare: {
      enabled: true,
      foods: ['apple'],
    },
    desperationDash: {
      enabled: true,
      heartsThreshold: 3,
      strength: 1.35,
      cooldownSeconds: 6,
    },
    adrenalineRush: {
      enabled: true,
      heartsThreshold: 1,
      amplifier: 2,
    },
  },
  particles: {
    enabled: true,
    intervalTicks: 10,
    chance: 0.45,
    radius: 0.85,
    visibleToWearer: true,
  },
  messages: {
    dashTriggered: '§e✦ Desperation Dash!',
    dashCooldown: '§cDash cooling down ({seconds}s)',
    adrenalineActive: '§c⚡ Adrenaline Rush! Speed III active',
    snowflareThrown: '§b❄ Snowflare launched!',
  },
  resourcePack: {
    force: true,
  },
};

export function toRomanLevel(amplifier: number): string {
  const level = Math.max(1, Math.min(5, Math.floor(amplifier) + 1));
  const romans = ['I', 'II', 'III', 'IV', 'V'];
  return romans[level - 1] ?? String(level);
}

function clampNumber(
  value: number,
  min: number,
  max: number,
  fallback: number,
  field: string,
  warnings: ConfigValidationWarning[],
  integer = false
): number {
  if (!Number.isFinite(value)) {
    warnings.push({
      field,
      originalValue: String(value),
      correctedValue: fallback,
      reasonEn: `Invalid number for ${field}; reset to ${fallback}.`,
      reasonFa: `مقدار نامعتبر برای ${field}؛ به ${fallback} بازنشانی شد.`,
    });
    return fallback;
  }
  const normalized = integer ? Math.round(value) : Number(value.toFixed(2));
  if (normalized < min || normalized > max) {
    const clamped = Math.max(min, Math.min(max, normalized));
    warnings.push({
      field,
      originalValue: normalized,
      correctedValue: clamped,
      reasonEn: `${field} (${normalized}) out of range [${min}..${max}]; clamped to ${clamped}.`,
      reasonFa: `مقدار ${field} (${normalized}) خارج از بازه [${min}..${max}] است؛ به ${clamped} اصلاح شد.`,
    });
    return clamped;
  }
  return normalized;
}

export function validateAndClampConfig(raw: YaldaConfig): {
  config: YaldaConfig;
  warnings: ConfigValidationWarning[];
} {
  const warnings: ConfigValidationWarning[] = [];
  const next: YaldaConfig = structuredClone(raw);

  next.hat.defense = clampNumber(
    raw.hat.defense,
    1,
    10,
    DEFAULT_YALDA_CONFIG.hat.defense,
    'hat.defense',
    warnings,
    true
  );
  next.hat.durability = clampNumber(
    raw.hat.durability,
    50,
    2000,
    DEFAULT_YALDA_CONFIG.hat.durability,
    'hat.durability',
    warnings,
    true
  );

  next.abilities.winterVitality.amplifier = clampNumber(
    raw.abilities.winterVitality.amplifier,
    0,
    3,
    0,
    'abilities.winter-vitality.amplifier',
    warnings,
    true
  );
  next.abilities.winterVitality.exhaustionPerHalfHeart = clampNumber(
    raw.abilities.winterVitality.exhaustionPerHalfHeart,
    0,
    12,
    4,
    'abilities.winter-vitality.exhaustion-per-half-heart',
    warnings
  );
  next.abilities.frostStep.amplifier = clampNumber(
    raw.abilities.frostStep.amplifier,
    0,
    4,
    0,
    'abilities.frost-step.amplifier',
    warnings,
    true
  );
  next.abilities.desperationDash.heartsThreshold = clampNumber(
    raw.abilities.desperationDash.heartsThreshold,
    1,
    9,
    3,
    'abilities.desperation-dash.hearts-threshold',
    warnings
  );
  next.abilities.desperationDash.strength = clampNumber(
    raw.abilities.desperationDash.strength,
    0.4,
    3.0,
    1.35,
    'abilities.desperation-dash.strength',
    warnings
  );
  next.abilities.desperationDash.cooldownSeconds = clampNumber(
    raw.abilities.desperationDash.cooldownSeconds,
    1,
    30,
    6,
    'abilities.desperation-dash.cooldown',
    warnings
  );
  next.abilities.adrenalineRush.heartsThreshold = clampNumber(
    raw.abilities.adrenalineRush.heartsThreshold,
    0.5,
    5,
    1,
    'abilities.adrenaline-rush.hearts-threshold',
    warnings
  );
  next.abilities.adrenalineRush.amplifier = clampNumber(
    raw.abilities.adrenalineRush.amplifier,
    0,
    4,
    2,
    'abilities.adrenaline-rush.amplifier',
    warnings,
    true
  );

  next.particles.intervalTicks = clampNumber(
    raw.particles.intervalTicks,
    2,
    100,
    10,
    'particles.interval',
    warnings,
    true
  );
  next.particles.chance = clampNumber(
    raw.particles.chance,
    0.05,
    1,
    0.45,
    'particles.chance',
    warnings
  );
  next.particles.radius = clampNumber(
    raw.particles.radius,
    0.2,
    2.5,
    0.85,
    'particles.radius',
    warnings
  );

  if (!next.hat.displayName.trim()) {
    next.hat.displayName = DEFAULT_YALDA_CONFIG.hat.displayName;
    warnings.push({
      field: 'hat.display-name',
      originalValue: '',
      correctedValue: next.hat.displayName,
      reasonEn: 'hat.display-name cannot be empty; restored default.',
      reasonFa: 'نام کلاه نمی‌تواند خالی باشد؛ مقدار پیش‌فرض بازیابی شد.',
    });
  }

  return { config: next, warnings };
}

export function resolveTooltipLore(config: YaldaConfig): string[] {
  const regen = toRomanLevel(config.abilities.winterVitality.amplifier);
  const speed = toRomanLevel(config.abilities.frostStep.amplifier);
  const dashHearts = String(config.abilities.desperationDash.heartsThreshold);
  const adrenalineHearts = String(config.abilities.adrenalineRush.heartsThreshold);

  return config.hat.lore.map((line) =>
    line
      .replaceAll('{regen}', regen)
      .replaceAll('{speed}', speed)
      .replaceAll('{dash_hearts}', dashHearts)
      .replaceAll('{adrenaline_hearts}', adrenalineHearts)
  );
}

function escapeYamlStr(value: string): string {
  return `"${value.replaceAll('"', '\\"')}"`;
}

export function serializeConfigToYaml(config: YaldaConfig): string {
  const lines: string[] = [
    `# YaldaHat v${PLUGIN_VERSION} configuration (PocketMine-MP ${PMMP_VERSION})`,
    `# plugin_data/YaldaHat/config.yml`,
    '',
    'hat:',
    `  display-name: ${escapeYamlStr(config.hat.displayName)}`,
    `  defense: ${config.hat.defense}`,
    `  durability: ${config.hat.durability}`,
    '  enchantments:',
    ...config.hat.enchantments.map((e) => `    - ${escapeYamlStr(e)}`),
    '  lore:',
    ...config.hat.lore.map((l) => `    - ${escapeYamlStr(l)}`),
    '',
    'token:',
    `  display-name: ${escapeYamlStr(config.token.displayName)}`,
    '  lore:',
    ...config.token.lore.map((l) => `    - ${escapeYamlStr(l)}`),
    '',
    'abilities:',
    '  winter-vitality:',
    `    enabled: ${config.abilities.winterVitality.enabled}`,
    `    amplifier: ${config.abilities.winterVitality.amplifier}`,
    `    exhaustion-per-half-heart: ${config.abilities.winterVitality.exhaustionPerHalfHeart}`,
    '  frost-step:',
    `    enabled: ${config.abilities.frostStep.enabled}`,
    `    amplifier: ${config.abilities.frostStep.amplifier}`,
    '  snowflare:',
    `    enabled: ${config.abilities.snowflare.enabled}`,
    '    foods:',
    ...config.abilities.snowflare.foods.map((f) => `      - ${escapeYamlStr(f)}`),
    '  desperation-dash:',
    `    enabled: ${config.abilities.desperationDash.enabled}`,
    `    hearts-threshold: ${config.abilities.desperationDash.heartsThreshold}`,
    `    strength: ${config.abilities.desperationDash.strength}`,
    `    cooldown: ${config.abilities.desperationDash.cooldownSeconds}`,
    '  adrenaline-rush:',
    `    enabled: ${config.abilities.adrenalineRush.enabled}`,
    `    hearts-threshold: ${config.abilities.adrenalineRush.heartsThreshold}`,
    `    amplifier: ${config.abilities.adrenalineRush.amplifier}`,
    '',
    'particles:',
    `  enabled: ${config.particles.enabled}`,
    `  interval: ${config.particles.intervalTicks}`,
    `  chance: ${config.particles.chance}`,
    `  radius: ${config.particles.radius}`,
    `  visible-to-wearer: ${config.particles.visibleToWearer}`,
    '',
    'messages:',
    `  dash-triggered: ${escapeYamlStr(config.messages.dashTriggered)}`,
    `  dash-cooldown: ${escapeYamlStr(config.messages.dashCooldown)}`,
    `  adrenaline-active: ${escapeYamlStr(config.messages.adrenalineActive)}`,
    `  snowflare-thrown: ${escapeYamlStr(config.messages.snowflareThrown)}`,
    '',
    'resource-pack:',
    `  force: ${config.resourcePack.force}`,
  ];
  return lines.join('\n');
}

export interface MinecraftTextSegment {
  text: string;
  color: string;
  bold: boolean;
}

const MC_COLORS: Record<string, string> = {
  '0': '#000000',
  '1': '#0000AA',
  '2': '#00AA00',
  '3': '#00AAAA',
  '4': '#AA0000',
  '5': '#AA00AA',
  '6': '#FFAA00',
  '7': '#AAAAAA',
  '8': '#555555',
  '9': '#5555FF',
  a: '#55FF55',
  b: '#55FFFF',
  c: '#FF5555',
  d: '#FF55FF',
  e: '#FFFF55',
  f: '#FFFFFF',
};

export function parseMinecraftFormatting(raw: string): MinecraftTextSegment[] {
  const segments: MinecraftTextSegment[] = [];
  let currentColor = '#FFFFFF';
  let bold = false;
  let buffer = '';

  for (let i = 0; i < raw.length; i++) {
    if (raw[i] === '§' && i + 1 < raw.length) {
      if (buffer.length > 0) {
        segments.push({ text: buffer, color: currentColor, bold });
        buffer = '';
      }
      const code = raw[i + 1].toLowerCase();
      if (MC_COLORS[code]) {
        currentColor = MC_COLORS[code];
        bold = false;
      } else if (code === 'l') {
        bold = true;
      } else if (code === 'r') {
        currentColor = '#FFFFFF';
        bold = false;
      }
      i++;
    } else {
      buffer += raw[i];
    }
  }
  if (buffer.length > 0) {
    segments.push({ text: buffer, color: currentColor, bold });
  }
  return segments;
}
