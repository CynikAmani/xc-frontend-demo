import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './advert.css';
import checkImageAvailability from '../util/checkImageAvailability';

const Advert = () => {
  const [advertData, setAdvertData] = useState(null);
  const [typedText, setTypedText] = useState("");
  const [advertImgUrl, setAdvertImgUrl] = useState('/icons/logo.png');
  
  const typingSpeed = 15;
  const typingIntervalRef = useRef(null);

  useEffect(() => {
    getAdvert();

    return () => {
      if (typingIntervalRef.current) {
        clearInterval(typingIntervalRef.current);
      }
    };
  }, []);

  const getAdvert = async () => {
    try {
      const response = await axios.get('/api/getAdvert');
      const advertImageUrl = `https://xandercreditors-backend.onrender.com/uploads/${response.data.advert_image_name}`;
      
      checkImageAvailability(advertImageUrl, '/icons/logo.png', (availableUrl) => {
        setAdvertImgUrl(availableUrl);
      });
      
      setAdvertData(response.data);
      startTypingEffect(response.data.advert_content);
    } catch (error) {
      console.log('Error fetching advert:', error);
    }
  };

  const startTypingEffect = (advertContent) => {
    if (!advertContent) return;
    
    let index = 0;
    let currentText = "";
    
    if (typingIntervalRef.current) {
      clearInterval(typingIntervalRef.current);
    }

    typingIntervalRef.current = setInterval(() => {
      if (index < advertContent.length) {
        currentText += advertContent.charAt(index);
        setTypedText(currentText);
        index++;
      } else {
        clearInterval(typingIntervalRef.current);
        setTypedText(advertContent);
      }
    }, typingSpeed);
  };

  if (!advertData) {
    return null;
  }

  return (
    <div className="advert-container container my-5 mt-3 py-4 text-center rounded-3 shadow-lg --bg-themed opacity-std">
      <div className="row">
        {/* Image Section */}
        <div className="col-12 col-md-5 advert-image">
          <img
            className="opacity-max img"
            src={`${advertImgUrl}`}
            alt="Advert"
            style={{ 
              width: '100%', 
              height: '100%', 
              borderRadius: '8px',
              border: '3px solid #FFD700' // GOLD BRAND COLOR ADDED
            }}
          />
        </div>

        {/* Text Content Section */}
        <div className="col-12 col-md-7 advert-content">
          <h2 className="advert-title mb-3 mt-2 h5 text-amber-500"> {/* GOLD BRAND COLOR ADDED */}
            <i className="bi bi-megaphone me-2"></i>Special Offer
          </h2>
          <p className="advert-text fs-5 text-justifified text-themed">{typedText}</p>
        </div>
      </div>
    </div>
  );
};

export default Advert;