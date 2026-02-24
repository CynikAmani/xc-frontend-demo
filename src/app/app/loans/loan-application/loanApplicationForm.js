'use client';
import React, { useState, useEffect } from 'react';
import DropdownMenu from '../../../../util/dropdown';
import InputField from '../../../../util/inputField';
import axios from 'axios';
import { handleRedirect } from '../../../../util/redirect';
import Swal from 'sweetalert2';
import { isPayloadAllSet } from '../../../../util/checkPayload';
import { formatCurrency } from '../../../../util/formatedCurrency';
import sendEmail from '../../../../util/emailService/email';
import AgreementInfo from './agreementInfo';
import AgreementRefs from './agreementRefs';
import FeedbackForm from '../../dashboard/util/customerFeedbacks/customerFeedbackForm';
import DollarWaveLoader from '../../../../util/loaders/loader';

const LoanApplicationForm = (props) => {
  const {
    editMode = false,
    discount = null,
    offerId = null,
    onClose = () => {},
    refreshCallback = () => {},
    payload = {}
  } = props;

  const [loanApplicationId, setLoanApplicationId] = useState('');
  const [loanAmount, setLoanAmount] = useState('');
  const [collateral, setCollateral] = useState('');
  const [location, setLocation] = useState('');
  const [numWeeks, setNumWeeks] = useState({
    value: '',
    options: []
  });
  const [returnAmount, setReturnAmount] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [showAgreementPanel, setShowAgreementPanel] = useState(false);
  const [onEditNumWeeks, setOnEditNumWeeks] = useState(null);
  const [showFeedbackPopUp, setShowFeedbackPopUp] = useState(false);
  const [hasAgreementRefs, setHasAgreementRefs] = useState(false);

  useEffect(() => {
    const initializeForm = async () => {
      setLoading(true);
      await checkAgreementRefs();
      await fetchNumWeeks();

      if (editMode && payload) {
        const { loanId, amountPaid, collateral, location, duration } = payload;
        setLoanApplicationId(loanId || '');
        setLoanAmount(amountPaid || '');
        setCollateral(collateral || '');
        setLocation(location || '');
        determineNumWeeks(duration);
      }

      setLoading(false);
    };

    initializeForm();
  }, [editMode, payload]);

  const determineNumWeeks = (loanDuration) => {
    const duration = numWeeks.options.find(opt => opt.id.toString() === loanDuration.toString());
    if (duration) {
      setOnEditNumWeeks(duration.label);
      setNumWeeks(prev => ({ ...prev, value: duration.id }));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    switch (name) {
      case 'loanAmount':
        setLoanAmount(value);
        calculateReturnAmount(value, numWeeks.value);
        break;
      case 'collateral':
        setCollateral(value);
        break;
      case 'location':
        setLocation(value);
        break;
      default:
        break;
    }
  };

  const handleSelectChange = (value, name) => {
    if (name === 'numWeeks') {
      setNumWeeks(prev => ({ ...prev, value }));
      setOnEditNumWeeks(null);
      calculateReturnAmount(loanAmount, value);
    }
  };



  const checkAgreementRefs = async () => {
  try {
    await axios.post('/api/getAgreementRefs');  
    setHasAgreementRefs(true);
  } catch (error) {
    if (error.response?.status === 404) {
      setHasAgreementRefs(false);
    } else {
      console.error('Agreement check failed:', error);
    }
  } finally {
    setIsLoading(false);
  }
};

  const fetchNumWeeks = async () => {
    try {
      const response = await axios.get('/api/getNumWeeks');
      setNumWeeks(prev => ({ ...prev, options: response.data }));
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

  const resetLoanApplicationId = () => {
    setLoanApplicationId('');
  };

  const closeFeedbackPopUp = () => {
    setShowFeedbackPopUp(false);
  };

  const toggleAgreementInfo = () => {
    setShowAgreementPanel(prev => {

      const newValue = !prev;
      if (!newValue) {
        const randomNumber = Math.floor(Math.random() * 3) + 1; // Generates a number between 1 and 3
        if (randomNumber === 2) {
          setShowFeedbackPopUp(true);
        }
      }
      return newValue;
    });
  };

  const calculateReturnAmount = (amount, weeksValue) => {
    if (!amount || !weeksValue) return;

    const selectedOption = numWeeks.options.find(option => `${option.id}` === `${weeksValue}`);
    if (!selectedOption) return;

    const interestRate = parseInt(selectedOption.label.split('- ')[1].replace('%', ''));
    const calculatedReturn = amount * (1 + (interestRate / 100));
    setReturnAmount(formatCurrency(calculatedReturn));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    if (parseFloat(loanAmount) < 50000) {
      Swal.fire('Policy Violation Error', 'Loan amount must be at least MWK 50,000.00', 'error');
      setIsLoading(false);
      return;
    }

    const payloadData = {
      loanAmount,
      collateral,
      location,
      numWeeks: numWeeks.value,
    };

    if (!isPayloadAllSet(payloadData)) {
      Swal.fire('Error!', 'All fields are required.', 'error');
      setIsLoading(false);
      return;
    }

    if (discount) {
      payloadData.offerId = offerId;
      payloadData.discount = discount;
    }

    payloadData.loanApplicationId = loanApplicationId;

    try {
      const response = await axios.post('/api/saveLoanApplication', payloadData);
      setLoanApplicationId(response.data.loanApplicationId);

      const feedbackMsg = editMode
        ? 'Loan application details updated successfully!'
        : 'Loan application successful! You will be notified when your application is processed.';
      
      Swal.fire('Success!', feedbackMsg, 'success');
      setLoanAmount('');
      setCollateral('');
      setLocation('');
      setIsLoading(false);

      if (discount) {
        onClose();
      }

      // Prepare email data
      const customerEmailData = {
        to_name: response.data.customer.fullname,
        subject: `${editMode ? 'Loan Update' : 'New Loan Application'} Alert`,
        to_email: response.data.customer.email,
        from_name: `Xander Creditors`,
        reply_to: 'support@xandercreditors.com',
        message: `
          Your Loan has been ${editMode ? 'Updated' : 'Submitted'} successfully! Loan details:

          Loan Amount: ${formatCurrency(payloadData.loanAmount)}
          Collateral: ${payloadData.collateral}
          Duration: ${numWeeks.value === 1 ? '1 Week' : `${numWeeks.value} Weeks`}
          Location: ${payloadData.location}

          Thank you for choosing Xander Creditors😊
        `
      };

      if (editMode) {
        refreshCallback();
        onClose();
      } else {
        const adminEmailData = {
          to_name: 'Admin',
          subject: 'New Loan Application Alert',
          to_email: response.data.admins[0],
          from_name: `Xander Creditors`,
          reply_to: response.data.customer.email,
          message: `
            A new loan application has been submitted by (${response.data.customer.fullname}):

            Loan Amount: ${formatCurrency(payloadData.loanAmount)}
            Collateral: ${payloadData.collateral}
            Duration: ${numWeeks.value === 1 ? '1 Week' : `${numWeeks.value} Weeks`}
            Applicant Location: ${payloadData.location}
          `
        };
        sendEmail(adminEmailData).catch(console.error);
      }

      sendEmail(customerEmailData).catch(console.error);
      toggleAgreementInfo();

    } catch (error) {
      if (error.response) {
        const statusCode = error.response.status;
        if (statusCode === 401 || statusCode === 403) {
          handleRedirect('/auth/login');
        } else if (statusCode === 423) {
          Swal.fire('Blocked Account', 
            'Your account is blocked. As a result you cannot apply for a loan. To resolve this, pay back all your overdue loans or consider contacting Xander Creditors staff for further help.',
            'error'
          );
        }
      } else {
        console.error('Network Error:', error.message);
        Swal.fire('Error!', 'Network error occurred. Please try again.', 'error');
      }
      setIsLoading(false);
    }
  };

  if (loading) {
    return <DollarWaveLoader />;
  }

  if (!hasAgreementRefs) {
  return (
    <AgreementRefs
      onReload={() => {
        setIsLoading(true);
        checkAgreementRefs(); 
      }}
     />
    );
  }

  if (showAgreementPanel) {
    return (
      <AgreementInfo 
        onReset={resetLoanApplicationId} 
        loanApplicationId={loanApplicationId} 
        toggleAgreementInfo={toggleAgreementInfo} 
      />
    );
  }

  if (showFeedbackPopUp) {
    return <FeedbackForm onClose={closeFeedbackPopUp} />;
  }

  const isValidAmount = parseFloat(loanAmount) >= 50000;

  return (
    <div className='max-w-3xl mx-auto p-4 sm:!p-8 dark:!bg-gray-800 !bg-white !rounded-xl shadow-lg'>
      {/* Header */}
      <div className='!text-center !mb-6'>
        {editMode ? (
          <h2 className='!text-2xl !font-semibold dark:!text-white !text-gray-900 !mb-2'>
            <i className="bi bi-pencil-square !mr-2 !text-amber-600 dark:!text-amber-500"></i>
            Edit Loan Application
          </h2>
        ) : (
          <h2 className='!text-2xl !font-semibold dark:!text-white !text-gray-900 !mb-2'>
            <i className="bi bi-file-earmark-plus !mr-2 !text-amber-600 dark:!text-amber-500"></i>
            New Loan Application
          </h2>
        )}
        {discount && (
          <div className='inline-block !bg-gradient-to-r !from-amber-500 !to-amber-600 !text-white !px-4 !py-1.5 !rounded-full !text-sm !font-medium !shadow-lg !shadow-amber-500/20'>
            <i className="bi bi-lightning !mr-1"></i>
            {discount}% Discount will be Applied
          </div>
        )}
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className='dark:!bg-gray-900/50 !bg-gray-50 !p-4 sm:!p-6 !rounded-lg !border dark:!border-gray-700 !border-gray-200'>
        <div className='!space-y-6'>
          {/* Loan Duration */}
          <div>
            <label className='!block !font-medium dark:!text-gray-300 !text-gray-700 !mb-2 !text-sm'>
              <i className="bi bi-calendar-week !mr-2 !text-amber-600 dark:!text-amber-500"></i>
              Loan Duration
            </label>
            {onEditNumWeeks && (
              <div className='!mb-3 !bg-green-50 dark:!bg-green-900/20 !text-green-700 dark:!text-green-400 !px-4 !py-2 !rounded-lg !text-sm'>
                <i className='bi bi-check-circle-fill !mr-2'></i>
                {onEditNumWeeks}
              </div>
            )}
            <DropdownMenu
              options={numWeeks.options}
              onSelect={(value) => handleSelectChange(value, 'numWeeks')}
              className='!w-full'
            />
          </div>

          {/* Loan Amount */}
          <div>
            {loanAmount && (
              <div className={`!mb-3 !text-sm !px-3 !py-2 !rounded-lg ${isValidAmount ? '!bg-green-50 dark:!bg-green-900/20 !text-green-700 dark:!text-green-400' : '!bg-red-50 dark:!bg-red-900/20 !text-red-700 dark:!text-red-400'}`}>
                <i className={`bi ${isValidAmount ? 'bi-check-circle' : 'bi-exclamation-triangle'} !mr-2`}></i>
                {isValidAmount ? 'Valid amount' : 'Minimum MWK 50,000'}
              </div>
            )}
            {returnAmount && loanAmount && (
              <div className='!mb-4 !bg-amber-50 dark:!bg-amber-300/20 !p-3 !rounded-lg'>
                <span className='dark:!text-gray-300 !text-gray-700'>Total Repayment: </span>
                <span className='!font-bold !text-amber-700 dark:!text-gray-300 !ml-1'>{returnAmount}</span>
              </div>
            )}
            <label className='!block !font-medium dark:!text-gray-300 !text-gray-700 !mb-2 !text-sm'>
              <i className="bi bi-cash-stack !mr-2 !text-amber-600 dark:!text-amber-500"></i>
              Loan Amount
            </label>
            <InputField
              name='loanAmount'
              type="number"
              val={loanAmount}
              changeCallback={handleInputChange}
              placeholder='Enter amount (MWK)'
              className='!w-full !px-4 !py-3 dark:!bg-gray-800 !bg-white !border dark:!border-gray-700 !border-gray-300 !rounded-lg focus:!ring-2 focus:!ring-amber-500 focus:!border-transparent !transition-colors dark:!text-white !text-gray-900'
            />
          </div>

          {/* Collateral */}
          <div>
            <label className='!block !font-medium dark:!text-gray-300 !text-gray-700 !mb-2 !text-sm'>
              <i className="bi bi-shield-lock !mr-2 !text-amber-600 dark:!text-amber-500"></i>
              Collateral
            </label>
            <InputField
              name='collateral'
              val={collateral}
              changeCallback={handleInputChange}
              placeholder='Item being used as collateral'
              className='!w-full !px-4 !py-3 dark:!bg-gray-800 !bg-white !border dark:!border-gray-700 !border-gray-300 !rounded-lg focus:!ring-2 focus:!ring-amber-500 focus:!border-transparent !transition-colors dark:!text-white !text-gray-900'
            />
          </div>

          {/* Location */}
          <div>
            <label className='!block !font-medium dark:!text-gray-300 !text-gray-700 !mb-2 !text-sm'>
              <i className="bi bi-geo-alt-fill !mr-2 !text-amber-600 dark:!text-amber-500"></i>
              Location
            </label>
            <InputField
              name='location'
              val={location}
              changeCallback={handleInputChange}
              placeholder='Your current location'
              className='!w-full !px-4 !py-3 dark:!bg-gray-800 !bg-white !border dark:!border-gray-700 !border-gray-300 !rounded-lg focus:!ring-2 focus:!ring-amber-500 focus:!border-transparent !transition-colors dark:!text-white !text-gray-900'
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className='!flex !flex-col sm:!flex-row !gap-3 !mt-8'>
          <button 
            type='submit' 
            className='!flex-1 !bg-gradient-to-r !from-amber-600 !to-amber-700 hover:!from-amber-700 hover:!to-amber-800 !text-white !font-medium !py-3 !px-6 !rounded-lg !transition-all !duration-300 !shadow-lg hover:!shadow-xl !shadow-amber-600/20 hover:!shadow-amber-600/30 disabled:!from-gray-400 disabled:!to-gray-500 disabled:!shadow-none disabled:!cursor-not-allowed !flex !items-center !justify-center'
            disabled={isLoading || !numWeeks.value || !collateral || !loanAmount || !location}
          >
            {isLoading ? (
              <>
                <span className="spinner-border spinner-border-sm !mr-2" role="status"></span>
                Processing...
              </>
            ) : (
              <>
                <i className="bi bi-send-check !mr-2"></i>
                {editMode ? 'Save Changes' : 'Submit Application'}
              </>
            )}
          </button>

          <button
            type='button'
            className='!flex-1 dark:!bg-gray-800 !bg-white dark:!text-amber-400 !text-amber-600 dark:!border-amber-500/50 !border-amber-600 !border !font-medium !py-3 !px-6 !rounded-lg !transition-all !duration-300 hover:dark:!bg-gray-700 hover:!bg-amber-50 disabled:!opacity-70 disabled:!cursor-not-allowed !flex !items-center !justify-center'
            onClick={onClose}
            disabled={isLoading}
          >
            <i className={`bi ${discount ? 'bi-x-lg' : 'bi-clipboard-check'} !mr-2`}></i>
            {discount ? 'Cancel' : 'View Applications'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default LoanApplicationForm;