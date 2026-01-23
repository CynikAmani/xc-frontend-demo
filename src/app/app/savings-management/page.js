'use client';
import React, { useState, useEffect } from 'react';
import { Menu, X, TrendingUp, Clock, CheckCircle, BarChart3, FileText, Shield } from 'lucide-react';
import DisplaySavingsApplications from './savings-applications/displaySavingsApplications';
import ApprovedSavingsRecords from './savings-display/displayApprovedSavingsRecords';
import SavingsAuditTrail from './audits/savingsAuditTrailsDispplay';
import SavingsAnalyticsDashboard from './analytics/savingsAnalyticsDisplay';
import SavingsAttributesForm  from './configurations/savingsConfigForm';


const SavingsApplicationsPage = () => {
  const [activeTab, setActiveTab] = useState('applications');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const tabs = [
    { id: 'applications', label: 'Applications', icon: FileText, component: <DisplaySavingsApplications /> },
    { id: 'active', label: 'Active', icon: Clock, component: <ApprovedSavingsRecords filter="active" /> },
    { id: 'matured', label: 'Matured', icon: TrendingUp, component: <ApprovedSavingsRecords filter="matured" /> },
    { id: 'withdrawn', label: 'Withdrawn', icon: CheckCircle, component: <ApprovedSavingsRecords filter="withdrawn" /> },
    { id: 'analytics', label: 'Analytics', icon: BarChart3, component: <SavingsAnalyticsDashboard /> },
    { id: 'audits', label: 'Audits', icon: Shield, component: <SavingsAuditTrail /> },
    { id: 'configurations', label: 'Configurations', icon: Shield, component: <SavingsAttributesForm /> }
  ];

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
    <div className="min-h-screen dark:bg-gray-900 bg-gray-50">
      {/* Mobile Menu Button - Fixed within component */}
      <div className="sm:hidden fixed right-0 z-50 mobile-menu-container mr-1 mt-1">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-3 rounded-md dark:!bg-amber-400/20 dark:!border-amber-500 bg-white border border-amber-300"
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
        <div className="mobile-menu-container md:hidden fixed inset-0 z-40">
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
            
            {/* Tab Grid */}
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
                          ? 'dark:bg-amber-900/30 bg-amber-100 dark:border-amber-500/50 border-amber-200 border'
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
              <div className="mt-6 p-4 dark:bg-gray-900/50 bg-gray-100 rounded-lg">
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

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Desktop Tabs - Sticky */}
        <div className="hidden md:block sticky top-0 z-30 pt-6 dark:bg-gray-900/80 bg-gray-50/80 backdrop-blur-sm">
          <div className="flex space-x-1 border-b dark:border-gray-700 border-gray-200">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-6 py-3 border-b-2 transition-all ${
                    activeTab === tab.id
                      ? 'dark:border-amber-500 border-amber-600 dark:text-amber-400 text-amber-700'
                      : 'dark:border-transparent border-transparent dark:text-gray-400 text-gray-600 hover:dark:text-gray-300 hover:text-gray-800 hover:dark:bg-gray-800 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Area */}
        <div className="mt-6">
          {activeTabData?.component}
        </div>
      </div>
    </div>
  );
};

export default SavingsApplicationsPage;