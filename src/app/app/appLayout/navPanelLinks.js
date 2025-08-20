'use client';
import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import './navbar.css';
import { handleRedirect } from '../../../util/redirect';
import Swal from 'sweetalert2';

const Links = ({ isNavVisible, isMobile }) => {
  const pathname = usePathname();
  const [userType, setUserType] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchUserType = useCallback(async () => {
    try {
      const response = await axios.get('/api/getUserType');
      setUserType(response.data.userType);
    } catch (error) {
      console.error('Error fetching user type:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUserType();
  }, [fetchUserType]);

  const handleNavClick = useCallback(() => {
    if (isMobile) {
      // Navigation will be handled by RootLayout
      return;
    }
  }, [isMobile]);

  if (loading) return null;

  const navItems = [
    { href: '/app/dashboard', icon: '/icons/dashboard.png', label: 'Dashboard', show: true },
    { href: '/app/loan-management/loan-applications', icon: '/icons/loans.png', label: 'Manage Loans', show: !userType.includes('customer') },
    { href: '/app/loans/my-loans', icon: '/icons/customer-loans.png', label: 'Loans', show: !userType.includes('admin') },
    { href: '/app/payments/payment-details', icon: '/icons/payment-details.png', label: 'Payment Details', show: !userType.includes('admin') },
    { href: '/app/configurations/loans-and-interests', icon: '/icons/config.png', label: 'Configurations', show: !userType.includes('customer') },
    { href: '/app/reports', icon: '/icons/reports.png', label: 'Reports', show: !userType.includes('customer') },
    { href: '/app/notifications', icon: '/icons/notification.png', label: 'Notifications', show: true },
    { href: '/app/my-profile', icon: '/icons/profile.png', label: 'My Profile', show: true },
    { href: '/app/users', icon: '/icons/user-management.png', label: 'Manage Users', show: !userType.includes('customer') },
  ];

  return (
    <div className={`nav-wrapper ${isNavVisible ? 'show' : 'hidden'}`}>
      <div className="nav-panel d-flex flex-column justify-content-between">
        <ul className="nav-list">
          {navItems.filter(item => item.show).map((item, index) => {
            const isActive = pathname.startsWith(item.href.split('/').slice(0, 3).join('/'));
            
            return (
              <li key={ index + new Date} className={`nav-option ${isActive ? 'active' : ''}`}>
                <div className="icon-wrapper">
                  <Image 
                    alt={item.label} 
                    src={item.icon} 
                    width={30} 
                    height={30} 
                    priority
                  />
                </div>
                <Link
                  href={item.href}
                  className={`link ${isActive ? 'active' : ''}`}
                  onClick={handleNavClick}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
};

export default Links;