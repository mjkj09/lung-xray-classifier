import { motion } from 'motion/react';
import { CLASS_COLORS } from '../../../constants/models';
import { formatConfidence } from '../../../utils/helpers';

/**
 * Top section of the Result Card.
 * Displays the main prediction class and confidence score.
 */
export const ResultHeader = ({ result }) => {
  const colors = CLASS_COLORS[result.class];
  const gradient = colors.gradient;

  return (
    <div className={`relative overflow-hidden p-8 bg-gradient-to-br ${gradient}`}>
      {/* Animated background blob for visual effect */}
      <motion.div
        className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3]
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      />

      <div className="relative z-10">
        <div className="flex items-start justify-between">
          <div>
            {/* Model badge */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="inline-block bg-white/20 backdrop-blur-xl px-3 py-1 rounded-full border border-white/30 mb-3"
            >
              <span className="text-white text-xs font-medium uppercase tracking-wider">
                {result.model_used}
              </span>
            </motion.div>

            {/* Classification title */}
            <motion.h2
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{
                delay: 0.2,
                type: "spring",
                stiffness: 200,
                damping: 15
              }}
              className="text-4xl font-bold text-white mb-2"
            >
              {result.class}
            </motion.h2>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-white/80 text-sm"
            >
              Detected Classification
            </motion.p>
          </div>

          {/* Confidence badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              delay: 0.4,
              type: "spring",
              stiffness: 260,
              damping: 20
            }}
            className="bg-white/20 backdrop-blur-xl px-6 py-3 rounded-2xl border border-white/30"
          >
            <motion.div
              className="text-3xl font-bold text-white"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{
                delay: 0.6,
                duration: 0.5
              }}
            >
              {formatConfidence(result.confidence)}
            </motion.div>
            <div className="text-white/80 text-xs mt-1">Confidence</div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};