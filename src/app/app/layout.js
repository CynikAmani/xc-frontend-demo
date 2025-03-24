'use client'
import React, { Component } from "react";
import Navbar from "@/util/Navbar";
import { handleRedirect } from "@/util/redirect";
import axios from "axios";
import './style.css';
import Image from 'next/image';
import Link from 'next/link';

class RootLayout extends Component {

  constructor(props) {
    super(props);
    
    this.state = {
      systemAttributes: {
        systemName: "",
        logoImgName: ""
      },
      isNavVisible: true
    };
  }

  async componentDidMount() {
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

  }

  toggleNavVisibility = () => {
    this.setState(prevState => ({ isNavVisible: !prevState.isNavVisible }));
  }

  render() {
    const { systemAttributes, isNavVisible } = this.state;
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || ''; // Default to empty string if not set
    const logoUrl = systemAttributes.logoImgName ? `https://xandercreditors-backend.onrender.com/var/data/uploads/${systemAttributes.logoImgName}` : '/icons/logo.png';


    return (
      <div className="windows">
        <div className="header d-flex align-items-center m-0">
          <button
            className="btn btn-light toggle-nav-btn mt-1"
            type="button"
            onClick={this.toggleNavVisibility}
          >
            <i className="bi bi-list fs-4"></i>
          </button>
          <Link className="logo-wrapper cursor-ptr" href={'/app/dashboard'}>
            <Image
              src={'/icons/logo.png'}
              alt="System Logo"
              className="logo-img"
              width={300} height={300}
            />
          </Link>
          <div className="system-details">
            <div className="mb-0 h5 system-name">{systemAttributes.systemName}</div>
          </div>
        </div>

        <div className="main">
          <Navbar isNavVisible={isNavVisible} />
          <div className="stage p-0 pb-0">{this.props.children}</div>
        </div>
      </div>
    );
  }
}

export default RootLayout;
