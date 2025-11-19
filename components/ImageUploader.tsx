import React, { useState, useCallback } from 'react';
import { fileToBase64 } from '../utils/fileUtils';
import type { ImageFile } from '../types';
import { UploadIcon } from './IconComponents';

interface ImageUploaderProps {
  onImageUpload: (imageFile: ImageFile) => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageUpload }) => {
  const [dragging, setDragging] = useState(false);

  const handleFileChange = async (files: FileList | null) => {
    if (files && files[0]) {
      const file = files[0];
      if (file.type.startsWith('image/')) {
        const base64 = await fileToBase64(file);
        onImageUpload({ base64, type: file.type, name: file.name });
      } else {
        alert('Please upload a valid image file.');
      }
    }
  };

  const handleDragEvents = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragging(true);
    } else if (e.type === "dragleave") {
      setDragging(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragging(false);
    handleFileChange(e.dataTransfer.files);
  }, [onImageUpload]);

  return (
    <label
      onDragEnter={handleDragEvents}
      onDragOver={handleDragEvents}
      onDragLeave={handleDragEvents}
      onDrop={handleDrop}
      className={`flex justify-center items-center w-full h-64 px-4 transition-all duration-300 bg-white/50 border-2 border-dashed rounded-lg cursor-pointer appearance-none focus-within:border-yellow-500 focus-within:ring-2 focus-within:ring-yellow-300 ${dragging ? 'border-yellow-500 bg-yellow-50' : 'border-gray-300'}`}
    >
      <div className="flex flex-col items-center space-y-2 text-center">
        <UploadIcon />
        <p className="text-sm font-medium text-gray-500">
          <span className="text-yellow-700 font-semibold">Click to upload</span> or drag and drop
        </p>
        <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
      </div>
      <input
        type="file"
        accept="image/*"
        onChange={(e) => handleFileChange(e.target.files)}
        className="sr-only"
      />
    </label>
  );
};