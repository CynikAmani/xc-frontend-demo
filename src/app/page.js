'use client';
import { handleRedirect } from '../util/redirect';
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './init.css';
import ContactSection from './contactSection';
import Advert from './advert';
import DollarWaveLoader from '../util/loaders/loader';

const baseURL = 'https://xandercreditors-backend.onrender.com/uploads';

const LandingPage = () => {
  const [systemAttributes, setSystemAttributes] = useState({
    systemName: "",
    logoImgName: "",
    totalUsers: 0
  });
  const [about, setAbout] = useState({
    mission: "",
    vision: "",
    phoneNumber: "265",
    email: "",
    whatsappNumber: "265",
    coreValues: [],
  });
  const [interestRates, setInterestRates] = useState([]);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [transitionStyle, setTransitionStyle] = useState({ opacity: 1 });
  const [images, setImages] = useState([]);
  const [advertUrl, setAdvertUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const imagesDefault = ['/icons/logo.png'];
  const sliderIntervalRef = useRef(null);

  // Gold brand color variables
  const goldColor = '#FFD700';
  const goldDark = '#B8860B';
  const goldLight = '#FFF8DC';

  useEffect(() => {
    const fetchData = async () => {
      try {
        await Promise.all([
          getSystemAttributes(),
          fetchInterestRates(),
          getAboutInfo(),
          getBrandImages()
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();

    return () => {
      if (sliderIntervalRef.current) {
        clearInterval(sliderIntervalRef.current);
      }
    };
  }, []);

  const getBrandImages = async () => {
    try {
      const response = await axios.get('/api/getBrandImagesRoutes');
      setImages(response.data);
      startImageSlider();
    } catch (error) {
      console.log(error);
    }
  };

  const getAboutInfo = async () => {
    try {
      const response = await axios.get('/api/getAboutInfo');
      const { mission, vision, phoneNumber, email, whatsappNumber, coreValues } = response.data;
      setAbout({
        mission,
        vision,
        phoneNumber,
        email,
        whatsappNumber,
        coreValues: coreValues ? coreValues.split(', ') : [],
      });
    } catch (error) {
      console.error('Error fetching about info:', error);
    }
  };

  const startImageSlider = () => {
    sliderIntervalRef.current = setInterval(() => {
      setTransitionStyle({ opacity: 0, transition: 'opacity 1s ease' });

      setTimeout(() => {
        nextImage();
        setTransitionStyle({ opacity: 1, transition: 'opacity 1s ease' });
      }, 1000);
    }, 5000);
  };

  const nextImage = () => {
    setCurrentImageIndex(prevIndex => 
      (prevIndex + 1) % (images.length || imagesDefault.length)
    );
  };

  const prevImage = () => {
    setCurrentImageIndex(prevIndex => 
      (prevIndex - 1 + (images.length || imagesDefault.length)) % (images.length || imagesDefault.length)
    );
  };

  const fetchInterestRates = async () => {
    try {
      const response = await axios.get('/api/getNumWeeks');
      setInterestRates(response.data);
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

  const getSystemAttributes = async () => {
    try {
      const response = await axios.get('/api/getSystemAttributes');
      setSystemAttributes(response.data);
    } catch (error) {
      if (error.response && error.response.status === 401) {
        handleRedirect('/auth/login');
        return;
      }
      console.error("Error fetching system attributes:", error);
    }
  };

  const toggleCollapse = () => {
    setIsCollapsed(prevState => !prevState);
  };

  const logoUrl = systemAttributes.logoImgName 
    ? `https://xandercreditors-backend.onrender.com/uploads/${systemAttributes.logoImgName}`
    : '/icons/logo.png';

  const containerStyle = {
    backgroundImage: `url('/images/bg-6.jpg')`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    width: '100%',
    height: '100vh',
  };

  // Gold-themed button styles
  const goldButtonStyle = {
    backgroundColor: goldColor,
    borderColor: goldDark,
    color: '#000',
    fontWeight: 'bold'
  };

  const goldOutlineButtonStyle = {
    borderColor: goldColor,
    color: goldColor,
    backgroundColor: 'transparent'
  };

  const goldCardHeaderStyle = {
    backgroundColor: goldLight,
    borderBottom: `2px solid ${goldColor}`
  };

  if (isLoading) {
    return <DollarWaveLoader />;
  }

  return (
    <div className='stage' style={containerStyle}>
      {/* Header Section with gold accents */}
      <header className="sticky-top --bg-themed bb-thin">
        <nav className="navbar navbar-expand-lg p-0 m-0 --bg-themed">
          <div className="container p-0 d-flex align-items-center justify-content-between --bg-themed">
            <a href="#" className="navbar-brand d-flex align-items-center --bg-themed">
              <img
                src={'/icons/logo.png'}
                alt="Logo"
                style={{ 
                  width: "60px", 
                  height: "50px", 
                  marginRight: "10px",
                  filter: 'drop-shadow(0 0 2px rgba(255, 215, 0, 0.5))'
                }}
              />
              <span className="fw-bold" style={{ color: goldColor }}>
                {systemAttributes.systemName}
              </span>
            </a>
            <div className="d-flex ms-auto">
              <button
                className="btn btn-primary btn-sm mx-2 d-flex align-items-center mb-1"
                onClick={() => handleRedirect('/auth/login')}
                style={goldButtonStyle}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = goldDark;
                  e.currentTarget.style.color = '#FFF';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = goldColor;
                  e.currentTarget.style.color = '#000';
                }}
              >
                <i className="bi bi-key me-2"></i>Login
              </button>
              <button
                className="btn btn-outline-primary btn-sm mx-2 mb-1"
                onClick={() => handleRedirect('/auth/register')}
                style={goldOutlineButtonStyle}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = goldColor;
                  e.currentTarget.style.color = '#000';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = goldColor;
                }}
              >
                <i className="bi bi-person-plus me-2"></i>Sign Up
              </button>
            </div>
          </div>
        </nav>
      </header>

      <Advert />

      {/* Brand Mission, Vision, and Core Values Section */}
      <div className="container my-5 mt-2 brand-section --bg-themed opacity-std">
        <div className="row align-items-center --bg-themed p-2">
          <div className="col-md-6 mb-4 mb-md-0">
            <div className="brand-info">
              <h4 className="brand-title h6" style={{ color: goldColor }}>
                <i className="bi bi-globe mr-2"></i>Our Mission & Vision
              </h4>
              <p className="brand-mission">{about.mission}</p>
              <p className="brand-vision mb-4">{about.vision}</p>
              <div className="core-values">
                <h4 style={{ color: goldColor }}>
                  <i className="bi bi-stars mr-2"></i>Core Values
                </h4>
                <ul>
                  {about.coreValues.map((value, index) => (
                    <li key={index}>
                      <i className="bi bi-check-circle-fill" style={{ color: goldColor }}></i> {value}
                    </li>
                  ))}
                </ul>
              </div>
              <p className="trusted-by" style={{ color: goldDark }}>
                <i className="bi bi-check-circle mr-2"></i>
                Trusted By <strong>{systemAttributes.totalUsers} Users</strong> 
                <i className="bi bi-people ml-2"></i>
              </p>
            </div>
            <div 
              className='p-4 pb-0 btn-link cursor-pointer' 
              onClick={() => handleRedirect('/terms-and-conditions')}
              style={{ color: goldColor }}
              onMouseEnter={(e) => e.currentTarget.style.color = goldDark}
              onMouseLeave={(e) => e.currentTarget.style.color = goldColor}
            >
              <i className="bi bi-file-earmark-text me-2"></i>Our Terms and Conditions
            </div>
          </div>

          {/* Right Column - Image Slider */}
          <div className="col-md-6 text-center opacity-max">
            <div className="slider-container">
              <img
                src={images.length > 0 
                  ? `${baseURL}/` + images[currentImageIndex]
                  : imagesDefault[currentImageIndex]}
                alt="Brand"
                className="brand-image"
                style={{
                  ...transitionStyle,
                  border: `3px solid ${goldColor}`,
                  boxShadow: `0 0 15px rgba(255, 215, 0, 0.3)`
                }}
              />
              <div className="slider-controls">
                <button 
                  className="slider-btn prev-btn" 
                  onClick={prevImage}
                  style={{ backgroundColor: goldColor }}
                >
                  ‹
                </button>
                <button 
                  className="slider-btn next-btn" 
                  onClick={nextImage}
                  style={{ backgroundColor: goldColor }}
                >
                  ›
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Loan Interest Rates Section with gold accents */}
      <section className="container my-5 mt-2 opacity-std">
        <div className="row shadow-lg --bg-themed rounded">
          <div 
            className="card-header hover d-flex justify-content-between align-items-center p-2 --bg-themed bb-thin"
            onClick={toggleCollapse}
          >
            <h5 className="card-title mb-0 h5 text-gray-900 dark:text-gray-100">
              <i className="bi bi-list-task mr-2"></i>Available Loan Options
            </h5>
            <button 
              className="btn btn-primary btn-sm"
              style={goldButtonStyle}
            >
              {isCollapsed ? 'Show' : 'Hide'}
            </button>
          </div>
          <div className={`mt-2 pb-4 ${isCollapsed ? 'collapse' : ''}`}>
            <div className="row row-cols-1 row-cols-md-3 g-4 m-0">
              {interestRates.map((rate) => (
                <div key={rate.id} className="col">
                  <div 
                    className="loan-card h-100 rounded-md"
                    style={{
                      border: `1px solid ${goldColor}`,
                      boxShadow: `0 4px 8px rgba(255, 215, 0, 0.2)`
                    }}
                  >
                    <div className="card-body --bg-themed">
                      <div className="loan-icon-container d-flex justify-content-center mb-3">
                        <i 
                          className="loan-icon fas fa-percent fa-3x"
                          style={{ color: goldColor }}
                        ></i>
                      </div>
                      <h5 className="card-title text-center" style={{ color: goldDark }}>
                        {rate.label}
                      </h5>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <ContactSection about={about} goldColor={goldColor} />
    </div>
  );
};

export default LandingPage;