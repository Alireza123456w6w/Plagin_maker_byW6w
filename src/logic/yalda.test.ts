import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_YALDA_CONFIG,
  PLUGIN_VERSION,
  parseMinecraftFormatting,
  resolveTooltipLore,
  serializeConfigToYaml,
  validateAndClampConfig,
} from './configEngine';
import {
  applyDamage,
  createInitialPlayerState,
  eatFoodItem,
  executePluginCommand,
  getActiveEffects,
  stepSimulationTick,
  triggerSneakDash,
} from './yaldaSimulation';

test('plugin version is strictly 1.0.1', () => {
  assert.equal(PLUGIN_VERSION, '1.0.1');
  const yaml = serializeConfigToYaml(DEFAULT_YALDA_CONFIG);
  assert.match(yaml, /YaldaHat v1\.0\.1/);
});

test('config validator clamps out-of-range numbers and emits warnings', () => {
  const broken = structuredClone(DEFAULT_YALDA_CONFIG);
  broken.hat.defense = 99;
  broken.abilities.desperationDash.cooldownSeconds = 0;
  broken.hat.displayName = '   ';

  const { config, warnings } = validateAndClampConfig(broken);
  assert.equal(config.hat.defense, 10);
  assert.equal(config.abilities.desperationDash.cooldownSeconds, 1);
  assert.equal(config.hat.displayName, DEFAULT_YALDA_CONFIG.hat.displayName);
  assert.equal(warnings.length, 3);
});

test('tooltip lore resolves ability placeholders dynamically', () => {
  const custom = structuredClone(DEFAULT_YALDA_CONFIG);
  custom.abilities.frostStep.amplifier = 1; // Speed II
  custom.abilities.desperationDash.heartsThreshold = 4;

  const lore = resolveTooltipLore(custom);
  assert.ok(lore.some((line) => line.includes('Speed II')));
  assert.ok(lore.some((line) => line.includes('4 hearts')));
});

test('Minecraft formatting parser extracts colors and bold spans', () => {
  const spans = parseMinecraftFormatting('§6§lToken §cYalda');
  assert.equal(spans.length, 2);
  assert.equal(spans[0].color, '#FFAA00');
  assert.equal(spans[0].bold, true);
  assert.equal(spans[1].color, '#FF5555');
  assert.equal(spans[1].bold, false);
});

test('Winter Vitality heals half-hearts and spends hunger via 4 exhaustion = 1 hunger', () => {
  let player = createInitialPlayerState(DEFAULT_YALDA_CONFIG);
  player = applyDamage(player, 4); // 16 half hearts
  assert.equal(player.healthHalfHearts, 16);

  const step1 = stepSimulationTick(player, DEFAULT_YALDA_CONFIG, 2.6);
  assert.equal(step1.healedHalfHeart, true);
  assert.equal(step1.hungerSpent, true);
  assert.equal(step1.nextState.healthHalfHearts, 17);
  assert.equal(step1.nextState.hungerPoints, 19);
  assert.equal(step1.nextState.exhaustion, 0);
});

test('Desperation Dash only triggers below 3 hearts and respects 6s cooldown', () => {
  const playerHealthy = createInitialPlayerState(DEFAULT_YALDA_CONFIG);
  const failHealthy = triggerSneakDash(playerHealthy, DEFAULT_YALDA_CONFIG);
  assert.equal(failHealthy.dashed, false);
  assert.equal(failHealthy.reason, 'health_too_high');

  const hurtPlayer = applyDamage(playerHealthy, 16); // 4 half-hearts = 2 hearts (< 3)
  const successDash = triggerSneakDash(hurtPlayer, DEFAULT_YALDA_CONFIG);
  assert.equal(successDash.dashed, true);
  assert.ok(successDash.nextState.positionX > hurtPlayer.positionX);
  assert.equal(successDash.nextState.dashCooldownRemaining, 6);

  const failCooldown = triggerSneakDash(successDash.nextState, DEFAULT_YALDA_CONFIG);
  assert.equal(failCooldown.dashed, false);
  assert.equal(failCooldown.reason, 'cooldown');
});

test('Adrenaline Rush activates Speed III at 1 heart or less', () => {
  const player = applyDamage(createInitialPlayerState(DEFAULT_YALDA_CONFIG), 18); // 2 half-hearts = 1 heart
  const effects = getActiveEffects(player, DEFAULT_YALDA_CONFIG);
  assert.equal(effects.adrenalineActive, true);
  assert.equal(effects.speedLevel, 'III');
});

test('Snowflare launches snowball only for configured foods while hat is worn', () => {
  const player = createInitialPlayerState(DEFAULT_YALDA_CONFIG);
  const appleRes = eatFoodItem(player, 'apple', DEFAULT_YALDA_CONFIG);
  assert.equal(appleRes.snowballSpawned, true);
  assert.equal(appleRes.nextState.snowballsThrown, 1);

  const goldenRes = eatFoodItem(player, 'golden_apple', DEFAULT_YALDA_CONFIG);
  assert.equal(goldenRes.snowballSpawned, false);

  const custom = structuredClone(DEFAULT_YALDA_CONFIG);
  custom.abilities.snowflare.foods.push('golden_apple');
  const goldenCustom = eatFoodItem(player, 'golden_apple', custom);
  assert.equal(goldenCustom.snowballSpawned, true);
});

test('Console commands /yalda diag and /yalda give work as documented', () => {
  const player = createInitialPlayerState(DEFAULT_YALDA_CONFIG);
  const diag = executePluginCommand('/yalda diag', player, DEFAULT_YALDA_CONFIG, true);
  assert.ok(diag.outputs.some((o) => o.text.includes('1.0.1')));
  assert.ok(diag.outputs.some((o) => o.level === 'WARN' && o.text.includes('yalda_hat')));

  const give = executePluginCommand('/yalda give Ali token 12', player, DEFAULT_YALDA_CONFIG, false);
  assert.equal(give.nextPlayerState?.tokenCount, 16);
});
