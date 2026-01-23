'use client';

import { useState, useEffect } from 'react';
import { 
  PiggyBank, 
  FileText, 
  TrendingUp,
  Menu,
  X
} from 'lucide-react';
import SavingsApplicationsManager from './applications/applicationsManager';
import CustomerApprovedSavings from './savings/displayApprovedSavingsRecords';
import CustomerSavingsInsights from './insights/displaySavingsInsights';

const InsightsPlaceholder = () => (
  <div className="p-4">
    <div className="h-64 flex items-center justify-center rounded-lg border-2 border-dashed border-amber-200 dark:border-amber-800">
      <div className="text-center">
        <TrendingUp className="h-12 w-12 mx-auto text-amber-500 mb-2" />
        <p className="text-gray-600 dark:text-gray-400">Insights content will appear here</p>
      </div>
    </div>
  </div>
);

const tabs = [
  { id: 'savings', label: 'My Savings', icon: PiggyBank, component: <CustomerApprovedSavings /> },
  { id: 'applications', label: 'Applications', icon: FileText, component: <SavingsApplicationsManager /> },
  { id: 'insights', label: 'Insights', icon: TrendingUp, component: <CustomerSavingsInsights /> },
];

export default function CustomerSavingsSpace() {
  const [activeTab, setActiveTab] = useState('savings');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  const activeTabData = tabs.find(tab => tab.id === activeTab);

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
    <div className="min-h-[calc(100vh-60px)] sm:min-h-[calc(100vh-64px)] bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      {/* Mobile Menu Button - Fixed */}
      <div className="sm:hidden fixed right-0 z-50 mobile-menu-container mr-1 mt-1">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-3 rounded-md dark:!bg-amber-400/20 dark:!border-amber-500 bg-white border border-amber-300 shadow-sm"
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
        >
          {mobileMenuOpen ? (
            <X className="w-5 h-5 dark:text-amber-500 text-amber-600" />
          ) : (
            <Menu className="w-5 h-5 dark:text-amber-500 text-amber-600" />
          )}
        </button>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="mobile-menu-container sm:hidden fixed inset-0 z-40">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 dark:bg-gray-900/90 bg-gray-900/80 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          
          {/* Menu Panel */}
          <div className="absolute inset-x-0 bottom-0 dark:!bg-gray-800 bg-white rounded-t-2xl shadow-2xl animate-slide-up">
            {/* Close handle */}
            <div className="flex justify-center py-3">
              <div className="w-12 h-1.5 dark:bg-gray-700 bg-gray-300 rounded-full" />
            </div>
            
            {/* Title */}
            <div className="px-6 py-4 border-b dark:border-gray-700 border-gray-200">
              <h2 className="text-lg font-semibold dark:text-white text-gray-900">
                Navigation Menu
              </h2>
            </div>
            
            {/* Tab Grid - 3 tabs fit perfectly */}
            <div className="p-4">
              <div className="grid grid-cols-3 gap-3">
                {tabs.map(tab => {
                  const Icon = tab.icon;
                  const isActive = activeTab === tab.id;
                  
                  return (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex flex-col items-center justify-center p-4 rounded-xl transition-all duration-200 ${
                        isActive
                          ? 'dark:bg-amber-900/30 bg-amber-100 dark:border-amber-500/50 !border-amber-200 border'
                          : 'dark:bg-gray-700/50 bg-gray-100 dark:hover:bg-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <div className={`mb-2 p-3 rounded-full ${
                        isActive
                          ? 'dark:bg-amber-900/50 bg-amber-200'
                          : 'dark:bg-gray-600/50 bg-gray-200'
                      }`}>
                        <Icon className={`w-5 h-5 ${
                          isActive
                            ? 'dark:text-amber-400 text-amber-700'
                            : 'dark:text-gray-400 text-gray-600'
                        }`} />
                      </div>
                      <span className={`text-xs font-medium text-center ${
                        isActive
                          ? 'dark:text-amber-400 text-amber-700'
                          : 'dark:text-gray-300 text-gray-700'
                      }`}>
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              
              {/* Current Active Tab Display */}
              <div className="mt-2 p-4 dark:bg-gray-900/50 bg-gray-100 rounded-lg">
                <div className="flex items-center space-x-3">
                  {activeTabData && (
                    <>
                      <div className="p-2 rounded-lg dark:bg-amber-900/30 bg-amber-100">
                        <activeTabData.icon className="w-5 h-5 dark:text-amber-400 text-amber-600" />
                      </div>
                      <div>
                        <p className="text-sm dark:text-gray-400 text-gray-600">Currently viewing</p>
                        <p className="font-semibold dark:text-white text-gray-900">
                          {activeTabData.label}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
            
            {/* Close Button */}
            <div className="p-4 border-t dark:border-gray-700 border-gray-200">
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3 px-4 dark:bg-gray-700 bg-gray-200 dark:text-gray-300 text-gray-700 rounded-lg font-medium hover:dark:bg-gray-600 hover:bg-gray-300 transition-colors"
              >
                Close Menu
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="p-4 md:p-6">
        {/* Desktop Tabs - Hidden on mobile */}
        <div className="hidden sm:flex space-x-2 mb-6 sticky top-0 z-30 pt-4 pb-4 -mx-4 md:-mx-6 px-4 md:px-6 bg-gray-50 dark:bg-gray-900">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center gap-2 px-6 py-3 rounded-lg
                  transition-all duration-200 whitespace-nowrap
                  ${isActive 
                    ? 'dark:text-amber-500 text-amber-700 dark:bg-amber-600/20 bg-amber-600/20' 
                    : 'text-gray-600 dark:text-gray-400 dark:bg-gray-800 bg-gray-200 hover:bg-gray-300 dark:hover:bg-gray-700'
                  }
                `}
              >
                <Icon size={20} />
                <span className="font-medium">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Tab Content */}
        <div>
          {activeTabData?.component}
        </div>
      </div>
    </div>
  );
}