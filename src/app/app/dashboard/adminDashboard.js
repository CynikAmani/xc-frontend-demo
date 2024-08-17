'use client';
import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { formatCurrency } from '@/util/formatedCurrency';
import { handleRedirect } from '@/util/redirect';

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
      numActiveLoans: 0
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
        numActiveLoans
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
      numActiveLoans
    } = this.state;

    return (
      <div className='container'>
        <div className='row'>
          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card text-bg-info'>
              <div className='card-body'>
                <div className='d-flex align-items-center'>
                  <i className='bi bi-bank fs-4 me-2'></i>
                  <div className='card-title h5'>Total Active Loans</div>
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
              </div>
            </div>
          </div>

          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card text-bg-warning'>
              <div className='card-body'>
                <div className='d-flex align-items-center'>
                  <i className='bi bi-person fs-4 me-2'></i>
                  <div className='card-title h5'>Total Registered Customers</div>
                </div>
                <p className='card-text display-4'>{totalUsers}</p>
              </div>
            </div>
          </div>

          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card text-bg-danger'>
              <div className='card-body'>
                <div className='d-flex align-items-center'>
                  <i className='bi bi-exclamation-triangle fs-4 me-2'></i>
                  <div className='card-title h5'>Delinquent Loans</div>
                </div>
                <p className='card-text display-4'>{numDelinquentLoans}</p>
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
