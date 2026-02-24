import axios from 'axios';
import React, { useRef, useState } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import Swal from 'sweetalert2';
import { BeatLoader } from 'react-spinners';

const AgreementRefs = (props) => {
  const [nationalIdFile, setNationalIdFile] = useState(null);
  const [signatureError, setSignatureError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  
  const sigPad = useRef(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setNationalIdFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleClearSignature = () => {
    sigPad.current.clear();
    setSignatureError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!sigPad.current.isEmpty()) {
      setIsLoading(true);
      setSignatureError('');
      
      try {
        const signatureData = sigPad.current.getTrimmedCanvas().toDataURL('image/png');
        const formData = new FormData();
        formData.append('national_id_img', nationalIdFile);
        formData.append('signature', signatureData);

        const response = await axios.post('/api/setAgreementRefs', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        await Swal.fire({
          icon: 'success',
          title: 'Success!',
          text: response.data.message,
          showConfirmButton: false,
          timer: 1500
        });
        
        props.onReload();
        resetForm();
      } catch (error) {
        console.error('Error uploading agreement references:', error);
        Swal.fire({
          icon: 'error',
          title: 'Upload Failed',
          text: error.response?.data?.message || 'Failed to upload documents. Please try again.',
        });
      } finally {
        setIsLoading(false);
      }
    } else {
      setSignatureError('Please provide your signature');
    }
  };

  const resetForm = () => {
    sigPad.current.clear();
    setNationalIdFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-6">
      <div className="bg-white dark:!bg-gray-800 rounded-xl overflow-hidden shadow-lg border border-gray-200 dark:!border-gray-700 transition-all duration-300">
        {/* Card Header - Amber Gradient */}
        <div className="p-6 bg-gradient-to-r from-amber-500 to-amber-600 text-white flex items-center gap-3 md:flex-row flex-col md:text-left text-center">
          <i className="bi bi-file-earmark-text text-2xl"></i>
          <h3 className="text-lg md:text-xl font-semibold m-0">
            Upload your National ID and sign your Signature to be able to apply for a loan
          </h3>
        </div>
        
        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* National ID Section */}
          <div className="space-y-3">
            <label className="flex items-center gap-2 font-medium text-gray-700 dark:text-gray-200">
              <i className="bi bi-card-image text-amber-500"></i> 
              National ID Photo
            </label>
            
            {/* File Upload Area */}
            <div className="relative border-2 border-dashed border-amber-200 dark:border-amber-800 rounded-lg p-4 transition-all duration-300 hover:border-amber-500 dark:hover:border-amber-600 bg-amber-50 dark:bg-gray-700/50">
              {previewUrl ? (
                <div className="relative w-full h-48">
                  <img 
                    src={previewUrl} 
                    alt="National ID Preview" 
                    className="w-full h-full object-contain rounded-md"
                  />
                  <button 
                    type="button" 
                    className="absolute top-2 right-2 w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center cursor-pointer transition-transform hover:scale-110"
                    onClick={() => {
                      setPreviewUrl(null);
                      setNationalIdFile(null);
                      fileInputRef.current.value = '';
                    }}
                  >
                    <i className="bi bi-x"></i>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-2 py-8 text-gray-500 dark:text-gray-400 text-center cursor-pointer">
                  <i className="bi bi-cloud-arrow-up text-4xl text-amber-500"></i>
                  <p className="m-0">Click to upload National ID photo</p>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handleFileChange}
                    required
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                </div>
              )}
            </div>
            
            {/* File Requirements Note */}
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 flex items-center gap-2">
              <i className="bi bi-info-circle text-amber-500"></i> 
              Upload a clear photo of your National ID
            </p>
          </div>

          {/* Signature Section */}
          <div className="space-y-3">
            <label className="flex items-center gap-2 font-medium text-gray-700 dark:text-gray-200">
              <i className="bi bi-pen text-amber-500"></i> 
              Digital Signature
            </label>
            
            <div className="border border-gray-50 dark:border-gray-700 rounded-lg overflow-hidden">
              <SignatureCanvas
                ref={sigPad}
                canvasProps={{
                  className: 'w-full h-40',
                  style: { background: '#fff3c9' } // amber-50
                }}
              />
              
              {/* Signature Controls */}
              <div className="p-3 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                <button
                  type="button"
                  className="bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-md flex items-center gap-2 text-sm transition-colors duration-200"
                  onClick={handleClearSignature}
                >
                  <i className="bi bi-eraser"></i> 
                  Clear
                </button>
              </div>
            </div>
            
            {/* Signature Error Message */}
            {signatureError && (
              <div className="text-red-500 text-sm mt-2 flex items-center gap-2">
                <i className="bi bi-exclamation-circle"></i> 
                {signatureError}
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <button
              type="submit"
              className="w-full bg-amber-500 hover:bg-amber-600 text-white font-medium py-3 px-4 rounded-lg flex items-center justify-center gap-3 transition-colors duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <BeatLoader color="#fff" size={8} />
                  <span>Uploading...</span>
                </>
              ) : (
                <>
                  <i className="bi bi-cloud-arrow-up"></i>
                  <span>Submit Documents</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AgreementRefs;