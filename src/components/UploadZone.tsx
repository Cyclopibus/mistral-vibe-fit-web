import React, { useState, useCallback } from 'react';
import { useDropzone, DropzoneOptions, FileRejection, FileWithPath } from 'react-dropzone';
import { Upload, X, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { UploadZoneProps, UploadResponse } from '../types';

const UploadZone: React.FC<UploadZoneProps> = ({
  onUpload,
  accept = { 'application/octet-stream': ['.fit'] },
  maxSize = 50 * 1024 * 1024, // 50MB
  className = '',
}) => {
  const [uploading, setUploading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<boolean>(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  const onDrop = useCallback(async (acceptedFiles: FileWithPath[], rejectedFiles: FileRejection[]) => {
    // Clear previous states
    setError(null);
    setSuccess(false);
    setUploadProgress(0);

    // Handle rejected files
    if (rejectedFiles.length > 0) {
      const rejectionReasons: string[] = rejectedFiles.map((file: FileRejection) => {
        if (file.file.size > maxSize) {
          return `${file.file.name}: File too large (max ${maxSize / 1024 / 1024}MB)`;
        }
        return `${file.file.name}: Invalid file type`;
      });
      setError(rejectionReasons.join(', '));
      return;
    }

    // Only accept .fit files
    const fitFiles: File[] = acceptedFiles.filter((file: FileWithPath) => 
      file.name.toLowerCase().endsWith('.fit')
    );

    if (fitFiles.length === 0) {
      setError('Please upload .fit files only');
      return;
    }

    // Process each file
    setUploading(true);
    setUploadedFiles(fitFiles);

    try {
      for (let i = 0; i < fitFiles.length; i++) {
        const file: File = fitFiles[i];
        
        // Update progress
        setUploadProgress(((i + 1) / fitFiles.length) * 100);

        // Call the onUpload callback
        if (onUpload) {
          await onUpload(file);
        }
      }

      setSuccess(true);
      setUploading(false);
      
      // Reset after 3 seconds
      setTimeout(() => {
        setSuccess(false);
        setUploadedFiles([]);
      }, 3000);
      
    } catch (err: any) {
      setError(err.message || 'Upload failed');
      setUploading(false);
    }
  }, [onUpload, maxSize]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple: true,
    noClick: uploading,
    disabled: uploading,
  } as DropzoneOptions);

  const removeFile = (index: number): void => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
  };

  if (success) {
    return (
      <div className={`card ${className}`}>
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="font-semibold text-green-600 mb-2">Upload Successful!</h3>
          <p className="text-gray-600">
            {uploadedFiles.length} file{uploadedFiles.length > 1 ? 's' : ''} uploaded successfully
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`card ${className}`}>
        <div className="text-center py-8">
          <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-6 h-6 text-red-600" />
          </div>
          <h3 className="font-semibold text-red-600 mb-2">Upload Error</h3>
          <p className="text-gray-600 text-sm">{error}</p>
          <button
            onClick={() => setError(null)}
            className="btn btn-secondary mt-4 text-sm"
          >
            <X className="w-4 h-4 mr-1" />
            Dismiss
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`card ${className}`}>
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl py-12 text-center cursor-pointer transition-all ${
          isDragActive
            ? 'border-fit-green bg-green-50'
            : isDragReject
              ? 'border-red-500 bg-red-50'
              : 'border-gray-300 hover:border-fit-green hover:bg-gray-50'
        }`}
      >
        <input {...getInputProps()} />
        
        {uploading ? (
          <div className="space-y-4">
            <div className="w-16 h-16 bg-fit-green bg-opacity-10 rounded-full flex items-center justify-center mx-auto">
              <Loader2 className="w-8 h-8 text-fit-green animate-spin" />
            </div>
            <p className="text-gray-600">Uploading...</p>
            <div className="w-full bg-gray-200 rounded-full h-2 mx-auto max-w-xs">
              <div
                className="bg-fit-green h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-sm text-gray-500">{Math.round(uploadProgress)}%</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
              <Upload className="w-8 h-8 text-gray-600" />
            </div>
            <h3 className="font-semibold text-gray-900">
              {isDragActive ? 'Drop your FIT files here' : 'Upload FIT Files'}
            </h3>
            <p className="text-gray-500 text-sm">
              Drag & drop .fit files or click to browse
            </p>
            <p className="text-xs text-gray-400">
              Max size: {maxSize / 1024 / 1024}MB per file
            </p>
          </div>
        )}
      </div>

      {/* Show uploaded files */}
      {uploadedFiles.length > 0 && !uploading && !success && (
        <div className="mt-4 space-y-2">
          <p className="text-sm font-medium text-gray-700">Files to upload:</p>
          <ul className="space-y-2">
            {uploadedFiles.map((file: File, index: number) => (
              <li
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-fit-green bg-opacity-10 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold text-fit-green">FIT</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{file.name}</p>
                    <p className="text-xs text-gray-500">
                      {(file.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => removeFile(index)}
                  className="p-1 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default UploadZone;
