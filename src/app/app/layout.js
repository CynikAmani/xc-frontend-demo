'use client'
import React, { useState, useEffect, useRef, useCallback } from "react";
import { handleRedirect } from "../../util/redirect";
import axios from "axios";
import './style.css';
import TopBar from './appLayout/topBar';
import NavPanel from './appLayout/navPanel';

const AppLayout = ({ children }) => {
  const [systemAttributes, setSystemAttributes] = useState({
    systemName: "",
    logoImgName: ""
  });
  const [isMobile, setIsMobile] = useState(false);
  const [isNavVisible, setIsNavVisible] = useState(false);
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);
  const accountRef = useRef(null);

  // Initialize mobile detection and nav visibility
  useEffect(() => {
    const checkIfMobile = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      // On mobile, hide nav by default. On desktop, show by default.
      if (mobile) {
        setIsNavVisible(false);
      } else {
        setIsNavVisible(true);
      }
    };

    // Set initial state
    checkIfMobile();

    const handleResize = () => {
      checkIfMobile();
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  // Close nav when clicking outside on mobile
  useEffect(() => {
    if (!isMobile || !isNavVisible) return;
    
    const handleClickOutside = () => {
      setIsNavVisible(false);
    };
    
    // Small delay to avoid immediate closure when clicking menu button
    const timer = setTimeout(() => {
      document.addEventListener('click', handleClickOutside);
    }, 100);
    
    return () => {
      clearTimeout(timer);
      document.removeEventListener('click', handleClickOutside);
    };
  }, [isMobile, isNavVisible]);

  const fetchAttributes = useCallback(async () => {
    try {
      const response = await axios.get('/api/getSystemAttributes');
      setSystemAttributes(response.data);
    } catch (error) {
      if (error.response?.status === 401) {
        handleRedirect('/auth/login');
      }
      console.error("Error fetching system attributes:", error);
    }
  }, []);

  useEffect(() => {
    fetchAttributes();

    const handleClickOutside = (event) => {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setIsDropdownVisible(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [fetchAttributes]);

  const toggleNavVisibility = useCallback(() => {
    setIsNavVisible(prev => !prev);
  }, []);

  // Function to hide nav (for mobile link clicks)
  const hideNavOnMobile = useCallback(() => {
    if (isMobile) {
      setIsNavVisible(false);
    }
  }, [isMobile]);

  const toggleDropdown = useCallback(() => {
    setIsDropdownVisible(prev => !prev);
  }, []);

  return (
    <div className="windows">
      <TopBar
        systemName={systemAttributes.systemName}
        logoImgName={systemAttributes.logoImgName}
        accountRef={accountRef}
        isDropdownVisible={isDropdownVisible}
        onDropdownToggle={toggleDropdown}
        onMenuClick={toggleNavVisibility}
        menuState={isNavVisible}
      />

      <div className="main">
        <NavPanel 
          isNavVisible={isNavVisible} 
          isMobile={isMobile} 
          onNavItemClick={hideNavOnMobile}
        />
        {isMobile && isNavVisible && (
          <div 
            className="mobile-menu-overlay"
            onClick={toggleNavVisibility}
          />
        )}
        <div className="stage p-0 pb-0">{children}</div>
      </div>
    </div>
  );
};

export default AppLayout;