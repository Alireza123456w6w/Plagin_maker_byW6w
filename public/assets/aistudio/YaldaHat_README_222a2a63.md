# Yalda Hat for PocketMine-MP

A festive **Yalda Hat** helmet for Shab-e Yalda: a 3D hat worn on the head, five abilities, small watermelon slices that drift around the wearer, and a collectible **Token Yalda** item.

| | |
|---|---|
| **Plugin version** | 1.0.1 |
| **Server software** | PocketMine-MP **5.22.0** (API 5.22.0) |
| **Game client** | Minecraft Bedrock **1.21.50 / 1.21.51** |
| **Dependencies** | None. It builds its own resource pack and works next to Customies and Silver Arsenal. |

## 1. What you get

**Yalda Hat** (helmet): defense 2, durability 275, created with Protection IV, Unbreaking III and Mending. The tooltip lists its abilities. While it is worn in the helmet slot:

| Ability | Effect |
|---|---|
| **Winter Vitality** | Regeneration I. Every healed half heart costs hunger (4 exhaustion = 1 hunger point). |
| **Frost Step** | Speed I. |
| **Snowflare** | Finishing an apple throws a snowball in the direction you look. |
| **Desperation Dash** | Start sneaking while **below 3 hearts** to dash forward (cooldown 6 s). |
| **Adrenaline Rush** | At **1 heart or less**: panic speed (Speed III) until you heal. |

**Watermelon particles:** small watermelon slices appear around the wearer's head and fall slowly (few, natural, configurable).

**Token Yalda:** a stackable collectible with the round Yalda emblem and a gold/red name. It does nothing by itself: hand it out with `/yalda give` or from shops, quests and events.

## 2. Installation

1. Stop the server.
2. Put **`YaldaHat.phar`** into the server's `plugins/` folder (only one copy).
3. Start the server. The console shows `Resource pack ready: ...` and `Registered the Yalda Hat and Token Yalda.`
4. Players rejoin and accept the resource pack (it is required by default, `resource-pack.force: true`).

The config is created in `plugin_data/YaldaHat/config.yml`. Nothing has to be put into `resource_packs/`.

## 3. Commands and permissions

| Command | Description | Permission | Default |
|---|---|---|---|
| `/yalda list` | Show the hat, its abilities (on/off) and the token | `yaldahat.command` | everyone |
| `/yalda give <player> <hat\|token\|all> [amount]` | Give items (amount 1-36) | `yaldahat.command.give` | op |
| `/yalda reload` | Reload abilities, particles and messages | `yaldahat.command.reload` | op |
| `/yalda diag` | Diagnostics: pack order, name clashes with other packs, client versions, registered items | `yaldahat.command.diag` | op |

Alias: `/yl`. The items also work with the normal `/give`: `yalda:yalda_hat` and `yalda:token_yalda` (short names `yalda_hat`, `token_yalda`).

## 4. Configuration (`plugin_data/YaldaHat/config.yml`)

| Section | Controls | Applied |
|---|---|---|
| `hat.display-name`, `hat.defense`, `hat.durability`, `hat.enchantments`, `hat.lore` | The hat item and its tooltip | restart |
| `token.display-name`, `token.lore` | The token item | restart |
| `abilities.*` | Each ability on/off, levels, hearts thresholds, dash strength and cooldown, snowball foods | `/yalda reload` |
| `particles.*` | On/off, interval, chance, radius, visible to the wearer | `/yalda reload` |
| `messages.*` | Popup texts | `/yalda reload` |
| `resource-pack.force` | Require the pack | restart |

Examples: Speed II instead of I: `abilities.frost-step.amplifier: 1`. Golden apples also throw snowballs: add `golden_apple` to `abilities.snowflare.foods`. The tooltip placeholders `{regen} {speed} {dash_hearts} {adrenaline_hearts}` follow the ability settings.

Every value is validated: a wrong type or out-of-range number is corrected and a warning is printed, so a typo cannot crash the plugin.

## 5. How it works (and what to check in game)

* The hat and the token are custom items (the same technique as Silver Arsenal). The plugin does **not** touch the block palette.
* The worn 3D hat is a cube model (42 cubes) in the resource pack, built from the reference artwork: fur brim with gold trim, red knit hat folding backwards with a pom-pom, pomegranate, watermelon slice, leaves, hanging lanterns and rubies. It is an approximation of the artwork. The generator is included (`tools/make_hat_model.py`) so the shape and the 64x64 texture can be adjusted.
* The particle is a resource-pack particle (`yalda:watermelon`) spawned by the server.
* The model and the particle can only be judged in the game. If the hat floats too high or the particles look wrong, send a screenshot together with the `/yalda diag` output.

## 6. Troubleshooting

| Problem | Fix |
|---|---|
| Hat or token invisible, "?" icon | The player did not accept the resource pack. Keep `resource-pack.force: true`, rejoin. |
| Icons fine but no 3D hat / no particles | Run `/yalda diag`: it shows the pack order and warns when another pack defines `yalda_hat` or `yalda:watermelon`. |
| An ability does nothing | It only works while the hat is worn in the helmet slot; check `/yalda list` that it is on. Dash needs sneaking while below 3 hearts and a finished cooldown. |
| Changed name/lore/enchantments but nothing changed | Item settings apply after a full restart (items already given keep their old data). |
| Console mentions Customies | Both plugins can run together. If an item looks wrong, run `/yalda diag`. |

## 7. For developers

`YaldaItems::create("yalda:yalda_hat")` returns the hat (or `null`). The hat is an instance of `yaldahat\item\YaldaHat`. Abilities are in `yaldahat\ability\HatAbilities`.

Build: `php -d phar.readonly=0 build_phar.php YaldaHat_Source YaldaHat.phar`.

## 8. Credits and license

MIT License (see `LICENSE`). The item registration technique follows the open-source Customies library (MIT, (c) 2022 TwistedAsylumMC), see `NOTICE.md`. Hat and token artwork, watermelon sprite: supplied by the server owner.

## 9. Changelog

* **1.0.1**: a watermelon particle could occasionally be skipped for one nearby player; fixed. Resource pack version follows the plugin version, so clients download the pack again once.
* **1.0.0**: first release.
