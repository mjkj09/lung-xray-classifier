import { cn } from '../../utils/helpers';

/**
 * Wrapper component for Card Layouts.
 * Supports different visual 'variants' (default, gradient, bordered, glass).
 */
export const Card = ({ children, className, variant = 'default', ...props }) => {
  const variants = {
    default: 'bg-white shadow-xl border border-slate-200',
    gradient: 'bg-gradient-to-br from-indigo-50 to-purple-50 shadow-xl',
    bordered: 'bg-white border-2 border-gray-200 shadow-md',
    glass: 'bg-white/60 backdrop-blur-xl border border-white/20 shadow-2xl'
  };

  return (
    <div
      className={cn(
        'rounded-3xl overflow-hidden',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardBody = ({ children, className, ...props }) => (
  <div className={cn('p-8', className)} {...props}>
    {children}
  </div>
);

export const CardTitle = ({ children, className, ...props }) => (
  <h2 className={cn('text-2xl font-bold text-gray-900', className)} {...props}>
    {children}
  </h2>
);