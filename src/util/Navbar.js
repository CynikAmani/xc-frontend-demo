'use client';

import { Component } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { RingLoader } from 'react-spinners';
import axios from 'axios';
import './navbar.css';
import { handleRedirect } from './redirect';
import Swal from 'sweetalert2';

class Links extends Component {
  constructor(props) {
    super(props);
    this.state = {
      userType: '',
      loading: true,
      isNavVisible: false
    };
  }

  componentDidMount() {
    this.setUserType();
    this.handleWindowResize();
    window.addEventListener('resize', this.handleWindowResize);
  }

  componentDidUpdate(prevProps) {
   
    if (prevProps.isNavVisible !== this.props.isNavVisible) {
      this.setState({ isNavVisible: this.props.isNavVisible });

    }
  }

  componentWillUnmount() {
    window.removeEventListener('resize', this.handleWindowResize);
  }

  setUserType = async () => {
    try {
      const response = await axios.get('/api/getUserType');
      this.setState({ userType: response.data.userType, loading: false });
    } catch (error) {
      console.error('Error fetching user type:', error);
      this.setState({ loading: false });
    }
  }

  handleWindowResize = () => {
    if (window.innerWidth <= 768 && this.state.isNavVisible) {
      this.setState({ isNavVisible: false });
    } else if (window.innerWidth > 768 && !this.state.isNavVisible) {
      this.setState({ isNavVisible: true });
    }
  }

  handleNavClick = () => {
    if (window.innerWidth <= 768) {  // Mobile screen width
      this.setState({ isNavVisible: false });
    }
  }

  logOut = async () => {
    try {
      await axios.post('/api/auth/logout');
      Swal.fire({
        title: 'Info!',
        text: 'You are being logged out',
        icon: 'info',
        timer: 1000,
        showConfirmButton: false
      });

      setTimeout(() => {
        handleRedirect('/auth/login');
      }, 500);
    } catch (error) {
      Swal.fire('Error!', 'There was a problem while logging you out, close the tab to force logout', 'error');
    }
  }

  render() {
    const { pathname } = this.props;
    const { loading, isNavVisible, userType } = this.state;

    if (loading) {
      return (
        <div className="loading-spinner ml-2 mt-2 d-flex justify-content-center">
          <RingLoader color="#123abc" loading={loading} size={50} />
        </div>
      );
    }

    return (
      <div className={`nav-wrapper`}>
        <div className={`nav-panel ${isNavVisible ? '' : 'd-none'} d-flex flex-column justify-content-between`}>
          <ul>
            <li className={`nav-option ${pathname === '/app/dashboard' ? 'active' : ''}`}>
              <div className='icon'><Image alt='icon' src='/icons/dashboard.png' width={500} height={300} /></div>
              <Link 
                className={`link ${pathname === '/app/dashboard' ? 'active' : ''}`} 
                href="/app/dashboard"
                onClick={this.handleNavClick}
              >
                Dashboard
              </Link>
            </li>
            <li className={`nav-option ${userType.includes('customer') ? 'd-none' : ''} ${pathname === '/app/loan-management' || pathname === '/app/loan-management/new-loan' || pathname === '/app/loan-management/active-loans' || pathname === '/app/loan-management/loan-applications' || pathname === '/app/loan-management/repaid-loans' ? 'active' : ''}`}>
              <div className='icon'><Image alt='icon' src='/icons/loans.png' width={500} height={300}/></div>
              <Link 
                className={`link ${pathname === '/app/loan-management' || pathname === '/app/loan-management/new-loan' || pathname === '/app/loan-management/active-loans' || pathname === '/app/loan-management/loan-applications' || pathname === '/app/loan-management/repaid-loans' ? 'active' : ''}`} 
                href="/app/loan-management/loan-applications"
                onClick={this.handleNavClick}
              >
                Manage Loans
              </Link>
            </li>
            <li className={`nav-option ${userType.includes('admin') ? 'd-none' : ''} ${pathname === '/app/loans' || pathname === '/app/loans/my-loans' || pathname === '/app/loans/loan-application' ? 'active' : ''}`}>
              <div className='icon'><Image alt='icon' src='/icons/customer-loans.png' width={500} height={300}/></div>
              <Link 
                className={`link ${pathname === '/app/loans' || pathname === '/app/loans/my-loans' || pathname === '/app/loans/loan-application' ? 'active' : ''}`} 
                href="/app/loans/my-loans"
                onClick={this.handleNavClick}
              >
                Loans
              </Link>
            </li>
            <li className={`nav-option ${userType.includes('admin') ? 'd-none' : ''} ${pathname === '/app/payments/payment-details' ? 'active' : ''}`}>
              <div className='icon'><Image alt='icon' src='/icons/payment-details.png' width={500} height={300}/></div>
              <Link 
                className={`link ${pathname === '/app/payments/payment-details' ? 'active' : ''}`} 
                href="/app/payments/payment-details"
                onClick={this.handleNavClick}
              >
                Payment Details
              </Link>
            </li>
            <li className={`nav-option ${userType.includes('customer') ? 'd-none' : ''} ${pathname === '/app/configurations' || pathname === '/app/configurations/payment-details' || pathname === '/app/configurations/message-management' || pathname === '/app/configurations/loans-and-interests' || pathname === '/app/configurations/adverts' || pathname === '/app/configurations/about' || pathname === '/app/configurations/terms-and-conditions' || pathname === '/app/configurations/system' ? 'active' : ''}`}>
              <div className='icon'><Image alt='icon' src='/icons/config.png' width={500} height={300}/></div>
              <Link 
                className={`link ${pathname === '/app/configurations' || pathname === '/app/configurations/payment-details' || pathname === '/app/configurations/message-management' || pathname === '/app/configurations/loans-and-interests' || pathname === '/app/configurations/adverts' || pathname === '/app/configurations/about' || pathname === '/app/configurations/terms-and-conditions' ||  pathname === '/app/configurations/system' ? 'active' : ''}`} 
                href="/app/configurations/loans-and-interests"
                onClick={this.handleNavClick}
              >
                Configurations
              </Link>
            </li>
            <li className={`nav-option ${userType.includes('customer') ? 'd-none' : ''} ${pathname === '/app/reports' ? 'active' : ''}`}>
              <div className='icon'><Image alt='icon' src='/icons/reports.png' width={500} height={300}/></div>
              <Link 
                className={`link ${pathname === '/app/reports' ? 'active' : ''}`} 
                href="/app/reports"
                onClick={this.handleNavClick}
              >
                Reports
              </Link>
            </li>
            <li className={`nav-option ${pathname === '/app/notifications' ? 'active' : ''}`}>
              <div className='icon'><Image alt='icon' src='/icons/notification.png' width={500} height={300}/></div>
              <Link 
                className={`link ${pathname === '/app/notifications' ? 'active' : ''}`} 
                href="/app/notifications"
                onClick={this.handleNavClick}
              >
                Notifications
              </Link>
            </li>
            <li className={`nav-option ${pathname === '/app/my-profile' ? 'active' : ''}`}>
              <div className='icon'><Image alt='icon' src='/icons/profile.png' width={500} height={300}/></div>
              <Link 
                className={`link ${pathname === '/app/my-profile' ? 'active' : ''}`} 
                href="/app/my-profile"
                onClick={this.handleNavClick}
              >
                My Profile
              </Link>
            </li>
            <li className={`nav-option ${this.state.userType.includes('customer') ? 'd-none' : ''} ${pathname === '/app/users' ? 'active' : ''}`}>
  <div className='icon'>
    <Image alt='icon' src='/icons/user-management.png' width={500} height={300} />
  </div>
  <Link 
    className={`link ${pathname === '/app/users' ? 'active' : ''}`} 
    href="/app/users"
    onClick={this.handleNavClick}
  >
    Manage Users
  </Link>
</li>

            <li className='nav-option'>
              <div className='icon'><Image alt='icon' src='/icons/logout.png' width={500} height={300}/></div>
              <button className='link' onClick={this.logOut}>Logout</button>
            </li>
          </ul>
        </div>
      </div>
    );
  }
}

const Navbar = ({ isNavVisible }) => {
  const pathname = usePathname();

  return <Links pathname={pathname} isNavVisible={isNavVisible} />;
}

export default Navbar;
