'use client'
import React from "react";
import Image from 'next/image';
import Link from 'next/link';
import axios from 'axios';
import { handleRedirect } from "../../../util/redirect";

const TopBar = ({ systemName, logoImgName, accountRef, isDropdownVisible, onDropdownToggle, onMenuClick, menuState }) => {

const logOut = async () => {
    try {
      await axios.post('/api/auth/logout');
      setTimeout(() => {
        handleRedirect('/auth/login');
      }, 300);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const baseURL = `${process.env.NEXT_PUBLIC_API_BASE_URL}/uploads`;

  const logoUrl = logoImgName
    ? `${baseURL}/${logoImgName}`
    : '/icons/logo.png';

  return (
    <div className="header d-flex align-items-center position-relative m-0">
      {/* Left section */}
      <div className="d-flex align-items-center">
        <div
          onClick={() => onMenuClick(!menuState)}
          className="cursor-pointer p-2 rounded bg-amber-500 hover:bg-amber-600 flex items-center justify-center w-10 h-10 mr-2"
        >
          <div className="w-6 h-6 relative">
            <Image
              src="/images/menu.png"
              alt="Menu Icon"
              fill
              className="object-contain"
            />
          </div>
        </div>

        <Link className="logo-wrapper cursor-pointer" href="/app/dashboard">
          <Image
            src={logoUrl}
            alt="System Logo"
            className="logo-img"
            width={50}
            height={50}
          />
        </Link>
        <div className="system-details">
          <div className="mb-0 h5 system-name">{systemName}</div>
        </div>
      </div>

      {/* Right section - Account Icon */}
      <div
        className="account-icon-wrapper"
        ref={accountRef}
        onClick={onDropdownToggle}
      >
        <img src="/icons/human-avatar.png" alt="account-icon" className="account-icon" />
        {isDropdownVisible && (
          <div className="--dropdown-menu fixed">
            <Link href="/app/my-profile" className="dropdown-item">
              <i className="bi bi-person-fill me-2 border border-secondary rounded p-1"></i>{" "}
              Profile
            </Link>
            <button className="dropdown-item" onClick={logOut}>
              <i className="bi bi-box-arrow-left me-2 border border-secondary rounded p-1"></i>{" "}
              Logout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TopBar;
