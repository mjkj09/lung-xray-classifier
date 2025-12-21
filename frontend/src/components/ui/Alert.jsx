import { AlertTriangle, CheckCircle, Info, XCircle } from 'lucide-react';
import { cn } from '../../utils/helpers';

const icons = {
  error: XCircle,
  success: CheckCircle,
  warning: AlertTriangle,
  info: Info
};

const styles = {
  error: 'bg-red-50 border-red-200 text-red-700',
  success: 'bg-green-50 border-green-200 text-green-700',
  warning: 'bg-amber-50 border-amber-200 text-amber-700',
  info: 'bg-blue-50 border-blue-200 text-blue-700'
};

/**
 * Alert component for displaying feedback messages (Success, Error, Info).
 */
export const Alert = ({
  children,
  variant = 'info',
  title,
  className,
  ...props
}) => {
  const Icon = icons[variant];

  return (
    <div
      className={cn(
        'p-4 rounded-xl border-2 flex items-start gap-3',
        styles[variant],
        className
      )}
      {...props}
    >
      <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
      <div className="flex-1">
        {title && <p className="font-semibold text-sm mb-1">{title}</p>}
        <div className="text-sm">{children}</div>
      </div>
    </div>
  );
};