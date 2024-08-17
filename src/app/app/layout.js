'use client'
import React, { Component } from "react";
import Navbar from "@/util/Navbar";
import { handleRedirect } from "@/util/redirect";
import axios from "axios";
import './style.css';
import Image from 'next/image';


class RootLayout extends Component {
  constructor(props) {
    super(props);
    this.state = {
      systemAttributes: {
        systemName: "",
        logoImgName: ""
      }
    };
  }

  async componentDidMount() {
    try {
      const response = await axios.get('/api/getSystemAttributes');
      this.setState({ systemAttributes: response.data });
    } catch (error) {
      if (error.response && (error.response.status === 401)) {
        // Redirect to login
        handleRedirect('/auth/login');
        return;
      }
      
      console.error("Error fetching system attributes:", error);
    }
  }

  render() {
    const { systemAttributes } = this.state;
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || ''; // Default to empty string if not set
    const logoUrl = systemAttributes.logoImgName ? `${apiBaseUrl}/uploads/${systemAttributes.logoImgName}` : '/icons/logo.png';


    const headerStyle = {
      backgroundImage: `url('/images/bg-9.jpg')`,
      backgroundSize: 'cover',         // Ensures the image covers the entire component
      backgroundPosition: 'center',    // Centers the image
      backgroundRepeat: 'no-repeat',   // Prevents the image from repeating
      width: '100%',                 // Ensures the container takes the full height of the viewport
    };
    
    
    return (
      <div className="windows">
        <div className="header d-flex align-items-center m-0" style={headerStyle}>
          <div className="logo-wrapper ">
            <Image
              src={logoUrl}
              alt="System Logo"
              className="logo-img"
              width={300} height={300}
            />
            </div>
            <div className="system-details">
            <div className="mb-0 h5 system-name">{systemAttributes.systemName}</div>
          </div>
        </div>

        <div className="main">
          <Navbar />
          <div className="stage" >{this.props.children}</div>
        </div>
      </div>
    );
  }
}

export default RootLayout;
