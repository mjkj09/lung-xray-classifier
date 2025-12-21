/**
 * ============================================================================
 * MAIN APPLICATION ENTRY POINT
 * ============================================================================
 * Orchestrates the application layout and state management.
 * It connects the custom hook logic with the UI presentation layers.
 */
import { Header } from './components/layout/Header';
import { UploadCard } from './components/features/upload/UploadCard';
import { ResultCard } from './components/features/results/ResultCard';
import { useImageClassification } from './hooks/useImageClassification';

function App() {
  // Extract state and handlers from the custom hook
  const {
    preview,          // URL of the selected image for display
    model,            // Currently selected AI model ID
    setModel,         // Function to update the model
    result,           // Backend prediction response (null if not run yet)
    loading,          // Boolean loading state during API call
    error,            // Error message string if request fails
    handleFileChange, // Handler for file input selection
    handleSubmit      // Handler for the "Run Diagnosis" button
  } = useImageClassification();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50 to-blue-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Static Header Component */}
        <Header />

        {/* Main Content Grid:
            - Left Column (2/5): Upload & Configuration
            - Right Column (3/5): Results & Visualization
        */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

          {/* Left Column: Input Section */}
          <div className="lg:col-span-2">
            <UploadCard
              model={model}
              setModel={setModel}
              preview={preview}
              onFileChange={handleFileChange}
              onSubmit={handleSubmit}
              loading={loading}
              error={error}
            />
          </div>

          {/* Right Column: Output Section */}
          <div className="lg:col-span-3">
            <ResultCard loading={loading} result={result} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;