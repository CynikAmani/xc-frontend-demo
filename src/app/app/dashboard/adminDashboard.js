'use client';
import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { formatCurrency } from '@/util/formatedCurrency';
import { handleRedirect } from '@/util/redirect';
import Link from 'next/link';
import { BeatLoader } from 'react-spinners';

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
      loading: true
    };
  }

  componentDidMount = () => {
    this.fetchAdminStats();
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
      loading
    } = this.state;


    if(loading){
      return <div className="loading-spinner">
              <BeatLoader color="#123abc" loading={loading} size={50} />
             </div>
    }

    return (
      <div className='container'>
        <div className='row'>
          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card text-bg-info'>
              <div className='card-body'>
                <div className='d-flex align-items-center justify-content-between'>
                  <div>
                    <i className='bi bi-bank fs-4 me-2'></i>
                    <span className='card-title h5'>Total Active Loans</span>
                  </div>
                  <div>
                  <Link className='btn btn-light btn-sm'
                    href={'/app/loan-management/active-loans'}
                    >
                    <i className="bi bi-eye mr-2"></i>
                     View 
                   </Link>
                </div>
                </div>
                <p className='card-text display-4'>{totalActiveLoans}</p>
                
              </div>
            </div>
          </div>

          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card text-white bg-primary'>
              <div className='card-body'>
                <div className='d-flex align-items-center'>
                  <i className='bi bi-wallet2 fs-4 me-2'></i>
                  <div className='card-title h5'>Total Outstanding Balance ({numActiveLoans} loans)</div>
                </div>
                <p className='card-text h5'>{formatCurrency(totalCustomerBalance)}</p>
              </div>
            </div>
          </div>

          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card text-white bg-success'>
              <div className='card-body'>
                <div className='d-flex align-items-center'>
                  <i className='bi bi-currency-dollar fs-4 me-2'></i>
                  <div className='card-title h5'>Total Collected Interest</div>
                </div>
                <p className='card-text h5'>{formatCurrency(totalInterest)}</p>
                <div className='d-flex justify-content-end'>
                  <Link className='btn btn-light btn-sm'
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
            <div className='card text-bg-warning'>
              <div className='card-body'>
                <div className='d-flex align-items-center justify-content-between'>
                  <div>
                    <i className='bi bi-person fs-4 me-2'></i>
                    <span className='card-title h5'>Total Registered Customers</span>
                  </div>
                  <div>
                  <Link className='btn btn-light btn-sm'
                    href={'/app/users'}
                    >
                    <i className="bi bi-eye mr-2"></i>
                     View 
                   </Link>
                </div>
                </div>
                <p className='card-text display-4'>{totalUsers}</p>
              </div>
            </div>
          </div>

          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card text-bg-danger'>
              <div className='card-body'>
                <div className='d-flex align-items-center justify-content-between'>
                  <div>
                    <i className='bi bi-exclamation-triangle fs-4 me-2'></i>
                    <span className='card-title h5'>Delinquent Loans</span>
                  </div>
                  <div>
                  <Link className='btn btn-light btn-sm'
                    href={'/app/loan-management/active-loans'}
                    >
                    <i className="bi bi-eye mr-2"></i>
                     View 
                   </Link>
                </div>
                </div>
                <p className='card-text display-4'>{numDelinquentLoans}</p>

                
              </div>
            </div>
          </div>

          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card bg-light'>
              <div className='card-body'>
                <div className='d-flex align-items-center justify-content-between'>
                  <div>
                    <i className='bi bi-file-earmark-text fs-4 me-2'></i>
                    <span className='card-title h5'>Pending Loan Applications</span>
                  </div>
                  <div>
                  <Link className='btn btn-success btn-sm'
                    href={'/app/loan-management/loan-applications'}
                    >
                    <i className="bi bi-eye mr-2"></i>
                     View 
                   </Link>
                </div>
                </div>
                <p className='card-text display-6'>{loanApplications}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default AdminDashboard;
