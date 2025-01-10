import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { formatCurrency } from '@/util/formatedCurrency';
import { formatDate } from '@/util/formatDate';
import jsPDF from 'jspdf';
import AgreementInfo from './agreementDocument';


class DisplayUnclearedLoans extends Component {
  constructor(props) {
    super(props);

    this.state = {
      loans: this.props.loans,
      searchTerm: '',
      loadDetails: {},
      showAgreementDoc: false
    };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.loans !== this.props.loans) {
      this.setState({ loans: this.props.loans });
    }
  }

  setLoanDetails = (loanDetails={}) => {
    this.setState({loanDetails}, this.toggleAgreementDoc);
  }

  toggleAgreementDoc = () => {
    this.setState({showAgreementDoc: !this.state.showAgreementDoc});
  }

  handleSearch = (event) => {
    const { value } = event.target;
    this.setState({ searchTerm: value });
  };

  handleDeleteLoan = async (loanId) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "This action cannot be undone.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      reverseButtons: true
    });

    if (result.isConfirmed) {
      try {
        const response = await axios.delete('/api/deleteLoan', { data: { loanId } });
        Swal.fire('Deleted!', response.data.message, 'success');
        this.props.fetchActiveLoans();
      } catch (error) {
        console.error('Error deleting loan:', error);
        Swal.fire('Error!', 'Failed to delete the loan. Please try again later', 'error');
      }
    }
  };

  handlerReminder = async (loanId) => {
    try {
      await axios.post('/api/sendSMS', { data: loanId });
    } catch (error) {
      console.log(error);
    }
  }


  renderTimeDetails = (loan) => {
    if (loan.timeRemaining.days || loan.timeRemaining.hours || loan.timeRemaining.minutes) {
      return `${loan.timeRemaining.days} ${loan.timeRemaining.days > 1 ? 'Days' : 'Day'}, ${loan.timeRemaining.hours} ${loan.timeRemaining.hours > 1 ? 'Hrs' : 'Hr'}, ${loan.timeRemaining.minutes} ${loan.timeRemaining.minutes > 1 ? 'Mins' : 'Min'}`;
    }
  };

  handleRenew = async (loanId) => {
    try {
      // Step 1: Inform the user about the operation consequences
      const result = await Swal.fire({
        title: 'Confirm Loan Renewal',
        text: 'This operation will clear the current loan, and a new loan with identical details will be created. Do you wish to proceed?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Renew Loan',
        cancelButtonText: 'Cancel',
      });
  
      // Step 2: If the user confirms, send the request to renew the loan
      if (result.isConfirmed) {
        await axios.post('/api/renewLoan', { loanId });
  
        // Step 3: Notify the user of success
        Swal.fire({
          icon: 'success',
          title: 'Loan Renewed',
          text: 'The loan has been successfully renewed. A new loan with identical details has been created.',
        });
      }
      this.props.fetchActiveLoans();
    } catch (error) {
      console.error(error);
      // Step 4: Notify the user of any errors
      Swal.fire({
        icon: 'error',
        title: 'Operation Failed',
        text: 'An unknown error occurred while attempting to renew this loan. Please try again later.',
      });
    }
  };
  

  generatePDF = () => {
    const { loans } = this.state;
    const doc = new jsPDF();
  
    // Set title
    doc.setFontSize(18);
    doc.text('Active Loans Report', 14, 22);
  
    // Add generation date
    doc.setFontSize(12);
    doc.text(`Generated on: ${formatDate(new Date().toLocaleString())}`, 14, 30);
  
    // Define initial position
    let yOffset = 40;
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
  
    // Define card dimensions and padding
    const cardWidth = pageWidth - 28;
    const cardHeight = (pageHeight - 60) / 2; // Two cards per page
    const cardPadding = 10; // Padding at the bottom of each card
    const padding = 10; // Padding inside the card
  
    loans.forEach((loan, index) => {
        if (yOffset + cardHeight > pageHeight) { // Check if the card fits on the current page
            doc.addPage();
            yOffset = 20;
        }
  
        // Draw card container
        doc.setDrawColor(0, 0, 0);
        doc.setLineWidth(0.5);
        doc.roundedRect(14, yOffset, cardWidth, cardHeight, 5, 5);
  
        // Add customer details with padding
        doc.setFontSize(14);
        doc.text(`Customer: ${loan.customerName}`, 20, yOffset + padding + 0);
        doc.text(`Loan ID: ${loan.loanId}`, 20, yOffset + padding + 10);
  
        // Add other loan details with keys in bold
        doc.setFontSize(10);
        doc.setFont(undefined, 'bold'); // Set font to bold for keys
        doc.text('Username: ', 20, yOffset + padding + 20);
        doc.setFont(undefined, 'normal'); // Set font back to normal for values
        doc.text(loan.customerId, 60, yOffset + padding + 20);

        doc.setFont(undefined, 'bold');
        doc.text('Loan Amount: ', 20, yOffset + padding + 30);
        doc.setFont(undefined, 'normal');
        doc.text(formatCurrency(loan.loanAmount), 60, yOffset + padding + 30);
        // Combine Loan Amount, Loan Type, and Duration on one line
        doc.setFont(undefined, 'bold');
        doc.text('Loan Type: ', 20, yOffset + padding + 40);
        doc.setFont(undefined, 'normal');
        doc.text(loan.loanTypeName, 60, yOffset + padding + 40);
  
        doc.setFont(undefined, 'bold');
        doc.text(' |  Duration: ', 80, yOffset + padding + 40);
        doc.setFont(undefined, 'normal');
        doc.text(`${loan.numWeeks} weeks`, 101, yOffset + padding + 40);

        doc.setFont(undefined, 'bold');
        doc.text('  |  Interest Rate: ', 120, yOffset + padding + 40);
        doc.setFont(undefined, 'normal');
        doc.text(`${loan.interestRate}%`, 149, yOffset + padding + 40);
        
  
        doc.setFont(undefined, 'bold');
        doc.text('Return Amount: ', 20, yOffset + padding + 50);
        doc.setFont(undefined, 'normal');
        doc.text(formatCurrency(loan.returnAmount), 60, yOffset + padding + 50);
  
        doc.setFont(undefined, 'bold');
        doc.text('Amount Paid: ', 20, yOffset + padding + 60);
        doc.setFont(undefined, 'normal');
        doc.text(formatCurrency(loan.amountPaid), 60, yOffset + padding + 60);
  
        // Balance and Collateral
        doc.setFont(undefined, 'bold');
        doc.text('Balance: ', 20, yOffset + padding + 70);
        doc.setFont(undefined, 'normal');
        doc.text(formatCurrency(loan.balance), 60, yOffset + padding + 70);
  
        doc.setFont(undefined, 'bold');
        doc.text('Collateral: ', 20, yOffset + padding + 80);
        doc.setFont(undefined, 'normal');
        doc.text(loan.collateral, 60, yOffset + padding + 80);
  
        // Add Start and End Dates
        doc.setFont(undefined, 'bold');
        doc.text('Start Date: ', 20, yOffset + padding + 90);
        doc.setFont(undefined, 'normal');
        doc.text(formatDate(loan.startDate), 60, yOffset + padding + 90);
  
        doc.setFont(undefined, 'bold');
        doc.text('End Date: ', 20, yOffset + padding + 100);
        doc.setFont(undefined, 'normal');
        doc.text(formatDate(loan.endDate), 60, yOffset + padding + 100);
  
        doc.setFont(undefined, 'bold');
        doc.text('Issued By: ', 20, yOffset + padding + 107);
        doc.setFont(undefined, 'normal');
        doc.text(loan.handlerName, 60, yOffset + padding + 107);
  
        // Adjust yOffset for the next card
        yOffset += cardHeight + cardPadding;
    });
  
    // Save the PDF
    doc.save('Active_Loans_Report.pdf');
};


  

  render() {
    const { searchTerm, loans, showAgreementDoc, loanDetails } = this.state;
    const filteredLoans = loans.filter((loan) => {
      const customerName = loan.customerName || '';
      const customerId = loan.customerId || '';
      const loanId = loan.loanId.toString();
      return customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customerId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        loanId.includes(searchTerm);
    });

    if(showAgreementDoc){
      return <AgreementInfo loanDetails={loanDetails} onClose={this.toggleAgreementDoc}/>
    }
  
    return (
      <div className="container mt-4">
        <h2 className="text-center mb-4 --bg-themed p-2"> {loans.length} Active Loan(s)</h2>
        <div className="d-flex justify-content-end mb-3">
          <button className="btn btn-primary" onClick={this.generatePDF}>
            <i className="bi bi-file-earmark-pdf me-1"></i> Download PDF
          </button>
        </div>
  
        <div className="mb-4">
          <input
            type="text"
            className="form-control"
            placeholder="Search by customer name, username, or loan ID..."
            value={searchTerm}
            onChange={this.handleSearch}
          />
        </div>
  
        <div className="row">
          {filteredLoans.length === 0 ? (
            <div className="col-12 text-center --bg-themed p-2">
              <p>No active loans available.</p>
            </div>
          ) : (
            filteredLoans.map((loan) => (
              <div key={loan.loanId} className="col-md-12 mb-4 p-0">
                <div className="card --bg-themed">
                  <div className="card-body">
                    <div className='container p-0 d-flex justify-content-between align-items-center  bb-thin mb-2'>
                      <div className="card-title text-primary h5">{loan.customerName}</div>
                      <span className='btn btn-primary mb-2'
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
                      ><i className='bi bi-file-earmark-text'></i></span>
                    </div>
                    <p className="card-text mb-2"><strong>Username: </strong> {loan.customerId}</p>
                    <p className="card-text mb-2"><strong>Loan Amount: </strong> {formatCurrency(loan.loanAmount)}</p>
                    <p className="card-text mb-2"><strong>Loan Type: </strong> {loan.loanTypeName}</p>
                    <p className="card-text mb-2"><strong>Duration: </strong> {loan.numWeeks} weeks</p>
                    <p className="card-text mb-2"><strong>Interest Rate: </strong> {loan.interestRate}%</p>
                    <p className="card-text mb-2"><strong>Return Amount: </strong> {formatCurrency(loan.returnAmount)}</p>
                    <p className="card-text mb-2"><strong>Amount Paid: </strong> {formatCurrency(loan.amountPaid)}</p>
                    <p className="card-text mb-2"><strong>Balance: </strong> {formatCurrency(loan.balance)}</p>
                    <p className="card-text mb-4"><strong>Collateral: </strong> {loan.collateral}</p>
                    <p className="card-text mb-2"><strong>Start Date: </strong> {formatDate(loan.startDate)}</p>
                    <p className="card-text mb-2"><strong>End Date: </strong> {formatDate(loan.endDate)}</p>
                    <p className="card-text mb-2"><strong>Time Remaining: </strong> 
                      <span className={`${loan.timeRemaining.days > 4 ? 'text-success' : 'text-danger'}`}>
                        {loan.timeRemaining.days} {loan.timeRemaining.days > 1 ? 'Days' : 'Day'} : {loan.timeRemaining.hours} {loan.timeRemaining.hours > 1 ? 'Hrs' : 'Hr'} : {loan.timeRemaining.minutes} {loan.timeRemaining.minutes > 1 ? 'Mins' : 'Min'}
                      </span>
                    </p>
                    <p className="card-text mb-2"><strong>Status: </strong> <span className={`badge ${loan.status.toLowerCase() === 'pending' || loan.status.toLowerCase() === 'active' ? 'text-bg-success' : 'text-bg-danger'}`}>{loan.status}</span></p>
                    <p className="card-text mb-2"><strong>Issued By: </strong> {loan.handlerName}</p>
                    <p className="card-text mb-2"><strong>Loan_ID: </strong> {loan.loanId}</p>
                    <div className="d-flex flex-column flex-md-row justify-content-end">
                      <button className="btn btn-success mb-2 mb-md-0 me-md-2" onClick={() => this.props.triggerRepaymentForm(loan.loanId)}>
                        <i className="bi bi-cash-stack me-1"></i> Repayment
                      </button>
                      <button className="btn btn-success mb-2 mb-md-0 me-md-2" onClick={() => this.props.triggerReminderForm(loan.customerName, loan.customerId)}>
                        <i className="bi bi-envelope me-1"></i> Remind
                      </button>
                      <button className="btn btn-primary mb-2 mb-md-0 me-md-2" onClick={() => this.handleRenew(loan.loanId)}>
                        <i className="bi bi-arrow-repeat me-1"></i> Renew
                      </button>
                      <button className="btn btn-danger mb-2 mb-md-0 me-md-2" onClick={() => this.handleDeleteLoan(loan.loanId)}>
                        <i className="bi bi-trash me-1"></i> Delete
                      </button>
                      <button className="btn btn-warning mb-2 mb-md-0" onClick={() => this.props.triggerLoansForm(loan.loanId, loan.customerId, loan.collateral, loan.customerName, loan.loanAmount, loan.numWeeks)}>
                        <i className="bi bi-pencil me-1"></i> Edit
                      </button>
                    </div>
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
