'use client';
import React, { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import './navbar.css';

// Role-based route definitions
const navItems = [
  { href: '/app/dashboard', icon: '/icons/dashboard.png', label: 'Dashboard', roles: ['admin','customer', 'root_admin'] },
  { href: '/app/loan-management/loan-applications', icon: '/icons/loans.png', label: 'Manage Loans', roles: ['admin', 'root_admin'] },
  { href: '/app/loans/my-loans', icon: '/icons/customer-loans.png', label: 'Loans', roles: ['customer'] },
  { href: '/app/payments/payment-details', icon: '/icons/payment-details.png', label: 'Payment Details', roles: ['customer'] },
  { href: '/app/configurations/loans-and-interests', icon: '/icons/config.png', label: 'Configurations', roles: ['admin', 'root_admin'] },
  { href: '/app/reports', icon: '/icons/reports.png', label: 'Reports', roles: ['root_admin'] },
  { href: '/app/notifications', icon: '/icons/notification.png', label: 'Notifications', roles: ['admin','customer', 'root_admin'] },
  { href: '/app/my-profile', icon: '/icons/profile.png', label: 'My Profile', roles: ['admin','customer', 'root_admin'] },
  { href: '/app/users', icon: '/icons/user-management.png', label: 'Manage Users', roles: ['admin', 'root_admin'] },
];

const Links = ({ isNavVisible, isMobile }) => {
  const pathname = usePathname();
  const [userType, setUserType] = useState('');
  const [loading, setLoading] = useState(true);
  const [isNavPanelVisible, setIsNavPanelVisible] = useState(isNavVisible);

  // keep state in sync with parent prop
  useEffect(() => {
    setIsNavPanelVisible(isNavVisible);
  }, [isNavVisible]);

  // Fetch user type once on mount
  const fetchUserType = useCallback(async () => {
    try {
      const { data } = await axios.get('/api/getUserType');
      
      setUserType(data.userType || '');
    } catch (error) {
      console.error('Error fetching user type:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUserType();
  }, [fetchUserType]);

  // Hide nav after click if on mobile
  const handleNavClick = useCallback(() => {
    if (isMobile) setIsNavPanelVisible(false);
  }, [isMobile]);

  if (loading) return null;

  const userHasAccess = navItem => navItem.roles.includes(userType.toLowerCase());

  // Filter routes based on role
  const filteredNav = navItems.filter(item => userHasAccess(item));

  return (
    <div className={`nav-wrapper ${isNavPanelVisible ? 'show' : 'hidden'}`}>
      <div className="nav-panel d-flex flex-column justify-content-between">
        <ul className="nav-list">
          {filteredNav.map(item => {
            const baseHref = item.href.split('/').slice(0, 3).join('/');
            const isActive = pathname.startsWith(baseHref);

            return (
              <li key={item.href} className={`nav-option ${isActive ? 'active' : ''}`}>
                <Link
                  href={item.href}
                  className={`link d-flex align-items-center ${isActive ? 'active' : ''}`}
                  onClick={handleNavClick}
                >
                  <div className="icon-wrapper">
                    <Image 
                      alt={item.label} 
                      src={item.icon} 
                      width={30} 
                      height={30} 
                      priority
                    />
                  </div>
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
