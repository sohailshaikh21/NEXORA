import * as React from 'react';

type Variant = 'default' | 'outline' | 'secondary' | 'ghost' | 'destructive' | 'link';
type Size = 'default' | 'xs' | 'sm' | 'lg' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  className?: string;
}

const base =
  "inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent text-sm font-medium whitespace-nowrap transition-all outline-none select-none active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";

const variantClasses: Record<Variant, string> = {
  default: 'bg-[#6A45E8] text-white hover:opacity-90',
  outline: 'border-white/70 bg-white/60 text-[#1C1466] hover:bg-white/80',
  secondary: 'bg-[#EDE7FF] text-[#1C1466] hover:bg-[#E2D8FF]',
  ghost: 'bg-transparent text-[#1C1466] hover:bg-white/50',
  destructive: 'bg-[#E5484D]/15 text-[#E5484D] hover:bg-[#E5484D]/25',
  link: 'bg-transparent text-[#6A45E8] underline-offset-4 hover:underline',
};

const sizeClasses: Record<Size, string> = {
  default: 'h-8 gap-1.5 px-2.5',
  xs: 'h-6 gap-1 rounded-md px-2 text-xs [&_svg:not([class*=\'size-\'])]:size-3',
  sm: 'h-7 gap-1 rounded-md px-2.5 text-[0.8rem] [&_svg:not([class*=\'size-\'])]:size-3.5',
  lg: 'h-9 gap-1.5 px-2.5',
  icon: 'size-8',
  'icon-xs': 'size-6 rounded-md [&_svg:not([class*=\'size-\'])]:size-3',
  'icon-sm': 'size-7 rounded-md',
  'icon-lg': 'size-9',
};

export function buttonVariants(opts?: { variant?: Variant; size?: Size; className?: string }) {
  const v = variantClasses[opts?.variant || 'default'];
  const s = sizeClasses[opts?.size || 'default'];
  return [base, v, s, opts?.className || ''].filter(Boolean).join(' ');
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'default', size = 'default', ...props }, ref) => {
    return (
      <button
        ref={ref}
        data-slot="button"
        className={buttonVariants({ variant, size, className })}
        {...props}
      />
    );
  }
);

Button.displayName = 'Button';

export default Button;