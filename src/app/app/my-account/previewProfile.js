'use client';
import React from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import Image from 'next/image';

class ProfileImagePreview extends React.Component {
  state = {
    loading: false, // Add a loading state
  };

  handleSave = async () => {
    const { imageFile } = this.props;

    if (!imageFile) {
      Swal.fire({
        icon: 'error',
        title: 'No Image Selected',
        text: 'Please select an image before saving.',
      });
      return;
    }

    const formData = new FormData();
    formData.append('dp', imageFile);

    // Set loading state to true when save is initiated
    this.setState({ loading: true });

    try {
      const response = await axios.post('/api/updateDP', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      Swal.fire({
        icon: 'success',
        title: 'Image Saved',
        text: response.data.message,
      });

      this.props.onClose(); // Close the preview modal
    } catch (error) {
      console.error('Error uploading image:', error);
      Swal.fire({
        icon: 'error',
        title: 'Upload Failed',
        text: 'There was an error uploading the image. Please try again.',
      });
    } finally {
      // Reset loading state when response is received
      this.setState({ loading: false });
    }
  };

  handleCancel = () => {
    this.props.onClose();
  };

  render() {
    const { imageUrl, onClose } = this.props;
    const { loading } = this.state; // Destructure loading state

    return (
      <div className="modal d-block" style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}>
        <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable">
          <div className="modal-content --bg-themed">
            <div className="modal-header">
              <h5 className="modal-title"><i className="bi bi-image"></i> Preview Image</h5>
              <button type="button" className="btn-close" onClick={onClose} aria-label="Close"></button>
            </div>
            <div className="modal-body text-center">
              <div className="position-relative" style={{ width: '100%', height: '300px' }}>
                <Image 
                  src={imageUrl} 
                  alt="Preview" 
                  fill 
                  style={{ objectFit: 'contain' }} // Use inline style for objectFit
                />
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="btn btn-primary" 
                onClick={this.handleSave} 
                disabled={loading} // Disable button when loading
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Saving...
                  </>
                ) : (
                  <>
                    <i className="bi bi-save me-2"></i> Save
                  </>
                )}
              </button>
              <button 
                className="btn btn-secondary" 
                onClick={this.handleCancel} 
                disabled={loading} // Disable cancel button if save is in progress
              >
                <i className="bi bi-x-circle me-2"></i> Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default ProfileImagePreview;
