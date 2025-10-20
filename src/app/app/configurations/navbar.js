'use client'

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { 
  FaPercentage, FaGift, FaMoneyCheckAlt, FaCreditCard, FaCommentDots, 
  FaCogs, FaInfoCircle, FaBullhorn, FaEnvelope, FaFileContract, FaBars 
} from 'react-icons/fa';

export default function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: '/app/configurations/loans-and-interests', label: 'Loans & Interests', icon: FaPercentage },
    { href: '/app/configurations/promotions', label: 'Promotions', icon: FaGift },
    { href: '/app/configurations/special-offers', label: 'Special Offers', icon: FaMoneyCheckAlt },
    { href: '/app/configurations/payment-details', label: 'Payment Details', icon: FaCreditCard },
    { href: '/app/configurations/feedbacks', label: 'Feedbacks', icon: FaCommentDots },
    { href: '/app/configurations/system', label: 'System', icon: FaCogs },
    { href: '/app/configurations/about', label: 'About', icon: FaInfoCircle },
    { href: '/app/configurations/adverts', label: 'Adverts', icon: FaBullhorn },
    { href: '/app/configurations/message-management', label: 'Manage Messages', icon: FaEnvelope },
    { href: '/app/configurations/terms-and-conditions', label: 'Terms & Conditions', icon: FaFileContract }
  ];

  const activeStyle = 'border-b-4 border-blue-500 text-blue-600 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/30 font-semibold';

  const defaultStyle = 'border-b-1 bb-thin --bg-themed dark:text-gray-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-gray-700';

  return (
    <div className="w-full dark:bg-gray-800 border-b border-gray-200 dark:border-gray-900 sticky top-0 z-50">
      
      {/* Mobile Hamburger */}
      <div className="flex justify-between items-center px-4 py-2 md:hidden">
        <span className="font-bold text-lg text-gray-800 dark:text-gray-100">Menu</span>
        <button onClick={() => setMobileOpen(!mobileOpen)} className="text-gray-800 dark:text-gray-100">
          <FaBars size={24} />
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="flex flex-col md:hidden bb-thin text-lg text-gray-800 dark:text-gray-100 rounded-lg px-1 shadow-md">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center px-4 py-3 transition-colors duration-200 whitespace-nowrap ${
                  isActive ? activeStyle : defaultStyle
                }`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon className={`w-5 h-5 mr-2 ${isActive ? 'opacity-100' : 'opacity-70'}`} />
                <span className="font-medium text-sm">{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}

      {/* Desktop Menu */}
      <div className="hidden md:flex overflow-x-auto scrollbar-hide px-4">
        <div className="flex min-w-max">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center px-4 py-3 transition-colors duration-200 whitespace-nowrap ${
                  isActive ? activeStyle : defaultStyle
                }`}
              >
                <Icon className={`w-5 h-5 mr-2 ${isActive ? 'opacity-100' : 'opacity-70'}`} />
                <span className="font-medium text-sm">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
