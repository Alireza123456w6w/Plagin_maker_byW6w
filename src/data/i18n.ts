import { BEDROCK_VERSIONS, PLUGIN_VERSION, PMMP_VERSION } from '../logic/configEngine';

export type Language = 'en' | 'fa';

export interface BilingualStrings {
  nav: {
    overview: string;
    testLab: string;
    configStudio: string;
    install: string;
    docs: string;
    downloadCta: string;
  };
  hero: {
    metaLine: string;
    title: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    githubNote: string;
    specs: Array<{ label: string; value: string }>;
  };
  viewer3d: {
    title: string;
    subtitle: string;
    explode: string;
    wearerHead: string;
    particles: string;
    autoSpin: string;
    resetView: string;
    hideControls: string;
    showControls: string;
    yOffsetLabel: string;
    layersTitle: string;
    layers: Array<{ name: string; cubes: string; detail: string }>;
  };
  testLab: {
    sectionTitle: string;
    sectionSubtitle: string;
    arenaTitle: string;
    equipHat: string;
    unequipHat: string;
    damageSmall: string;
    damageMedium: string;
    setTwoHearts: string;
    setOneHeart: string;
    healFull: string;
    eatApple: string;
    eatGoldenApple: string;
    sneakDash: string;
    moveLeft: string;
    moveRight: string;
    resetArena: string;
    hudHelmetSlot: string;
    hudEmpty: string;
    hudDefense: string;
    hudDurability: string;
    hudExhaustion: string;
    hudDashCd: string;
    hudReady: string;
    hudSnowballs: string;
    hudTokens: string;
    statusActive: string;
    statusInactive: string;
    reasons: {
      no_hat: string;
      disabled: string;
      health_too_high: string;
      cooldown: string;
    };
    consoleTitle: string;
    consolePlaceholder: string;
    runBtn: string;
    conflictToggle: string;
    quickCmdsLabel: string;
  };
  abilitiesSection: {
    sectionTitle: string;
    sectionSubtitle: string;
    items: Array<{
      id: string;
      title: string;
      trigger: string;
      effect: string;
      mathNote: string;
    }>;
    tokenTitle: string;
    tokenDesc: string;
    tokenIdLabel: string;
    tokenStackNote: string;
  };
  configStudio: {
    sectionTitle: string;
    sectionSubtitle: string;
    applyReloadBtn: string;
    resetDefaultBtn: string;
    copyYamlBtn: string;
    copiedLabel: string;
    downloadYamlBtn: string;
    tooltipTitle: string;
    warningsTitle: string;
    noWarnings: string;
    tabs: {
      abilities: string;
      item: string;
      particles: string;
      yaml: string;
    };
    labels: {
      hatName: string;
      hatDefense: string;
      hatDurability: string;
      forcePack: string;
      winterVitality: string;
      regenAmp: string;
      exhaustionCost: string;
      frostStep: string;
      speedAmp: string;
      snowflare: string;
      snowflareFoods: string;
      desperationDash: string;
      dashHearts: string;
      dashStrength: string;
      dashCooldown: string;
      adrenalineRush: string;
      adrenalineHearts: string;
      particlesEnabled: string;
      particleInterval: string;
      particleChance: string;
      particleRadius: string;
      visibleToWearer: string;
    };
  };
  installSection: {
    sectionTitle: string;
    sectionSubtitle: string;
    downloadCardTitle: string;
    downloadCardDesc: string;
    downloadBtn: string;
    steps: Array<{ title: string; detail: string; code?: string }>;
    commandsTitle: string;
    commandsCols: [string, string, string, string];
    commands: Array<[string, string, string, string]>;
    aliasNote: string;
    troubleTitle: string;
    troubles: Array<{ problem: string; fix: string; testCmd?: string }>;
    changelogTitle: string;
    changelog: Array<{ version: string; notes: string }>;
    devTitle: string;
    devNote: string;
    licenseNote: string;
    githubKitTitle: string;
    githubKitDesc: string;
    copyReadmeEn: string;
    copyReadmeFa: string;
    creatorTitle: string;
    creatorRole: string;
    contactLabel: string;
    repoLabel: string;
  };
  footer: {
    copyright: string;
    versionNote: string;
    contactLink: string;
  };
}

export const COPY: Record<Language, BilingualStrings> = {
  en: {
    nav: {
      overview: 'Overview',
      testLab: 'Test Lab',
      configStudio: 'Config Studio',
      install: 'Install',
      docs: 'Commands & Docs',
      downloadCta: `Download ${PLUGIN_VERSION}`,
    },
    hero: {
      metaLine: `Version ${PLUGIN_VERSION} · PocketMine-MP ${PMMP_VERSION} · Bedrock ${BEDROCK_VERSIONS} · Zero Dependencies`,
      title: 'A 3D Shab-e Yalda Helmet with Five Live Combat & Survival Abilities.',
      subtitle:
        'Built for PocketMine-MP 5.22.0 with an embedded 42-cube resource pack, drifting watermelon slice particles, custom Token Yalda collectible, and full Customies / Silver Arsenal compatibility.',
      primaryCta: `Download YaldaHat.phar (${PLUGIN_VERSION})`,
      secondaryCta: 'Launch Interactive Test Lab',
      githubNote: 'Created by W6W · Self-contained resource pack · MIT Licensed · Contact: offers-pishnahadat.vercel.app',
      specs: [
        { label: 'Plugin Version', value: PLUGIN_VERSION },
        { label: 'Server API', value: `PMMP ${PMMP_VERSION}` },
        { label: 'Bedrock Client', value: BEDROCK_VERSIONS },
        { label: '3D Geometry', value: '42 Cubes · 64×64' },
      ],
    },
    viewer3d: {
      title: '42-Cube 3D Hat & Watermelon Particle Inspector',
      subtitle: 'Drag to orbit, explode layers, and calibrate Y-offset on a Bedrock head.',
      explode: 'Explode Layers',
      wearerHead: 'Wearer Head',
      particles: 'Watermelon Particles',
      autoSpin: 'Auto-Spin',
      resetView: 'Reset Camera',
      hideControls: 'Hide Controls',
      showControls: 'Show Controls',
      yOffsetLabel: 'Head Fit Y-Offset',
      layersTitle: 'Model Anatomy',
      layers: [
        {
          name: 'Fur Brim & Gold Trim',
          cubes: '16 cubes',
          detail: 'Warm fur base with braided metallic gold border sitting on the helmet line.',
        },
        {
          name: 'Red Knit Cap & Pom-Pom',
          cubes: '14 cubes',
          detail: 'Stepped crimson knit arc folding backwards to a cream-gold pom-pom.',
        },
        {
          name: 'Pomegranate & Watermelon Crest',
          cubes: '7 cubes',
          detail: 'Ruby pomegranate cluster, emerald leaves, and carved watermelon slice.',
        },
        {
          name: 'Hanging Lanterns & Rubies',
          cubes: '5 cubes',
          detail: 'Emissive Shab-e Yalda mini lanterns and faceted rubies along the brim.',
        },
      ],
    },
    testLab: {
      sectionTitle: '01. Live Ability & Console Test Lab',
      sectionSubtitle:
        'Test every v1.0.1 mechanic directly in your browser before dropping the PHAR onto your PocketMine-MP server.',
      arenaTitle: 'Bedrock 1.21.50 Player Sandbox',
      equipHat: 'Wear Yalda Hat',
      unequipHat: 'Remove Hat',
      damageSmall: 'Damage -1 Heart',
      damageMedium: 'Damage -3 Hearts',
      setTwoHearts: 'Drop to 2 Hearts',
      setOneHeart: 'Drop to 1 Heart',
      healFull: 'Reset 10 Hearts',
      eatApple: 'Eat Apple',
      eatGoldenApple: 'Eat Golden Apple',
      sneakDash: 'Sneak (Dash)',
      moveLeft: 'Step Left (A)',
      moveRight: 'Step Right (D)',
      resetArena: 'Reset Sandbox',
      hudHelmetSlot: 'Helmet Slot',
      hudEmpty: 'Empty',
      hudDefense: 'Defense',
      hudDurability: 'Durability',
      hudExhaustion: 'Exhaustion',
      hudDashCd: 'Dash Cooldown',
      hudReady: 'Ready',
      hudSnowballs: 'Snowballs Fired',
      hudTokens: 'Token Yalda',
      statusActive: 'Active',
      statusInactive: 'Inactive',
      reasons: {
        no_hat: 'Equip Yalda Hat in the helmet slot first.',
        disabled: 'Desperation Dash is disabled in config.yml.',
        health_too_high: 'Health must be below threshold hearts to dash.',
        cooldown: 'Dash is currently on cooldown.',
      },
      consoleTitle: 'PocketMine-MP 5.22.0 Console & /yalda diag',
      consolePlaceholder: 'Type /yalda list, /yalda diag, /yalda give Steve token 8 ...',
      runBtn: 'Run',
      conflictToggle: 'Simulate Pack Clash',
      quickCmdsLabel: 'Quick commands:',
    },
    abilitiesSection: {
      sectionTitle: '02. Five Abilities & Collectible Token',
      sectionSubtitle:
        'Active only while Yalda Hat (Protection IV, Unbreaking III, Mending) is equipped in the helmet slot.',
      items: [
        {
          id: 'winter-vitality',
          title: 'Winter Vitality',
          trigger: 'Passive when below full health',
          effect: 'Grants Regeneration I.',
          mathNote: '4.0 exhaustion = 1 hunger point per healed half heart',
        },
        {
          id: 'frost-step',
          title: 'Frost Step',
          trigger: 'Passive while worn',
          effect: 'Grants constant Speed I (configurable amplifier).',
          mathNote: 'Stacks cleanly with sprint and Adrenaline Rush',
        },
        {
          id: 'snowflare',
          title: 'Snowflare',
          trigger: 'Finish eating configured foods',
          effect: 'Launches a snowball projectile in your look direction.',
          mathNote: 'Default: apple · Add golden_apple via config.yml',
        },
        {
          id: 'desperation-dash',
          title: 'Desperation Dash',
          trigger: 'Start sneaking below 3 hearts',
          effect: 'Impulses player forward out of danger.',
          mathNote: '6s cooldown · Configurable strength & threshold',
        },
        {
          id: 'adrenaline-rush',
          title: 'Adrenaline Rush',
          trigger: 'At 1 heart or less',
          effect: 'Triggers panic Speed III until healed above threshold.',
          mathNote: 'Pairs with Desperation Dash for clutch escapes',
        },
      ],
      tokenTitle: 'Token Yalda (yalda:token_yalda)',
      tokenDesc:
        'A stackable collectible emblem with a gold/red name and circular Yalda insignia. It has no hardcoded passive—hand it out via /yalda give, shops, quests, or seasonal events.',
      tokenIdLabel: 'Item IDs',
      tokenStackNote: 'Stackable up to 64 · Works with /give and /yalda give (1-36)',
    },
    configStudio: {
      sectionTitle: '03. Live config.yml Studio & Tooltip Preview',
      sectionSubtitle:
        'Edit values, inspect live type/range validation warnings, preview placeholder tooltips, and hot-reload directly into the Test Lab.',
      applyReloadBtn: 'Apply & /yalda reload',
      resetDefaultBtn: 'Reset Defaults',
      copyYamlBtn: 'Copy config.yml',
      copiedLabel: 'Copied!',
      downloadYamlBtn: 'Download config.yml',
      tooltipTitle: 'Live Bedrock Tooltip Preview',
      warningsTitle: 'Validator Output',
      noWarnings: 'All values within safe bounds. Zero plugin startup warnings.',
      tabs: {
        abilities: 'Abilities',
        item: 'Hat & Pack',
        particles: 'Particles',
        yaml: 'YAML Output',
      },
      labels: {
        hatName: 'hat.display-name',
        hatDefense: 'hat.defense (1-10)',
        hatDurability: 'hat.durability (50-2000)',
        forcePack: 'resource-pack.force',
        winterVitality: 'Winter Vitality',
        regenAmp: 'amplifier (0 = Regen I, 1 = Regen II)',
        exhaustionCost: 'exhaustion-per-half-heart (0-12)',
        frostStep: 'Frost Step',
        speedAmp: 'amplifier (0 = Speed I, 1 = Speed II)',
        snowflare: 'Snowflare',
        snowflareFoods: 'foods (comma-separated, e.g. apple, golden_apple)',
        desperationDash: 'Desperation Dash',
        dashHearts: 'hearts-threshold (1-9)',
        dashStrength: 'strength (0.4-3.0)',
        dashCooldown: 'cooldown seconds (1-30)',
        adrenalineRush: 'Adrenaline Rush',
        adrenalineHearts: 'hearts-threshold (0.5-5)',
        particlesEnabled: 'Watermelon Particles (yalda:watermelon)',
        particleInterval: 'interval ticks (2-100)',
        particleChance: 'chance (0.05-1.0)',
        particleRadius: 'radius blocks (0.2-2.5)',
        visibleToWearer: 'visible-to-wearer',
      },
    },
    installSection: {
      sectionTitle: '04. Installation, Commands & Troubleshooting',
      sectionSubtitle:
        'Everything needed to deploy YaldaHat v1.0.1 on PocketMine-MP 5.22.0 and host clean documentation on GitHub.',
      downloadCardTitle: `YaldaHat.phar — Release v${PLUGIN_VERSION}`,
      downloadCardDesc:
        'Single-file PHAR with embedded resource pack, 3D attachable geometry, watermelon particle sprite, and tools/make_hat_model.py.',
      downloadBtn: 'Download from Google Drive (v1.0.1)',
      steps: [
        {
          title: 'Stop your PocketMine-MP server',
          detail: 'Always stop the server cleanly before adding or replacing PHAR plugins.',
        },
        {
          title: 'Drop YaldaHat.phar into plugins/',
          detail: 'Keep only one copy in plugins/. Nothing needs to be placed into resource_packs/.',
          code: 'plugins/YaldaHat.phar',
        },
        {
          title: 'Start server & confirm registration',
          detail: 'Check console for both startup lines and generated config at plugin_data/YaldaHat/config.yml.',
          code: 'Resource pack ready: ...\nRegistered the Yalda Hat and Token Yalda.',
        },
        {
          title: 'Rejoin with Bedrock 1.21.50 / 1.21.51',
          detail: 'Clients download the embedded pack automatically when resource-pack.force is true.',
        },
      ],
      commandsTitle: 'Commands & Permissions',
      commandsCols: ['Command', 'Description', 'Permission', 'Default'],
      commands: [
        ['/yalda list', 'Show the hat, active abilities (on/off), and token', 'yaldahat.command', 'everyone'],
        ['/yalda give <player> <hat|token|all> [amount]', 'Give items (amount 1-36)', 'yaldahat.command.give', 'op'],
        ['/yalda reload', 'Reload abilities, particles, and messages live', 'yaldahat.command.reload', 'op'],
        ['/yalda diag', 'Inspect pack order, name clashes, client versions, and items', 'yaldahat.command.diag', 'op'],
      ],
      aliasNote:
        'Alias: /yl · Standard /give also works with yalda:yalda_hat, yalda:token_yalda, yalda_hat, and token_yalda.',
      troubleTitle: 'Interactive Troubleshooting',
      troubles: [
        {
          problem: 'Hat or token invisible ("?" icon)',
          fix: 'The player declined or cached an old resource pack. Keep resource-pack.force: true and rejoin.',
          testCmd: '/yalda diag',
        },
        {
          problem: 'Icons render, but no 3D hat or watermelon particles',
          fix: 'Run /yalda diag to check pack stack order and detect another pack defining yalda_hat or yalda:watermelon.',
          testCmd: '/yalda diag',
        },
        {
          problem: 'An ability does nothing',
          fix: 'Abilities require wearing the hat in the helmet slot. Check /yalda list and confirm Dash is below 3 hearts off cooldown.',
          testCmd: '/yalda list',
        },
        {
          problem: 'Edited hat name, lore, or enchantments did not update',
          fix: 'Item metadata settings require a full server restart; previously spawned items retain their stored NBT.',
          testCmd: '/yalda reload',
        },
        {
          problem: 'Customies or Silver Arsenal console notice',
          fix: 'YaldaHat runs safely alongside both plugins without touching the block palette. Run /yalda diag if an icon conflicts.',
          testCmd: '/yalda diag',
        },
      ],
      changelogTitle: 'Changelog & Developer Notes',
      changelog: [
        {
          version: '1.0.1',
          notes:
            'Fixed a bug where a watermelon particle could occasionally be skipped for one nearby player. Resource pack version now tracks plugin version 1.0.1 so clients cleanly re-download once.',
        },
        {
          version: '1.0.0',
          notes: 'Initial release with 42-cube 3D Yalda Hat, 5 abilities, watermelon particles, and Token Yalda.',
        },
      ],
      devTitle: 'For Plugin Developers',
      devNote:
        'Call YaldaItems::create("yalda:yalda_hat") to instantiate the hat (yaldahat\\item\\YaldaHat). Abilities live in yaldahat\\ability\\HatAbilities. Build PHAR:',
      licenseNote:
        'MIT License · Registration technique inspired by Customies (MIT, © 2022 TwistedAsylumMC).',
      githubKitTitle: 'GitHub Bilingual README Export',
      githubKitDesc: 'Copy ready-to-paste bilingual Markdown for your GitHub repository.',
      copyReadmeEn: 'Copy English README.md',
      copyReadmeFa: 'Copy Persian README_FA.md',
      creatorTitle: 'Plugin Creator & Contact',
      creatorRole: 'Built by W6W for PocketMine-MP 5.22.0',
      contactLabel: 'Suggestions & Contact',
      repoLabel: 'GitHub Repository',
    },
    footer: {
      copyright: 'Created by W6W · YaldaHat for PocketMine-MP · MIT License',
      versionNote: `Release ${PLUGIN_VERSION} · API ${PMMP_VERSION}`,
      contactLink: 'offers-pishnahadat.vercel.app',
    },
  },

  fa: {
    nav: {
      overview: 'معرفی',
      testLab: 'آزمایشگاه تست',
      configStudio: 'تنظیمات',
      install: 'نصب',
      docs: 'دستورات و راهنما',
      downloadCta: `دانلود ${PLUGIN_VERSION}`,
    },
    hero: {
      metaLine: `نسخه ${PLUGIN_VERSION} · پاکت‌ماین ${PMMP_VERSION} · بدراک ${BEDROCK_VERSIONS} · بدون نیاز به پیش‌نیاز`,
      title: 'کلاه سه‌بعدی شب یلدا با پنج قابلیت زنده مبارزه و بقا در پاکت‌ماین.',
      subtitle:
        'طراحی‌شده برای PocketMine-MP 5.22.0 همراه با ریسورس‌پک داخلی ۴۲ مکعبی، ذرات معلق قاچ هندوانه، آیتم کلکسیونی توکن یلدا و سازگاری کامل با Customies و Silver Arsenal.',
      primaryCta: `دانلود YaldaHat.phar (نسخه ${PLUGIN_VERSION})`,
      secondaryCta: 'ورود به آزمایشگاه تست زنده',
      githubNote: 'ساخته‌شده توسط W6W · ریسورس‌پک خودکار · لایسنس MIT · ارتباط: offers-pishnahadat.vercel.app',
      specs: [
        { label: 'نسخه پلاگین', value: PLUGIN_VERSION },
        { label: 'نسخه سرور', value: `PMMP ${PMMP_VERSION}` },
        { label: 'کلاینت بدراک', value: BEDROCK_VERSIONS },
        { label: 'مدل سه‌بعدی', value: '۴۲ مکعب · ۶۴×۶۴' },
      ],
    },
    viewer3d: {
      title: 'نمایشگر سه‌بعدی کلاه ۴۲ مکعبی و ذرات هندوانه',
      subtitle: 'بچرخانید، لایه‌ها را باز کنید و ارتفاع قرارگیری روی سر بازیکن را تنظیم کنید.',
      explode: 'تفکیک لایه‌ها',
      wearerHead: 'نمایش روی سر',
      particles: 'ذرات هندوانه',
      autoSpin: 'چرخش خودکار',
      resetView: 'بازنشانی دوربین',
      hideControls: 'بستن کنترل‌ها',
      showControls: 'نمایش کنترل‌ها',
      yOffsetLabel: 'تنظیم ارتفاع روی سر (Y)',
      layersTitle: 'ساختار مدل سه‌بعدی',
      layers: [
        {
          name: 'لبه خزدار و نوار طلایی',
          cubes: '۱۶ مکعب',
          detail: 'حاشیه خز کرم‌رنگ با نوار طلایی متالیک که دقیقاً روی پیشانی کلاه خود قرار می‌گیرد.',
        },
        {
          name: 'بافت قرمز و منگوله پشت',
          cubes: '۱۴ مکعب',
          detail: 'کلاه بافتنی اناری‌رنگ با انحنای پله‌ای رو به عقب و منگوله طلایی-سفید.',
        },
        {
          name: 'نشان انار و قاچ هندوانه',
          cubes: '۷ مکعب',
          detail: 'خوشه انار یاقوتی، برگ‌های زمردی و قاچ هندوانه حکاکی‌شده در جلوی کلاه.',
        },
        {
          name: 'فانوس‌های آویز و یاقوت‌ها',
          cubes: '۵ مکعب',
          detail: 'فانوس‌های کوچک یلدایی با نور گرم و نگین‌های یاقوت آویزان از لبه کلاه.',
        },
      ],
    },
    testLab: {
      sectionTitle: '۰۱. آزمایشگاه زنده قابلیت‌ها و کنسول سرور',
      sectionSubtitle:
        'پیش از قرار دادن فایل PHAR در سرور پاکت‌ماین، تمام مکانیک‌های نسخه ۱.۰.۱ را همین‌جا به صورت زنده تست کنید.',
      arenaTitle: 'محیط شبیه‌سازی بازیکن بدراک ۱.۲۱.۵۰',
      equipHat: 'پوشیدن کلاه یلدا',
      unequipHat: 'برداشتن کلاه',
      damageSmall: 'آسیب ۱ قلب-',
      damageMedium: 'آسیب ۳ قلب-',
      setTwoHearts: 'تنظیم روی ۲ قلب',
      setOneHeart: 'تنظیم روی ۱ قلب',
      healFull: 'پر کردن ۱۰ قلب',
      eatApple: 'خوردن سیب',
      eatGoldenApple: 'خوردن سیب طلایی',
      sneakDash: 'نشستن / داش (Sneak)',
      moveLeft: 'حرکت چپ (A)',
      moveRight: 'حرکت راست (D)',
      resetArena: 'ریست آزمایشگاه',
      hudHelmetSlot: 'اسلات کلاه‌خود',
      hudEmpty: 'خالی',
      hudDefense: 'دفاع',
      hudDurability: 'دوام',
      hudExhaustion: 'خستگی (Exhaustion)',
      hudDashCd: 'کول‌داون داش',
      hudReady: 'آماده',
      hudSnowballs: 'گلوله‌برف پرتاب‌شده',
      hudTokens: 'توکن یلدا',
      statusActive: 'فعال',
      statusInactive: 'غیرفعال',
      reasons: {
        no_hat: 'ابتدا باید کلاه یلدا را در اسلات کلاه‌خود بپوشید.',
        disabled: 'قابلیت Desperation Dash در config.yml غیرفعال است.',
        health_too_high: 'برای داش، جان شما باید کمتر از آستانه قلب تنظیم‌شده باشد.',
        cooldown: 'قابلیت داش هنوز در زمان انتظار (Cooldown) است.',
      },
      consoleTitle: 'کنسول پاکت‌ماین ۵.۲۲.۰ و دستور \u2066/yalda diag\u2069',
      consolePlaceholder: 'تایپ کنید: \u2066/yalda diag\u2069 یا \u2066/yalda give Steve token 8\u2069 ...',
      runBtn: 'اجرا',
      conflictToggle: 'شبیه‌سازی تداخل پک',
      quickCmdsLabel: 'دستورات سریع:',
    },
    abilitiesSection: {
      sectionTitle: '۰۲. پنج قابلیت ویژه و توکن یلدا',
      sectionSubtitle:
        'این قابلیت‌ها فقط زمانی فعال می‌شوند که کلاه یلدا (Protection IV، Unbreaking III، Mending) روی سر بازیکن باشد.',
      items: [
        {
          id: 'winter-vitality',
          title: 'طراوت زمستانی (Winter Vitality)',
          trigger: 'فعال هنگام کم بودن جان',
          effect: 'افکت Regeneration I می‌دهد.',
          mathNote: 'هر نیم‌قلب درمان = ۴ واحد خستگی (۱ واحد گرسنگی)',
        },
        {
          id: 'frost-step',
          title: 'گام یخبندان (Frost Step)',
          trigger: 'همیشگی هنگام پوشیدن کلاه',
          effect: 'سرعت ثابت Speed I (قابل تغییر در تنظیمات).',
          mathNote: 'هماهنگ با دویدن و حالت آدرنالین',
        },
        {
          id: 'snowflare',
          title: 'شراره برفی (Snowflare)',
          trigger: 'پس از خوردن خوراکی‌های مجاز',
          effect: 'یک گلوله برفی در جهت نگاه شما پرتاب می‌کند.',
          mathNote: 'پیش‌فرض: apple · افزودن golden_apple در config.yml',
        },
        {
          id: 'desperation-dash',
          title: 'پرش اضطراری (Desperation Dash)',
          trigger: 'نشستن (Sneak) زیر ۳ قلب',
          effect: 'بازیکن را با شتاب به جلو پرتاب می‌کند.',
          mathNote: '۶ ثانیه کول‌داون · قدرت و آستانه قلب قابل تنظیم',
        },
        {
          id: 'adrenaline-rush',
          title: 'هجوم آدرنالین (Adrenaline Rush)',
          trigger: 'در ۱ قلب یا کمتر',
          effect: 'سرعت Speed III اضطراری تا زمان بازیابی جان.',
          mathNote: 'ترکیب فوق‌العاده با پرش اضطراری برای فرار',
        },
      ],
      tokenTitle: 'توکن یلدا (yalda:token_yalda)',
      tokenDesc:
        'آیتم کلکسیونی قابل استک شدن با نشان دایره‌ای یلدا و نام طلایی/قرمز. به خودی خود افکت ندارد تا بتوانید با دستور \u2066/yalda give\u2069 در فروشگاه‌ها، کوئست‌ها و ایونت‌های یلدایی توزیع کنید.',
      tokenIdLabel: 'شناسه آیتم‌ها',
      tokenStackNote: 'قابل استک تا ۶۴ عدد · سازگار با \u2066/give\u2069 و \u2066/yalda give\u2069 (۱ تا ۳۶)',
    },
    configStudio: {
      sectionTitle: '۰۳. استودیو تنظیمات config.yml و پیش‌نمایش تولتیپ',
      sectionSubtitle:
        'تنظیمات را ویرایش کنید، هشدارهای اعتبارسنجی خودکار را ببینید، تولتیپ واقعی ماینکرافت را بررسی کنید و مستقیم در آزمایشگاه تست اعمال نمایید.',
      applyReloadBtn: 'اعمال و اجرای \u2066/yalda reload\u2069',
      resetDefaultBtn: 'بازگردانی پیش‌فرض',
      copyYamlBtn: 'کپی config.yml',
      copiedLabel: 'کپی شد!',
      downloadYamlBtn: 'دانلود config.yml',
      tooltipTitle: 'پیش‌نمایش زنده تولتیپ در بدراک',
      warningsTitle: 'خروجی اعتبارسنجی پلاگین',
      noWarnings: 'تمام مقادیر معتبر هستند. بدون هیچ خطا یا هشدار در راه‌اندازی سرور.',
      tabs: {
        abilities: 'قابلیت‌ها',
        item: 'کلاه و ریسورس‌پک',
        particles: 'ذرات هندوانه',
        yaml: 'کد YAML',
      },
      labels: {
        hatName: 'hat.display-name',
        hatDefense: 'hat.defense (۱ تا ۱۰)',
        hatDurability: 'hat.durability (۵۰ تا ۲۰۰۰)',
        forcePack: 'resource-pack.force (اجبار ریسورس‌پک)',
        winterVitality: 'Winter Vitality (درمان)',
        regenAmp: 'amplifier (۰ = Regen I، ۱ = Regen II)',
        exhaustionCost: 'مصرف خستگی به ازای نیم‌قلب (۰ تا ۱۲)',
        frostStep: 'Frost Step (سرعت)',
        speedAmp: 'amplifier (۰ = Speed I، ۱ = Speed II)',
        snowflare: 'Snowflare (پرتاب برف)',
        snowflareFoods: 'خوراکی‌ها (با کاما جدا کنید، مثلاً apple, golden_apple)',
        desperationDash: 'Desperation Dash (داش)',
        dashHearts: 'آستانه قلب (۱ تا ۹)',
        dashStrength: 'قدرت پرش (۰.۴ تا ۳.۰)',
        dashCooldown: 'زمان انتظار به ثانیه (۱ تا ۳۰)',
        adrenalineRush: 'Adrenaline Rush (آدرنالین)',
        adrenalineHearts: 'آستانه قلب (۰.۵ تا ۵)',
        particlesEnabled: 'ذرات هندوانه (yalda:watermelon)',
        particleInterval: 'فاصله زمانی به تیک (۲ تا ۱۰۰)',
        particleChance: 'احتمال ظاهر شدن (۰.۰۵ تا ۱.۰)',
        particleRadius: 'شعاع پخش به بلاک (۰.۲ تا ۲.۵)',
        visibleToWearer: 'نمایش ذرات برای خود دارنده کلاه',
      },
    },
    installSection: {
      sectionTitle: '۰۴. راهنمای نصب، دستورات و عیب‌یابی',
      sectionSubtitle:
        'همه چیز برای راه‌اندازی سریع YaldaHat نسخه ۱.۰.۱ روی PocketMine-MP 5.22.0 و انتشار مستندات در گیت‌هاب.',
      downloadCardTitle: `فایل YaldaHat.phar — نسخه رسمی ${PLUGIN_VERSION}`,
      downloadCardDesc:
        'فایل PHAR مستقل شامل ریسورس‌پک داخلی، مدل سه‌بعدی ۴۲ مکعبی، اسپرایت هندوانه و اسکریپت tools/make_hat_model.py.',
      downloadBtn: 'دانلود مستقیم از گوگل درایو (نسخه ۱.۰.۱)',
      steps: [
        {
          title: 'سرور پاکت‌ماین را متوقف کنید',
          detail: 'پیش از قرار دادن یا جایگزینی فایل PHAR، حتماً سرور را با stop ببندید.',
        },
        {
          title: 'فایل YaldaHat.phar را در پوشه plugins قرار دهید',
          detail: 'فقط یک نسخه در plugins/ بگذارید. نیازی به قرار دادن چیزی در پوشه resource_packs/ نیست.',
          code: 'plugins/YaldaHat.phar',
        },
        {
          title: 'سرور را روشن کرده و کنسول را بررسی کنید',
          detail: 'عبارت‌های زیر در کنسول چاپ شده و فایل تنظیمات در plugin_data/YaldaHat/config.yml ساخته می‌شود.',
          code: 'Resource pack ready: ...\nRegistered the Yalda Hat and Token Yalda.',
        },
        {
          title: 'با کلاینت بدراک ۱.۲۱.۵۰ یا ۱.۲۱.۵۱ وارد شوید',
          detail: 'با فعال بودن resource-pack.force: true پکیج به صورت خودکار برای بازیکنان دانلود می‌شود.',
        },
      ],
      commandsTitle: 'دستورات و دسترسی‌ها',
      commandsCols: ['دستور', 'توضیح', 'دسترسی (Permission)', 'پیش‌فرض'],
      commands: [
        ['/yalda list', 'نمایش مشخصات کلاه، وضعیت قابلیت‌ها و توکن', 'yaldahat.command', 'همه'],
        ['/yalda give <player> <hat|token|all> [amount]', 'دادن آیتم به بازیکن (تعداد ۱ تا ۳۶)', 'yaldahat.command.give', 'ادمین (OP)'],
        ['/yalda reload', 'بارگذاری مجدد قابلیت‌ها، ذرات و پیام‌ها', 'yaldahat.command.reload', 'ادمین (OP)'],
        ['/yalda diag', 'عیب‌یابی ترتیب پک‌ها، تداخل نام‌ها و نسخه کلاینت‌ها', 'yaldahat.command.diag', 'ادمین (OP)'],
      ],
      aliasNote:
        'دستور کوتاه: \u2066/yl\u2069 · دستور معمولی \u2066/give\u2069 هم با شناسه‌های yalda:yalda_hat و yalda:token_yalda (و نام کوتاه yalda_hat / token_yalda) کار می‌کند.',
      troubleTitle: 'عیب‌یابی هوشمند مشکلات رایج',
      troubles: [
        {
          problem: 'کلاه یا توکن نامرئی است (آیکون علامت سؤال «؟»)',
          fix: 'بازیکن ریسورس‌پک را قبول نکرده یا نسخه قدیمی کش شده است. گزینه resource-pack.force: true را فعال نگه دارید و دوباره وارد شوید.',
          testCmd: '/yalda diag',
        },
        {
          problem: 'آیکون‌ها درست است اما مدل سه‌بعدی یا ذرات هندوانه دیده نمی‌شود',
          fix: 'دستور \u2066/yalda diag\u2069 را بزنید تا ترتیب پک‌ها و تداخل با سایر پک‌ها روی yalda_hat یا yalda:watermelon مشخص شود.',
          testCmd: '/yalda diag',
        },
        {
          problem: 'یکی از قابلیت‌ها عمل نمی‌کند',
          fix: 'قابلیت‌ها فقط هنگام قرار داشتن کلاه در اسلات Helmet کار می‌کنند. با \u2066/yalda list\u2069 روشن بودن آن را چک کنید (داش نیاز به زیر ۳ قلب دارد).',
          testCmd: '/yalda list',
        },
        {
          problem: 'نام، توضیحات یا انچنتمنت کلاه تغییر نکرده است',
          fix: 'تغییرات مربوط به ظاهر آیتم (hat.*) پس از ریستارت کامل سرور روی آیتم‌های جدید اعمال می‌شود.',
          testCmd: '/yalda reload',
        },
        {
          problem: 'هم‌زمانی با Customies و Silver Arsenal',
          fix: 'هر دو پلاگین در کنار YaldaHat بدون دستکاری پالت بلاک‌ها کار می‌کنند. در صورت تداخل نام، \u2066/yalda diag\u2069 را اجرا کنید.',
          testCmd: '/yalda diag',
        },
      ],
      changelogTitle: 'تغییرات نسخه‌ها و بخش توسعه‌دهندگان',
      changelog: [
        {
          version: '1.0.1',
          notes:
            'رفع باگی که باعث می‌شد ذره هندوانه گاهی برای یکی از بازیکنان نزدیک رد شود. نسخه ریسورس‌پک اکنون هماهنگ با نسخه ۱.۰.۱ پلاگین است تا کلاینت‌ها یک‌بار پک جدید را دریافت کنند.',
        },
        {
          version: '1.0.0',
          notes: 'انتشار اولیه با کلاه سه‌بعدی ۴۲ مکعبی، ۵ قابلیت ویژه، ذرات هندوانه و توکن یلدا.',
        },
      ],
      devTitle: 'برای برنامه‌نویسان (API)',
      devNote:
        'برای ساخت آیتم در کد از YaldaItems::create("yalda:yalda_hat") استفاده کنید (کلاس yaldahat\\item\\YaldaHat و قابلیت‌ها در yaldahat\\ability\\HatAbilities). دستور ساخت PHAR:',
      licenseNote:
        'لایسنس MIT · روش ثبت آیتم‌ها برگرفته از کتابخانه متن‌باز Customies (MIT, © 2022 TwistedAsylumMC).',
      githubKitTitle: 'خروجی README دوزبانه برای گیت‌هاب',
      githubKitDesc: 'متن استاندارد Markdown آماده قرار دادن در مخزن GitHub شما.',
      copyReadmeEn: 'کپی README انگلیسی',
      copyReadmeFa: 'کپی README فارسی',
      creatorTitle: 'سازنده پلاگین و راه‌های ارتباطی',
      creatorRole: 'ساخته‌شده توسط W6W برای PocketMine-MP 5.22.0',
      contactLabel: 'پیشنهادات و ارتباط با سازنده',
      repoLabel: 'مخزن گیت‌هاب',
    },
    footer: {
      copyright: 'ساخته‌شده توسط W6W · پلاگین YaldaHat برای PocketMine-MP · لایسنس MIT',
      versionNote: `نسخه ${PLUGIN_VERSION} · API ${PMMP_VERSION}`,
      contactLink: 'offers-pishnahadat.vercel.app',
    },
  },
};
