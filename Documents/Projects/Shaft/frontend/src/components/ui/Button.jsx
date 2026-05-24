const variants = {
  primary:
    'btn-primary text-white disabled:transform-none disabled:shadow-none',
  secondary:
    'btn-secondary disabled:transform-none disabled:shadow-none',
  danger:
    'btn-danger text-white disabled:transform-none disabled:shadow-none',
  ghost: 'text-text-secondary hover:bg-surface-hover hover:text-navy',
};

const sizes = {
  sm: 'min-h-9 px-4 text-xs rounded-lg font-semibold',
  md: 'min-h-11 px-5 text-sm rounded-xl font-semibold',
  lg: 'min-h-12 px-8 text-[15px] rounded-xl font-bold tracking-tight',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  disabled,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
