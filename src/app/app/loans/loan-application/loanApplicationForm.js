'use client';
import React, { Component } from 'react';
import DropdownMenu from '../../../../util/dropdown';
import InputField from '../../../../util/inputField';
import axios from 'axios';
import { handleRedirect } from '../../../../util/redirect';
import Swal from 'sweetalert2';
import { isPayloadAllSet } from '../../../../util/checkPayload';
import { formatCurrency } from '../../../../util/formatedCurrency';
import sendEmail from '../../../../util/emailService/email';
import AgreementInfo from './agreementInfo';
import FeedbackForm from '../../dashboard/util/customerFeedbacks/customerFeedbackForm';
import './loanFormStyles.css';


class LoanApplicationForm extends Component {
  constructor(props) {
    super(props);
    this.state = {
      loanApplicationId: '',
      loanAmount: '',
      collateral: '',
      location: '', 
      numWeeks: {
        value: '',
        options: []
      },
      returnAmount: '',
      isLoading: false,
      loading: true,
      showAgreementPanel: false,
      onEditNumWeeks: null,
      showFeedbackPopUp: false
    };
  }

  componentDidMount = async () => {
    this.setState({ loading: true });
    await this.fetchNumWeeks();
  
    if (this.props.editMode) {
      const { loanId, amountPaid, collateral, location, duration } = this.props.payload;
      this.setState(
        { loanApplicationId: loanId, loanAmount: amountPaid, collateral, location },
        () => this.determineNumWeeks(duration) // Ensure options are available before calling this
      );
    }
  
    this.setState({ loading: false });
  };
  

  determineNumWeeks = (loanDuration) => {
    const duration = this.state.numWeeks.options.find(opt => opt.id.toString() === loanDuration.toString());

    this.setState({onEditNumWeeks: duration.label, numWeeks: {...this.state.numWeeks, value: duration.id}});
    
  };
  

  handleInputChange = (e) => {
    const { name, value } = e.target;
    this.setState({ [name]: value }, () => {
      if (name === 'loanAmount') {
        this.calculateReturnAmount();
      }
    });
  };

  handleSelectChange = (value, name) => {
    this.setState(
      { [name]: { ...this.state[name], value }, onEditNumWeeks: null  }, 
      () => {
        if (name === 'numWeeks') {
          this.calculateReturnAmount(); 
        }
      }
    );
  };
  

  fetchNumWeeks = async () => {
    try {
      const response = await axios.get('/api/getNumWeeks');
      this.setState({ numWeeks: { ...this.state.numWeeks, options: response.data } });
    }  catch (error) {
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


  resetLoanApplicationId = () => {
    this.setState({loanApplicationId: ''});
  }

  closeFeedbackPopUp = () => {
    this.setState({showFeedbackPopUp: false});
  }

  toggleAgreementInfo = () => {
    this.setState({showAgreementPanel: !this.state.showAgreementPanel},
      () => {
        if (!this.state.showAgreementPanel) {
          const randomNumber = Math.floor(Math.random() * 7);
          if (randomNumber === 3) {
            this.setState({showFeedbackPopUp: true});
          }
        }
      }
    );
  }
  

  calculateReturnAmount = () => {
    const { numWeeks, loanAmount } = this.state;
    if (!loanAmount || !numWeeks.value) return;

    const selectedOption = numWeeks.options.find(option => `${option.id}` === `${numWeeks.value}`);
    if (!selectedOption) return; 

    const interestRate = parseInt(selectedOption.label.split('- ')[1].replace('%', ''));
    const returnAmount = loanAmount * (1 + (interestRate / 100));
    this.setState({ returnAmount: formatCurrency(returnAmount) });
  };

  handleSubmit = async (e) => {
    e.preventDefault();
    this.setState({ isLoading: true }); // Start loading

    const { loanApplicationId, loanAmount, collateral, location, numWeeks } = this.state;

    if (parseFloat(loanAmount) < 20000) {
        Swal.fire('Policy Violation Error', 'Loan amount must be at least MWK 20,000.00', 'error');
        this.setState({ isLoading: false });
        return;
    }

    if (parseFloat(loanAmount) > 1000000) {
      Swal.fire('Policy Violation Error', 'Loan amount must be at most MWK 1,000,000.00, only eligible customers can borrow more', 'error');
      this.setState({ isLoading: false });
      return;
  }

  const {offerId, discount} = this.props;

    const payload = {
        loanAmount,
        collateral,
        location,
        numWeeks: numWeeks.value,
    };

    if (!isPayloadAllSet(payload)) {
        Swal.fire('Error!', 'All fields are required.', 'error');
        this.setState({ isLoading: false });
        return;
    }

    if(this.props.discount){
      payload.offerId = offerId;
      payload.discount = discount;
    }

    payload.loanApplicationId = loanApplicationId;

    try {
        const response = await axios.post('/api/saveLoanApplication', payload);

        this.setState({loanApplicationId: response.data.loanApplicationId});
        
        const feedbackMsg = this.props.editMode
            ? 'Loan application details updated successfully!'
            : 'Loan application successful! You will be notified when your application is processed.';
        Swal.fire('Success!', feedbackMsg, 'success');
        this.setState({ loanAmount: '', collateral: '', location: '' });

        // Immediately reset loading state
        this.setState({ isLoading: false });

        if(this.props.discount){
          this.props.onClose();
        }

        // Prepare data for customer email
        const customerEmailData = {
            to_name: response.data.customer.fullname,
            subject: `${this.props.editMode ? 'Loan Update' : 'New Loan Application'} Alert`,
            to_email: response.data.customer.email,
            from_name: `Xander Creditors`,
            reply_to: 'support@xandercreditors.com',
            message: `
                Your Loan has been ${this.props.editMode ? 'Updated' : 'Submitted'} successfully! Loan details:

                Loan Amount: ${formatCurrency(payload.loanAmount)}
                Collateral: ${payload.collateral}
                Duration: ${numWeeks.value === 1 ? '1 Week' : `${numWeeks.value} Weeks`}
                Location: ${payload.location}

                Thank you for choosing Xander Creditors😊
            `
        };


        if (this.props.editMode) {
            this.props.refreshCallback();
            this.props.onClose();
        }


        if (!this.props.editMode) {
            const adminEmailData = {
                to_name: 'Admin',
                subject: 'New Loan Application Alert',
                to_email: response.data.admins[0],
                from_name: `Xander Creditors`,
                reply_to: response.data.customer.email,
                message: `
                    A new loan application has been submitted by (${response.data.customer.fullname}):

                    Loan Amount: ${formatCurrency(payload.loanAmount)}
                    Collateral: ${payload.collateral}
                    Duration: ${numWeeks.value === 1 ? '1 Week' : `${numWeeks.value} Weeks`}
                    Applicant Location: ${payload.location}
                `
            };

            // Send admin email asynchronously
            sendEmail(adminEmailData).catch(console.error);
        }

        // Send customer email asynchronously
        sendEmail(customerEmailData).catch(console.error);


        this.toggleAgreementInfo();

    } catch (error) {
        if (error.response) {
            const statusCode = error.response.status;
            if (statusCode === 401 || statusCode === 403) {
                handleRedirect('/auth/login');
            } else if (statusCode === 423) {
                Swal.fire('Blocked Account', 
                `
                Your account is blocked. As a result you cannot apply for a loan. To resolve this, pay back all your overdue loans or consider contacting Xander Creditors staff for further help.
                `, 'error');
            }
        } else {
            console.error('Network Error:', error.message);
            Swal.fire('Error!', 'Network error occurred. Please try again.', 'error');
        }
        this.setState({ isLoading: false });
    }
   };


   render() {
    const { numWeeks, loanAmount, collateral, location, returnAmount, isLoading, showAgreementPanel, onEditNumWeeks, showFeedbackPopUp } = this.state;
    const isValidAmount = parseFloat(loanAmount) >= 20000;
    const { loading } = this.state;

    if (loading) {
      return null;
    }

    if (showAgreementPanel) {
      return (
        <AgreementInfo 
          onReset={this.resetLoanApplicationId} 
          loanApplicationId={this.state.loanApplicationId} 
          toggleAgreementInfo={this.toggleAgreementInfo} 
        />
      );
    }  

    if (showFeedbackPopUp) {
      return (
        <FeedbackForm 
         onClose={this.closeFeedbackPopUp}
        />
      );
    } 

    return (
      <div className='loan-form-container mb-5 mt-2'>
        <div className='loan-form-header'>
          {this.props.editMode ? (
            <h2 className='loan-form-title'>
              <i className="bi bi-pencil-square me-2"></i>
              Edit Loan Application
            </h2>
          ) : (
            <h2 className='loan-form-title'>
              <i className="bi bi-file-earmark-plus me-2"></i>
              New Loan Application
            </h2>
          )}
          {this.props.discount && (
            <div className='loan-discount-badge'>
              <i className="bi bi-lightning me-1"></i>
              {this.props.discount}% Discount will be Applied
            </div>
          )}
        </div>

        <form onSubmit={this.handleSubmit} className='loan-form-body mb-5'>
          <div className='form-section '>
            <div className='form-group'>
              <label className='form-label'>
                <i className="bi bi-calendar-week me-2"></i>
                Loan Duration
              </label>
              {onEditNumWeeks && (
                <div className='current-duration-display'>
                  <i className='bi bi-check-circle-fill text-success me-2'></i>
                  {onEditNumWeeks}
                </div>
              )}
              <DropdownMenu
                options={numWeeks.options}
                onSelect={(value) => this.handleSelectChange(value, 'numWeeks')}
                className='loan-duration-dropdown'
              />
            </div>

            <div className='form-group'>
               {loanAmount && (
                <div className={`amount-validation ${isValidAmount ? 'valid' : 'invalid'}`}>
                  <i className={`bi ${isValidAmount ? 'bi-check-circle' : 'bi-exclamation-triangle'} me-2`}></i>
                  {isValidAmount ? 'Valid amount' : 'Minimum MWK 20,000'}
                </div>
              )}
              {returnAmount && loanAmount && (
                <div className='return-amount-display mb-3'>
                  <span>Total Repayment: </span>
                  <span className='return-amount-value'>{returnAmount}</span>
                </div>
              )}
              <label className='form-label'>
                <i className="bi bi-cash-stack me-2"></i>
                Loan Amount
              </label>
              <InputField
                name='loanAmount'
                type="number"
                val={loanAmount}
                changeCallback={this.handleInputChange}
                placeholder='Enter amount (MWK)'
                className='loan-amount-input'
              />
            </div>

            <div className='form-group'>
              <label className='form-label'>
                <i className="bi bi-shield-lock me-2"></i>
                Collateral
              </label>
              <InputField
                name='collateral'
                val={collateral}
                changeCallback={this.handleInputChange}
                placeholder='Item being used as collateral'
              />
            </div>

            <div className='form-group'>
              <label className='form-label'>
                <i className="bi bi-geo-alt-fill me-2"></i>
                Location
              </label>
              <InputField
                name='location'
                val={location}
                changeCallback={this.handleInputChange}
                placeholder='Your current location'
              />
            </div>
          </div>

          <div className='form-actions'>
            <button 
              type='submit' 
              className='btn-submit'
              disabled={isLoading || !numWeeks.value || !collateral || !loanAmount || !location}
            >
              {isLoading ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                  Processing...
                </>
              ) : (
                <>
                  <i className="bi bi-send-check me-2"></i>
                  {this.props.editMode ? 'Save Changes' : 'Submit Application'}
                </>
              )}
            </button>

            <button
              type='button'
              className='btn-secondary'
              onClick={this.props.onClose}
              disabled={isLoading} 
            >
              <i className={`bi ${this.props.discount ? 'bi-x-lg' : 'bi-clipboard-check'} me-2`}></i>
              {this.props.discount ? 'Cancel' : 'View Applications'}
            </button>
          </div>
        </form>
      </div>
    );
  }
}

export default LoanApplicationForm;