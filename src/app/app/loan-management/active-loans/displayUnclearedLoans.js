import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { formatCurrency } from '../../../../util/formatedCurrency';
import { formatDate } from '../../../../util/formatDate';
import jsPDF from 'jspdf';
import AgreementInfo from './agreementDocument';
import { 
  FiDollarSign, FiClock, FiCalendar, FiUser, FiFileText, 
  FiDownload, FiSearch, FiTrash2, FiEdit2, FiRepeat, 
  FiMail, FiCreditCard, FiAlertCircle, FiTrendingUp,
  FiPieChart, FiDollarSign as FiDollar, FiFilter,
  FiArrowUp, FiArrowDown, FiX
} from 'react-icons/fi';
import { FaDownload } from "react-icons/fa";


class DisplayUnclearedLoans extends Component {
  constructor(props) {
    super(props);
    this.state = {
      loans: this.props.loans,
      onLoadAll: this.props.onLoadAll,
      onSearch: this.props.onSearch,
      searchTerm: '',
      loanDetails: {},
      showAgreementDoc: false,
      sortConfig: { key: 'endDate', direction: 'asc' },
      isSortOpen: false,
      loading: false
    };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.loans !== this.props.loans) {
      this.setState({ loans: this.props.loans });
    }
  }

  setLoanDetails = (loanDetails = {}) => {
    this.setState({ loanDetails }, this.toggleAgreementDoc);
  }

  toggleAgreementDoc = () => {
    this.setState({ showAgreementDoc: !this.state.showAgreementDoc });
  }

  handleSearch = (event) => {
    this.setState({ searchTerm: event.target.value });
  };

  handleSort = (key) => {
    this.setState(prevState => {
      let direction = 'asc';
      if (prevState.sortConfig.key === key && prevState.sortConfig.direction === 'asc') {
        direction = 'desc';
      }
      return { 
        sortConfig: { key, direction },
        isSortOpen: false
      };
    });
  };

  toggleSortMenu = () => {
    this.setState(prevState => ({ isSortOpen: !prevState.isSortOpen }));
  };

  handleDeleteLoan = async (loanId) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "This action cannot be undone.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      background: '#f8fafc',
      color: '#1e293b',
      customClass: {
        popup: 'rounded-xl'
      }
    });

    if (result.isConfirmed) {
      try {
        const response = await axios.delete('/api/deleteLoan', { data: { loanId } });
        Swal.fire({
          title: 'Deleted!',
          text: response.data.message,
          icon: 'success',
          background: '#f8fafc',
          color: '#1e293b',
          customClass: {
            popup: 'rounded-xl'
          }
        });
        this.props.fetchActiveLoans();
      } catch (error) {
        console.error('Error deleting loan:', error);
        Swal.fire({
          title: 'Error!',
          text: 'Failed to delete the loan. Please try again later',
          icon: 'error',
          background: '#f8fafc',
          color: '#1e293b',
          customClass: {
            popup: 'rounded-xl'
          }
        });
      }
    }
  };

  handleRenew = async (loanId) => {
    try {
      const result = await Swal.fire({
        title: 'Confirm Loan Renewal',
        text: 'This operation will clear the current loan and create a new identical loan.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Renew Loan',
        cancelButtonText: 'Cancel',
        background: '#f8fafc',
        color: '#1e293b',
        customClass: {
          popup: 'rounded-xl'
        }
      });

      if (result.isConfirmed) {
        await axios.post('/api/renewLoan', { loanId });
        Swal.fire({
          icon: 'success',
          title: 'Loan Renewed',
          text: 'The loan has been successfully renewed.',
          background: '#f8fafc',
          color: '#1e293b',
          customClass: {
            popup: 'rounded-xl'
          }
        });
        this.props.onLoanRenewed();
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Operation Failed',
        text: 'An error occurred while renewing this loan.',
        background: '#f8fafc',
        color: '#1e293b',
        customClass: {
          popup: 'rounded-xl'
        }
      });
    }
  };

  generatePDF = () => {
    const { loans } = this.state;
    const doc = new jsPDF();
    
    // Set document properties
    doc.setProperties({
      title: 'Active Loans Report',
      subject: 'Loan Management System Report',
      author: 'Loan Management System',
      keywords: 'loans, report, financial',
      creator: 'Loan Management System'
    });

    // Add header with logo and title
    doc.setFontSize(20);
    doc.setTextColor(40, 53, 147); // Dark blue
    doc.setFont(undefined, 'bold');
    doc.text('ACTIVE LOANS REPORT', 105, 20, { align: 'center' });
    
    // Add generation info
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100); // Gray
    doc.text(`Generated on: ${formatDate(new Date().toLocaleString())}`, 14, 30);
    doc.text(`Total Loans: ${loans.length}`, 180, 30, { align: 'right' });

    // Set initial position
    let yOffset = 40;
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    const cardWidth = pageWidth - 28;
    const cardHeight = 50; // More compact cards
    const cardPadding = 8;

    // Add summary statistics
    const totalAmount = loans.reduce((sum, loan) => sum + loan.loanAmount, 0);
    const totalBalance = loans.reduce((sum, loan) => sum + loan.balance, 0);
    
    doc.setFontSize(11);
    doc.setTextColor(40, 53, 147);
    doc.text('Summary Statistics:', 14, yOffset);
    yOffset += 7;
    
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text(`Total Loan Amount: ${formatCurrency(totalAmount)}`, 20, yOffset);
    doc.text(`Total Outstanding: ${formatCurrency(totalBalance)}`, 100, yOffset);
    yOffset += 15;

    // Loan cards
    loans.forEach((loan, index) => {
      // Add new page if needed
      if (yOffset + cardHeight > pageHeight - 20) {
        doc.addPage();
        yOffset = 20;
        
        // Add header on new pages
        doc.setFontSize(12);
        doc.setTextColor(100, 100, 100);
        doc.text('Active Loans Report (continued)', 105, 15, { align: 'center' });
        doc.text(`Page ${doc.internal.getNumberOfPages()}`, 195, 15, { align: 'right' });
        yOffset = 25;
      }

      // Card styling
      doc.setDrawColor(200, 200, 200); // Light gray border
      doc.setFillColor(245, 245, 245); // Light gray background
      doc.roundedRect(14, yOffset, cardWidth, cardHeight, 3, 3, 'FD'); // Filled rounded rectangle
      
      // Set text styles for headers
      doc.setFontSize(11);
      doc.setTextColor(40, 53, 147); // Dark blue
      doc.setFont(undefined, 'bold');
      
      // Customer name and loan ID (top row)
      doc.text(loan.customerName, 20, yOffset + 8);
      doc.text(`ID: ${loan.loanId}`, 180, yOffset + 8, { align: 'right' });
      
      // Main content (2 columns)
      const col1 = 20;
      const col2 = 100;
      const lineHeight = 7;
      let contentY = yOffset + 18;
      
      // Reset text style for content
      doc.setFontSize(9);
      doc.setTextColor(0, 0, 0);
      doc.setFont(undefined, 'normal');
      
      // Column 1
      doc.text(`Username: ${loan.customerId}`, col1, contentY);
      doc.text(`Amount: ${formatCurrency(loan.loanAmount)}`, col1, contentY + lineHeight);
      doc.text(`Paid: ${formatCurrency(loan.amountPaid)}`, col1, contentY + lineHeight * 2);
      
      // Column 2
      doc.text(`Type: ${loan.loanTypeName}`, col2, contentY);
      doc.text(`Duration: ${loan.numWeeks} weeks`, col2, contentY + lineHeight);
      doc.text(`Interest: ${loan.interestRate}%`, col2, contentY + lineHeight * 2);
      
      // Bottom row (full width)
      contentY = yOffset + cardHeight - 8;
      doc.text(`Start: ${formatDate(loan.startDate)}`, col1, contentY);
      doc.text(`End: ${formatDate(loan.endDate)}`, col1 + 60, contentY);
      
      // Status indicator
      const statusColor = loan.status.toLowerCase() === 'active' ? [198, 40, 40] : [46, 125, 50];
      doc.setTextColor(...statusColor);
      doc.text(`Status: ${loan.status}`, 180, contentY, { align: 'right' });
      
      // Reset color for next card
      doc.setTextColor(0, 0, 0);
      
      yOffset += cardHeight + cardPadding;
    });

    // Add footer to each page
    const pageCount = doc.internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(100, 100, 100);
      doc.text('Confidential - Xander Creditors', 105, 287, { align: 'center' });
      doc.text(`Page ${i} of ${pageCount}`, 195, 287, { align: 'right' });
    }

    // Save the PDF
    doc.save(`Active_Loans_Report_${new Date().toISOString().slice(0,10)}.pdf`);
  };


  setLoadingDone = () => {
    this.setState({ loading: false });
  }


  onSearchEnterPressed = (e) => {
    if (e.key === 'Enter') {
      this.state.onSearch(e.target.value);
    }
  };

  render() {
    const { searchTerm, loans, showAgreementDoc, loanDetails, sortConfig, isSortOpen } = this.state;

    const filteredLoans = loans
      .filter(loan => {
        const searchLower = searchTerm.toLowerCase();
        return (
          loan.customerName.toLowerCase().includes(searchLower) ||
          loan.customerId.toLowerCase().includes(searchLower) ||
          loan.loanId.toString().includes(searchLower)
        );
      })
      .sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });

    if (showAgreementDoc) {
      return <AgreementInfo loanDetails={loanDetails} onClose={this.toggleAgreementDoc} />;
    }

    // Calculate stats
    const totalLoans = loans.length;
    const totalLent = loans.reduce((sum, loan) => sum + loan.loanAmount, 0);
    const totalOutstanding = loans.reduce((sum, loan) => sum + loan.balance, 0);

    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 transition-colors duration-300 p-4 md:p-6">
        {/* Header */}
        <header className="relative mb-8 md:mb-12 py-6 md:py-8 overflow-hidden">
          <div className="relative z-10">
            <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2 md:gap-3 mb-2">
              <FiDollarSign className="text-indigo-600 dark:text-indigo-400 text-2xl md:text-3xl" />
              Loan Management
            </h1>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl">
              Track and manage all active loans
            </p>
          </div>
          <div className="absolute top-[-80px] right-[-80px] md:top-[-100px] md:right-[-100px] w-64 h-64 md:w-80 md:h-80 rounded-full bg-gradient-radial from-indigo-300 to-transparent opacity-20 dark:opacity-10 z-0"></div>
        </header>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 md:gap-6 mb-6">
          <div className=" dark:bg-gray-800 bg-gray-200/80 rounded-xl p-2  hover:shadow-lg transition-all duration-300 flex flex-col items-center">
            <div className="text-xs uppercase tracking-wider text-gray-800 dark:text-gray-400">Active Loans</div>
            <div className="text-xl md:text-xl font-bold text-indigo-600 dark:text-indigo-400 mb-2">{totalLoans}</div>
          </div>
          <div className=" dark:bg-gray-800 bg-gray-200/80 rounded-xl p-2  hover:shadow-lg transition-all duration-300 flex flex-col items-center">
            <div className="text-xs uppercase tracking-wider text-gray-800 dark:text-gray-400">Total Lent</div>
            <div className="text-xl md:text-xl font-bold text-indigo-600 dark:text-indigo-400 mb-2">{formatCurrency(totalLent)}</div>
          </div>
          <div className=" dark:bg-gray-800 bg-gray-200/80 rounded-xl p-2  hover:shadow-lg transition-all duration-300 flex flex-col items-center">
            <div className="text-xs uppercase tracking-wider text-gray-800 dark:text-gray-400">Outstanding</div>
            <div className="text-xl md:text-xl font-bold text-indigo-600 dark:text-indigo-400 mb-2">{formatCurrency(totalOutstanding)}</div>
          </div>
        </div>

        {/* Control Panel */}
        <div className="bg-gray-200/80 dark:bg-gray-800/80 backdrop-blur-md rounded-md p-4 md:p-6 mb-6 border-gray-200 dark:border-gray-700 transition-all duration-300 flex flex-wrap gap-4 items-center">
          <div className="flex flex-1 min-w-[300px] relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 dark:text-gray-300" />
            <input
              type="text"
              placeholder="Search overdue loans here..."
              value={searchTerm}
              onChange={this.handleSearch}
              onKeyDown={this.onSearchEnterPressed}
              className="w-full pl-10 pr-16 py-2.5 dark:bg-gray-700 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-300"
            />
            <button
              onClick={() => this.state.onSearch(searchTerm)}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-sm"
            >
              Search
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-gray-600 dark:text-gray-400 text-sm">Sort by:</span>
            
            {/* Mobile sort dropdown */}
            <div className="relative md:hidden">
              <button 
                onClick={this.toggleSortMenu}
                className="flex items-center gap-1 px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
              >
                <FiFilter className="text-sm" />
                <span className="text-sm">
                  {sortConfig.key === 'endDate' ? 'Due Date' : 'Balance'}
                  {sortConfig.key === 'endDate' 
                    ? (sortConfig.direction === 'asc' ? ' ↑' : ' ↓')
                    : (sortConfig.direction === 'desc' ? ' ↑' : ' ↓')
                  }
                </span>
              </button>
              
              {isSortOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-600 dark:border-gray-700 z-10">
                  <div className="p-2">
                    <button 
                      onClick={() => this.handleSort('endDate')}
                      className={`w-full text-left px-3 py-2 rounded-md text-sm flex items-center justify-between ${
                        sortConfig.key === 'endDate' 
                          ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' 
                          : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      Due Date
                      {sortConfig.key === 'endDate' && (
                        sortConfig.direction === 'asc' ? <FiArrowUp /> : <FiArrowDown />
                      )}
                    </button>
                    <button 
                      onClick={() => this.handleSort('balance')}
                      className={`w-full text-left px-3 py-2 rounded-md text-sm flex items-center justify-between ${
                        sortConfig.key === 'balance' 
                          ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' 
                          : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                      }`}
                    >
                      Balance
                      {sortConfig.key === 'balance' && (
                        sortConfig.direction === 'desc' ? <FiArrowUp /> : <FiArrowDown />
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            {/* Desktop sort buttons */}
            <div className="hidden md:flex gap-1">
              <button 
                className={`px-3 py-1.5 rounded-lg text-sm flex items-center gap-1 transition-colors ${
                  sortConfig.key === 'endDate' 
                    ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' 
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
                onClick={() => this.handleSort('endDate')}
              >
                Due Date
                {sortConfig.key === 'endDate' && (
                  sortConfig.direction === 'asc' ? <FiArrowUp className="text-xs" /> : <FiArrowDown className="text-xs" />
                )}
              </button>
              <button 
                className={`px-3 py-1.5 rounded-lg text-sm flex items-center gap-1 transition-colors ${
                  sortConfig.key === 'balance' 
                    ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' 
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
                onClick={() => this.handleSort('balance')}
              >
                Balance
                {sortConfig.key === 'balance' && (
                  sortConfig.direction === 'desc' ? <FiArrowUp className="text-xs" /> : <FiArrowDown className="text-xs" />
                )}
              </button>
            </div>
          </div>

          <button 
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg transition-colors duration-300"
            onClick={this.generatePDF}
          >
            <FiDownload className="text-lg" />
            <span>Export PDF</span>
          </button>
        </div>

        

        {/* Loans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 md:gap-6">
          {filteredLoans.length === 0 ? (
            <div className="col-span-full  dark:bg-gray-800/80 backdrop-blur-md rounded-xl shadow-lg p-8 text-center">
              <FiDollarSign className="text-5xl text-indigo-400 opacity-50 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No active loans found</h3>
              <p className="text-gray-600 dark:text-gray-400">Try adjusting your search criteria</p>

              <div className="flex justify-center my-4">
                <button
                  onClick={() => {
                    this.state.onLoadAll();
                    this.setState({ loading: true });
                  }}
                  disabled={this.state.loading} // disable when processing
                  className="flex items-center justify-center px-4 py-2 bg-blue-600 text-white rounded-full shadow hover:bg-blue-700 transition w-full sm:w-auto disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {this.state.loading ? (
                    <svg className="animate-spin h-5 w-5 mr-2 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 100 16v-4l-3 3 3 3v-4a8 8 0 01-8-8z"></path>
                    </svg>
                  ) : (
                    <FaDownload className="mr-2" />
                  )}
                  {this.state.loading ? "Loading..." : "Load All Data"}
                </button>
              </div>
            </div>
          ) : (
            filteredLoans.map((loan, index) => (
              <div 
                key={loan.loanId} 
                className="dark:bg-gray-800 rounded-xl shadow hover:shadow-lg transition-all duration-300"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Loan Header */}
                <div className="p-4 relative z-10">
                  <div className="flex flex-col gap-2 mb-3">
                    {/* Customer Name */}
                    <h3 className="text-base font-semibold break-words bb-thin">{loan.customerName}</h3>
                  
                    {/* Loan & Balance Row */}
                    <div className="flex gap-6">
                      <div>
                        <span className="text-[10px] text-gray-500 dark:text-gray-400 uppercase block">
                          Loan
                        </span>
                        <p className="font-semibold text-sm">{formatCurrency(loan.loanAmount)}</p>
                      </div>
                      <div>
                        <span className="text-[10px] text-gray-500 dark:text-gray-400 uppercase block">
                          Balance
                        </span>
                        <p className="font-semibold text-sm">{formatCurrency(loan.balance)}</p>
                      </div>
                    </div>
                  </div>

              
                  {/* Loan Details */}
                  <div className="grid grid-cols-2 gap-2 mb-4 text-sm">
                    {[
                      { icon: FiFileText, label: "Loan Type", value: loan.loanTypeName },
                      { icon: FiClock, label: "Duration", value: `${loan.numWeeks} weeks` },
                      { icon: FiDollar, label: "Return Amount", value: formatCurrency(loan.returnAmount) },
                      { icon: FiCreditCard, label: "Amount Paid", value: formatCurrency(loan.amountPaid) },
                      { icon: FiAlertCircle, label: "Collateral", value: loan.collateral },
                      { icon: FiUser, label: "Username", value: loan.customerId },
                      { icon: FiCalendar, label: "Start Date", value: formatDate(loan.startDate) },
                      { icon: FiCalendar, label: "End Date", value: formatDate(loan.endDate) },
                    ].map(({ icon: Icon, label, value }, i) => (
                      <div key={i} className="flex items-start gap-2 p-2 rounded-lg bg-gray-200/80 dark:bg-gray-700/50">
                        <Icon className="text-indigo-500 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
                        <div>
                          <span className="text-[10px] text-gray-500 dark:text-gray-400 uppercase">{label}</span>
                          <p className="font-medium text-xs">{value}</p>
                        </div>
                      </div>
                    ))}
              
                    <div className="flex items-start gap-2 p-2 rounded-lg bg-gray-200/80 dark:bg-gray-700/50 col-span-1">
                      <FiClock className="text-indigo-500 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <span className="text-[10px] text-gray-500 dark:text-gray-400 uppercase">Time Remaining</span>
                        <p className={`text-xs font-medium ${
                          loan.timeRemaining.days > 4 
                            ? 'text-green-600 dark:text-green-400' 
                            : 'text-red-600 dark:text-red-400'
                        }`}>
                          {loan.timeRemaining.days}d {loan.timeRemaining.hours}h {loan.timeRemaining.minutes}m
                        </p>
                      </div>
                    </div>
              
                    <div className="flex items-start gap-2 p-2 rounded-lg bg-gray-200/80 dark:bg-gray-700/50 col-span-1">
                      <FiUser className="text-indigo-500 dark:text-indigo-400 mt-0.5 flex-shrink-0" />
                      <div>
                        <span className="text-[10px] text-gray-500 dark:text-gray-400 uppercase">Loan Issued By</span>
                        <p className="text-xs font-medium">{loan.handlerName}</p>
                      </div>
                    </div>
                  </div>
              
                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    <button 
                      className="flex items-center justify-center gap-1 px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md text-xs transition-colors"
                      onClick={() => this.props.triggerRepaymentForm(loan.loanId)}
                    >
                      <FiDollar className="text-sm" /> <span>Repay</span>
                    </button>
                    <button 
                      className="flex items-center justify-center gap-1 px-2.5 py-1.5 bg-indigo-100 dark:bg-indigo-900/30 hover:bg-indigo-200 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 rounded-md text-xs transition-colors"
                      onClick={() => this.props.triggerReminderForm(loan.customerName, loan.customerId)}
                    >
                      <FiMail className="text-sm" /> <span>Remind</span>
                    </button>
                    <button 
                      className="flex items-center justify-center gap-1 px-2.5 py-1.5 bg-green-100 dark:bg-green-900/30 hover:bg-green-200 dark:hover:bg-green-900/50 text-green-700 dark:text-green-300 rounded-md text-xs transition-colors"
                      onClick={() => this.handleRenew(loan.loanId)}
                    >
                      <FiRepeat className="text-sm" /> <span>Renew</span>
                    </button>
                    <button 
                      className="flex items-center justify-center gap-1 px-2.5 py-1.5 bg-amber-100 dark:bg-amber-900/30 hover:bg-amber-200 dark:hover:bg-amber-900/50 text-amber-700 dark:text-amber-300 rounded-md text-xs transition-colors"
                      onClick={() => this.props.triggerLoansForm(loan.loanId, loan.customerId, loan.collateral, loan.customerName, loan.loanAmount, loan.numWeeks)}
                    >
                      <FiEdit2 className="text-sm" /> <span>Edit</span>
                    </button>
                    <button 
                      className="flex items-center justify-center gap-1 px-2.5 py-1.5 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 text-red-700 dark:text-red-300 rounded-md text-xs transition-colors"
                      onClick={() => this.handleDeleteLoan(loan.loanId)}
                    >
                      <FiTrash2 className="text-sm" /> <span>Delete</span>
                    </button>
                    <button 
                      className="flex items-center justify-center gap-1 px-2.5 py-1.5 bg-blue-100 dark:bg-blue-900/30 hover:bg-blue-200 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded-md text-xs transition-colors col-span-1 md:col-span-1"
                      onClick={() => this.setLoanDetails({
                        clientName: loan.customerName,
                        clientUsername: loan.customerId,
                        loanAmount: loan.loanAmount,
                        returnAmount: loan.returnAmount,
                        interestRate: loan.interestRate,
                        loanGrantDate: loan.startDate,
                        duration: loan.numWeeks,
                        returnDate: loan.endDate
                      })}
                    >
                      <FiFileText className="text-sm" /> <span>Agreement</span>
                    </button>
                  </div>
                </div>
              </div>

            ))
          )}
        </div>

      </div>
    );
  }
}

export default DisplayUnclearedLoans;