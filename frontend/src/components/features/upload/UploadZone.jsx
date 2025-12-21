import { Upload, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

/**
 * Handles the file input area.
 * Displays the drag-and-drop zone or the selected image preview.
 */
export const UploadZone = ({ preview, onFileChange, disabled }) => {
  const handleChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onFileChange(file);
    }
  };

  return (
    <div className="space-y-3">
      <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
        <FileText className="w-4 h-4 text-blue-600" />
        X-Ray Image
      </label>

      {/* Container wrapper */}
      <div className={`relative group rounded-2xl overflow-hidden ${
        preview ? 'bg-slate-900' : 'bg-gradient-to-br from-slate-50 to-slate-100'
      }`}>
        <input
          type="file"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          onChange={handleChange}
          accept="image/*"
          disabled={disabled}
        />

        <AnimatePresence mode="wait">
          {/* State 1: Image Preview */}
          {preview ? (
            <motion.div
              key="preview"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              className="relative h-80"
            >
              <img
                src={preview}
                alt="X-Ray Preview"
                className="w-full h-full object-contain"
              />
              <motion.div
                initial={{ opacity: 0 }}
                whileHover={{ opacity: 1 }}
                className="absolute inset-0 bg-gradient-to-t from-slate-900/80 to-transparent flex items-end justify-center pb-6"
              >
                <span className="text-white text-sm font-medium bg-black/20 backdrop-blur-sm px-3 py-1 rounded-full border border-white/20">
                  Click to change image
                </span>
              </motion.div>
            </motion.div>
          ) : (
            /* State 2: Empty Upload Placeholder */
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-80 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-2xl group-hover:border-blue-400 group-hover:bg-blue-50/30 transition-all duration-300"
            >
              <motion.div
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300, damping: 10 }}
                className="p-6 bg-white rounded-2xl shadow-sm border border-slate-100"
              >
                <Upload className="w-12 h-12 text-slate-400 group-hover:text-blue-600 transition-colors mx-auto" />
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="font-semibold text-slate-700 mt-6"
              >
                Drop your X-Ray here
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-sm text-slate-500 mt-2"
              >
                or click to browse
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-xs text-slate-400 mt-3"
              >
                JPEG, PNG • Max 10MB
              </motion.p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};