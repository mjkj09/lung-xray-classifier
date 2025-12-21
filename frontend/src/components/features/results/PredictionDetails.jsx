import { FileText, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { CLASS_COLORS } from '../../../constants/models';
import { formatPercentage } from '../../../utils/helpers';

/**
 * Displays the detailed list of probabilities for all classes.
 * Includes progress bars and shimmer effects for the top result.
 */
export const PredictionDetails = ({ result }) => {
  return (
    <div className="p-8">
      <motion.h3
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
        className="font-semibold text-gray-800 text-sm uppercase tracking-wider mb-6 flex items-center gap-2"
      >
        <FileText className="w-4 h-4 text-blue-600" />
        Detailed Predictions
      </motion.h3>

      <motion.div
        initial="initial"
        animate="animate"
        transition={{ staggerChildren: 0.1 }}
        className="space-y-5"
      >
        {/* Sort predictions by probability descending */}
        {Object.entries(result.all_predictions)
          .sort(([,a], [,b]) => b - a)
          .map(([label, score], idx) => {
            const labelColors = CLASS_COLORS[label];
            const isTop = label === result.class;

            return (
              <motion.div
                key={label}
                initial={{ opacity: 0, x: -20 }}
                animate={{
                  opacity: 1,
                  x: 0,
                  scale: isTop ? 1.03 : 1
                }}
                whileHover={{ scale: 1.03}}
                transition={{
                  scale: { duration: 0.2 },
                  default: { type: "spring", stiffness: 300, damping: 20 },
                  opacity: { duration: 0.3 }
                }}
                className={`p-4 rounded-xl transition-all duration-300 ${
                  isTop 
                    ? `${labelColors.badge} border-2 shadow-lg ${labelColors.glow}` 
                    : 'bg-gray-50 border-2 border-transparent hover:border-gray-300 hover:bg-white hover:shadow-md'
                }`}
              >
                <div className="flex justify-between items-center mb-3">
                  <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.3 + idx * 0.1 }}
                    className={`font-semibold ${isTop ? 'text-lg' : 'text-base text-gray-700'}`}
                  >
                    {label}
                  </motion.span>
                  <motion.span
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      delay: 0.5 + idx * 0.1,
                      type: "spring",
                      stiffness: 200,
                      damping: 10
                    }}
                    className={`font-mono text-sm ${isTop ? 'font-bold' : 'text-gray-600'}`}
                  >
                    {formatPercentage(score)}
                  </motion.span>
                </div>

                {/* Animated Progress Bar */}
                <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${score * 100}%` }}
                    transition={{
                      duration: 1,
                      delay: 0.4 + idx * 0.15,
                      ease: [0.4, 0, 0.2, 1]
                    }}
                    className={`h-full rounded-full ${
                      isTop ? labelColors.bar : 'bg-gray-400'
                    }`}
                  >
                    {/* Shimmer effect for top prediction only */}
                    {isTop && (
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                        animate={{
                          x: ['-100%', '200%']
                        }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          repeatDelay: 1,
                          ease: "easeInOut"
                        }}
                      />
                    )}
                  </motion.div>
                </div>
              </motion.div>
            );
          })}
      </motion.div>

      {/* Footer Disclaimer */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="mt-8 p-5 bg-blue-50 rounded-xl border-2 border-blue-200"
      >
        <div className="flex gap-3">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              delay: 1,
              type: "spring",
              stiffness: 200,
              damping: 10
            }}
          >
            <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          </motion.div>
          <div>
            <h4 className="font-semibold text-gray-900 text-sm">Analysis Complete</h4>
            <p className="text-xs text-gray-600 mt-1 leading-relaxed">
              Results generated by neural network. This AI system provides diagnostic assistance and does not replace professional medical evaluation.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};