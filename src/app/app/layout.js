'use client'
import React, { Component } from "react";
import Navbar from "../../util/Navbar";
import { handleRedirect } from "../../util/redirect";
import axios from "axios";
import './style.css';
import Image from 'next/image';
import Link from 'next/link';
import Swal from "sweetalert2";


class RootLayout extends Component {
  constructor(props) {
    super(props);
    this.state = {
      systemAttributes: {
        systemName: "",
        logoImgName: ""
      },
      isNavVisible: true,
      isDropdownVisible: false
    };

    this.accountRef = React.createRef(); // 🆕 Ref for the account icon wrapper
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
    document.addEventListener('mousedown', this.handleClickOutside); // 🆕 Listen for outside clicks
  }

  componentWillUnmount() {
    document.removeEventListener('mousedown', this.handleClickOutside); // 🆕 Clean up
  }

  handleClickOutside = (event) => {
    if (this.accountRef.current && !this.accountRef.current.contains(event.target)) {
      this.setState({ isDropdownVisible: false });
    }
  }

  toggleNavVisibility = () => {
    this.setState(prevState => ({ isNavVisible: !prevState.isNavVisible }));
  }

  toggleDropdown = () => {
    this.setState(prevState => ({
      isDropdownVisible: !prevState.isDropdownVisible
    }));
  }

  logOut = async () => {
    try {
      await axios.post('/api/auth/logout');
      Swal.fire({
        'title': 'Info',
        'icon': 'info',
        'text': 'You\'re being logged out'
      });
      setTimeout(() => {
        handleRedirect('/auth/login');
      }, 300);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  }

  render() {
    const { systemAttributes, isNavVisible, isDropdownVisible } = this.state;
    const logoUrl = systemAttributes.logoImgName ? `https://xandercreditors-backend.onrender.com/var/data/uploads/${systemAttributes.logoImgName}` : '/icons/logo.png';

    return (
      <div className="windows">
        <div className="header d-flex align-items-center position-relative m-0">
          {/* Left section */}
          <div className="d-flex align-items-center">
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

          {/* Right section - Account Icon */}
          <div className="account-icon-wrapper" ref={this.accountRef} onClick={this.toggleDropdown}>
            <img src="/icons/human.png" alt="account-icon" className="account-icon" />
            {isDropdownVisible && (
              <div className="--dropdown-menu fixed">
                <Link href="/app/my-profile" className="dropdown-item">
                  <i className="bi bi-person-fill me-2 border border-secondary rounded p-1"></i> Profile
                </Link>
                <button className="dropdown-item" onClick={this.logOut}>
                  <i className="bi bi-box-arrow-left me-2 border border-secondary rounded p-1"></i> Logout
                </button>
              </div>
            )}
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

