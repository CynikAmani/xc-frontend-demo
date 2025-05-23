'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { formatCurrency } from '../../../util/formatedCurrency';
import { handleRedirect } from '../../../util/redirect';
import { formatDate } from '../../../util/formatDate';
import Link from 'next/link';
import checkImageAvailability from '../../../util/checkImageAvailability';
import CustomerQuickActions from './util/customerQuickActions';
import FeedbackForm from './util/customerFeedbackForm';
import GetDistrict from './util/setDistrictForm';
import DollarWaveLoader from '../../../util/loaders/loader';
import {
  FiUser, FiCalendar, FiDollarSign, FiFileText,
  FiCheckCircle, FiPercent, FiHome, FiPhone,
  FiMail, FiClock
} from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import './customerDashboard.css';

const CustomerDashboard = () => {
  const [state, setState] = useState({
    totalBalance: 0,
    numActiveLoans: 0,
    closestEndDate: 'N/A',
    latestPaymentDate: 'N/A',
    numApplications: 0,
    numCompletedLoans: 0,
    interestRates: [],
    systemAttributes: {},
    totalUsers: 0,
    numNewNotifications: 0,
    feedbackFormActive: false,
    districtSet: false,
    user: {
      fullname: '',
      phone: '',
      email: '',
      isBlocked: false,
      dp: '/icons/default-avatar.png',
      districtId: null,
      districtName: ''
    },
    currentText: 'systemName',
    displayText: ' ',
    loading: true,
    about: {
      mission: '',
      vision: '',
      phoneNumber: '',
      email: '',
      whatsappNumber: '',
      coreValues: []
    },
    dataLoaded: false
  });

  let textSwitchInterval;
  const typingTimeouts = [];

  const clearTypingTimeouts = () => {
    typingTimeouts.forEach(timeout => clearTimeout(timeout));
    typingTimeouts.length = 0;
  };

  const typeText = (text) => {
    let typedText = '';
    setState(prev => ({ ...prev, displayText: '' }));

    for (let i = 0; i < text.length; i++) {
      typingTimeouts.push(setTimeout(() => {
        typedText += text[i];
        setState(prev => ({ ...prev, displayText: typedText }));
      }, i * 30));
    }
  };

  const startTextAnimation = () => {
    textSwitchInterval = setInterval(() => {
      clearTypingTimeouts();
      const nextText = state.currentText === 'systemName' ? 'slogan' : 'systemName';
      setState(prev => ({ ...prev, currentText: nextText }));
    }, 5000);
  };

  useEffect(() => {
    if (state.systemAttributes && state.currentText) {
      typeText(state.systemAttributes[state.currentText] || ' ');
    }
  }, [state.systemAttributes, state.currentText]);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        await Promise.all([
          fetchLoanStats(),
          fetchInterestRates(),
          fetchUserDetails(),
          fetchSystemAttributes(),
          getAboutInfo(),
          getNumNewNotifications()
        ]);
        
        setState(prev => ({ ...prev, dataLoaded: true, loading: false }));
        startTextAnimation();
      } catch (error) {
        handleApiError(error);
      }
    };

    fetchAllData();

    return () => {
      clearInterval(textSwitchInterval);
      clearTypingTimeouts();
    };
  }, []);

  const fetchLoanStats = async () => {
    try {
      const response = await axios.get('/api/getCustomerLoansStats');
      const { totalBalance, numActiveLoans, closestEndDate, latestPaymentDate, numApplications, numCompletedLoans } = response.data;
      setState(prev => ({
        ...prev,
        totalBalance,
        closestEndDate: closestEndDate || 'N/A',
        latestPaymentDate: latestPaymentDate || 'N/A',
        numApplications,
        numCompletedLoans,
        numActiveLoans
      }));
    } catch (error) {
      throw error;
    }
  };

  const fetchInterestRates = async () => {
    try {
      const response = await axios.get('/api/getNumWeeks');
      setState(prev => ({ ...prev, interestRates: response.data }));
    } catch (error) {
      throw error;
    }
  };

  const fetchUserDetails = async () => {
    try {
      const response = await axios.get('/api/getUserDetails');
      const userData = response.data;
      setState(prev => ({ ...prev, user: { ...userData } }));
      
      // Check image availability after setting user data
      if (userData.dp) {
        const dpURL = `https://xandercreditors-backend.onrender.com/var/data/uploads/${userData.dp}`;
        checkImageAvailability(dpURL, '/icons/default-avatar.png', (availableUrl) => {
          setState(prev => ({ ...prev, user: { ...prev.user, dp: availableUrl } }));
        });
      }
    } catch (error) {
      throw error;
    }
  };

  const fetchSystemAttributes = async () => {
    try {
      const response = await axios.get('/api/getSystemAttributes');
      const { systemName, slogan, totalUsers } = response.data;
      setState(prev => ({
        ...prev,
        systemAttributes: { systemName, slogan },
        totalUsers
      }));
    } catch (error) {
      throw error;
    }
  };

  const getAboutInfo = async () => {
    try {
      const response = await axios.get('/api/getAboutInfo');
      const { mission, vision, phoneNumber, email, whatsappNumber, coreValues } = response.data;
      setState(prev => ({
        ...prev,
        about: {
          mission,
          vision,
          phoneNumber,
          email,
          whatsappNumber,
          coreValues: coreValues ? coreValues.split(', ') : [],
        }
      }));
    } catch (error) {
      console.error('Error fetching about info:', error);
      throw error;
    }
  };

  const getNumNewNotifications = async () => {
    try {
      const response = await axios.get('/api/getNumNewNotifications');
      setState(prev => ({ ...prev, numNewNotifications: response.data.numNewNotifications }));
    } catch (error) {
      console.error('Error fetching notifications:', error);
      throw error;
    }
  };

  const handleApiError = (error) => {
    if (error.response) {
      const statusCode = error.response.status;
      if (statusCode === 401 || statusCode === 403) {
        handleRedirect('/auth/login');
      } else {
        Swal.fire({
          title: 'Error!',
          text: error.response.data.message || 'An error occurred',
          icon: 'error',
          background: 'var(--card-bg)',
          color: 'var(--text)'
        });
      }
    } else {
      Swal.fire({
        title: 'Network Error',
        text: 'Please check your connection and try again',
        icon: 'error',
        background: 'var(--card-bg)',
        color: 'var(--text)'
      });
    }
    setState(prev => ({ ...prev, loading: false }));
  };

  const toggleFeedbackForm = () => {
    setState(prev => ({ ...prev, feedbackFormActive: !prev.feedbackFormActive }));
  };

  const isDistrictSet = (districtSet) => {
    setState(prev => ({ ...prev, districtSet }));
  };

  const formatUserCount = (count) => {
    if (count < 1000) return `${Math.floor(count / 50) * 50}+`;
    return `${Math.floor(count / 500) * 500}+ users`;
  };

  if (state.loading) {
    return <DollarWaveLoader />;
  }

  // Only check for district after all data is loaded
  if (state.dataLoaded && !state.user.districtId && !state.districtSet) {
    return <GetDistrict onSuccess={isDistrictSet} />;
  }

  if (state.feedbackFormActive) {
    return <FeedbackForm onClose={toggleFeedbackForm} />;
  }

  return (
    <div className="modern-dashboard w-100 rounded-4">
      {/* Header Section */}
      <header className="dashboard-header with-bg-image">
        <div className="header-overlay"></div>
        <div className="header-content">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="header-text"
          >
            <p className="header-subtitle">Welcome, {state.user.fullname.split(' ')[0] || 'Customer'}</p>
          </motion.div>
        </div>
      </header>

      {/* Quick Actions */}
      <CustomerQuickActions
        numNewNotifications={state.numNewNotifications}
        about={state.about}
        feedbackHandler={toggleFeedbackForm}
      />

      {/* Stats Grid */}
      <div className="stats-grid">
        {/* Balance Card */}
        <motion.div
          whileHover={{ y: -5 }}
          className="stat-card balance-card"
        >
          <div className="stat-icon">
            <FiDollarSign />
          </div>
          <div className="stat-content">
            <h3>Total Balance</h3>
            <p className="stat-value">{formatCurrency(state.totalBalance)}</p>
            <p className="stat-meta">{state.numActiveLoans} {state.numActiveLoans === 1 ? 'Active Loan' : 'Active Loans'}</p>
            <Link href="/app/loans/my-loans" className="stat-action">
              View Loans →
            </Link>
          </div>
        </motion.div>

        {/* Applied Loans Card */}
        <motion.div
          whileHover={{ y: -5 }}
          className="stat-card applied-card"
        >
          <div className="stat-icon">
            <FiFileText />
          </div>
          <div className="stat-content">
            <h3>Applied Loans</h3>
            <p className="stat-value">{state.numApplications}</p>
            <Link href="/app/loans/loan-application" className="stat-action">
              Apply Now →
            </Link>
          </div>
        </motion.div>

        {/* Completed Loans Card */}
        <motion.div
          whileHover={{ y: -5 }}
          className="stat-card completed-card"
        >
          <div className="stat-icon">
            <FiCheckCircle />
          </div>
          <div className="stat-content">
            <h3>Completed Loans</h3>
            <p className="stat-value">{state.numCompletedLoans}</p>
            <Link href="/app/loans/my-loans" className="stat-action">
              View History →
            </Link>
          </div>
        </motion.div>

        {/* Dates Card */}
        <motion.div
          whileHover={{ y: -5 }}
          className="stat-card dates-card"
        >
          <div className="stat-icon">
            <FiCalendar />
          </div>
          <div className="stat-content">
            <h3>Important Dates</h3>
            <div className="dates-grid">
              <div>
                <p className="date-label">Closest End Date</p>
                <p className="date-value">
                  {!state.closestEndDate.includes('N/A') ? formatDate(state.closestEndDate) : state.closestEndDate}
                </p>
              </div>
              <div>
                <p className="date-label">Last Payment</p>
                <p className="date-value">
                  {!state.latestPaymentDate.includes('N/A') ? formatDate(state.latestPaymentDate) : state.latestPaymentDate}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bottom Section */}
      <div className="dashboard-bottom">
        {/* Interest Rates */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="interest-card"
        >
          <div className="card-header">
            <FiPercent className="header-icon" />
            <h3>Current Interest Rates</h3>
          </div>
          <div className="rates-grid">
            {state.interestRates.length > 0 ? (
              state.interestRates.map(rate => (
                <div key={rate.id} className="rate-item">
                  <span className="rate-label">{rate.label}</span>
                </div>
              ))
            ) : (
              <p className="no-rates">No interest rates available</p>
            )}
          </div>
        </motion.div>

        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="profile-card"
        >
          <div className="profile-header">
            <div className="avatar-container">
              <img
                src={state.user.dp}
                className="profile-avatar"
                alt={state.user.fullname}
              />
              <div className="status-badge">
                <div className={`status-dot ${state.user.isBlocked ? 'blocked' : 'active'}`} />
                {state.user.isBlocked ? '' : ''}
              </div>
            </div>
            <div className="profile-info">
              <h3>{state.user.fullname}</h3>
              {state.user.districtName && (
                <p className="location">
                  <FiHome /> {state.user.districtName}
                </p>
              )}
            </div>
            <Link href="/app/my-profile" className="edit-profile">
              Edit Profile
            </Link>
          </div>

          <div className="contact-info">
            <h4>Contact Information</h4>
            <div className="contact-item">
              <FiPhone />
              <span>{state.user.phone}</span>
            </div>
            <div className="contact-item">
              <FiMail />
              <span>{state.user.email}</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CustomerDashboard;