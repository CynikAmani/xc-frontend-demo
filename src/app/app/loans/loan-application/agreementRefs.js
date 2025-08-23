import axios from 'axios';
import React, { createRef } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import Swal from 'sweetalert2';
import { BeatLoader } from 'react-spinners';
import './agreementRefs.css';

class AgreementRefs extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      nationalIdFile: null,
      signatureError: '',
      isLoading: false,
      previewUrl: null
    };
    this.sigPad = createRef();
    this.fileInputRef = createRef();
  }

  handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      this.setState({ 
        nationalIdFile: file,
        previewUrl: URL.createObjectURL(file)
      });
    }
  };

  handleClearSignature = () => {
    this.sigPad.current.clear();
    this.setState({ signatureError: '' });
  };

  handleSubmit = async (event) => {
    event.preventDefault();
    const { nationalIdFile } = this.state;

    if (!this.sigPad.current.isEmpty()) {
      this.setState({ 
        isLoading: true,
        signatureError: '' 
      });
      
      try {
        const signatureData = this.sigPad.current.getTrimmedCanvas().toDataURL('image/png');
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
        
        this.props.onReload();
        this.resetForm();
      } catch (error) {
        console.error('Error uploading agreement references:', error);
        Swal.fire({
          icon: 'error',
          title: 'Upload Failed',
          text: error.response?.data?.message || 'Failed to upload documents. Please try again.',
        });
      } finally {
        this.setState({ isLoading: false });
      }
    } else {
      this.setState({ signatureError: 'Please provide your signature' });
    }
  };

  resetForm = () => {
    this.sigPad.current.clear();
    this.setState({ 
      nationalIdFile: null,
      previewUrl: null
    });
    if (this.fileInputRef.current) {
      this.fileInputRef.current.value = '';
    }
  };

  render() {
    const { signatureError, isLoading, previewUrl } = this.state;

    return (
      <div className="agreement-refs-container w-100">
        <div className="agreement-refs-card">
          <div className="card-header">
            <i className="bi bi-file-earmark-text"></i>
            <h3>Upload Required Documents</h3>
          </div>
          
          <form onSubmit={this.handleSubmit} className="agreement-form">
            <div className="form-section">
              <label className="form-label">
                <i className="bi bi-card-image"></i> National ID Photo
              </label>
              
              <div className="file-upload-area">
                {previewUrl ? (
                  <div className="image-preview">
                    <img src={previewUrl} alt="National ID Preview" />
                    <button 
                      type="button" 
                      className="preview-remove-btn"
                      onClick={() => {
                        this.setState({ previewUrl: null, nationalIdFile: null });
                        this.fileInputRef.current.value = '';
                      }}
                    >
                      <i className="bi bi-x"></i>
                    </button>
                  </div>
                ) : (
                  <div className="upload-prompt">
                    <i className="bi bi-cloud-arrow-up"></i>
                    <p>Click to upload National ID photo</p>
                    <input
                      type="file"
                      ref={this.fileInputRef}
                      accept="image/*"
                      onChange={this.handleFileChange}
                      required
                    />
                  </div>
                )}
              </div>
              
              <p className="file-requirements">
                <i className="bi bi-info-circle"></i> Upload a clear photo of your National ID
              </p>
            </div>

            <div className="form-section">
              <label className="form-label">
                <i className="bi bi-pen"></i> Digital Signature
              </label>
              
              <div className="signature-area">
                <SignatureCanvas
                  ref={this.sigPad}
                  canvasProps={{
                    className: 'signature-canvas',
                    style: { background: 'whitesmoke' }
                  }}
                />
                
                <div className="signature-controls">
                  <button
                    type="button"
                    className="bg-red-500 rounded-md hover:bg-red-600 px-2"
                    onClick={this.handleClearSignature}
                  >
                    <i className="bi bi-eraser"></i> Clear
                  </button>
                </div>
              </div>
              
              {signatureError && (
                <div className="error-message">
                  <i className="bi bi-exclamation-circle"></i> {signatureError}
                </div>
              )}
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="submit-btn"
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
  }
}

export default AgreementRefs;