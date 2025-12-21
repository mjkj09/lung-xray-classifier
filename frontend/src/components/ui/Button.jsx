import { motion } from 'motion/react';
import { cn } from '../../utils/helpers';

/**
 * Reusable Button component with Framer Motion animations.
 * Handles loading state with a spinner.
 */
export const Button = ({
  children,
  className,
  variant = 'primary',
  size = 'default',
  loading = false,
  disabled = false,
  ...props
}) => {
  const variants = {
    primary: 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white shadow-lg hover:shadow-blue-500/25',
    secondary: 'bg-white border-2 border-slate-200 hover:border-blue-500 text-slate-700 hover:text-blue-600 shadow-sm',
    success: 'bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg',
    danger: 'bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white shadow-lg',
    ghost: 'bg-transparent hover:bg-slate-100 text-slate-600'
  };

  const sizes = {
    sm: 'py-2 px-4 text-sm',
    default: 'py-3 px-6 text-base',
    lg: 'py-4 px-8 text-lg'
  };

  return (
    <motion.button
      // Micro-interactions for hover/tap
      whileHover={!disabled && !loading ? { scale: 1.02 } : {}}
      whileTap={!disabled && !loading ? { scale: 0.98 } : {}}
      className={cn(
        'relative font-semibold rounded-xl transition-all duration-300 flex items-center justify-center gap-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {/* Loading Spinner */}
      {loading && (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full"
        />
      )}
      {children}
    </motion.button>
  );
};