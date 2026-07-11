import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUpload } from '../hooks/useApi';
import UploadZone from '../components/UploadZone';
import { Upload as UploadIcon, CheckCircle, X, AlertCircle, Info } from 'lucide-react';
import { UploadResponse } from '../types';

const UploadPage: React.FC = () => {
  const navigate = useNavigate();
  const { uploading, error, result, upload, clear } = useUpload();
  const [uploadedActivityIds, setUploadedActivityIds] = useState<number[]>([]);

  const handleUpload = useCallback(async (file: File): Promise<UploadResponse | void> => {
    try {
      const result: UploadResponse | void = await upload(file);
      if (result && (result as UploadResponse).activity_id) {
        setUploadedActivityIds(prev => [...prev, (result as UploadResponse).activity_id]);
      }
      return result;
    } catch (err: any) {
      throw err;
    }
  }, [upload]);

  const handleUploadComplete = (): void => {
    clear();
    // Redirect to activities page after a short delay
    setTimeout(() => {
      navigate('/activities');
    }, 2000);
  };

  const handleCancel = (): void => {
    clear();
    setUploadedActivityIds([]);
    navigate('/activities');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Upload FIT Files</h1>
          <p className="text-gray-600 mt-1">
            Upload your Garmin FIT files to analyze your activities
          </p>
        </div>
      </div>

      {/* Info Card */}
      <div className="bg-blue-100 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start space-x-3">
          <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-blue-900 mb-1">About FIT Files</h4>
            <p className="text-blue-800 text-sm">
              FIT files are Garmin's binary file format that contain detailed activity data including 
              GPS, heart rate, power, cadence, and more. You can export FIT files from your Garmin device 
              or from Garmin Connect.
            </p>
          </div>
        </div>
      </div>

      {/* Upload Zone */}
      <UploadZone
        onUpload={handleUpload}
        className="max-w-4xl mx-auto"
      />

      {/* Upload Results */}
      {uploadedActivityIds.length > 0 && (
        <div className="bg-green-100 border border-green-200 rounded-lg p-4 max-w-4xl mx-auto">
          <div className="flex items-start space-x-3">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-green-900 mb-2">Upload Successful!</h4>
              <p className="text-green-800 text-sm mb-3">
                {uploadedActivityIds.length} file{uploadedActivityIds.length > 1 ? 's' : ''} uploaded successfully.
              </p>
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleUploadComplete}
                  className="btn btn-primary text-sm"
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  View Activities
                </button>
                <button
                  onClick={handleCancel}
                  className="btn btn-secondary text-sm"
                >
                  <X className="w-4 h-4 mr-1" />
                  Continue Uploading
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-100 border border-red-200 rounded-lg p-4 max-w-4xl mx-auto">
          <div className="flex items-start space-x-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-semibold text-red-900 mb-1">Upload Error</h4>
              <p className="text-red-800 text-sm">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="bg-gray-100 rounded-lg p-4 max-w-4xl mx-auto">
        <h4 className="font-semibold text-gray-900 mb-3">Tips for Uploading</h4>
        <ul className="space-y-2 text-gray-700 text-sm">
          <li>• Only .fit files are accepted</li>
          <li>• Maximum file size: 50MB</li>
          <li>• You can upload multiple files at once</li>
          <li>• Uploaded activities will appear in your Activities list</li>
          <li>• All data is stored locally in your browser</li>
        </ul>
      </div>
    </div>
  );
};

export default UploadPage;
