import { Sparkles, Activity, Target, Zap, Layers } from 'lucide-react';
import { motion } from 'motion/react';
import { MODELS } from '../../../constants/models';
import { formatConfidence } from '../../../utils/helpers';

const iconMap = {
  Activity,
  Target,
  Zap,
  Layers
};

/**
 * Component to select the AI architecture (VGG, DenseNet, etc.).
 * Renders a list of interactive buttons.
 */
export const ModelSelector = ({ model, setModel, disabled }) => {
  return (
    <div className="space-y-3">
      <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-blue-600" />
        Select AI Model
      </label>
      <div className="grid grid-cols-1 gap-3">
        {MODELS.map((m, index) => {
          const Icon = iconMap[m.icon];
          const isSelected = model === m.id;

          return (
            <motion.button
              key={m.id}
              onClick={() => setModel(m.id)}
              disabled={disabled}
              initial={{ opacity: 0, x: -20 }}
              animate={{
                opacity: 1,
                x: 0,
                scale: isSelected ? 1.02 : 1
              }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: disabled ? 1 : 1.02 }}
              className={`relative group p-4 rounded-xl border transition-all duration-300 text-left w-full ${
                isSelected
                  ? 'outline-none bg-blue-50/80 shadow-md border-transparent'
                  : 'outline-none focus:ring-2 focus:ring-blue-500/20 border-slate-200 bg-white hover:border-blue-300 hover:shadow-sm'
              } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            >
              {/* Selection indicator border animation */}
              {isSelected && (
                <motion.div
                  layoutId="selectedModel"
                  className="absolute inset-[-2px] border-[2px] border-blue-500 rounded-xl z-20 pointer-events-none"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}

              <div className="flex items-center justify-between relative z-30">
                <div className="flex items-center gap-3">
                  <motion.div
                    className={`p-2 rounded-lg transition-colors duration-200 ${
                      isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 group-hover:bg-blue-100 group-hover:text-blue-600'
                    }`}
                    animate={isSelected ? { scale: [1, 1.1, 1] } : {}}
                    transition={{ duration: 0.3 }}
                  >
                    <Icon className="w-5 h-5" />
                  </motion.div>

                  <div>
                    <span className={`font-semibold text-base transition-colors duration-200 ${
                      isSelected ? 'text-blue-900' : 'text-slate-900'
                    }`}>
                      {m.name}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <div className={`text-xs font-medium transition-colors duration-200 uppercase tracking-wide ${
                    isSelected ? 'text-blue-600' : 'text-slate-400'
                  }`}>
                    {m.f1Score ? 'F1 Score' : ''}
                  </div>
                  <div className={`text-lg font-bold font-mono transition-colors duration-200 ${
                    isSelected ? 'text-blue-900' : 'text-slate-700'
                  }`}>
                    {m.f1Score ? formatConfidence(m.f1Score) : ''}
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};