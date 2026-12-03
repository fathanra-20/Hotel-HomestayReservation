import React from 'react';

type BadgeVariant = 'dark' | 'gold' | 'soft' | 'outline' | 'success';

interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: React.ReactNode;
}

const variantClasses: Record<BadgeVariant, string> = {
  dark: 'bg-[#4A2E1B] text-[#FDFBF7]',
  gold: 'bg-[#C5A059] text-[#4A2E1B] font-semibold',
  soft: 'bg-[#F5EFE6] text-[#9B6B43] border border-[#EAE2D6]',
  outline: 'bg-white/90 text-[#4A2E1B] border border-[#D8CCBC] backdrop-blur-sm',
  success: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
};

export const Badge: React.FC<BadgeProps> = ({
  variant = 'soft',
  className = '',
  children,
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] tracking-wider uppercase font-semibold ${variantClasses[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
