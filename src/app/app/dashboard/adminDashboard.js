'use client';
import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { formatCurrency } from '../../../util/formatedCurrency';
import { handleRedirect } from '../../../util/redirect';
import Link from 'next/link';
import { BeatLoader } from 'react-spinners';
import InsightsBarCharts from './loanPerformance/charts/loanPerformance';
import GetDistrict from './util/setDistrictForm';
import checkImageAvailability from '../../../util/checkImageAvailability';
import './adminDashboard.css';
import DashAnalysis from './loanPerformance/stats/dashboardAnalysis';

class AdminDashboard extends Component {
  constructor(props) {
    super(props);
    this.state = {
      totalActiveLoans: 0,
      totalCustomerBalance: 0,
      loanApplications: 0,
      totalUsers: 0,
      numDelinquentLoans: 0,
      totalInterest: 0,
      numActiveLoans: 0,
      numNewNotifications: 0,
      user: {
        fullname: '',
        phone: '',
        email: '',
        isBlocked: false,
        dp: '/icons/default-avatar.png'
      },
      numNewFeedbackReplies: 0,
      loading: true,
      showInsights: false,
      showMoreActions: false,
      districtSet: false,
      isMobile: false
    };
  }

  componentDidMount = () => {
    this.fetchAdminStats();
    this.getNumNewNotifications();
    this.fetchUserDetails();
    this.checkMobileView();
    this.getNumNewFeedbackReplies();
    window.addEventListener('resize', this.checkMobileView);
  }

  componentWillUnmount() {
    window.removeEventListener('resize', this.checkMobileView);
  }


  getNumNewFeedbackReplies =  async () => {
    try {
      const response = await axios.get('/api/getAdminNumNewFeedbackReplies');
      this.setState({numNewFeedbackReplies: response.data.unseenFeedbacks + response.data.unseenRepliesFromCustomers});
      
    } catch (error) {
      console.log(error);
    }
  }

  checkMobileView = () => {
    this.setState({ isMobile: window.innerWidth < 768 });
  }

  fetchUserDetails = async () => {
    try {
      const response = await axios.get('/api/getUserDetails');
      this.setState({ user: {...response.data}}, () => {
        const dpURL =  `https://xandercreditors-backend.onrender.com/uploads/${this.state.user.dp}`;
  
        checkImageAvailability(dpURL, '/icons/default-avatar.png', (availableUrl) => {
          this.setState({ user: {...this.state.user, dp: availableUrl} });
        });
      });
    } catch (error) {
      if (error.response && (error.response.status === 401 || error.response.status === 403)) {
        handleRedirect('/auth/login');
      } else {
        this.setState({ error: error.message });
      }
    }
  }

  toggleInsights = () => {
    this.setState({showInsights: !this.state.showInsights});
  }

  toggleMoreActions = () => {
    this.setState({showMoreActions: !this.state.showMoreActions});
  }

  getNumNewNotifications = async () => {
    try {
      const response = await axios.get('/api/getNumNewNotifications');
      this.setState({numNewNotifications: response.data.numNewNotifications});
    } catch (error) {
      console.log(error);
    }
  }

  fetchAdminStats = async () => {
    try {
      const response = await axios.get('/api/getAdminLoanStats');
      
      const {
        totalActiveLoans,
        totalCustomerBalance,
        loanApplications,
        totalUsers,
        numDelinquentLoans,
        totalInterest,
        numActiveLoans
      } = response.data;

      this.setState({
        totalActiveLoans,
        totalCustomerBalance,
        loanApplications,
        totalUsers,
        numDelinquentLoans,
        totalInterest,
        numActiveLoans,
        loading: false
      });
    } catch (error) {
      if (error.response) {
        const statusCode = error.response.status;
        if (statusCode === 401) {
          handleRedirect('/auth/login');
        } else {
          console.log(error);
        }
      } else {
        console.error('Network Error:', error.message);
        Swal.fire('Error!', 'Network error occurred. Please try again.', 'error');
      }
    }
  }

  isDistrictSet = districtSet => {
    this.setState({districtSet})
  }

  render() {
    const {
      totalActiveLoans,
      totalCustomerBalance,
      loanApplications,
      totalUsers,
      numDelinquentLoans,
      totalInterest,
      numActiveLoans,
      numNewNotifications,
      user,
      districtSet,
      loading,
      showMoreActions,
      showInsights,
      isMobile
    } = this.state;

    if(loading){
      return (
        <div className="loading-overlay">
          <div className="loading-content">
            <BeatLoader color="#6366f1" loading={loading} size={25} />
            <p className="mt-3">Loading dashboard...</p>
          </div>
        </div>
      )
    }

    if(!user.districtId && !districtSet){
      return <GetDistrict onSuccess={this.isDistrictSet}/>
    }


    if(showInsights) {
  return (
    <div className="w-full insights-section p-0 relative">
      {/* Sticky Close Button */}
      <button
        onClick={this.toggleInsights} 
        className="fixed top-16 right-6 bg-red-500 hover:bg-red-600 text-white rounded-md w-10 h-10 flex items-center justify-center shadow-lg z-50 text-lg font-bold"
        title="Close Insights"
      >
        X
      </button>
  
      <InsightsBarCharts />
      <DashAnalysis />
    </div>
  )
}


    return (
      <div className="dashboard-container rounded rounded-5 w-100 mb-5 pb-5">
        {/* User Profile Header */}
        <div className="profile-header">
          <div className="profile-info">
            <img src={user.dp} alt="Profile" className="profile-avatar" />
            <div>
              <h3 className="profile-name">{user.fullname}</h3>
              <p className="profile-email">{user.email}</p>
            </div>
          </div>
        </div>

        {/* Quick Actions Section */}
        <div className="quick-actions-section">
          <h4 className="section-title">Quick Actions</h4>
          <div className={`quick-actions-grid ${isMobile ? 'mobile-grid' : ''}`}>
            {/* Notification Button */}
            <Link className="quick-action-card notification-action" href={'/app/notifications'}>
              <div className="action-icon">
                <i className="bi bi-bell-fill"></i>
                {numNewNotifications > 0 && (
                  <span className="notification-badge">{numNewNotifications}</span>
                )}
              </div>
              <div className="action-label">Notifications</div>
            </Link>

            {/* Loan Applications */}
            <Link className="quick-action-card primary-action" href={'/app/loan-management/loan-applications'}>
              <div className="action-icon">
                <i className="bi bi-file-earmark-text"></i>
                {loanApplications > 0 && (
                  <span className="notification-badge">{loanApplications}</span>
                )}
              </div>
              <div className="action-label">Loan Applications</div>
            </Link>

            {/* Reports */}
            <Link className="quick-action-card info-action" href={'/app/reports'}>
              <div className="action-icon">
                <i className="bi bi-bar-chart"></i>
              </div>
              <div className="action-label">Reports</div>
            </Link>

            {/* Payment Details */}
            <Link className="quick-action-card info-action" href={'/app/configurations/payment-details'}>
              <div className="action-icon">
                <i className="bi bi-credit-card"></i>
              </div>
              <div className="action-label">Payment Details</div>
            </Link>

            {/* New Loan */}
            <Link className="quick-action-card success-action" href={'/app/loan-management/new-loan'}>
              <div className="action-icon">
                <i className="bi bi-plus-circle"></i>
              </div>
              <div className="action-label">New Loan</div>
            </Link>


            {/* Feedbacks */}
           <Link className="quick-action-card info-action" href={'/app/configurations/feedbacks'}>
             <div className="action-icon">
               <i className="bi bi-chat-left-text"></i>
               {this.state.numNewFeedbackReplies > 0 && (
                 <span className="notification-badge">{this.state.numNewFeedbackReplies}</span>
               )}
             </div>
             <div className="action-label">Feedbacks</div>
           </Link>

            
          </div>
        </div>

        {/* More Actions Section */}
        <div className="more-actions-section">
          <div className="section-header" onClick={this.toggleMoreActions}>
            <h4 className="section-title">More Actions</h4>
            <i className={`bi ${showMoreActions ? 'bi-chevron-up' : 'bi-chevron-down'} toggle-icon`}></i>
          </div>
          
          {showMoreActions && (
            <div className={`quick-actions-grid ${isMobile ? 'mobile-grid' : ''}`}>
              {/* Promotions */}
              <Link className="quick-action-card primary-action" href={'/app/configurations/promotions'}>
                <div className="action-icon">
                  <i className="bi bi-stars"></i>
                </div>
                <div className="action-label">Promotions</div>
              </Link>

              {/* Special Offers */}
              <Link className="quick-action-card primary-action" href={'/app/configurations/special-offers'}>
                <div className="action-icon">
                  <i className="bi bi-gift"></i>
                </div>
                <div className="action-label">Special Offers</div>
              </Link>

              {/* Adverts */}
              <Link className="quick-action-card accent-action" href={'/app/configurations/adverts'}>
                <div className="action-icon">
                  <i className="bi bi-megaphone"></i>
                </div>
                <div className="action-label">Adverts</div>
              </Link>

              {/* About */}
              <Link className="quick-action-card success-action" href={'/app/configurations/about'}>
                <div className="action-icon">
                  <i className="bi bi-info-circle-fill"></i>
                </div>
                <div className="action-label">About</div>
              </Link>

              {/* Users */}
              <Link className="quick-action-card info-action" href={'/app/users'}>
                <div className="action-icon">
                  <i className="bi bi-people"></i>
                </div>
                <div className="action-label">Users</div>
              </Link>


              {/* Interest Rates */}
              <Link className="quick-action-card success-action" href={'/app/configurations/loans-and-interests'}>
                <div className="action-icon">
                  <i className="bi bi-graph-up"></i>
                </div>
                <div className="action-label">Interest Rates</div>
              </Link>

            </div>
          )}
        </div>

        {/* Insights Toggle - Now positioned after More Actions */}
        <div className="insights-toggle-container">
          <button className="insights-toggle-btn" onClick={this.toggleInsights}>
            <i className={`bi ${showInsights ? 'bi-eye-slash' : 'bi-eye'} mr-2`}></i> 
            {showInsights ? 'Hide Quick Insights' : 'Show Quick Insights'}
          </button>
        </div>


        {/* Stats Section */}
        <div className="stats-section">
          <div className="stats-grid">
            {/* Total Uncleared Loans */}
            <div className="stats-card primary-card">
              <div className="stats-header">
                <i className="bi bi-bank stats-icon"></i>
                <h5 className="stats-title">Total Uncleared Loans</h5>
              </div>
              <div className="stats-value">{totalActiveLoans}</div>
              <Link className="stats-link" href={'/app/loan-management/active-loans'}>
                <i className="bi bi-eye mr-2"></i>
                View Details
              </Link>
            </div>

            {/* Total Outstanding Balance */}
            <div className="stats-card accent-card">
              <div className="stats-header">
                <i className="bi bi-wallet2 stats-icon"></i>
                <h5 className="stats-title">Total Outstanding Balance</h5>
              </div>
              <div className="stats-value">{formatCurrency(totalCustomerBalance)}</div>
              <div className="stats-subtext">{numActiveLoans} {numActiveLoans === 1 ? 'Loan' : 'Loans'}</div>
            </div>

            {/* Total Collected Interest */}
            <div className="stats-card success-card">
              <div className="stats-header">
                <i className="bi bi-currency-dollar stats-icon"></i>
                <h5 className="stats-title">Total Collected Interest</h5>
              </div>
              <div className="stats-value">{formatCurrency(totalInterest)}</div>
              <Link className="stats-link" href={'/app/reports'}>
                <i className="bi bi-list-ul mr-2"></i>
                Complete Analysis
              </Link>
            </div>

            {/* Total Registered Customers */}
            <div className="stats-card">
              <div className="stats-header">
                <i className="bi bi-person stats-icon"></i>
                <h5 className="stats-title">Total Registered Customers</h5>
              </div>
              <div className="stats-value">{totalUsers}</div>
              <Link className="stats-link" href={'/app/users'}>
                <i className="bi bi-eye mr-2"></i>
                View Customers
              </Link>
            </div>

            {/* Delinquent Loans */}
            <div className="stats-card danger-card">
              <div className="stats-header">
                <i className="bi bi-exclamation-triangle stats-icon"></i>
                <h5 className="stats-title">Delinquent Loans</h5>
              </div>
              <div className="stats-value">{numDelinquentLoans}</div>
              <Link className="stats-link" href={'/app/loan-management/deliquent-loans'}>
                <i className="bi bi-eye mr-2"></i>
                View Details
              </Link>
            </div>

            {/* Pending Loan Applications */}
            <div className="stats-card light-card">
              <div className="stats-header">
                <i className="bi bi-file-earmark-text stats-icon"></i>
                <h5 className="stats-title">Pending Loan Applications</h5>
              </div>
              <div className="stats-value">{loanApplications}</div>
              <Link className="stats-link" href={'/app/loan-management/loan-applications'}>
                <i className="bi bi-eye mr-2"></i>
                View Applications
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default AdminDashboard;