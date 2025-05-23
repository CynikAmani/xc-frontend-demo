'use client';
import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import DollarWaveLoader from '../../../../util/loaders/loader'; // Importing the loader

const baseURL = 'https://xandercreditors-backend.onrender.com/var/data/uploads';

class AdvertsAndBrandImages extends Component {
  constructor(props) {
    super(props);
    this.state = {
      mode: 'adverts', // 'adverts' or 'brandImages'
      advertImage: null,
      advertContent: '',
      brandImage: null,
      isLoading: false, // New state for loader
      brandImages: [],
      brandImagesMode: 'form',
      isComponentLoading: true, // State for when the component is still loading
    };
  }

  componentDidMount = () => {
    this.getAdvert();
    this.getBrandImages();
  }

  getAdvert = async () => {
    try {
      const response = await axios.get('/api/getAdvert');
      this.setState({ advertContent: response.data.advert_content });
    } catch (error) {
      console.log(error);
    } finally {
      this.setState({ isComponentLoading: false }); // Set to false once data is loaded
    }
  }

  getBrandImages = async () => {
    try {
      const response = await axios.get('/api/getBrandImagesRoutes');
      this.setState({ brandImages: response.data });
    } catch (error) {
      console.log(error);
    }
  }

  toggleMode = (mode) => {
    this.setState({ mode });
  };

  handleInputChange = (e) => {
    this.setState({ [e.target.id]: e.target.value });
  };

  handleFileChange = (e) => {
    this.setState({ [e.target.id]: e.target.files[0] });
  };

  submitAdvert = async (e) => {
    e.preventDefault();
    const { advertImage, advertContent } = this.state;

    if (!advertImage || !advertContent) {
      Swal.fire('Error', 'Please upload an image and enter content for the advert.', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('advert_image_name', advertImage);
    formData.append('advert_content', advertContent);

    this.setState({ isLoading: true }); // Show loader
    try {
      const response = await axios.post('/api/insertUpdateAdvert', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      this.getAdvert();
      Swal.fire('Success', response.data.message, 'success');
    } catch (error) {
      console.error(error);
      Swal.fire('Error', 'Failed to submit the advert. Please try again.', 'error');
    } finally {
      this.setState({ isLoading: false }); // Hide loader
    }
  };

  submitBrandImage = async (e) => {
    e.preventDefault();
    const { brandImage } = this.state;

    if (!brandImage) {
      Swal.fire('Error', 'Please upload a brand image.', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('brand_image', brandImage);

    this.setState({ isLoading: true }); // Show loader
    try {
      const response = await axios.post('/api/insertBrandImage', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      this.getBrandImages();
      Swal.fire('Success', response.data.message, 'success');
    } catch (error) {
      console.error(error);
      Swal.fire('Error', 'Failed to submit the brand image. Please try again.', 'error');
    } finally {
      this.setState({ isLoading: false }); // Hide loader
    }
  };

  deleteBrandImage = async (imageName) => {
    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to delete this brand image? This action cannot be undone.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete',
      cancelButtonText: 'Cancel',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await axios.delete(`/api/deleteBrandImage`, { data: { imageName } });
          Swal.fire('Deleted!', 'The brand image has been deleted.', 'success');
          this.getBrandImages();
        } catch (error) {
          console.error(error);
          Swal.fire('Error', 'Failed to delete the brand image. Please try again.', 'error');
        }
      }
    });
  };

  render() {
    const { mode, advertContent, isLoading, brandImages, brandImagesMode, isComponentLoading } = this.state;

    // Return loading screen if component is still loading
    if (isComponentLoading) {
      return (
        <div className="text-center">
          <DollarWaveLoader />
        </div>
      );
    }

    return (
      <div className="container my-5 py-4 text-light --bg-themed rounded">
        {/* Mode Toggle Buttons */}
        <div className="d-flex flex-wrap justify-content-center gap-2 mb-4 pb-2 bb-thin">
          <button
            className={`btn mr-2 ${mode === 'adverts' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => this.toggleMode('adverts')}
          >
            Adverts
          </button>
          <button
            className={`btn ${mode === 'brandImages' ? 'btn-primary' : 'btn-outline-primary'}`}
            onClick={() => this.toggleMode('brandImages')}
          >
            Brand Images
          </button>
        </div>

        {/* Loader during submission */}
        {isLoading && !isComponentLoading && (
          <div className="text-center mb-3">
            <div className="spinner-border text-light" role="status">
              <span className="visually-hidden">processing...</span>
            </div>
          </div>
        )}

        {/* Adverts Section */}
        {mode === 'adverts' && (
          <div className="card --bg-themed shadow border-0">
            <div className="card-header text-center">
              <h5 className="card-title h5">Create an advert</h5>
            </div>
            <div className="card-body">
              <form onSubmit={this.submitAdvert}>
                {/* Advert Image */}
                <div className="mb-3">
                  <label htmlFor="advertImage" className="form-label h6">
                    Select Advert Image
                  </label>
                  <input
                    type="file"
                    className="form-control"
                    id="advertImage"
                    accept="image/*"
                    onChange={this.handleFileChange}
                  />
                </div>

                {/* Advert Content */}
                <div className="mb-3">
                  <label htmlFor="advertContent" className="form-label h6">
                    Advert Content
                  </label>
                  <textarea
                    className="form-control"
                    id="advertContent"
                    rows="4"
                    value={advertContent}
                    onChange={this.handleInputChange}
                    placeholder="Enter advert content..."
                  ></textarea>
                </div>

                {/* Submit Button */}
                <button type="submit" className="btn btn-success w-100" disabled={isLoading}>
                  {isLoading ? 'Submitting...' : 'Submit Advert'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Brand Images Section */}
        {mode === 'brandImages' && (
          <div className="card --bg-themed shadow border-0">
            <div className="card-header text-center">
              <h5 className="card-title h5">Brand Images</h5>
            </div>
            <div className="card-body">
              {/* Brand Images Mode Toggle */}
              <div className="d-flex flex-wrap justify-content-center gap-2 mb-4 bb-thin pb-2">
                <button
                  className={`btn ${brandImagesMode === 'form' ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => this.setState({ brandImagesMode: 'form' })}
                >
                  Add Brand Image
                </button>
                <button
                  className={`btn ${brandImagesMode === 'grid' ? 'btn-primary' : 'btn-outline-primary'}`}
                  onClick={() => this.setState({ brandImagesMode: 'grid' })}
                >
                  View Brand Images
                </button>
              </div>

              {/* Brand Image Form */}
              {brandImagesMode === 'form' && (
                <form onSubmit={this.submitBrandImage}>
                  <div className="mb-3">
                    <label htmlFor="brandImage" className="form-label h6">
                      Select Brand Image
                    </label>
                    <input
                      type="file"
                      className="form-control"
                      id="brandImage"
                      accept="image/*"
                      onChange={this.handleFileChange}
                    />
                  </div>
                  <button type="submit" className="btn btn-success w-100" disabled={isLoading}>
                    {isLoading ? 'Submitting...' : 'Submit Brand Image'}
                  </button>
                </form>
              )}

              {/* Brand Images Grid */}
              {brandImagesMode === 'grid' && (
                <div className="row">
                  {brandImages.length > 0 ? (
                    brandImages.map((imageName, index) => (
                      <div className="col-md-3 mb-3" key={index}>
                        <div className="card --bg-themed">
                          <img
                            src={`${baseURL}/${imageName}`}
                            alt="Brand"
                            className="card-img-top"
                            style={{ height: '150px', objectFit: 'cover' }}
                          />
                          {/* Delete Button */}
                          <button
                            className="btn btn-danger w-100 mt-2"
                            onClick={() => this.deleteBrandImage(imageName)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center text-light">
                      <p>No brand images found.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
}

export default AdvertsAndBrandImages;
