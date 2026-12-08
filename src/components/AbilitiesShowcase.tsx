import { BilingualStrings } from '../data/i18n';

interface AbilitiesShowcaseProps {
  abilitiesCopy: BilingualStrings['abilitiesSection'];
  layersCopy: BilingualStrings['viewer3d'];
}

export function AbilitiesShowcase({
  abilitiesCopy,
  layersCopy,
}: AbilitiesShowcaseProps) {
  return (
    <section id="abilities" className="py-16 lg:py-20 border-t border-white/10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-14">
        {/* Five Abilities Editorial Grid */}
        <div>
          <div className="max-w-3xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {abilitiesCopy.sectionTitle}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#A8A8BC] leading-relaxed">
              {abilitiesCopy.sectionSubtitle}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 md:grid-cols-6 gap-5">
            {abilitiesCopy.items.map((item, idx) => {
              const spanClass = idx < 2 ? 'md:col-span-3' : 'md:col-span-2';
              return (
                <article
                  key={item.id}
                  className={`${spanClass} bg-[#13131C] border border-white/10 rounded-xl p-6 flex flex-col justify-between gap-4`}
                >
                  <div>
                    <div className="text-xs text-[#D4A24C] font-mono tabular-nums">
                      0{idx + 1}. {item.trigger}
                    </div>
                    <h3 className="mt-2 font-display text-lg font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#C4C4D4] leading-relaxed">
                      {item.effect}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-white/10 text-xs text-[#9494AC] font-mono">
                    {item.mathNote}
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Token Yalda & 42-Cube Anatomy Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Token Yalda Showcase */}
          <div className="lg:col-span-5 bg-[#13131C] border border-white/10 rounded-xl p-6 flex flex-col justify-between gap-6">
            <div className="flex items-start gap-5">
              {/* Custom SVG Round Yalda Emblem */}
              <div className="shrink-0 w-20 h-20 rounded-xl bg-[#0B0B11] border border-white/10 flex items-center justify-center">
                <svg
                  viewBox="0 0 64 64"
                  className="w-14 h-14"
                  aria-label="Token Yalda Emblem"
                >
                  <circle cx="32" cy="32" r="26" fill="#2A1215" stroke="#E5B24C" strokeWidth="3.5" />
                  <circle cx="32" cy="32" r="20" fill="none" stroke="#D92B4B" strokeWidth="2" />
                  {/* Watermelon arc inside emblem */}
                  <path d="M18 35 A14 14 0 0 0 46 35 Z" fill="#2F9E44" />
                  <path d="M21 35 A11 11 0 0 0 43 35 Z" fill="#E63956" />
                  <circle cx="28" cy="38" r="1.3" fill="#18181B" />
                  <circle cx="32" cy="41" r="1.3" fill="#18181B" />
                  <circle cx="36" cy="38" r="1.3" fill="#18181B" />
                  {/* Pomegranate ruby crown above */}
                  <circle cx="32" cy="22" r="4.5" fill="#E62E4D" stroke="#E5B24C" strokeWidth="1.5" />
                </svg>
              </div>

              <div>
                <h3 className="font-display text-xl font-bold text-white">
                  {abilitiesCopy.tokenTitle}
                </h3>
                <p className="mt-2 text-sm text-[#B4B4C6] leading-relaxed">
                  {abilitiesCopy.tokenDesc}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#8E8EA6]">{abilitiesCopy.tokenIdLabel}</span>
                <span dir="ltr" className="font-mono text-[#FDE68A]">
                  yalda:token_yalda · token_yalda
                </span>
              </div>
              <p className="text-[#9E9EB4]">{abilitiesCopy.tokenStackNote}</p>
            </div>
          </div>

          {/* 42-Cube Model Anatomy Breakdown */}
          <div className="lg:col-span-7 bg-[#13131C] border border-white/10 rounded-xl p-6">
            <h3 className="font-display text-xl font-bold text-white">
              {layersCopy.layersTitle}
            </h3>
            <div className="mt-4 divide-y divide-white/10">
              {layersCopy.layers.map((layer, idx) => (
                <div
                  key={layer.name}
                  className="py-3.5 first:pt-1 last:pb-0 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2"
                >
                  <div>
                    <span className="text-sm font-semibold text-white">
                      0{idx + 1}. {layer.name}
                    </span>
                    <p className="text-xs text-[#A8A8BC] mt-1 leading-relaxed">
                      {layer.detail}
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-xs text-[#D4A24C] whitespace-nowrap shrink-0">
                    {layer.cubes}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
