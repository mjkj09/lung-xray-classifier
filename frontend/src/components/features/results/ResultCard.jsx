import { Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ResultHeader } from './ResultHeader';
import { PredictionDetails } from './PredictionDetails';

/**
 * Main component for the right column.
 * Handles three states:
 * 1. Idle (Waiting for upload)
 * 2. Loading (Analyzing)
 * 3. Result (Displaying prediction)
 */
export const ResultCard = ({ loading, result }) => {
  // STATE 1: LOADING
  if (loading) {
    return (
      <motion.div
        key="loading"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.3 }}
        className="bg-gradient-to-br from-white to-blue-50 rounded-3xl shadow-xl p-12 flex flex-col items-center justify-center min-h-[600px] border border-slate-200"
      >
        <div className="relative">
          {/* Spinning loader */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-24 h-24 border-8 border-blue-100 border-t-blue-600 rounded-full"
          />

          {/* Pulsing icon in center */}
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
          >
            <Activity className="w-10 h-10 text-blue-600" />
          </motion.div>
        </div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-xl font-semibold text-slate-800 mt-8"
        >
          Analyzing Image...
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-sm text-slate-500 mt-2"
        >
          Deep learning inference in progress
        </motion.p>

        {/* Animated dots */}
        <motion.div className="flex gap-2 mt-4">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              animate={{
                y: [0, -10, 0],
                opacity: [0.3, 1, 0.3]
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                delay: i * 0.2
              }}
              className="w-2 h-2 bg-blue-600 rounded-full"
            />
          ))}
        </motion.div>
      </motion.div>
    );
  }

  // STATE 2: IDLE (No result yet)
  if (!result) {
    return (
      <motion.div
        key="idle"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.4 }}
        className="bg-white rounded-3xl shadow-xl p-12 flex flex-col items-center justify-center min-h-[600px] border border-slate-200"
      >
        <motion.div
          animate={{
            scale: [1, 1.05, 1],
            rotate: [0, 5, -5, 0]
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="bg-slate-50 p-8 rounded-full shadow-sm border border-slate-100"
        >
          <Activity className="w-16 h-16 text-slate-300" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-xl font-semibold text-slate-700 mt-6"
        >
          Ready for Analysis
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-sm text-slate-400 mt-2"
        >
          Upload an X-Ray to begin
        </motion.p>
      </motion.div>
    );
  }

  // STATE 3: RESULT DISPLAY
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="result"
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -30, scale: 0.95 }}
        transition={{
          duration: 0.5,
          ease: [0.4, 0, 0.2, 1]
        }}
        className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-200"
      >
        <ResultHeader result={result} />
        <PredictionDetails result={result} />
      </motion.div>
    </AnimatePresence>
  );
};