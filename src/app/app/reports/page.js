'use client';
import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { handleRedirect } from '../../../util/redirect';
import { formatCurrency } from '../../../util/formatedCurrency';
import { Pie } from 'react-chartjs-2';
// Import and register Chart.js components
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDate } from '../../../util/formatDate';
import DollarWaveLoader from '../../../util/loaders/loader';
import './style.css';

// Register the components
ChartJS.register(ArcElement, Tooltip, Legend);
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
  
    const repaymentRate = totalAmountDisbursed > 0 
    ? Math.round((totalRepaidAmount / totalAmountDisbursed) * 100) 
    : 0;
    
    const overallDelinquencyRate = totalLoansIssued > 0 
    ? Math.round((numDelinquentLoans / totalLoansIssued) * 100)
    : 0;
    
    const activeDelinquencyRate = numActiveLoans > 0
    ? Math.round((numDelinquentLoans / numActiveLoans) * 100)
    : 0;

  if (loading) {
    return <DollarWaveLoader />;
  }

    
    const loanData = {
      labels: [
        `Active Loans ${totalActiveLoans} (${this.calculatePercentage(totalActiveLoans, totalLoans)}%)`,
        `Cleared Loans ${totalClearedLoans} (${this.calculatePercentage(totalClearedLoans, totalLoans)}%)`,
        `Loan Applications ${loanApplications} (${this.calculatePercentage(loanApplications, totalLoans)}%)`,
        `Delinquent Loans ${numDelinquentLoans} (${this.calculatePercentage(numDelinquentLoans, totalLoans)}%)`
      ],
      datasets: [{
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
      }]
    };
  
    if (loading) return <DollarWaveLoader />;
  
    return (
      <div className="container-fluid px-4 py-4 pb-5 mb-5">
      {/* Dashboard Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="fw-bold mb-1 text-primary">
            Loan Portfolio Dashboard
          </h1>

        </div>
        <button 
          className="btn btn-dark rounded-pill px-4 py-2 d-flex align-items-center gap-2"
          onClick={this.generatePDF}
        >
          <i className="bi bi-file-earmark-pdf-fill"></i>
          Export Report
        </button>
      </div>

      {/* Key Metrics - Top Row */}
      <div className="row g-4 mb-4">
        {/* Disbursement Card */}
        <div className="col-xl-3 col-md-6 --bg-themed">
          <div className="card border-0 shadow-sm h-100 bg-light">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-uppercase small text-secondary mb-2 h5">Total Disbursed</h6>
                  <h3 className="fw-bold mb-1">{formatCurrency(totalAmountDisbursed)}</h3>
                  <div className="d-flex flex-column align-items-start gap-2 mt-2">
                   <span className="badge bg-primary bg-opacity-25 text-primary d-block">
                      <i className="bi bi-arrow-up-right me-1"></i>
                      {formatCurrency(totalAmountDisbursedCurrentMonth)}  [{new Date().toLocaleDateString('en-US', { month: 'long' })}]
                    </span>
                    <span className="badge bg-primary bg-opacity-25 text-primary">
                      <i className="bi bi-arrow-up-right me-1"></i>
                      {formatCurrency(yearlyDisbursedAmount)}  [{new Date().getFullYear()}]
                    </span>
                  </div>
                </div>
                <div className="icon-circle bg-primary bg-opacity-10 text-primary">
                  <i className="bi bi-cash-stack"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Repayment Card */}
        <div className="col-xl-3 col-md-6 --bg-themed">
          <div className="card border-0 shadow-sm h-100 bg-light">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-uppercase small text-secondary mb-2 h5">Amount Repaid</h6>
                  <h3 className="fw-bold mb-1 text-success">{formatCurrency(totalRepaidAmount)}</h3>
                  <div className="progress mt-3 bg-light" style={{ height: '6px' }}>
                    <div 
                      className="progress-bar bg-success" 
                      style={{ width: `${repaymentRate}%` }}
                    ></div>
                  </div>
                  <small className="text-secondary">{repaymentRate}% of total disbursed</small>
                </div>
                <div className="icon-circle bg-success bg-opacity-10 text-success">
                  <i className="bi bi-check2-circle"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Outstanding Balance Card */}
        <div className="col-xl-3 col-md-6 --bg-themed">
          <div className="card border-0 shadow-sm h-100 bg-light">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-uppercase small text-secondary mb-2 h5">Outstanding Balance</h6>
                  <h3 className="fw-bold mb-1 text-danger">{formatCurrency(totalCustomerBalance)}</h3>
                  <div className="d-flex gap-3 mt-2">
                    <div>
                      <small className="text-secondary">Active Loans</small>
                      <h6 className="fw-bold mb-0">{numActiveLoans}</h6>
                    </div>
                    <div>
                      <small className="text-secondary">Delinquent</small>
                      <h6 className="fw-bold mb-0 text-danger">{numDelinquentLoans}</h6>
                    </div>
                  </div>
                </div>
                <div className="icon-circle bg-danger bg-opacity-10 text-danger">
                  <i className="bi bi-exclamation-triangle"></i>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Interest Card */}
        <div className="col-xl-3 col-md-6 --bg-themed">
          <div className="card border-0 shadow-sm h-100 bg-light">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start">
                <div>
                  <h6 className="text-uppercase small text-secondary mb-2 h5">Collected Interest</h6>
                  <h3 className="fw-bold mb-1 text-primary">{formatCurrency(totalInterest)}</h3>
                  <div className="d-flex gap-3 mt-2">
                    <div>
                      <small className="text-secondary">{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</small>
                      <h6 className="fw-bold mb-0">{formatCurrency(monthlyCollectedInterest)}</h6>
                    </div>
                    <div>
                      <small className="text-secondary">{new Date().getFullYear()}</small>
                      <h6 className="fw-bold mb-0">{formatCurrency(yearlyCollectedInterest)}</h6>
                    </div>
                  </div>
                </div>
                <div className="icon-circle bg-success bg-opacity-10 text-primary">
                  <i className="bi bi-graph-up-arrow"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Row */}
      <div className="row g-4 mb-4">
        {/* Loan Distribution Chart */}
        <div className="col-lg-8 --bg-themed">
          <div className="card border-0 shadow-sm h-100 bg-light">
            <div className="card-header bg-light border-0">
              <h5 className="mb-0 fw-bold text-dark">
                <i className="bi bi-pie-chart-fill me-2 text-primary"></i>
                Loan Portfolio Composition
              </h5>
            </div>
            <div className="card-body">
              <div style={{ height: '320px' }}>
                <Pie 
                  data={loanData} 
                  options={{ 
                    plugins: { 
                      legend: { 
                        position: 'right',
                        labels: { 
                          color: '#495057',
                          font: { size: 12 },
                          padding: 20
                        } 
                      },
                      tooltip: {
                        callbacks: {
                          label: function(context) {
                            return `${context.label}: ${context.raw} (${context.parsed}%)`;
                          }
                        }
                      }
                    },
                    maintainAspectRatio: false
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Performance Highlights */}
        <div className="col-lg-4 --bg-themed">
          <div className="card border-0 shadow-sm h-100 bg-light">
            <div className="card-header bg-light border-0">
              <h5 className="mb-0 fw-bold text-dark">
                <i className="bi bi-speedometer2 me-2 text-success"></i>
                Performance Highlights
              </h5>
            </div>
            <div className="card-body">
              <div className="d-flex flex-column gap-3">
                {/* Top Borrower */}
                <div className="d-flex align-items-center gap-3 p-3 rounded-3 bg-primary bg-opacity-10">
                  <div className="bg-primary bg-opacity-25 p-2 rounded-2 text-primary">
                    <i className="bi bi-trophy-fill"></i>
                  </div>
                  <div>
                    <small className="text-secondary">Top Borrower</small>
                    <h6 className="fw-bold mb-0 text-dark">{topBorrower?.fullname || 'N/A'}</h6>
                    <small className="text-primary">{formatCurrency(topBorrower?.total_loan_amount || 0)}</small>
                  </div>
                </div>

                {/* Most Active */}
                <div className="d-flex align-items-center gap-3 p-3 rounded-3 bg-success bg-opacity-10">
                  <div className="bg-success bg-opacity-25 p-2 rounded-2 text-success">
                    <i className="bi bi-lightning-charge-fill"></i>
                  </div>
                  <div>
                    <small className="text-secondary">Most Active User</small>
                    <h6 className="fw-bold mb-0 text-dark">{mostActiveUser?.fullname || 'N/A'}</h6>
                    <small className="text-success">
                      {mostActiveUser?.number_of_loans_borrowed || 0} Loans granted
                    </small>
                    <small className="text-success d-block">
                      {mostActiveUser?.number_of_applications || 0} Pending loan applications
                    </small>
                  </div>
                </div>

                  {/* Delinquency Rates */}
                <div className="d-flex align-items-center gap-3 p-3 rounded-3 bg-secondary bg-opacity-10">
                  <div className="bg-success bg-opacity-25 p-2 rounded-2 text-success">
                    <i className="bi bi-exclamation-triangle text-dark"></i>
                  </div>
                  <div>
                      <small className="text-secondary">Loan Delinquency Rate</small>
                      <h5 className="fw-bold text-danger mb-0">{activeDelinquencyRate}% <small className="text-secondary">of {numActiveLoans} active</small></h5>
                  </div>
                </div>

                
  
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row */}
      <div className="row g-4">
        {/* Customer Metrics */}
        <div className="col-md-6 col-lg-3 --bg-themed">
          <div className="card border-0 shadow-sm h-100 bg-light">
            <div className="card-body text-center">
              <div className="icon-circle-lg bg-info bg-opacity-10 text-info mx-auto mb-3">
                <i className="bi bi-people-fill fs-4"></i>
              </div>
              <p className="text-secondary mb-2">Registered Customers</p>
              <h3 className="fw-bold mb-1 text-dark">{totalUsers}</h3>
            </div>
          </div>
        </div>

        {/* Loan Status */}
        <div className="col-md-6 col-lg-3 --bg-themed">
          <div className="card border-0 shadow-sm h-100 bg-light">
            <div className="card-body text-center">
              <div className="icon-circle-lg bg-primary bg-opacity-10 text-primary mx-auto mb-3">
                <i className="bi bi-credit-card fs-4"></i>
              </div>
              <p className="text-secondary mb-2">Total Loans Issued</p>
              <h3 className="fw-bold mb-1 text-dark">{totalLoansIssued}</h3>
              <div className="d-flex justify-content-center gap-3">
                <div>
                  <small className="text-secondary">Active</small>
                  <h6 className="fw-bold mb-0 text-dark">{numActiveLoans}</h6>
                </div>
                <div>
                  <small className="text-secondary">Cleared</small>
                  <h6 className="fw-bold mb-0 text-dark">{totalClearedLoans}</h6>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Disbursement Timeline */}
        <div className="col-md-6 col-lg-3 --bg-themed">
          <div className="card border-0 shadow-sm h-100 bg-light">
            <div className="card-body">
              <h6 className="text-uppercase small text-secondary mb-3"> <i class="bi bi-clock-history text-primary text-lg"></i> Disbursement Timeline</h6>
              <div className="d-flex flex-column gap-3">
                <div>
                  <div className="d-flex justify-content-between mb-1">
                    <small className="text-secondary">This Month</small>
                    <small className="fw-bold text-dark">{formatCurrency(totalAmountDisbursedCurrentMonth)}</small>
                  </div>
                  <div className="progress bg-light" style={{ height: '6px' }}>
                    <div 
                      className="progress-bar bg-primary" 
                      style={{ 
                        width: `${this.calculatePercentage(totalAmountDisbursedCurrentMonth, yearlyDisbursedAmount)}%` 
                      }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div className="d-flex justify-content-between mb-1">
                    <small className="text-secondary">This Year</small>
                    <small className="fw-bold text-dark">{formatCurrency(yearlyDisbursedAmount)}</small>
                  </div>
                  <div className="progress bg-light" style={{ height: '6px' }}>
                    <div 
                      className="progress-bar bg-success" 
                      style={{ 
                        width: `${this.calculatePercentage(yearlyDisbursedAmount, totalAmountDisbursed)}%` 
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="col-md-6 col-lg-3 --bg-themed">
          <div className="card border-0 shadow-sm h-100 bg-light">
            <div className="card-body">
              <h6 className="text-uppercase small text-secondary mb-3"> <i class="bi bi-bar-chart text-lg text-success"></i> Quick Stats</h6>
              <div className="d-flex flex-column gap-3">
                <div className="d-flex align-items-center gap-3">
                  <div className="bg-danger bg-opacity-10 p-2 rounded-2 text-danger">
                    <i className="bi bi-exclamation-triangle-fill"></i>
                  </div>
                  <div>
                    <small className="text-secondary">Delinquent Loans</small>
                    <h6 className="fw-bold mb-0 text-dark">{numDelinquentLoans}</h6>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-3">
                  <div className="bg-warning bg-opacity-10 p-2 rounded-2 text-warning">
                    <i className="bi bi-hourglass-top"></i>
                  </div>
                  <div>
                    <small className="text-secondary">Pending Applications</small>
                    <h6 className="fw-bold mb-0 text-dark">{loanApplications}</h6>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-3">
                  <div className="bg-success bg-opacity-10 p-2 rounded-2 text-success">
                    <i className="bi bi-check2-all"></i>
                  </div>
                  <div>
                    <small className="text-secondary">Cleared Loans</small>
                    <h6 className="fw-bold mb-0 text-dark">{totalClearedLoans}</h6>
                  </div>
                </div>
                <div className="d-flex align-items-center gap-3">
                  <div className="bg-warning bg-opacity-10 p-2 rounded-2 text-warning">
                    <i className="bi bi-hourglass-top"></i>
                  </div>
                  <div>
                    <small className="text-secondary">Average Loan Amount</small>
                    <h6 className="fw-bold mb-0 text-dark">{formatCurrency(averageLoanAmount)}</h6>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    );
  }
  
}


export default Reports;
