import React from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'inverted';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: React.ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-[#4A2E1B] text-[#FDFBF7] hover:bg-[#3A2314] border border-transparent shadow-sm',
  secondary:
    'bg-[#C5A059] text-[#4A2E1B] hover:bg-[#B38E48] border border-transparent font-semibold shadow-sm',
  outline:
    'bg-white text-[#4A2E1B] border border-[#D8CCBC] hover:bg-[#F7F3EC] hover:border-[#9B6B43]',
  inverted:
    'bg-[#FDFBF7] text-[#4A2E1B] hover:bg-[#F3EDE2] border border-[#EAE2D6]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-1.5 text-xs rounded-lg',
  md: 'px-5 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3.5 text-sm rounded-xl',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  children,
  ...props
}) => {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
