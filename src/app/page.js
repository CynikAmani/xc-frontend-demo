'use client';
import { handleRedirect } from '../util/redirect';
import React, { Component } from 'react';
import axios from 'axios';
import './init.css';
import ContactSection from './contactSection';
import Advert from './advert';
import DollarWaveLoader from '../util/loaders/loader';

const baseURL = 'https://xandercreditors-backend.onrender.com/var/data/uploads';

class LandingPage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      systemAttributes: {
        systemName: "",
        logoImgName: "",
        totalUsers: 0
      },
      about: {
        mission: "",
        vision: "",
        phoneNumber: "265",  // Default phone number, can be replaced with fetched data
        email: "",
        whatsappNumber: "265",  // Default whatsapp number
        coreValues: [],
      },
      interestRates: [],
      isCollapsed: false,
      currentImageIndex: 0,
      transitionStyle: { opacity: 1 }, // Transition state for fade effect
      images: [],
      advertUrl: null,

      isLoading: true
    };
    this.images = [
      '/icons/logo.png',
    ];
    this.sliderInterval = null;
  }


  async componentDidMount() {
    try {
      await Promise.all([
        this.getSystemAttributes(),
        this.fetchInterestRates(),
        this.getAboutInfo(),
        this.getBrandImages()
      ]);
    } finally {
      this.setState({ isLoading: false });
    }
  }
  

  componentWillUnmount() {
    clearInterval(this.sliderInterval);
  }

  getBrandImages = async () => {
    try {
        const response = await axios.get('/api/getBrandImagesRoutes');
        this.setState({images: response.data}, this.startImageSlider);
        
    } catch (error) {
        console.log(error);
        
    }
  }

  getAboutInfo = async () => {
    try {
      const response = await axios.get('/api/getAboutInfo');
      const { mission, vision, phoneNumber, email, whatsappNumber, coreValues } = response.data;
      this.setState({
        about: {
          mission,
          vision,
          phoneNumber,
          email,
          whatsappNumber,
          coreValues: coreValues ? coreValues.split(', ') : [],
        }
      });
    } catch (error) {
      console.error('Error fetching about info:', error);
    }
  };

  startImageSlider = () => {
    this.sliderInterval = setInterval(() => {
      this.setState({ transitionStyle: { opacity: 0, transition: 'opacity 1s ease' } }); // Begin fade-out
  
      setTimeout(() => {
        this.nextImage(); // Update image during fade-out
        this.setState({ transitionStyle: { opacity: 1, transition: 'opacity 1s ease' } }); // Begin fade-in
      }, 1000); // Wait for fade-out to finish before changing image (1s delay)
    }, 5000); // Total interval time for each slide
  };
  
  

  nextImage = () => {
    this.setState(prevState => ({
      currentImageIndex: (prevState.currentImageIndex + 1) % this.state.images.length
    }));
  };

  prevImage = () => {
    this.setState(prevState => ({
      currentImageIndex: (prevState.currentImageIndex - 1 + this.state.images.length) % this.images.length
    }));
  };

  fetchInterestRates = async () => {
    try {
      const response = await axios.get('/api/getNumWeeks');
      this.setState({ interestRates: response.data });
    } catch (error) {
      if (error.response) {
        const statusCode = error.response.status;
        if (statusCode === 401) {
          handleRedirect('/auth/login');
        } else {
          console.log(error);
        }
      } else {
        console.error('Network Error:', error.message);
      }
    }
  };

  

  getSystemAttributes = async () => {
    try {
      const response = await axios.get('/api/getSystemAttributes');
      this.setState({ systemAttributes: response.data });
    } catch (error) {
      if (error.response && error.response.status === 401) {
        handleRedirect('/auth/login');
        return;
      }
      console.error("Error fetching system attributes:", error);
    }
  };

  toggleCollapse = () => {
    this.setState(prevState => ({ isCollapsed: !prevState.isCollapsed }));
  };

  render() {
    const { systemAttributes, about, interestRates, isCollapsed, currentImageIndex, transitionStyle } = this.state;
    const logoUrl = systemAttributes.logoImgName 
      ? `https://xandercreditors-backend.onrender.com/var/data/uploads/${systemAttributes.logoImgName}`
      : '/icons/logo.png';

      const containerStyle = {
        backgroundImage: `url('/images/bg-6.jpg')`,
        backgroundSize: 'cover',         // Ensures the image covers the entire component
        backgroundPosition: 'center',    // Centers the image
        backgroundRepeat: 'no-repeat',   // Prevents the image from repeating
        width: '100%',                   // Ensures the container takes the full width
        height: '100vh',                 // Ensures the container takes the full height of the viewport
      };

      if (this.state.isLoading) {
        return <DollarWaveLoader />
      }      

      
    return (
      <div className='stage' style={containerStyle}>
        {/* Header Section */}
        <header className="sticky-top --bg-themed bb-thin ">
          <nav className="navbar navbar-expand-lg p-0 m-0 --bg-themed">
            <div className="container p-0 d-flex align-items-center justify-content-between --bg-themed">
              <a href="#" className="navbar-brand d-flex align-items-center --bg-themed">
                <img
                  src={'/icons/logo.png'}
                  alt="Logo"
                  style={{ width: "60px", height: "50px", marginRight: "10px" }}
                />
                <span className="fw-bold">{systemAttributes.systemName}</span>
              </a>
              <div className="d-flex ms-auto">
                <button
                  className="btn btn-primary btn-sm mx-2 d-flex align-items-center mb-1"
                  onClick={() => handleRedirect('/auth/login')}
                >
                  <i className="bi bi-key me-2"></i>Login
                </button>
                <button
                  className="btn btn-outline-primary btn-sm mx-2 mb-1"
                  onClick={() => handleRedirect('/auth/register')}
                >
                  <i className="bi bi-person-plus me-2"></i>sign Up
                </button>
              </div>
            </div>
          </nav>
        </header>

        <Advert />

        {/* Brand Mission, Vision, and Core Values Section */}
        <div className="container my-5  mt-2 brand-section --bg-themed opacity-std">
          <div className="row align-items-center --bg-themed p-2">
            <div className="col-md-6 mb-4 mb-md-0">
              <div className="brand-info">
                <h4 className="brand-title h6"><i className="bi bi-globe mr-2"></i>Our Mission & Vision</h4>
                <p className="brand-mission">{about.mission}</p>
                <p className="brand-vision mb-4">{about.vision}</p>
                <div className="core-values">
                  <h4><i className="bi bi-stars mr-2"></i>Core Values</h4>
                  <ul>
                    {about.coreValues.map((value, index) => (
                      <li key={index}><i className="bi bi-check-circle-fill"></i> {value}</li>
                    ))}
                  </ul>
                </div>
                <p className="trusted-by">
                  <i className="bi bi-check-circle mr-2"></i>
                  Trusted By <strong>{systemAttributes.totalUsers} Users</strong> 
                  <i className="bi bi-people ml-2"></i>
                </p>
              </div>
              <div className='p-4 pb-0 btn-link cursor-pointer' onClick={() => handleRedirect('/terms-and-conditions')}>
                <i className="bi bi-file-earmark-text me-2"></i>Our Terms and Conditions
              </div>
            </div>

            {/* Right Column - Image Slider */}
            <div className="col-md-6 text-center opacity-max">
              <div className="slider-container">
                {this.state.images.length ?
                  <img
                  src={this.state.images.length > 0 
                  ? `${baseURL}/` + (this.state.images[currentImageIndex])
                  : this.images[currentImageIndex]}
                  alt="Brand"
                  className="brand-image"
                  style={transitionStyle}
               />
               :
                <img
                 src={'/icons/logo.png'}
                 alt="Brand"
                 className="brand-image"
                 style={transitionStyle}
                />
                }

                <div className="slider-controls">
                  <button className="slider-btn prev-btn" onClick={this.prevImage}>‹</button>
                  <button className="slider-btn next-btn" onClick={this.nextImage}>›</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Loan Interest Rates Section */}
        <section className="container my-5 mt-2 opacity-std">
          <div className="row shadow-lg --bg-themed rounded">
            <div className="card-header bb-thin hover d-flex justify-content-between align-items-center p-2" onClick={this.toggleCollapse}>
              <h5 className="card-title mb-0 h5"><i className="bi bi-list-task mr-2"></i>Available Loan Options</h5>
              <button className="btn btn-primary btn-sm">
                {isCollapsed ? 'Show' : 'Hide'}
              </button>
            </div>
            <div className={`mt-2 pb-4 ${isCollapsed ? 'collapse' : ''}`}>
              <div className="row row-cols-1 row-cols-md-3 g-4 m-0">
                {interestRates.map((rate) => (
                  <div key={rate.id} className="col">
                    <div className="loan-card h-100">
                      <div className="card-body --bg-themed">
                        <div className="loan-icon-container d-flex justify-content-center mb-3">
                          <i className="loan-icon fas fa-percent fa-3x"></i>
                        </div>
                        <h5 className="card-title text-center">{rate.label}</h5>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <ContactSection about={about} />
      </div>
    );
  }
}

export default LandingPage;
