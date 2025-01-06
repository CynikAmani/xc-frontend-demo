'use client'

import { Component } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import './style.css';

class Links extends Component {
  render() {
    const { pathname } = this.props;

    return (
      <div className='container-fluid bb-thin --top-nav --bg-themed p-0'>
        <ul className='d-flex flex-row p-0'>
          <li className={`nav-option mr-2 border ${pathname === '/app/loans/my-loans' ? 'active' : ''}`}>
            <div className=' d-flex justify-content-center align-items-center'>
              <i className="bi bi-file-earmark-text mr-2 fs-4"></i> 
            </div>
            <Link className={`link pl-std ${pathname === '/app/loans/my-loans' ? 'active' : ''}`} href="/app/loans/my-loans">
              My Loans
            </Link>
          </li>
          <li className={`nav-option --bg-themed mr-2 border ${pathname === '/app/loans/loan-application' ? 'active' : ''}`}>
            <div className=' d-flex justify-content-center align-items-center'>
              <i className="bi bi-file-earmark-plus mr-2 fs-4"></i> 
            </div>
            <Link className={`link pl-std ${pathname === '/app/loans/loan-application' ? 'active' : ''}`} href="/app/loans/loan-application">
              Loan Application
            </Link>
          </li>
          <li className={`nav-option --bg-themed border ${pathname === '/app/loans/special-offers' ? 'active' : ''}`}>
            <div className=' d-flex justify-content-center align-items-center'>
              <i className="bi bi-gift mr-2 fs-4"></i> 
            </div>
            <Link className={`link pl-std ${pathname === '/app/loans/special-offers' ? 'active' : ''}`} href="/app/loans/special-offers">
              Special Offers
            </Link>
          </li>
        </ul>
      </div>
    );
  }
}

export default function Navbar() {
  const pathname = usePathname();
  return <Links pathname={pathname} />;
}
