'use client';
import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { handleRedirect } from '@/util/redirect';
import { formatCurrency } from '@/util/formatedCurrency';
import { Pie } from 'react-chartjs-2';
import Chart from 'chart.js/auto'; // Import Chart.js components
import jsPDF from 'jspdf'; // Import jsPDF
import autoTable from 'jspdf-autotable'; // Import jsPDF AutoTable plugin
import { formatDate } from '@/util/formatDate';
import { BeatLoader } from 'react-spinners';

class Reports extends Component {
  constructor(props) {
    super(props);
    this.state = {
      totalActiveLoans: 0,
      totalCustomerBalance: 0,
      loanApplications: 0,
      totalUsers: 0,
      numDelinquentLoans: 0,
      totalInterest: 0,
      monthlyCollectedInterest: 0,
      yearlyCollectedInterest: 0,
      numActiveLoans: 0,
      totalLoansIssued: 0,
      totalAmountDisbursed: 0,
      totalAmountDisbursedCurrentMonth: 0,
      yearlyDisbursedAmount: 0,
      averageLoanAmount: 0,
      totalRepaidAmount: 0,
      topBorrower: {},
      mostActiveUser: [],
      totalClearedLoans: 0,
      loading: true
    };
  }

  componentDidMount() {
    this.fetchReportsData();
  }

  fetchReportsData = async () => {
    try {
      const response = await axios.get('/api/getAdminLoanStats');
      const data = response.data;
      this.setState({ ...data, loading: 0 });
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
  };

  // Function to generate the PDF
  generatePDF = () => {
    const {
      
      totalCustomerBalance,
      loanApplications,
      totalUsers,
      numDelinquentLoans,
      totalInterest,
      monthlyCollectedInterest,
      yearlyCollectedInterest,
      numActiveLoans,
      totalLoansIssued,
      totalAmountDisbursed,
      totalAmountDisbursedCurrentMonth,
      yearlyDisbursedAmount,
      averageLoanAmount,
      totalRepaidAmount,
      topBorrower,
      mostActiveUser,
      totalClearedLoans
    } = this.state;

    const doc = new jsPDF();
    
    // Set the title
    doc.text(`Loan Statistics Report as of - ${formatDate(new Date())}`, 14, 20);
    
    // Add table with statistics
    autoTable(doc, {
      startY: 30,
      head: [['Statistic', 'Value']],
      body: [
        ['Total Loans Issued', totalLoansIssued],
        ['Total cleared Loans', totalClearedLoans],
        ['Total Active Loans', numActiveLoans],
        ['Total Amount Disbursed', formatCurrency(totalAmountDisbursed)],
        ['Total Amount Disbursed (This Year)', formatCurrency(yearlyDisbursedAmount)],
        ['Total Amount Disbursed (This Month)', formatCurrency(totalAmountDisbursedCurrentMonth)],
        ['Average Loan Amount', formatCurrency(averageLoanAmount)],
        ['Total Repaid Amount', formatCurrency(totalRepaidAmount)],
        ['Total Outstanding Balances', formatCurrency(totalCustomerBalance)],
        ['Total Collected Interest (profit)', formatCurrency(totalInterest)],
        ['Total Collected Interest This Year', formatCurrency(yearlyCollectedInterest)],
        ['Total Collected Interest This Month', formatCurrency(monthlyCollectedInterest)],
        ['Total Registered Customers', totalUsers],
        ['Pending Loan Applications', loanApplications],
        ['Total Delinquent Loans', numDelinquentLoans],
        ['Top Borrower', `${topBorrower.fullname} - ${formatCurrency(topBorrower.total_loan_amount)}`],
        ['Most Active Borrower', `${mostActiveUser.fullname} - Loans: ${mostActiveUser.number_of_loans_borrowed}, Applied Loans: ${mostActiveUser.number_of_applications}`]
      ],
    });

    // Save the PDF with a dynamic name
    const date = new Date().toISOString().split('T')[0]; // Get current date in YYYY-MM-DD format
    doc.save(`Loan_Report_${date}.pdf`);
  };

  calculatePercentage = (value, total) => {
    return parseInt(total > 0 ? ((value / total) * 100).toFixed(2) : 0);
  }

  render() {
    const {
      totalActiveLoans,
      totalCustomerBalance,
      loanApplications,
      totalUsers,
      numDelinquentLoans,
      totalInterest,
      monthlyCollectedInterest,
      yearlyCollectedInterest,
      numActiveLoans,
      totalLoansIssued,
      totalAmountDisbursed,
      totalAmountDisbursedCurrentMonth,
      yearlyDisbursedAmount,
      averageLoanAmount,
      totalRepaidAmount,
      mostActiveUser,
      topBorrower,
      totalClearedLoans,
      loading
    
    } = this.state;

    const totalLoans = totalActiveLoans + totalClearedLoans + loanApplications + numDelinquentLoans;

    const loanData = {
      labels: [
        `Active Loans ${totalActiveLoans} (${this.calculatePercentage(totalActiveLoans, totalLoans)}%)`,
        `Cleared Loans ${totalClearedLoans} (${this.calculatePercentage(totalClearedLoans, totalLoans)}%)`,
        `Loan Applications ${loanApplications} (${this.calculatePercentage(loanApplications, totalLoans)}%)`,
        `Delinquent Loans ${numDelinquentLoans} (${this.calculatePercentage(numDelinquentLoans, totalLoans)}%)`
      ],
      datasets: [
        {
          label: `Loan Distribution`,
          data: [
            totalActiveLoans,
            totalClearedLoans,
            loanApplications,
            numDelinquentLoans
          ],
          backgroundColor: ['#007bff', '#28a745', '#ffc107', '#dc3545'],
          borderColor: '#fff',
          borderWidth: 1
        }
      ]
    };

    if (loading) {
      return (
        <div className="loading-spinner mt-5 d-flex justify-content-center">
          <BeatLoader color="darkblue" loading={loading} size={50} />
        </div>
      );
    }

    return (
      <div className='container mt-5'>
        
        <div className='sticky-top d-flex justify-content-end p-3 mt-0'>
           <button className='btn btn-primary' onClick={this.generatePDF}>
            <i className='bi bi-download me-2'></i> Download PDF
           </button>
        </div>

        <div className='row mb-4'>
          <div className='col-lg-6 mb-4'>
            <div className='card --bg-themed'>
              <div className='card-header text-bg-primary'>
                <i className='bi bi-credit-card h4'></i> 
                <div className='h5'>Total Loans Issued</div>
              </div>
              <div className='card-body'>
                <p className='h3'>{totalLoansIssued}</p>
              </div>
            </div>
          </div>

          <div className='col-lg-6 mb-4'>
            <div className='card --bg-themed'>
              <div className='card-header text-bg-primary'>
              <i className="bi bi-hourglass-split h4"></i>
                <div className='h5'>Total Active Loans</div>
              </div>
              <div className='card-body'>
                <p className='h3'>{numActiveLoans}</p>
              </div>
            </div>
          </div>

          <div className='col-lg-6 mb-4'>
            <div className='card --bg-themed'>
              <div className='card-header text-bg-primary'>
                <i className='bi bi-file-earmark-check h4'></i> 
                <div className='h5'>Total Cleared Loans</div>
              </div>
              <div className='card-body'>
                <p className='h3'>{totalClearedLoans}</p>
              </div>
            </div>
          </div>

          <div className='col-lg-6 mb-4'>
            <div className='card --bg-themed'>
              <div className='card-header text-bg-info'>
                <i className='bi bi-cash-stack h4'></i> 
                <div className='h5'>Total Amount Disbursed</div>
              </div>
              <div className='card-body'>
                <p className='h4 mb-4'>Overall: {formatCurrency(totalAmountDisbursed)}</p>
                <p className='h6'><strong>This year ({`${new Date().getFullYear()}`}):</strong> {formatCurrency(yearlyDisbursedAmount)}</p>
                <p className='h6'><strong>{`${new Date().toLocaleString('default', { month: 'long' })} - ${new Date().getFullYear()}`}:</strong> {formatCurrency(totalAmountDisbursedCurrentMonth)}</p>
              </div>
            </div>
          </div>

          <div className='col-lg-6 mb-4'>
            <div className='card --bg-themed'>
              <div className='card-header text-bg-info'>
                <i className='bi bi-cash h4'></i> 
                <div className='h6'>Average Loan Amount</div>
              </div>
              <div className='card-body'>
                <p className='h4'>{formatCurrency(averageLoanAmount)}</p>
              </div>
            </div>
          </div>

          <div className='col-lg-6 mb-4'>
            <div className='card --bg-themed'>
              <div className='card-header text-bg-success'>
              <i className="bi bi-check2-circle h4"></i>
                <div className='h5'>Total Repaid Amount</div>
              </div>
              <div className='card-body'>
                <p className='h4'>{formatCurrency(totalRepaidAmount)}</p>
              </div>
            </div>
          </div>


          <div className='col-lg-6 mb-4'>
            <div className='card --bg-themed'>
              <div className='card-header text-bg-success'>
                <i className='bi bi-wallet h4'></i> 
                <div className='h5'>Total Collected Interest</div>
              </div>
              <div className='card-body'>
                <p className='h4'>{formatCurrency(totalInterest)}</p>
              </div>
            </div>
          </div>

          <div className='col-lg-6 mb-4'>
            <div className='card --bg-themed'>
              <div className='card-header text-bg-success'>
                <i className='bi bi-wallet h4'></i> 
                <div className='h5'>
                  Total Collected Interest [ {`${new Date().toLocaleString('default', { month: 'long' })} - ${new Date().getFullYear()}`} ]
                </div>
              </div>
              <div className='card-body'>
                <p className='h4'>{formatCurrency(monthlyCollectedInterest)}</p>
              </div>
            </div>
          </div>

          <div className='col-lg-6 mb-4'>
            <div className='card --bg-themed'>
              <div className='card-header text-bg-success'>
                <i className='bi bi-wallet h4'></i> 
                <div className='h5'>
                  Total Collected Interest [ {`${new Date().getFullYear()}`} ]
                </div>
              </div>
              <div className='card-body'>
                <p className='h4'>{formatCurrency(yearlyCollectedInterest)}</p>
              </div>
            </div>
          </div>

          <div className='col-lg-6 mb-4'>
            <div className='card --bg-themed'>
              <div className='card-header text-bg-danger'>
                <i className='bi bi-exclamation-triangle h4'></i> 
                <div className='h5'>Total Outstanding Balances</div>
              </div>
              <div className='card-body'>
                <p className='h4'>{formatCurrency(totalCustomerBalance)}</p>
              </div>
            </div>
          </div>

          <div className='col-lg-6 mb-4'>
            <div className='card --bg-themed'>
              <div className='card-header text-bg-success'>
                <i className='bi bi-people h4'></i> 
                <div className='h5'>Total Registered Customers</div>
              </div>
              <div className='card-body'>
                <p className='h4'>{totalUsers}</p>
              </div>
            </div>
          </div>

          <div className='col-lg-6 mb-4'>
            <div className='card --bg-themed'>
              <div className='card-header text-bg-info'>
                <i className='bi bi-clock-history h4'></i> 
                <div className='h5'>Pending Loan Applications</div>
              </div>
              <div className='card-body'>
                <p className='h4'>{loanApplications}</p>
              </div>
            </div>
          </div>

          <div className='col-lg-6 mb-4'>
            <div className='card --bg-themed'>
              <div className='card-header text-bg-danger'>
                <i className='bi bi-exclamation-triangle h4'></i> 
                <div className='h6'>Total Delinquent Loans</div>
              </div>
              <div className='card-body'>
                <p className='h4'>{numDelinquentLoans}</p>
              </div>
            </div>
          </div>

          <div className='col-lg-6 mb-4'>
            <div className='card --bg-themed'>
              <div className='card-header text-bg-primary'>
                <i className='bi bi-star h4'></i> 
                <div className='h5'>Top Borrower</div>
              </div>
              <div className='card-body'>
                <p className='h5'>{topBorrower.fullname}</p>
                <p className='h6'>Loan Amount: {formatCurrency(topBorrower.total_loan_amount)}</p>
              </div>
            </div>
          </div>

          <div className='col-lg-6 mb-4'>
            <div className='card --bg-themed'>
              <div className='card-header text-bg-primary'>
                <i className='bi bi-star h4'></i> 
                <div className='h5'>Most Active Borrower</div>
              </div>
              <div className='card-body'>
                <p className='h5'>{mostActiveUser.fullname}</p>
                <p className='h6'>Loans: {mostActiveUser.number_of_loans_borrowed}</p>
                <p className='h6'>Applications: {mostActiveUser.number_of_applications}</p>
              </div>
            </div>
          </div>
        </div>

        <div className='row mb-5'>
          <div className='col-lg-6 mb-4'>
            <div className='card --bg-themed'>
              <div className='card-header text-bg-primary'>
                <i className='bi bi-pie-chart h4'></i> 
                <div className='h5'>Loan Distribution: ({ `${totalLoans} ${totalLoans == 1 ? "Loan record" : "Loan records"}`} )</div>
              </div>
              <div className='card-body'>
                <Pie data={loanData} />
              </div>
            </div>
          </div>
        </div>

      </div>
    );
  }
}

export default Reports;
