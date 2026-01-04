'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import {
  Home,
  FileText,
  CreditCard,
  Settings,
  BarChart3,
  Bell,
  User,
  Users,
  DollarSign,
  Wallet,
  ChevronLeft
} from 'lucide-react';

// Role-based route definitions with icons
const navItems = [
  { href: '/app/dashboard', icon: Home, label: 'Dashboard', roles: ['admin','customer', 'root_admin'] },
  { href: '/app/loan-management/loan-applications', icon: FileText, label: 'Manage Loans', roles: ['admin', 'root_admin'] },
  { href: '/app/loans/my-loans', icon: CreditCard, label: 'Loans', roles: ['customer'] },
  { href: '/app/payments/payment-details', icon: DollarSign, label: 'Payment Details', roles: ['customer'] },
  { href: '/app/configurations/loans-and-interests', icon: Settings, label: 'Configurations', roles: ['admin', 'root_admin'] },
  { href: '/app/reports', icon: BarChart3, label: 'Reports', roles: ['root_admin'] },
  { href: '/app/notifications', icon: Bell, label: 'Notifications', roles: ['admin','customer', 'root_admin'] },
  { href: '/app/my-profile', icon: User, label: 'My Profile', roles: ['admin','customer', 'root_admin'] },
  { href: '/app/users', icon: Users, label: 'Manage Users', roles: ['admin', 'root_admin'] },
];

const Links = ({ isNavVisible, isMobile, onNavItemClick }) => {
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
    if (isMobile && onNavItemClick) {
      onNavItemClick();
    }
  }, [isMobile, onNavItemClick]);

  if (loading) {
    return (
      <div className={`fixed md:relative top-[7vh] md:top-0 left-0 h-[93vh] md:h-screen w-72 z-50 bg-gradient-to-br from-amber-50 to-amber-100 dark:from-gray-900 dark:to-gray-800 transition-transform duration-300 ease-in-out ${
        isNavVisible ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500"></div>
        </div>
      </div>
    );
  }

  const userHasAccess = navItem => navItem.roles.includes(userType.toLowerCase());
  const filteredNav = navItems.filter(item => userHasAccess(item));

  return (
    <div className={`fixed md:relative top-[7vh] md:top-0 left-0 h-[93vh] md:h-screen w-72 z-50 transition-transform duration-300 ease-in-out ${
      isNavVisible ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
    }`}>
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-orange-50/80 to-yellow-50/60 dark:from-amber-900/20 dark:via-gray-900 dark:to-gray-900"></div>
      
      {/* Nav panel */}
      <div className="relative h-full flex flex-col justify-between bg-white/90 dark:bg-gray-900/90 backdrop-blur-md shadow-xl shadow-amber-500/10 dark:shadow-gray-900/50 p-4">
        {/* Close button for desktop (optional) */}
        {!isMobile && (
          <div className="absolute -right-3 top-4 z-50">
            <button
              onClick={onNavItemClick}
              className="p-2 bg-amber-500 text-white rounded-full hover:bg-amber-600 transition-colors shadow-lg"
              title="Toggle navigation"
            >
              <ChevronLeft size={20} />
            </button>
          </div>
        )}
        
        <ul className="space-y-2 mt-2">
          {filteredNav.map(item => {
            const IconComponent = item.icon;
            const baseHref = item.href.split('/').slice(0, 3).join('/');
            const isActive = pathname.startsWith(baseHref);

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={handleNavClick}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive 
                      ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border-l-4 border-amber-500' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-amber-200 hover:translate-x-1'
                  }`}
                >
                  <div className={`p-2 rounded-lg transition-colors ${
                    isActive 
                      ? 'bg-amber-500 text-white' 
                      : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                  }`}>
                    <IconComponent size={22} />
                  </div>
                  <span className={`font-medium ${isActive ? 'font-semibold' : ''}`}>
                    {item.label}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Optional: Add logout button or other footer content here */}
        <div className="mt-auto pt-4 border-t border-amber-500/20 dark:border-gray-700">
          <div className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">
            <p>© {new Date().getFullYear()} Your Brand</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Links;