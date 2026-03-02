import React, { useState, useRef } from 'react';
import axios from 'axios';
import './FileUploadComponent.css';

const FileUploadComponent = ({ type = 'product', itemId, onUploadSuccess }) => {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef(null);

  const handleFileSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file size
    const maxSize = type === 'product' ? 5 * 1024 * 1024 : 10 * 1024 * 1024; // 5MB or 10MB
    if (file.size > maxSize) {
      setError(`File size exceeds ${maxSize / 1024 / 1024}MB limit`);
      return;
    }

    await uploadFile(file);
  };

  const uploadFile = async (file) => {
    try {
      setUploading(true);
      setError(null);
      setSuccess(null);

      const formData = new FormData();
      formData.append(type === 'product' ? 'productImage' : 'invoice', file);

      if (type === 'product') {
        formData.append('productId', itemId);
      } else {
        formData.append('orderId', itemId);
        formData.append('description', file.name);
      }

      const endpoint =
        type === 'product' ? '/api/uploads/product-image' : '/api/uploads/invoice';

      const response = await axios.post(endpoint, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          setProgress(percentCompleted);
        }
      });

      setSuccess(`File uploaded successfully: ${file.name}`);
      setProgress(0);

      if (onUploadSuccess) {
        onUploadSuccess(response.data);
      }

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setUploading(false);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="file-upload-component">
      <div className="upload-box" onClick={triggerFileInput}>
        <input
          ref={fileInputRef}
          type="file"
          onChange={handleFileSelect}
          disabled={uploading}
          style={{ display: 'none' }}
          accept={type === 'product' ? 'image/*' : '.pdf,.doc,.docx,image/*'}
        />
        <div className="upload-icon">📁</div>
        <p>
          {uploading
            ? 'Uploading...'
            : `Click to upload ${type === 'product' ? 'product image' : 'invoice'}`}
        </p>
        <p className="upload-hint">
          {type === 'product'
            ? 'PNG, JPG, GIF up to 5MB'
            : 'PDF, DOC, or images up to 10MB'}
        </p>
      </div>

      {uploading && (
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }}>
            {progress}%
          </div>
        </div>
      )}

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}
    </div>
  );
};

export default FileUploadComponent;
