'use client';

import { Component } from 'react';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import axios from 'axios';
import './navbar.css'; // We'll assume navbar.css is updated accordingly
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
    if (window.innerWidth <= 768) {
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
      return null;
    }

    const navItems = [
      { href: '/app/dashboard', icon: '/icons/dashboard.png', label: 'Dashboard', show: true },
      { href: '/app/loan-management/loan-applications', icon: '/icons/loans.png', label: 'Manage Loans', show: !userType.includes('customer') },
      { href: '/app/loans/my-loans', icon: '/icons/customer-loans.png', label: 'Loans', show: !userType.includes('admin') },
      { href: '/app/payments/payment-details', icon: '/icons/payment-details.png', label: 'Payment Details', show: !userType.includes('admin') },
      { href: '/app/configurations/loans-and-interests', icon: '/icons/config.png', label: 'Configurations', show: !userType.includes('customer') },
      { href: '/app/reports', icon: '/icons/reports.png', label: 'Reports', show: !userType.includes('customer') },
      { href: '/app/notifications', icon: '/icons/notification.png', label: 'Notifications', show: true },
      { href: '/app/my-profile', icon: '/icons/profile.png', label: 'My Profile', show: true },
      { href: '/app/users', icon: '/icons/user-management.png', label: 'Manage Users', show: !userType.includes('customer') }
    ];

    return (
      <div className={`nav-wrapper ${isNavVisible ? '' : 'd-none'}`}>
        <div className={`nav-panel ${isNavVisible ? '' : 'd-none'} d-flex flex-column justify-content-between`}>
          <ul className="nav-list">
            {navItems.map((item, index) => {
              if (!item.show) return null;
    
              const isActive = pathname.startsWith(item.href.split('/').slice(0, 3).join('/'));
              return (
                <li key={index} className={`nav-option ${isActive ? 'active' : ''}`}>
                  <div className="icon-wrapper">
                    <Image alt={item.label} src={item.icon} width={30} height={30} />
                  </div>
                  <Link href={item.href} className={`link ${isActive ? 'active' : ''}`} onClick={this.handleNavClick}>
                    {item.label}
                  </Link>
                </li>
              );
            })}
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
