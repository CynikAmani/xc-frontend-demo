'use client'

import { Component } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import './style.css';

class Links extends Component {
  render() {
    const { pathname } = this.props;

    return (
      <div className='container-fluid bb-thin --top=nav --bg-themed p-0'>
        <ul className='d-flex flex-row p-0'>
          <li className={`nav-option mr-2 border ${pathname === '/app/loans/my-loans' ? 'active' : ''}`}>
            <div className='icon d-flex justify-content-center align-items-center'>
              <i className="bi bi-file-earmark-text fs-4"></i> {/* Enlarged Bootstrap icon */}
            </div>
            <Link className={`link pl-std ${pathname === '/app/loans/my-loans' ? 'active' : ''}`} href="/app/loans/my-loans">
              My Loans
            </Link>
          </li>
          <li className={`nav-option border ${pathname === '/app/loans/loan-application' ? 'active' : ''}`}>
            <div className='icon d-flex justify-content-center align-items-center'>
              <i className="bi bi-file-earmark-plus fs-4"></i> {/* Enlarged Bootstrap icon */}
            </div>
            <Link className={`link pl-std ${pathname === '/app/loans/loan-application' ? 'active' : ''}`} href="/app/loans/loan-application">
              Loan Application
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
