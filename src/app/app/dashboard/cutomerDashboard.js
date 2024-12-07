import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { formatCurrency } from '@/util/formatedCurrency';
import { handleRedirect } from '@/util/redirect';
import { formatDate } from '@/util/formatDate';
import Link from 'next/link';
import './style.css';
import Image from 'next/image';
import { BeatLoader } from 'react-spinners';
import checkImageAvailability from '@/util/checkImageAvailability';


class CustomerDashboard extends Component {
  constructor(props) {
    super(props);
    this.state = {
      totalBalance: 0,
      numActiveLoans: 0,
      closestEndDate: 'N/A',
      latestPaymentDate: 'N/A',
      numApplications: 0,
      numCompletedLoans: 0,
      interestRates: [],
      systemAttributes: {},
      totalUsers: 0,
      numNewNotifications: 0,
      user: {
        fullname: '',
        phone: '',
        email: '',
        isBlocked: false,
        dp: '/icons/default-avatar.png'
      },
      currentText: 'systemName',
      displayText: ' ',
      loading: true,
      about: {}
    };
    this.typingTimeouts = [];
  }

  componentDidMount() {
    this.fetchLoanStats();
    this.fetchInterestRates();
    this.fetchUserDetails();
    this.fetchSystemAttributes();
    this.startTextAnimation();
    this.getAboutInfo();
    this.getNumNewNotifications();
  }


  getAboutInfo = async () => {
    try {
      const response = await axios.get('/api/getAboutInfo');
      const { mission, vision, phoneNumber, email, whatsappNumber, coreValues } = response.data;
      this.setState({
        about: {
          mission,
          vision,
          phoneNumber,
          email,
          whatsappNumber,
          coreValues: coreValues ? coreValues.split(', ') : [],
        }
      });
    } catch (error) {
      console.error('Error fetching about info:', error);
    }
  };

  getNumNewNotifications = async () => {
    try {
      const response = await axios.get('/api/getNumNewNotifications');
      this.setState({numNewNotifications: response.data.numNewNotifications});

    } catch (error) {
      console.log(error);
      
    }
  }
  

  componentWillUnmount() {
    clearInterval(this.textSwitchInterval);
    this.clearTypingTimeouts(); // Ensure all timeouts are cleared on unmount
  }

  async fetchSystemAttributes() {
    try {
      const response = await axios.get('/api/getSystemAttributes');
      const { systemName, slogan, totalUsers } = response.data;
      this.setState({
        systemAttributes: { systemName, slogan },
        totalUsers,
      }, () => {
        this.typeText(this.state.systemAttributes[this.state.currentText] || '');
      });
    } catch (error) {
      if (error.response && error.response.status === 401) {
        handleRedirect('/auth/login');
        return;
      }
      console.error("Error fetching system attributes:", error);
    }
  }
  

  fetchLoanStats = async () => {
    try {
      const response = await axios.get('/api/getCustomerLoansStats');
      const { totalBalance, numActiveLoans, closestEndDate, latestPaymentDate, numApplications, numCompletedLoans } = response.data;
      this.setState({
        totalBalance,
        closestEndDate: closestEndDate || 'N/A',
        latestPaymentDate: latestPaymentDate || 'N/A',
        numApplications,
        numCompletedLoans,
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

  fetchInterestRates = async () => {
    try {
      const response = await axios.get('/api/getNumWeeks');
      this.setState({ interestRates: response.data });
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

  fetchUserDetails = async () => {
    try {
      const response = await axios.get('/api/getUserDetails');
      this.setState({ user: {...response.data}}, () => {
        const dpURL =  `https://xandercreditors-backend.onrender.com/var/data/uploads/${this.state.user.dp}`;
  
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

  clearTypingTimeouts = () => {
    this.typingTimeouts.forEach(timeout => clearTimeout(timeout));
    this.typingTimeouts = [];
  };

  startTextAnimation = () => {
    this.textSwitchInterval = setInterval(() => {
      this.clearTypingTimeouts();
      const nextText = this.state.currentText === 'systemName' ? 'slogan' : 'systemName';
      this.setState({ currentText: nextText }, () => {
        this.typeText(this.state.systemAttributes[nextText] || ' ');
      });
    }, 5000); // Adjusted text switch interval if needed
  };

  typeText = (text) => {
    const typingSpeed = 30; 
    let typedText = '';
  
    this.setState({ displayText: '' });
  
    for (let i = 0; i < text.length; i++) {
      this.typingTimeouts.push(setTimeout(() => {
        typedText += text[i];
        this.setState({ displayText: typedText });
      }, i * typingSpeed));
    }
  };

  formatUserCount(totalUsers) {
    if (totalUsers < 1000) {
        // Round down to the nearest 50 and display as 'X+ users'
        const roundedCount = Math.floor(totalUsers / 50) * 50;
        return `${roundedCount}+`;
    } else {
        // Round down to the nearest 500 and display as 'X+ users'
        const roundedCount = Math.floor(totalUsers / 500) * 500;
        return `${roundedCount}+ users`;
    }
}

  

  render() {
    const {
      totalBalance,
      closestEndDate,
      latestPaymentDate,
      numApplications,
      numCompletedLoans,
      interestRates,
      numActiveLoans,
      user,
      totalUsers,
      currentText,
      displayText,
      loading,
      numNewNotifications,
      about
    } = this.state;
  
    // const dpURL = user.dp ? `https://xandercreditors-backend.onrender.com/var/data/uploads/${user.dp}` : '/icons/default-avatar.png';

    if(loading){
      return <div className="loading-spinner">
              <BeatLoader color="#123abc" loading={loading} size={50} />
             </div>
    }
  
    return (
      <div className='customer-dashboard container pb-0'>
  
        <div className='col-md-12 mb-1 mt-0'>
          <div className='dashboard-content'>
            <div className={`text-transition h-std d-flex ${currentText === 'systemName' ? 'show fade-in' : 'fade-out'}`}>
              <h1 className=''>{displayText}</h1>
            </div>
          </div>
        </div>
  
        <div className='row mt-1'>

           <div className="col-md-12 mb-4">
            <div className="card --bg-themed">
             <div className="card-body">
               <div className="row row-cols-2 row-cols-md-6 g-3">
               {/* Apply Now */}
               <div className="col text-center">
                 <Link className="btn btn-outline-primary w-100" href={'/app/loans/loan-application'}>
                   <i className="bi bi-pencil-square fs-3 d-block"></i>
                   <div>Apply Now</div>
                 </Link>
               </div>
       
               {/* Pay Back */}
               <div className="col text-center">
                 <Link className="btn btn-outline-success w-100" href={'/app/payments/payment-details'}>
                   <i className="bi bi-cash-coin fs-3 d-block"></i>
                   <div>Pay Back</div>
                 </Link>
               </div>
       
              
       
             {/* Notifications */}
               <div className="col text-center">
                 <Link className="btn btn-outline-secondary w-100" href={'/app/notifications'}>
                 <div className='d-flex justify-content-center align-items-center'>
                 <i className="bi bi-bell-fill fs-3 d-inline mr-0"></i>
                 <span className="--badge bg-danger">{numNewNotifications}</span>
                 </div>
    
               
                   <div>Notifications</div>
                 </Link>
               </div>


       
               {/* Profile */}
               <div className="col text-center">
                 <Link className="btn btn-outline-info w-100" href={'/app/my-profile'}>
                   <i className="bi bi-person-circle fs-3 d-block"></i>
                   <div>My Profile</div>
                 </Link>
               </div>
                {/* WhatsApp */}
                <div className="col text-center">
                 <a 
                   className="btn btn-outline-success w-100" 
                   href={`https://wa.me/${about.whatsappNumber}`} 
                   target="_blank" 
                   rel="noopener noreferrer"
                 >
                   <i className="bi bi-whatsapp fs-3 d-block"></i>
                   <div>WhatsApp</div>
                 </a>
               </div>
       
               {/* Send Email */}
               <div className="col text-center">
                 <a 
                   className="btn btn-outline-secondary w-100" 
                   href={`mailto:${about.email}`}
                 >
                   <i className="bi bi-envelope fs-3 d-block"></i>
                   <div>Send Email</div>
                 </a>
               </div>
              </div>
            </div>
           </div>
          </div>

          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card text-white bg-primary'>
              <div className='card-body'>
                <div className='d-flex align-items-center'>
                  <i className='bi bi-people fs-4 me-2'></i>
                  <div className='card-title h5 m-0'>Total Users</div>
                </div>
                <p className='card-text h6 m-0'>{this.formatUserCount(totalUsers)}</p>
              </div>
            </div>
          </div>
          
          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card text-white bg-primary'>
              <div className='card-body'>
                <div className='d-flex align-items-center'>
                  <i className='bi bi-wallet2 fs-4 me-2'></i>
                  <div className='card-title h5 m-0'>Total Balance ({numActiveLoans} {numActiveLoans === 1 ? 'Active Loan' : 'Active Loans'})</div>
                </div>
                <p className='card-text h6 m-0'>{formatCurrency(totalBalance)}</p>
                <div className="d-flex justify-content-end">
                  <Link className='btn btn-outline-light btn-sm'
                    href={'/app/loans/my-loans'}
                    >
                    <i className="bi bi-eye-fill mr-2"></i>
                     View Loans
                   </Link>
                </div>
              </div>
            </div>
          </div>
  
          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card text-bg-warning'>
              <div className='card-body'>
                <div className='d-flex align-items-center'>
                  <i className='bi bi-calendar-check fs-4 me-2'></i>
                  <div className='card-title h5 m-0'>Closest End Date</div>
                </div>
                <div className='card-text h6 m-0'>
                  <strong>{!closestEndDate.includes('N/A') ? formatDate(closestEndDate) : closestEndDate}</strong>
                </div>
              </div>
            </div>
          </div>
  
          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card text-white bg-success'>
              <div className='card-body'>
                <div className='d-flex align-items-center'>
                  <i className='bi bi-calendar fs-4 me-2'></i>
                  <div className='card-title h5 m-0'>Last Payment Date</div>
                </div>
                <p className='card-text h6 m-0'>
                  <strong>{!latestPaymentDate.includes('N/A') ? formatDate(latestPaymentDate) : latestPaymentDate}</strong>
                </p>
              </div>
            </div>
          </div>
  
          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card --bg-themed'>
              <div className='card-body'>
                <div className='d-flex align-items-center'>
                  <i className='bi bi-file-earmark-text fs-4 me-2'></i>
                  <div className='card-title h5 m-0'>Applied Loans</div>
                </div>
                <p className='card-text display-6 m-0'>{numApplications}</p>
                <div className="d-flex justify-content-end">
                  <Link className='btn btn-outline-primary btn-sm'
                    href={'/app/loans/loan-application'}
                    >
                    <i className="bi bi-pencil mr-2"></i>
                     Apply
                   </Link>
                </div>
              </div>
            </div>
          </div>
  
          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card --bg-themed'>
              <div className='card-body'>
                <div className='d-flex align-items-center'>
                  <i className='bi bi-file-earmark-check fs-4 me-2'></i>
                  <div className='card-title h5 m-0'>Completed Loans</div>
                </div>
                <p className='card-text display-6 m-0'>{numCompletedLoans}</p>
                <div className="d-flex justify-content-end">
                  <Link className='btn btn-outline-primary btn-sm'
                    href={'/app/loans/my-loans'}
                    >
                    <i className="bi bi-eye-fill mr-2"></i>
                     View 
                   </Link>
                </div>
              </div>
            </div>
          </div>
  
          <div className='col-md-6 col-lg-4 mb-4'>
            <div className='card text-bg-info'>
              <div className='card-body'>
                <div className='d-flex align-items-center'>
                  <i className='bi bi-percent fs-4 me-2'></i>
                  <div className='card-title h5 m-0'>Interest Rates</div>
                </div>
                <div className='card-text border border-light p-2'>
                  {
                    interestRates.length > 0
                      ? interestRates.map(rate => <div className='h6' key={rate.id}>{rate.label}</div>)
                      : <p>No interest rates available</p>
                  }
                </div>
              </div>
            </div>
          </div>
  
          <div className='col-md-12 mb-4'>
            <div className='card --bg-themed'>
              <div className='card-body'>
                <div className='d-flex align-items-center mb-3'>
                  <img 
                    src={user.dp} 
                    className={`--profile-img mr-3`}
                    alt={user.name} 
                  />
                  <h5 className='card-title mb-0 h5'>Profile Summary</h5>
                </div>
                <div className="d-flex justify-content-start mb-2">
                  <Link className='btn btn-outline-primary btn-sm'
                    href={'/app/my-profile'}
                    >
                    <i className="bi bi-gear-fill mr-2"></i>
                     Manage
                   </Link>
                </div>
                <div className='card-text'>
                  <strong> <i className='bi bi-person-fill me-2'></i> Account Holder: </strong> {user.fullname}<br />
                  <strong>Contact Information: </strong>
                  <div className='d-flex align-items-center'>
                    <i className='bi bi-telephone-fill me-2'></i>{user.phone}
                  </div>
                  <div className='d-flex align-items-center'>
                    <i className='bi bi-envelope-fill me-2'></i>{user.email}
                  </div>
                  <strong>Account Status: </strong>
                  <div className={`badge ${user.isBlocked ? 'bg-danger' : 'bg-success'}`}>
                    <i className={`bi ${user.isBlocked ? 'bi-x-circle' : 'bi-check-circle'} me-1`}></i>
                    {user.isBlocked ? 'Blocked' : 'Active'}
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

export default CustomerDashboard;
