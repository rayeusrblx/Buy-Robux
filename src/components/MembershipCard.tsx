import React from 'react';
import { MembershipPlan, PlanFeature } from '../data/plans';

const FEATURE_ICON_MAP: Record<PlanFeature['icon'], string> = {
  tag: '/assets/ui/card-tag.png',
  gamepad: '/assets/ui/card-gamepad.png',
  robux: '/assets/ui/card-robux.png',
  brush: '/assets/ui/card-brush.png',
  plus: '/assets/ui/card-plus.png',
  piggy: '/assets/ui/card-piggy.png',
};

interface MembershipCardProps {
  plan: MembershipPlan;
  isActive: boolean;
  hasAnyActivePlan?: boolean;
  onSelect: (plan: MembershipPlan) => void;
  colorTheme?: 'light' | 'dark';
}

export function MembershipCard({
  plan,
  isActive,
  hasAnyActivePlan = false,
  onSelect,
  colorTheme = 'light',
}: MembershipCardProps) {
  const isThreeFeatures = plan.features.length <= 3;
  const isDark = colorTheme === 'dark';

  return (
    <div
      className={`border rounded-[10px] p-4 flex flex-col justify-between min-h-[276px] transition-colors ${
        isDark
          ? 'bg-[#171B24] border-[#262B38]'
          : 'bg-[var(--rblx-soft-card-bg)] border-[var(--rblx-card-border)]'
      }`}
    >
      {/* Header row: Plan name & price */}
      <div className="flex items-baseline justify-between gap-2">
        <h3
          className={`text-[14px] font-bold leading-tight ${
            isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'
          }`}
        >
          {plan.name}
        </h3>
        <div className="flex items-baseline gap-1.5 shrink-0 tabular-nums">
          {plan.originalPrice && (
            <span
              className={`text-[12.5px] line-through ${
                isDark ? 'text-[#9CA3AF]' : 'text-[#75777a]'
              }`}
            >
              {plan.originalPrice}
            </span>
          )}
          <span
            className={`text-[13.5px] font-bold ${
              isDark ? 'text-[#F3F4F6]' : 'text-[#202225]'
            }`}
          >
            {plan.price}
          </span>
        </div>
      </div>

      {/* Feature list with exact cropped icons */}
      <ul className={`space-y-3.5 ${isThreeFeatures ? 'my-auto py-5' : 'mt-5 mb-5'}`}>
        {plan.features.map((feature, idx) => (
          <li
            key={idx}
            className={`flex items-start gap-2.5 text-[12.5px] leading-[1.35] ${
              isDark ? 'text-[#D1D5DB]' : 'text-[#393b3d]'
            }`}
          >
            <img
              src={FEATURE_ICON_MAP[feature.icon]}
              alt=""
              className={`w-[20px] h-[20px] object-contain shrink-0 mt-[0px] select-none ${
                isDark ? 'invert brightness-200' : ''
              }`}
              draggable={false}
            />
            <span>{feature.text}</span>
          </li>
        ))}
      </ul>

      {/* Action button */}
      <button
        type="button"
        onClick={() => onSelect(plan)}
        className={`w-full h-[38px] rounded-[8px] text-[13px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
          isActive || (!hasAnyActivePlan && plan.buttonVariant === 'primary')
            ? 'bg-[#3a65ff] hover:bg-[#2c54e6] text-white'
            : isDark
              ? 'bg-[#262C3A] hover:bg-[#323A4D] text-[#F3F4F6]'
              : 'bg-[#dcdde3] hover:bg-[#cfd1d9] text-[#202225]'
        }`}
      >
        {isActive ? 'Subscribed' : plan.buttonLabel}
      </button>
    </div>
  );
}
