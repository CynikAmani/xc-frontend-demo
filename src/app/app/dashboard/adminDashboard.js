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
import DashAnalysis from './loanPerformance/stats/dashboardAnalysis';
import { PiggyBank } from 'lucide-react';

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
      numSavingsApplications: 0,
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
    this.getNumSavingsApplications(); 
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


  getNumSavingsApplications = async () => { 
    try {
      const { data } = await axios.get('/api/getNumSavingsApplications');
      this.setState({numSavingsApplications: data.count});
    } catch (error) {
      console.log(`failed to load data:`, error);
      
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
      numSavingsApplications,
      user,
      districtSet,
      loading,
      showMoreActions,
      showInsights,
      isMobile
    } = this.state;

    if(loading){
      return (
        <div className="fixed inset-0 bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex justify-center items-center z-50">
          <div className="text-center">
            <BeatLoader color="#f59e0b" loading={loading} size={25} />
            <p className="mt-3 text-amber-700 dark:text-amber-300">Loading dashboard...</p>
          </div>
        </div>
      )
    }

    if(!user.districtId && !districtSet){
      return <GetDistrict onSuccess={this.isDistrictSet}/>
    }


    if(showInsights) {
  return (
    <div className="w-full p-0 relative">
      {/* Sticky Close Button */}
      <button
        onClick={this.toggleInsights} 
        className="fixed top-16 right-6 bg-amber-500 hover:bg-amber-600 text-white rounded-md w-10 h-10 flex items-center justify-center shadow-lg z-50 text-lg font-bold"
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
      <div className="bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-8 rounded-lg w-full mb-5 pb-5 min-h-screen transition-colors duration-300">
        {/* User Profile Header */}
        <div className="flex justify-between items-center mb-8 pb-6 border-b border-amber-200 dark:border-amber-500">
          <div className="flex items-center gap-4">
            <img src={user.dp} alt="Profile" className="w-16 h-16 rounded-full object-cover border-4 border-amber-500 dark:border-amber-600" />
            <div>
              <h3 className="font-semibold text-gray-800 dark:text-amber-100 text-xl">{user.fullname}</h3>
              <p className="text-gray-600 dark:text-amber-200/80 text-sm">{user.email}</p>
            </div>
          </div>
        </div>

        {/* Quick Actions Section */}
        <div className="mb-10">
          <h4 className="text-gray-800 dark:text-amber-100 font-semibold mb-6 relative pl-4 inline-block">
            Quick Actions
            <span className="absolute left-0 top-1/2 transform -translate-y-1/2 h-[70%] w-1 bg-amber-500 dark:bg-amber-600 rounded"></span>
          </h4>
          <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2 ${isMobile ? 'grid-cols-2' : ''}`}>
           {/* Notification Button */}
           <Link className="dark:bg-amber-950/30 rounded-xl p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-gray-200 dark:border-amber-700/50 hover:border-amber-500 dark:hover:border-amber-500 no-underline text-gray-800 dark:text-amber-100 flex flex-col items-center relative overflow-hidden group hover:bg-amber-50 dark:hover:bg-amber-950/50" href={'/app/notifications'}>
             <div className="text-2xl mb-3 text-amber-500 dark:text-amber-400 group-hover:text-amber-600 dark:group-hover:text-amber-300 relative">
               <i className="bi bi-bell-fill"></i>
               {numNewNotifications > 0 && (
                 <span className="absolute -top-3 -right-3 bg-gradient-to-br from-amber-500 to-orange-500 dark:from-amber-600 dark:to-orange-600 text-white rounded-full min-w-[24px] h-6 px-1.5 flex items-center justify-center text-xs font-bold whitespace-nowrap">
                   {numNewNotifications > 999 ? '999+' : numNewNotifications}
                 </span>
               )}
             </div>
             <div className="font-medium text-sm">Notifications</div>
           </Link>
        
           {/* Loan Applications */}
           <Link className="dark:bg-amber-950/30 rounded-xl p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-gray-200 dark:border-amber-700/50 hover:border-amber-500 dark:hover:border-amber-500 no-underline text-gray-800 dark:text-amber-100 flex flex-col items-center relative overflow-hidden group hover:bg-amber-50 dark:hover:bg-amber-950/50" href={'/app/loan-management/loan-applications'}>
             <div className="text-2xl mb-3 text-amber-500 dark:text-amber-400 group-hover:text-amber-600 dark:group-hover:text-amber-300 relative">
               <i className="bi bi-file-earmark-text"></i>
               {loanApplications > 0 && (
                 <span className="absolute -top-3 -right-3 bg-gradient-to-br from-amber-500 to-orange-500 dark:from-amber-600 dark:to-orange-600 text-white rounded-full min-w-[24px] h-6 px-1.5 flex items-center justify-center text-xs font-bold whitespace-nowrap">
                   {loanApplications > 999 ? '999+' : loanApplications}
                 </span>
               )}
             </div>
             <div className="font-medium text-sm">Loan Applications</div>
           </Link>



           {/* Savings Applications */}
           <Link className="dark:bg-amber-950/30 rounded-xl p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-gray-200 dark:border-amber-700/50 hover:border-amber-500 dark:hover:border-amber-500 no-underline text-gray-800 dark:text-amber-100 flex flex-col items-center relative overflow-hidden group hover:bg-amber-50 dark:hover:bg-amber-950/50" href={'/app/savings-management/savings-applications'}>
             <div className="text-2xl mb-3 text-amber-500 dark:text-amber-400 group-hover:text-amber-600 dark:group-hover:text-amber-300 relative">
               <PiggyBank className="w-8 h-8"/>
               {numSavingsApplications > 0 && (
                 <span className="absolute -top-3 -right-3 bg-gradient-to-br from-amber-500 to-orange-500 dark:from-amber-600 dark:to-orange-600 text-white rounded-full min-w-[24px] h-6 px-1.5 flex items-center justify-center text-xs font-bold whitespace-nowrap">
                   {numSavingsApplications > 999 ? '999+' : numSavingsApplications}
                 </span>
               )}
             </div>
             <div className="font-medium text-sm">Savings Applications</div>
           </Link>


            {/* Reports */}
            <Link className="dark:bg-amber-950/30 rounded-xl p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-gray-200 dark:border-amber-900/50 hover:border-amber-500 dark:hover:border-amber-500 no-underline text-gray-800 dark:text-amber-100 flex flex-col items-center relative overflow-hidden group hover:bg-amber-50 dark:hover:bg-amber-950/30" href={'/app/reports'}>
              <div className="text-2xl mb-3 text-amber-500 dark:text-amber-400 group-hover:text-amber-600 dark:group-hover:text-amber-300">
                <i className="bi bi-bar-chart"></i>
              </div>
              <div className="font-medium text-sm">Reports</div>
            </Link>

            {/* Payment Details */}
            <Link className="dark:bg-amber-950/30 rounded-xl p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-gray-200 dark:border-amber-900/50 hover:border-amber-500 dark:hover:border-amber-500 no-underline text-gray-800 dark:text-amber-100 flex flex-col items-center relative overflow-hidden group hover:bg-amber-50 dark:hover:bg-amber-950/30" href={'/app/configurations/payment-details'}>
              <div className="text-2xl mb-3 text-amber-500 dark:text-amber-400 group-hover:text-amber-600 dark:group-hover:text-amber-300">
                <i className="bi bi-credit-card"></i>
              </div>
              <div className="font-medium text-sm">Payment Details</div>
            </Link>

            {/* New Loan */}
            <Link className="dark:bg-amber-950/30 rounded-xl p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-gray-200 dark:border-amber-900/50 hover:border-amber-500 dark:hover:border-amber-500 no-underline text-gray-800 dark:text-amber-100 flex flex-col items-center relative overflow-hidden group hover:bg-amber-50 dark:hover:bg-amber-950/30" href={'/app/loan-management/new-loan'}>
              <div className="text-2xl mb-3 text-amber-500 dark:text-amber-400 group-hover:text-amber-600 dark:group-hover:text-amber-300">
                <i className="bi bi-plus-circle"></i>
              </div>
              <div className="font-medium text-sm">New Loan</div>
            </Link>

            {/* Feedbacks */}
           <Link className="dark:bg-amber-950/30 rounded-xl p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-gray-200 dark:border-amber-900/50 hover:border-amber-500 dark:hover:border-amber-500 no-underline text-gray-800 dark:text-amber-100 flex flex-col items-center relative overflow-hidden group hover:bg-amber-50 dark:hover:bg-amber-950/30" href={'/app/configurations/feedbacks'}>
             <div className="text-2xl mb-3 text-amber-500 dark:text-amber-400 group-hover:text-amber-600 dark:group-hover:text-amber-300 relative">
               <i className="bi bi-chat-left-text"></i>
               {this.state.numNewFeedbackReplies > 0 && (
                 <span className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">{this.state.numNewFeedbackReplies}</span>
               )}
             </div>
             <div className="font-medium text-sm">Feedbacks</div>
           </Link>
          </div>
        </div>

        {/* More Actions Section */}
        <div className="mb-10">
          <div className="flex justify-between items-center cursor-pointer py-2 mb-4" onClick={this.toggleMoreActions}>
            <h4 className="text-gray-800 dark:text-amber-100 font-semibold relative pl-4 inline-block">
              More Actions
              <span className="absolute left-0 top-1/2 transform -translate-y-1/2 h-[70%] w-1 bg-amber-500 dark:bg-amber-600 rounded"></span>
            </h4>
            <i className={`bi ${showMoreActions ? 'bi-chevron-up' : 'bi-chevron-down'} text-amber-600 dark:text-amber-400 text-xl transition-transform duration-300`}></i>
          </div>
          
          {showMoreActions && (
            <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-2 ${isMobile ? 'grid-cols-2' : ''}`}>
              {/* Promotions */}
              <Link className="dark:bg-amber-950/30 rounded-xl p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-gray-200 dark:border-amber-900/50 hover:border-amber-500 dark:hover:border-amber-500 no-underline text-gray-800 dark:text-amber-100 flex flex-col items-center relative overflow-hidden group hover:bg-amber-50 dark:hover:bg-amber-950/30" href={'/app/configurations/promotions'}>
                <div className="text-2xl mb-3 text-amber-500 dark:text-amber-400 group-hover:text-amber-600 dark:group-hover:text-amber-300">
                  <i className="bi bi-stars"></i>
                </div>
                <div className="font-medium text-sm">Promotions</div>
              </Link>

              {/* Special Offers */}
              <Link className="dark:bg-amber-950/30 rounded-xl p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-gray-200 dark:border-amber-900/50 hover:border-amber-500 dark:hover:border-amber-500 no-underline text-gray-800 dark:text-amber-100 flex flex-col items-center relative overflow-hidden group hover:bg-amber-50 dark:hover:bg-amber-950/30" href={'/app/configurations/special-offers'}>
                <div className="text-2xl mb-3 text-amber-500 dark:text-amber-400 group-hover:text-amber-600 dark:group-hover:text-amber-300">
                  <i className="bi bi-gift"></i>
                </div>
                <div className="font-medium text-sm">Special Offers</div>
              </Link>

              {/* Adverts */}
              <Link className="dark:bg-amber-950/30 rounded-xl p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-gray-200 dark:border-amber-900/50 hover:border-amber-500 dark:hover:border-amber-500 no-underline text-gray-800 dark:text-amber-100 flex flex-col items-center relative overflow-hidden group hover:bg-amber-50 dark:hover:bg-amber-950/30" href={'/app/configurations/adverts'}>
                <div className="text-2xl mb-3 text-amber-500 dark:text-amber-400 group-hover:text-amber-600 dark:group-hover:text-amber-300">
                  <i className="bi bi-megaphone"></i>
                </div>
                <div className="font-medium text-sm">Adverts</div>
              </Link>

              {/* About */}
              <Link className="dark:bg-amber-950/30 rounded-xl p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-gray-200 dark:border-amber-900/50 hover:border-amber-500 dark:hover:border-amber-500 no-underline text-gray-800 dark:text-amber-100 flex flex-col items-center relative overflow-hidden group hover:bg-amber-50 dark:hover:bg-amber-950/30" href={'/app/configurations/about'}>
                <div className="text-2xl mb-3 text-amber-500 dark:text-amber-400 group-hover:text-amber-600 dark:group-hover:text-amber-300">
                  <i className="bi bi-info-circle-fill"></i>
                </div>
                <div className="font-medium text-sm">About</div>
              </Link>

              {/* Users */}
              <Link className="dark:bg-amber-950/30 rounded-xl p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-gray-200 dark:border-amber-900/50 hover:border-amber-500 dark:hover:border-amber-500 no-underline text-gray-800 dark:text-amber-100 flex flex-col items-center relative overflow-hidden group hover:bg-amber-50 dark:hover:bg-amber-950/30" href={'/app/users'}>
                <div className="text-2xl mb-3 text-amber-500 dark:text-amber-400 group-hover:text-amber-600 dark:group-hover:text-amber-300">
                  <i className="bi bi-people"></i>
                </div>
                <div className="font-medium text-sm">Users</div>
              </Link>

              {/* Interest Rates */}
              <Link className="dark:bg-amber-950/30 rounded-xl p-6 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-gray-200 dark:border-amber-900/50 hover:border-amber-500 dark:hover:border-amber-500 no-underline text-gray-800 dark:text-amber-100 flex flex-col items-center relative overflow-hidden group hover:bg-amber-50 dark:hover:bg-amber-950/30" href={'/app/configurations/loans-and-interests'}>
                <div className="text-2xl mb-3 text-amber-500 dark:text-amber-400 group-hover:text-amber-600 dark:group-hover:text-amber-300">
                  <i className="bi bi-graph-up"></i>
                </div>
                <div className="font-medium text-sm">Interest Rates</div>
              </Link>
            </div>
          )}
        </div>

        {/* Insights Toggle */}
        <div className="flex justify-end mb-8">
          <button className=" dark:bg-gray-800/90 border border-gray-300 dark:border-amber-900/50 text-gray-800 dark:text-amber-100 px-6 py-3 rounded-lg font-medium cursor-pointer transition-all duration-300 flex items-center hover:bg-amber-500 hover:border-amber-500 hover:text-white dark:hover:bg-amber-600 dark:hover:border-amber-600 shadow-sm hover:shadow-xl" onClick={this.toggleInsights}>
            <i className={`bi ${showInsights ? 'bi-eye-slash' : 'bi-eye'} mr-2`}></i> 
            {showInsights ? 'Hide Quick Insights' : 'Show Quick Insights'}
          </button>
        </div>

        {/* Stats Section */}
        <div className="mt-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Total Uncleared Loans - Amber Theme */}
            <div className="bg-gradient-to-br from-amber-100 to-amber-200 dark:from-amber-900/50 dark:to-amber-800/50 rounded-xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-amber-300 dark:border-amber-700/50 hover:border-amber-500 dark:hover:border-amber-400 relative overflow-hidden">
              <div className="flex items-center mb-4">
                <i className="bi bi-bank text-2xl text-amber-600 dark:text-amber-400 mr-3"></i>
                <h5 className="font-semibold text-amber-900 dark:text-amber-100 text-base">Total Uncleared Loans</h5>
              </div>
              <div className="text-3xl font-bold text-amber-900 dark:text-amber-50 my-2">{totalActiveLoans}</div>
              <Link className="inline-flex items-center mt-4 text-amber-700 dark:text-amber-300 hover:text-amber-800 dark:hover:text-amber-200 text-sm no-underline group" href={'/app/loan-management/active-loans'}>
                <i className="bi bi-eye mr-2 group-hover:scale-110 transition-transform"></i>
                View Details
              </Link>
            </div>

            {/* Total Outstanding Balance - Golden Theme */}
            <div className="bg-gradient-to-br from-amber-500 via-yellow-500 to-orange-500 dark:from-amber-600 dark:via-yellow-600 dark:to-orange-600 rounded-xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-amber-400/30 dark:border-amber-500/30 relative overflow-hidden">
              <div className="flex items-center mb-4">
                <i className="bi bi-wallet2 text-2xl text-white mr-3"></i>
                <h5 className="font-semibold text-white text-base">Total Outstanding Balance</h5>
              </div>
              <div className="text-3xl font-bold text-white my-2">{formatCurrency(totalCustomerBalance)}</div>
              <div className="text-white/90 text-sm">{numActiveLoans} {numActiveLoans === 1 ? 'Loan' : 'Loans'}</div>
            </div>

            {/* Total Collected Interest - Amber/Gold Theme */}
            <div className="bg-gradient-to-br from-yellow-100 to-amber-100 dark:from-yellow-900/40 dark:to-amber-900/40 rounded-xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-yellow-300 dark:border-amber-700/50 hover:border-amber-500 dark:hover:border-amber-400 relative overflow-hidden">
              <div className="flex items-center mb-4">
                <i className="bi bi-currency-dollar text-2xl text-amber-600 dark:text-amber-400 mr-3"></i>
                <h5 className="font-semibold text-amber-900 dark:text-amber-100 text-base">Total Collected Interest</h5>
              </div>
              <div className="text-3xl font-bold text-amber-900 dark:text-amber-50 my-2">{formatCurrency(totalInterest)}</div>
              <Link className="inline-flex items-center mt-4 text-amber-700 dark:text-amber-300 hover:text-amber-800 dark:hover:text-amber-200 text-sm no-underline group" href={'/app/reports'}>
                <i className="bi bi-list-ul mr-2 group-hover:scale-110 transition-transform"></i>
                Complete Analysis
              </Link>
            </div>

            {/* Total Registered Customers - Amber Theme */}
            <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-gray-800/70 dark:to-amber-900/30 rounded-xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-amber-200 dark:border-amber-800/50 hover:border-amber-500 dark:hover:border-amber-400 relative overflow-hidden">
              <div className="flex items-center mb-4">
                <i className="bi bi-person text-2xl text-amber-600 dark:text-amber-400 mr-3"></i>
                <h5 className="font-semibold text-amber-900 dark:text-amber-100 text-base">Total Registered Customers</h5>
              </div>
              <div className="text-3xl font-bold text-amber-900 dark:text-amber-50 my-2">{totalUsers}</div>
              <Link className="inline-flex items-center mt-4 text-amber-700 dark:text-amber-300 hover:text-amber-800 dark:hover:text-amber-200 text-sm no-underline group" href={'/app/users'}>
                <i className="bi bi-eye mr-2 group-hover:scale-110 transition-transform"></i>
                View Customers
              </Link>
            </div>

            {/* Delinquent Loans - Amber/Red Theme */}
            <div className="bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/30 dark:to-amber-900/30 rounded-xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-red-200 dark:border-amber-800/50 hover:border-amber-500 dark:hover:border-amber-400 relative overflow-hidden">
              <div className="flex items-center mb-4">
                <i className="bi bi-exclamation-triangle text-2xl text-amber-600 dark:text-amber-400 mr-3"></i>
                <h5 className="font-semibold text-amber-900 dark:text-amber-100 text-base">Delinquent Loans</h5>
              </div>
              <div className="text-3xl font-bold text-amber-900 dark:text-amber-50 my-2">{numDelinquentLoans}</div>
              <Link className="inline-flex items-center mt-4 text-amber-700 dark:text-amber-300 hover:text-amber-800 dark:hover:text-amber-200 text-sm no-underline group" href={'/app/loan-management/deliquent-loans'}>
                <i className="bi bi-eye mr-2 group-hover:scale-110 transition-transform"></i>
                View Details
              </Link>
            </div>

            {/* Pending Loan Applications - Light Amber Theme */}
            <div className="bg-gradient-to-br from-amber-50/50 to-yellow-50/50 dark:from-gray-800/50 dark:to-amber-900/20 rounded-xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border border-amber-100 dark:border-amber-800/30 hover:border-amber-500 dark:hover:border-amber-400 relative overflow-hidden">
              <div className="flex items-center mb-4">
                <i className="bi bi-file-earmark-text text-2xl text-amber-600 dark:text-amber-400 mr-3"></i>
                <h5 className="font-semibold text-amber-900 dark:text-amber-100 text-base">Pending Loan Applications</h5>
              </div>
              <div className="text-3xl font-bold text-amber-900 dark:text-amber-50 my-2">{loanApplications}</div>
              <Link className="inline-flex items-center mt-4 text-amber-700 dark:text-amber-300 hover:text-amber-800 dark:hover:text-amber-200 text-sm no-underline group" href={'/app/loan-management/loan-applications'}>
                <i className="bi bi-eye mr-2 group-hover:scale-110 transition-transform"></i>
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