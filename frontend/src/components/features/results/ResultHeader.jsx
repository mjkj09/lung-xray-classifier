// file: frontend/src/components/features/results/ResultHeader.jsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Eye, EyeOff, Info } from 'lucide-react';
import { CLASS_COLORS } from '../../../constants/models';
import { formatConfidence } from '../../../utils/helpers';

/**
 * Top section of the Result Card.
 * Renders classification metrics and toggle controls for diagnostic layers.
 */
export const ResultHeader = ({ result }) => {
  // UI state for the Grad-CAM visualization overlay
  const [isAttentionVisible, setIsAttentionVisible] = useState(false);

  // Check if explainability artifact is present in the response
  const hasHeatmap = Boolean(result.heatmap_base64);

  const colors = CLASS_COLORS[result.class];
  const gradient = colors.gradient;

  return (
    <div className="relative overflow-hidden">
      {/* Background Layer */}
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} z-0`} />

      {/* Ambient Animation */}
      <motion.div
        className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl z-0"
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

      {/* Main Content */}
      <div className="relative z-10 p-8">
        <div className="flex flex-col md:flex-row items-start justify-between gap-6">

          {/* Left Column: Classification Info */}
          <div className="flex-1">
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

            <motion.h2
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 15 }}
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

          {/* Right Column: Metrics & Controls */}
          <div className="flex flex-col items-end gap-4">

            {/* Confidence Badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, type: "spring", stiffness: 260 }}
              className="bg-white/20 backdrop-blur-xl px-6 py-3 rounded-2xl border border-white/30 text-center min-w-[140px]"
            >
              <div className="text-3xl font-bold text-white">
                {formatConfidence(result.confidence)}
              </div>
              <div className="text-white/80 text-xs mt-1">Confidence Score</div>
            </motion.div>

            {/* Heatmap Toggle Button (Rendered only if heatmap exists) */}
            {hasHeatmap && (
              <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.5 }}
                onClick={() => setIsAttentionVisible(!isAttentionVisible)}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors border
                  ${isAttentionVisible 
                    ? 'bg-white text-blue-900 border-white shadow-sm' 
                    : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
                  }
                `}
              >
                {isAttentionVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {isAttentionVisible ? "Hide Focus" : "Show AI Focus"}
              </motion.button>
            )}

          </div>
        </div>
      </div>

      {/* Collapsible Visualization Panel */}
      <AnimatePresence>
        {isAttentionVisible && hasHeatmap && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="bg-slate-900/40 backdrop-blur-md border-t border-white/10 overflow-hidden"
          >
            <div className="p-6 flex flex-col items-center">
              <div className="flex items-center gap-2 text-white/90 text-sm mb-4 font-medium opacity-80">
                <Info className="w-4 h-4" />
                <span>Gradient-weighted Class Activation Mapping</span>
              </div>

              <div className="relative rounded-xl overflow-hidden shadow-2xl border-4 border-white/10 max-w-[300px] w-full">
                <img
                  src={result.heatmap_base64}
                  alt="Model Attention Heatmap"
                  className="w-full h-auto object-cover"
                />
                {/* Legend Overlay */}
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 to-transparent p-3 pt-8">
                  <div className="flex items-center justify-between text-[10px] text-white font-medium uppercase tracking-wider">
                    <span>Low Activation</span>
                    <div className="h-1 w-16 bg-gradient-to-r from-blue-500 via-green-400 to-red-500 rounded-full mx-2"></div>
                    <span>High Activation</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};