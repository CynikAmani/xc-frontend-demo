'use client'

import { Component } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';

const navOptions = [
  { href: '/app/loans/my-loans', label: 'My Loans', icon: 'bi-file-earmark-text' },
  { href: '/app/loans/loan-application', label: 'Loan Application', icon: 'bi-file-earmark-plus' },
  { href: '/app/loans/special-offers', label: 'Special Offers', icon: 'bi-gift' }
];

class Links extends Component {
  constructor(props) {
    super(props);
    this.state = { mobileOpen: false };
  }

  toggleMobileMenu = () => {
    this.setState({ mobileOpen: !this.state.mobileOpen });
  };

  closeMobileMenu = () => {
    this.setState({ mobileOpen: false });
  };

  render() {
    const { pathname } = this.props;
    const { mobileOpen } = this.state;

    return (
      <div className="w-full --bg-themed border-b border-gray-200 dark:border-gray-700">
        {/* Desktop Nav - UNCHANGED */}
        <ul className="hidden md:flex flex-row gap-4 px-4 py-2">
          {navOptions.map((opt) => (
            <li
              key={opt.href}
              className={`flex items-center px-3 py-2 rounded-lg transition-colors cursor-pointer ${
                pathname === opt.href
                  ? 'bg-indigo-200 dark:bg-blue-200 text-indigo-700 dark:text-indigo-900'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-500 text-gray-700 dark:text-gray-300'
              }`}
            >
              <i className={`bi ${opt.icon} mr-2 text-lg`}></i>
              <Link href={opt.href} className="text-sm font-medium">
                {opt.label}
              </Link>
            </li>
          ))}
        </ul>

        {/* Mobile Nav - IMPROVED */}
        <div className="md:hidden">
          {/* Mobile Header */}
          <div className="p-2">
            <button
              onClick={this.toggleMobileMenu}
              className="flex items-center gap-2 px-4 py-3 w-full justify-end rounded-xl text-gray-700 dark:text-gray-200 shadow-sm hover:shadow-md transition-all duration-200"
              aria-expanded={mobileOpen}
              aria-label="Navigation menu"
            >
              <div className="flex items-center">
                <span className="font-semibold mr-2">Menu</span>
                <i className="bi bi-list text-xl text-indigo-600 dark:text-indigo-200"></i>
              </div>
            </button>
          </div>

          {/* Mobile Dropdown */}
          {mobileOpen && (
            <div className="absolute left-2 right-2 mx-auto z-50 animate-in fade-in-0 zoom-in-95 duration-200">
              <div className="dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-50 overflow-hidden backdrop-blur-sm bg-white/95 dark:bg-gray-800/95">
                <div className="p-3 border-b border-gray-100 dark:border-gray-900 bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-gray-800 dark:text-gray-200 text-sm">Navigation Menu</h3>
                    <button
                      onClick={this.closeMobileMenu}
                      className="p-1 rounded-lg hover:bg-white dark:hover:bg-gray-700 transition-colors"
                      aria-label="Close menu"
                    >
                      <i className="bi bi-x-lg text-gray-900 bg-red-200 p-2 rounded-md text-sm"></i>
                    </button>
                  </div>
                </div>
                
                <div className="p-2">
                  {navOptions.map((opt, index) => (
                    <Link
                      key={opt.href}
                      href={opt.href}
                      onClick={this.closeMobileMenu}
                      className={`flex items-center gap-4 px-4 py-4 rounded-xl transition-all duration-200 group ${
                        pathname === opt.href
                          ? 'bg-indigo-100 dark:bg-gray-700 text-indigo-700 dark:text-blue-300 shadow-sm'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-700/80 text-gray-700 dark:text-gray-300 hover:shadow-sm'
                      } ${index < navOptions.length - 1 ? 'mb-1' : ''}`}
                    >
                      <div className={`flex items-center justify-center w-10 h-10 rounded-lg ${
                        pathname === opt.href 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 group-hover:bg-indigo-100 group-hover:text-indigo-600 dark:group-hover:bg-indigo-900/40'
                      } transition-colors duration-200`}>
                        <i className={`bi ${opt.icon} text-lg`}></i>
                      </div>
                      <div className="flex-1">
                        <span className="font-medium text-sm">{opt.label}</span>
                      </div>
                      
                    </Link>
                  ))}
                </div>
              </div>
              
              {/* Backdrop */}
              <div 
                className="fixed inset-0 bg-black/20 dark:bg-black/40 -z-10 backdrop-blur-sm animate-in fade-in-0 duration-200"
                onClick={this.closeMobileMenu}
              />
            </div>
          )}
        </div>
      </div>
    );
  }
}

export default function Navbar() {
  const pathname = usePathname();
  return <Links pathname={pathname} />;
}