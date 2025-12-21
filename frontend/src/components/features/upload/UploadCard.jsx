import { Sparkles } from 'lucide-react';
import { Card, CardBody, CardTitle } from '../../ui/Card';
import { Button } from '../../ui/Button';
import { Alert } from '../../ui/Alert';
import { ModelSelector } from './ModelSelector';
import { UploadZone } from './UploadZone';

/**
 * Main component for the left column.
 * Aggregates Model Selection, Upload Zone, and Submit Button.
 */
export const UploadCard = ({
  model,
  setModel,
  preview,
  onFileChange,
  onSubmit,
  loading,
  error
}) => {
  return (
    <Card>
      <CardBody>
        <CardTitle className="mb-6">Upload & Configure</CardTitle>

        <ModelSelector model={model} setModel={setModel} disabled={loading} />

        <div className="my-8 border-t border-gray-200"></div>

        <UploadZone preview={preview} onFileChange={onFileChange} disabled={loading} />

        <Button
          onClick={onSubmit}
          disabled={!preview || loading}
          loading={loading}
          className="w-full mt-6"
          size="lg"
        >
          {loading ? (
            'Analyzing...'
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              Run Diagnosis
            </>
          )}
        </Button>

        {error && (
          <Alert variant="error" title="Error" className="mt-4">
            {error}
          </Alert>
        )}
      </CardBody>
    </Card>
  );
};