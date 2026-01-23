'use client'

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { 
  FileText, 
  FilePlus, 
  Gift, 
  Menu, 
  X
} from 'lucide-react';

const navOptions = [
  { href: '/app/loans/my-loans', label: 'My Loans', icon: FileText },
  { href: '/app/loans/loan-application', label: 'Loan Application', icon: FilePlus },
  { href: '/app/loans/special-offers', label: 'Special Offers', icon: Gift }
];

export default function Navbar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile menu when clicking outside or pressing ESC
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (mobileMenuOpen && !event.target.closest('.mobile-menu-container')) {
        setMobileMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [mobileMenuOpen]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileMenuOpen]);

  return (
    <>
      {/* Desktop Navigation - ORIGINAL LAYOUT (only styling updated) */}
      <div className="!hidden md:!flex !flex-row !gap-4 !px-4 !py-2 !w-full !border-b !border-gray-200 dark:!border-gray-700 dark:!bg-gray-900 !bg-white">
        {navOptions.map((opt) => {
          const Icon = opt.icon;
          const isActive = pathname === opt.href;
          
          return (
            <Link
              key={opt.href}
              href={opt.href}
              className={`
                !flex !items-center !px-3 !py-2 !rounded-lg !transition-colors
                ${isActive
                  ? 'dark:!bg-amber-600/20 !bg-amber-600/20 dark:!text-amber-400 !text-amber-700'
                  : 'dark:!text-gray-300 !text-gray-700 dark:hover:!bg-gray-800 hover:!bg-gray-100'
                }
              `}
            >
              <Icon className="!text-lg !mr-2" size={18} />
              <span className="!text-sm !font-medium">{opt.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Mobile Navigation */}
      <div className="md:!hidden !w-full !border-b !border-gray-200 dark:!border-gray-700 dark:!bg-gray-900 !bg-white">
        {/* Mobile Menu Button - Fixed */}
        <div className="mobile-menu-container !fixed  !right-0 mt-2 mr-1 !z-50">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="!p-3 !rounded-md dark:!bg-amber-600/30 dark:!border-amber-500 !bg-amber-600/30 !border !border-amber-600 !shadow-lg hover:!shadow-xl !transition-all !duration-200"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {mobileMenuOpen ? (
              <X className="!w-5 !h-5 dark:!text-amber-500 !text-amber-300" />
            ) : (
              <Menu className="!w-5 !h-5 dark:!text-amber-500 !text-amber-700" />
            )}
          </button>
        </div>

        {/* Mobile Current Page Indicator */}
        <div className="!flex !items-center !justify-center !py-4">
          <div className="!flex !items-center !space-x-3">
            <div className="!p-2 !rounded-lg dark:!bg-amber-900/30 !bg-amber-100 opacity-0">
              {navOptions.find(opt => opt.href === pathname) && (() => {
                const activeOption = navOptions.find(opt => opt.href === pathname);
                const Icon = activeOption?.icon;
                return Icon ? <Icon className="!w-5 !h-5 dark:!text-amber-400 !text-amber-600" /> : null;
              })()}
            </div>
          </div>
        </div>

        {/* Mobile Menu Overlay - SAME GRID LAYOUT AS SAVINGS APPLICATIONS */}
        {mobileMenuOpen && (
          <div className="mobile-menu-container !fixed !inset-0 !z-40">
            {/* Backdrop */}
            <div 
              className="!absolute !inset-0 dark:!bg-gray-900/90 !bg-gray-900/80 !backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
            />
            
            {/* Menu Panel - EXACT SAME GRID LAYOUT */}
            <div className="!absolute !inset-x-0 !bottom-0 dark:!bg-gray-800 !bg-white !rounded-t-2xl !shadow-2xl animate-slide-up">
              {/* Close handle */}
              <div className="!flex !justify-center !py-3">
                <div className="!w-12 !h-1.5 dark:!bg-gray-700 !bg-gray-300 !rounded-full" />
              </div>
              
              {/* Title */}
              <div className="!px-6 !py-4 !border-b dark:!border-gray-700 !border-gray-200">
                <h2 className="!text-lg !font-semibold dark:!text-white !text-gray-900">
                  Navigation Menu
                </h2>
              </div>
              
              {/* Tab Grid - EXACT SAME 3×1 GRID LAYOUT */}
              <div className="!p-4">
                <div className="!grid !grid-cols-3 !gap-3">
                  {navOptions.map(opt => {
                    const Icon = opt.icon;
                    const isActive = pathname === opt.href;
                    
                    return (
                      <Link
                        key={opt.href}
                        href={opt.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`!flex !flex-col !items-center !justify-center !p-4 !rounded-xl !transition-all !duration-200 ${
                          isActive
                            ? 'dark:!bg-amber-900/30 !bg-amber-100 dark:!border-amber-500/50 !border-amber-200 !border'
                            : 'dark:!bg-gray-700/50 !bg-gray-100 dark:hover:!bg-gray-700 hover:!bg-gray-200'
                        }`}
                      >
                        <div className={`!mb-2 !p-3 !rounded-full ${
                          isActive
                            ? 'dark:!bg-amber-900/50 !bg-amber-200'
                            : 'dark:!bg-gray-600/50 !bg-gray-200'
                        }`}>
                          <Icon className={`!w-5 !h-5 ${
                            isActive
                              ? 'dark:!text-amber-400 !text-amber-700'
                              : 'dark:!text-gray-400 !text-gray-600'
                          }`} />
                        </div>
                        <span className={`!text-xs !font-medium !text-center ${
                          isActive
                            ? 'dark:!text-amber-400 !text-amber-700'
                            : 'dark:!text-gray-300 !text-gray-700'
                        }`}>
                          {opt.label}
                        </span>
                      </Link>
                    );
                  })}
                </div>
                
                {/* Current Active Tab Display */}
                <div className="!mt-6 !p-4 dark:!bg-gray-900/50 !bg-gray-100 !rounded-lg">
                  <div className="!flex !items-center !space-x-3">
                    <div className="!p-2 !rounded-lg dark:!bg-amber-900/30 !bg-amber-100">
                      {navOptions.find(opt => opt.href === pathname) && (() => {
                        const activeOption = navOptions.find(opt => opt.href === pathname);
                        const Icon = activeOption?.icon;
                        return Icon ? <Icon className="!w-5 !h-5 dark:!text-amber-400 !text-amber-600" /> : null;
                      })()}
                    </div>
                    <div>
                      <p className="!text-sm dark:!text-gray-400 !text-gray-600">Currently viewing</p>
                      <p className="!font-semibold dark:!text-white !text-gray-900">
                        {navOptions.find(opt => opt.href === pathname)?.label || 'Navigation'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Close Button */}
              <div className="!p-4 !border-t dark:!border-gray-700 !border-gray-200">
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="!w-full !py-3 !px-4 dark:!bg-gray-700 !bg-gray-200 dark:!text-gray-300 !text-gray-700 !rounded-lg !font-medium hover:dark:!bg-gray-600 hover:!bg-gray-300 !transition-colors"
                >
                  Close Menu
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}