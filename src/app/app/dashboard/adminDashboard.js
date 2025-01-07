'use client';
import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { formatCurrency } from '@/util/formatedCurrency';
import { handleRedirect } from '@/util/redirect';
import Link from 'next/link';
import { BeatLoader } from 'react-spinners';
import InsightsBarCharts from './loanPerformance/loanPerformance';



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
      loading: true,
      showInsights: false
    };
  }

  componentDidMount = () => {
    this.fetchAdminStats();
    this.getNumNewNotifications();
  }

  toggleInsights = () => {
    this.setState({showInsights: !this.state.showInsights});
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
      loading
    } = this.state;


    if(loading){
      return <div className="loading-spinner">
              <BeatLoader color="#123abc" loading={loading} size={50} />
             </div>
    }

    return (
      <div className='container'>

<div className="col-md-12 mb-4  --bg-themed">
  <div className="card --bg-themed">
    <div className="card-body bb-thin">
      <div className="row row-cols-2 row-cols-md-6 g-3 ">
       {/* Notifications */}
       <div className="col text-center">
         <Link className="btn btn-outline-primary w-100" href={'/app/notifications'}>
         <div className='d-flex justify-content-center align-items-center'>
         <i className="bi bi-bell-fill fs-3 d-inline mr-0"></i>
         <span className="--badge bg-primary border border-light">{numNewNotifications}</span>
         </div>
           <div>Notifications</div>
         </Link>
       </div>

       <div className="col text-center">
          <Link className="btn btn-outline-primary w-100" href={'/app/loan-management/loan-applications'}>
          <div className='d-flex justify-content-center align-items-center'>
             <i className="bi bi-file-earmark-text fs-3 d-block"></i> 
             <span className='--badge bg-primary border border-light'>{loanApplications} </span>
          </div>
            <div>Loan Applications</div>
          </Link>
        </div>


        {/* About */}
        <div className="col text-center">
          <Link className="btn btn-outline-info w-100" href={'/app/reports'}>
            <i className="bi bi-bar-chart fs-3 d-block"></i>
            <div>Reports</div>
          </Link>
        </div>

        {/* Payment Details */}
        <div className="col text-center">
          <Link className="btn btn-outline-info w-100" href={'/app/configurations/payment-details'}>
            <i className="bi bi-credit-card fs-3 d-block"></i>
            <div>Payment Details</div>
          </Link>
        </div>

        {/* New Loan */}
        <div className="col text-center">
          <Link className="btn btn-outline-success w-100" href={'/app/loan-management/new-loan'}>
            <i className="bi bi-plus-circle fs-3 d-block"></i>
            <div>New Loan</div>
          </Link>
        </div>

        {/* Interest Rates */}
        <div className="col text-center">
          <Link className="btn btn-outline-success w-100" href={'/app/configurations/loans-and-interests'}>
            <i className="bi bi-graph-up fs-3 d-block"></i>
            <div>Interest Rates</div>
          </Link>
        </div>

        <div className="col text-center">
          <Link className="btn btn-outline-primary w-100" href={'/app/configurations/promotions'}>
            <i className="bi bi-stars fs-3 d-block"></i>
            <div>Promotions</div>
          </Link>
        </div>

        <div className="col text-center">
          <Link className="btn btn-outline-primary w-100" href={'/app/configurations/special-offers'}>
            <i className="bi bi-gift fs-3 d-block"></i>
            <div>Special Offers</div>
          </Link>
        </div>

        {/* Adverts */}
        <div className="col text-center advert-bg">
          <Link className="btn btn-outline-secondary advert-bg w-100" href={'/app/configurations/adverts'}>
            <i className="bi bi-megaphone fs-3 d-block"></i>
            <div>Adverts</div>
          </Link>
        </div>

        <div className="col text-center">
          <Link className="btn btn-outline-success w-100" href={'/app/configurations/about'}>
            <i className="bi bi-info-circle-fill fs-3 d-block"></i>
            <div>About</div>
          </Link>
        </div>

        <div className="col text-center">
          <Link className="btn btn-outline-info w-100" href={'/app/users'}>
            <i className="bi bi-people fs-3 d-block"></i>
            <div>Users</div>
          </Link>
        </div>

        <div className="col text-center">
          <Link className="btn btn-outline-info w-100" href={'/app/configurations/feedbacks'}>
            <i className="bi bi-chat-left-text fs-3 d-block"></i>
            <div>Feedbacks</div>
          </Link>
        </div>
        
      </div>
    </div>
  </div>
</div>

   <div className='container mb-5 mt-4 p-0'>
      <div className='container d-flex justify-content-end'>
        <span className='btn btn-sm btn-outline-primary' onClick={this.toggleInsights}><i className={`bi ${this.state.showInsights ? 'bi-eye-slash' : 'bi-eye'} mr-2`}></i> {this.state.showInsights ? 'Hide ' : 'Show'} Insights</span>
      </div>
      {this.state.showInsights ? <InsightsBarCharts /> : null}
   </div>
        
        <div className='row'>
          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card alert alert-primary'>
              <div className='card-body'>
                <div className='d-flex align-items-center'>
                  <i className='bi bi-bank fs-4 me-2'></i>
                  <div className='card-title h5'>Total Uncleared Loans</div>
                </div>
                <p className='card-text display-6 bb-thin pb-2 mb-2'>{totalActiveLoans}</p>
                <div className="d-flex justify-content-end">
                  <Link className='btn btn-outline-dark btn-sm'
                    href={'/app/loan-management/active-loans'}
                    >
                    <i className="bi bi-eye mr-2"></i>
                     View 
                   </Link>
                </div>
              </div>
            </div>
          </div>

          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card alert alert-primary'>
              <div className='card-body'>
                <div className='d-flex align-items-center'>
                  <i className='bi bi-wallet2 fs-4 me-2'></i>
                  <div className='card-title h5'>Total Outstanding Balance </div>
                </div>
                <p className='card-text display-6 h5'>{formatCurrency(totalCustomerBalance)}</p>
                <p className='h5 mt-3'>{numActiveLoans} {numActiveLoans === 1 ? 'Loan' : 'Loans'}</p>
              </div>
            </div>
          </div>

          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card alert alert-success'>
              <div className='card-body'>
                <div className='d-flex align-items-center'>
                  <i className='bi bi-currency-dollar fs-4 me-2'></i>
                  <div className='card-title h5'>Total Collected Interest</div>
                </div>
                <p className='card-text display-6 h5 bb-thin pb-2 mb-2'>{formatCurrency(totalInterest)}</p>
                <div className="d-flex justify-content-end">
                  <Link className='btn btn-outline-dark btn-sm'
                    href={'/app/reports'}
                    >
                    <i className="bi bi-list-ul mr-2"></i>
                     View complete analysis 
                   </Link>
                </div>
              </div>
            </div>
          </div>

          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card bg-gradient'>
              <div className='card-body'>
                <div className='d-flex align-items-center'>
                  <i className='bi bi-person fs-4 me-2'></i>
                  <div className='card-title h5'>Total Registered Customers</div>
                </div>
                <p className='card-text display-4 bb-thin pb-2 mb-2'>{totalUsers}</p>

                <div className="d-flex justify-content-end">
                  <Link className="btn btn-outline-primary btn-sm" 
                    href={'/app/users'}
                    >
                    <i className="bi bi-eye mr-2"></i>
                     View 
                   </Link>
                </div>
              </div>
            </div>
          </div>

          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card alert alert-danger text-black'>
              <div className='card-body'>
                <div className='d-flex align-items-center'>
                  <i className='bi bi-exclamation-triangle fs-4 me-2'></i>
                  <div className='card-title h5'>Delinquent Loans</div>
                </div>
                <p className='card-text display-6 bb-thin '>{numDelinquentLoans}</p>

                <div className="d-flex justify-content-end">
                  <Link className='btn btn-outline-primary btn-sm'
                    href={'/app/loan-management/deliquent-loans'}
                    >
                    <i className="bi bi-eye mr-2"></i>
                     View 
                   </Link>
                </div>
              </div>
            </div>
          </div>

          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card bg-light'>
              <div className='card-body'>
                <div className='d-flex align-items-center'>
                  <i className='bi bi-file-earmark-text fs-4 me-2'></i>
                  <div className='card-title h5'>Pending Loan Applications</div>
                </div>
                <p className='card-text display-4 bb-thin pb-2 mb-2'>{loanApplications}</p>

                <div className="d-flex justify-content-end">
                  <Link className='btn btn-success btn-sm'
                    href={'/app/loan-management/loan-applications'}
                    >
                    <i className="bi bi-eye mr-2"></i>
                     View 
                   </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default AdminDashboard;
