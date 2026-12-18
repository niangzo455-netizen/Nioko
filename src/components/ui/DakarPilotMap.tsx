import { PILOT_ZONES } from '@/src/config/app';
import type { PilotZoneId } from '@/src/types';

interface DakarPilotMapProps {
  selectedZone: PilotZoneId | 'toutes';
  onSelectZone: (zone: PilotZoneId) => void;
  variant?: 'light' | 'dark';
  compact?: boolean;
}

/**
 * Schéma géométrique interactif de la zone pilote NIOKO à Dakar Nord.
 * Représentation illustrative (Cambérène 2, Yoff, Parcelles Assainies) sans API externe.
 */
export function DakarPilotMap({
  selectedZone,
  onSelectZone,
  variant = 'light',
  compact = false,
}: DakarPilotMapProps) {
  const isDark = variant === 'dark';

  return (
    <div
      className={`rounded-[20px] border overflow-hidden ${
        isDark
          ? 'bg-[#0C2A25] border-[#1F564D] text-white'
          : 'bg-[#FAF9F6] border-[#E2E0D8] text-[#222B2A]'
      }`}
    >
      <div className={`relative w-full ${compact ? 'aspect-[16/9]' : 'aspect-[16/10] sm:aspect-[2/1]'}`}>
        <svg
          viewBox="0 0 640 320"
          className="w-full h-full block"
          role="img"
          aria-label="Carte schématique de la zone pilote Dakar Nord : Cambérène 2, Yoff et Parcelles Assainies"
        >
          {/* Ocean north edge */}
          <path
            d="M0 0 H640 V78 C540 62, 430 92, 310 74 C190 56, 95 104, 0 88 Z"
            fill={isDark ? '#123C35' : '#E3ECE9'}
          />
          {/* Coastline */}
          <path
            d="M0 88 C95 104, 190 56, 310 74 C430 92, 540 62, 640 78"
            fill="none"
            stroke={isDark ? '#2A6A5F' : '#B8CEC7'}
            strokeWidth="2"
          />

          {/* Subtle urban grid */}
          {Array.from({ length: 12 }).map((_, i) => (
            <line
              key={`v-${i}`}
              x1={(i + 1) * 52}
              y1="74"
              x2={(i + 1) * 52}
              y2="320"
              stroke={isDark ? 'rgba(185,243,107,0.06)' : 'rgba(18,60,53,0.06)'}
              strokeWidth="1"
            />
          ))}
          {Array.from({ length: 5 }).map((_, i) => (
            <line
              key={`h-${i}`}
              x1="0"
              y1={110 + i * 44}
              x2="640"
              y2={110 + i * 44}
              stroke={isDark ? 'rgba(185,243,107,0.06)' : 'rgba(18,60,53,0.06)'}
              strokeWidth="1"
            />
          ))}

          {/* Pilot coverage polygon */}
          <polygon
            points="120,168 380,104 495,126 420,256 260,264 135,220"
            fill={isDark ? 'rgba(185,243,107,0.10)' : 'rgba(18,60,53,0.07)'}
            stroke={isDark ? 'rgba(185,243,107,0.45)' : 'rgba(18,60,53,0.28)'}
            strokeWidth="1.5"
            strokeDasharray="6 6"
          />

          {/* Major arteries (stylized) */}
          <path
            d="M40 190 Q210 156 390 120 T620 130"
            fill="none"
            stroke={isDark ? '#275E54' : '#D4D1C6'}
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d="M210 88 Q285 182 355 304"
            fill="none"
            stroke={isDark ? '#275E54' : '#D4D1C6'}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M420 112 Q382 204 316 296"
            fill="none"
            stroke={isDark ? '#275E54' : '#D4D1C6'}
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Corridor connections */}
          <line
            x1="175"
            y1="168"
            x2="410"
            y2="122"
            stroke={isDark ? '#B9F36B' : '#123C35'}
            strokeWidth="2.5"
            strokeDasharray="5 5"
            opacity="0.7"
          />
          <line
            x1="410"
            y1="122"
            x2="335"
            y2="230"
            stroke={isDark ? '#B9F36B' : '#123C35'}
            strokeWidth="2.5"
            strokeDasharray="5 5"
            opacity="0.7"
          />
          <line
            x1="175"
            y1="168"
            x2="335"
            y2="230"
            stroke={isDark ? '#B9F36B' : '#123C35'}
            strokeWidth="2.5"
            strokeDasharray="5 5"
            opacity="0.7"
          />

          {/* Subtle coastline label */}
          <text
            x="24"
            y="42"
            fontSize="11"
            fontFamily="Inter, sans-serif"
            fontWeight="500"
            fill={isDark ? '#9FC0B9' : '#53716A'}
          >
            Océan Atlantique · Côte Nord Dakar
          </text>
          <text
            x="505"
            y="296"
            fontSize="10"
            fontFamily="Inter, sans-serif"
            fill={isDark ? '#7FA29A' : '#6A7673'}
          >
            Schéma indicatif
          </text>

          {/* Interactive zone markers */}
          {[
            { id: 'yoff' as PilotZoneId, x: 175, y: 168, label: 'Yoff' },
            { id: 'camberene-2' as PilotZoneId, x: 410, y: 122, label: 'Cambérène 2' },
            {
              id: 'parcelles-assainies' as PilotZoneId,
              x: 335,
              y: 230,
              label: 'Parcelles Assainies',
            },
          ].map((node) => {
            const active = selectedZone === node.id || selectedZone === 'toutes';
            const focused = selectedZone === node.id;
            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-label={`Sélectionner la zone ${node.label}`}
                onClick={() => onSelectZone(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectZone(node.id);
                  }
                }}
                className="cursor-pointer outline-none"
              >
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={focused ? 24 : 18}
                  fill={
                    isDark
                      ? focused
                        ? 'rgba(185,243,107,0.28)'
                        : 'rgba(185,243,107,0.14)'
                      : focused
                        ? 'rgba(18,60,53,0.18)'
                        : 'rgba(18,60,53,0.09)'
                  }
                />
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="8"
                  fill={
                    active
                      ? isDark
                        ? '#B9F36B'
                        : '#123C35'
                      : isDark
                        ? '#3E6E65'
                        : '#9EA8A5'
                  }
                  stroke={isDark ? '#0C2A25' : '#FFFFFF'}
                  strokeWidth="2.5"
                />
                <rect
                  x={node.x - (node.label.length * 3.8 + 14)}
                  y={node.y + 15}
                  width={node.label.length * 7.6 + 28}
                  height="24"
                  rx="8"
                  fill={
                    focused
                      ? isDark
                        ? '#B9F36B'
                        : '#123C35'
                      : isDark
                        ? '#174940'
                        : '#FFFFFF'
                  }
                  stroke={
                    focused
                      ? 'transparent'
                      : isDark
                        ? '#2A6A5F'
                        : '#E2E0D8'
                  }
                  strokeWidth="1"
                />
                <text
                  x={node.x}
                  y={node.y + 31}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontFamily="Inter, sans-serif"
                  fontWeight="600"
                  fill={
                    focused
                      ? isDark
                        ? '#123C35'
                        : '#FFFFFF'
                      : isDark
                        ? '#FFFFFF'
                        : '#123C35'
                  }
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Interactive zone footer selector */}
      <div
        className={`grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x border-t ${
          isDark
            ? 'border-[#1F564D] divide-[#1F564D]'
            : 'border-[#E2E0D8] divide-[#E2E0D8]'
        }`}
      >
        {PILOT_ZONES.map((zone) => {
          const isSelected = selectedZone === zone.id;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => onSelectZone(zone.id)}
              className={`p-3.5 text-left transition-colors cursor-pointer min-h-[44px] ${
                isSelected
                  ? isDark
                    ? 'bg-[#174940]'
                    : 'bg-white'
                  : isDark
                    ? 'hover:bg-[#123C35]'
                    : 'hover:bg-white/70'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-sm font-semibold ${
                    isDark ? 'text-white' : 'text-[#123C35]'
                  }`}
                >
                  {zone.name}
                </span>
                <span
                  className={`text-xs tabular-nums ${
                    isSelected
                      ? isDark
                        ? 'text-[#B9F36B]'
                        : 'text-[#123C35] font-medium'
                      : isDark
                        ? 'text-[#9FC0B9]'
                        : 'text-[#5C6866]'
                  }`}
                >
                  {zone.activeCouriersDemo} motos
                </span>
              </div>
              <p
                className={`text-xs mt-0.5 truncate ${
                  isDark ? 'text-[#9FC0B9]' : 'text-[#5C6866]'
                }`}
              >
                {zone.landmarks}
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
