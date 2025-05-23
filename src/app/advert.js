import React, { Component } from 'react';
import axios from 'axios';
import './advert.css';
import checkImageAvailability from '../util/checkImageAvailability';


class Advert extends Component {
  constructor(props) {
    super(props);
    this.state = {
      advertData: null,  // To store the fetched advert content
      typedText: "",      // To store the dynamically typed text
      typingSpeed: 15,    // Speed of typing (ms between each letter)
      advertImgUrl: '/icons/logo.png',
    };
    this.typingInterval = null; // Store typing interval ID for clearing later
  }

  componentDidMount() {
    this.getAdvert();
  }

  getAdvert = async () => {
    try {
      const response = await axios.get('/api/getAdvert');
      const ADvertImageUrl = `https://xandercreditors-backend.onrender.com/var/data/uploads/${response.data.advert_image_name}`
      checkImageAvailability(ADvertImageUrl, '/icons/logo.png', (availableUrl) => {
        this.setState({ advertImgUrl: availableUrl});
      });
      this.setState({ advertData: response.data }, () => {
        // Start typing effect once the data is loaded
        this.startTypingEffect();
      });
    } catch (error) {
      console.log('Error fetching advert:', error);
    }
  };

  startTypingEffect = () => {
    const { advert_content } = this.state.advertData;
    let index = 0;
    let typedText = ""; // We'll build the text manually here
    
    // Set an interval to type the text letter by letter
    this.typingInterval = setInterval(() => {
      if (index < advert_content.length) {
        typedText += advert_content.charAt(index); // Append the next character
        this.setState({ typedText }); // Update the state once per character
        index++;
      } else {
        clearInterval(this.typingInterval); // Stop the typing effect when it's done
        this.setState({ typedText: advert_content }); // Ensure the full text is set
      }
    }, this.state.typingSpeed);
  };

  render() {
    const { advertData, typedText } = this.state;

    if (!advertData) {
      return null;  // Optionally, you can render a loading state here if needed
    }

    return (
      <div className="advert-container container my-5 mt-3 py-4 text-center rounded-3 shadow-lg --bg-themed opacity-std">
        <div className="row">
          {/* Image Section */}
          <div className="col-12 col-md-5 advert-image">
            <img
              className="opacity-max img"
              src={`${this.state.advertImgUrl}`}
              alt="Advert"
              style={{ width: '100%', height: '100%', borderRadius: '8px' }}
            />
          </div>

          {/* Text Content Section */}
          <div className="col-12 col-md-7 advert-content">
            <h2 className="advert-title text-primary mb-3 mt-2 h5">
              <i className="bi bi-megaphone me-2"></i>Special Offer
            </h2>
            <p className="advert-text fs-5 text-justifified text-themed">{typedText}</p> {/* Display typed text */}
          </div>
        </div>
      </div>
    );
  }
}

export default Advert;
