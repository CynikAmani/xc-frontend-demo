import axios from 'axios';
import React, { createRef } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import Swal from 'sweetalert2';

class AgreementRefs extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      nationalIdFile: null,
      signatureError: '',
      isLoading: false,
    };
    this.sigPad = createRef();
  }

  handleFileChange = (event) => {
    this.setState({ nationalIdFile: event.target.files[0] });
  };

  handleClearSignature = () => {
    this.sigPad.current.clear();
  };

  handleSubmit = async (event) => {
    event.preventDefault();
    const { nationalIdFile } = this.state;

    if (!this.sigPad.current.isEmpty()) {
      this.setState({ isLoading: true });
      const signatureData = this.sigPad.current.getTrimmedCanvas().toDataURL('image/png');

      const formData = new FormData();
      formData.append('national_id_img', nationalIdFile);
      formData.append('signature', signatureData);

      try {
        const response = await axios.post('/api/setAgreementRefs', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });

        Swal.fire({
          icon: 'success',
          title: 'Success',
          text: response.data.message,
        });
        this.props.onReload();
      } catch (error) {
        console.error('Error uploading agreement references:', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.response?.data?.message || 'Failed to upload agreement references.',
        });
      } finally {
        this.setState({ isLoading: false });
      }
    } else {
      this.setState({ signatureError: 'Signature is required' });
    }
  };

  render() {
    const { signatureError, isLoading } = this.state;

    return (
      <div className="container mt-2 pb-5">
        <div className="card shadow-lg p-4 --bg-themed border border-secondary">
          <h3 className="text-center h5 mb-4">
            <i className="bi bi-file-earmark-text me-2"></i>
            Agreement References
          </h3>
          <form onSubmit={this.handleSubmit}>
            <div className="mb-3">
              <label htmlFor="nationalIdFile" className="form-label">
                <i className="bi bi-card-image me-2"></i>National ID Image
              </label>
              <input
                type="file"
                className="form-control"
                id="nationalIdFile"
                accept="image/*"
                onChange={this.handleFileChange}
                required
              />
            </div>
            <div className="mb-3">
              <label className="form-label">
                <i className="bi bi-pencil me-2"></i>Draw Your Digital Signature
              </label>
              <div className="border bg-light border border-secondary rounded p-3">
                <SignatureCanvas
                  ref={this.sigPad}
                  penColor="black"
                  canvasProps={{
                    className: 'w-100 border rounded',
                    style: { height: '150px' },
                  }}
                />
              </div>
              <button
                type="button"
                className="btn btn-secondary mt-2"
                onClick={this.handleClearSignature}
              >
                <i className="bi bi-eraser me-1"></i>Clear Signature
              </button>
              {signatureError && <small className="alert alert-danger mt-1 ml-2">{signatureError}</small>}
            </div>
            <div className="text-center">
              <button
                type="submit"
                className="btn btn-primary w-100"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Submitting...
                  </>
                ) : (
                  <>
                    <i className="bi bi-cloud-arrow-up me-1"></i>Submit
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
