'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { handleRedirect } from '../../../../util/redirect';
import { formatCurrency } from '../../../../util/formatedCurrency';
import { formatDate } from '../../../../util/formatDate';
import { FiSearch, FiUser, FiDollarSign, FiAlertCircle, FiCalendar, FiPercent, FiInfo, FiShield, FiList, FiCreditCard, FiCheckCircle } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import DollarWaveLoader from '../../../../util/loaders/loader';
import './style.css';

const RepaidLoans = () => {
  const [clearedLoans, setClearedLoans] = useState([]);
  const [filteredLoans, setFilteredLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedLoan, setExpandedLoan] = useState(null);

  useEffect(() => {
    fetchClearedLoans();
  }, []);

  const fetchClearedLoans = async () => {
    try {
      const response = await axios.get('/api/getClearedLoans');
      setClearedLoans(response.data);
      setFilteredLoans(response.data);
      setLoading(false);
    } catch (error) {
      if (error.response && (error.response.status === 401 || error.response.status === 403)) {
        handleRedirect('/auth/login');
      } else {
        setError(error.message);
        setLoading(false);
      }
    }
  };

  const handleSearch = (event) => {
    const query = event.target.value.toLowerCase();
    setSearchQuery(query);
    
    const filtered = clearedLoans.filter(loan => {
      const loanDetails = loan.loanDetails || {};
      const customerName = (loanDetails.owner_name || '').toLowerCase();
      const customerId = (loanDetails.customer_id || '').toLowerCase();
      return customerName.includes(query) || customerId.includes(query);
    });
    
    setFilteredLoans(filtered);
  };

  const toggleExpandLoan = (loanId) => {
    setExpandedLoan(expandedLoan === loanId ? null : loanId);
  };

  if (loading) {
    return (
      <div className="modern-loans-component flex-center">
        <DollarWaveLoader />
      </div>
    );
  }

  if (error) {
    return (
      <div className="modern-loans-component">
        <div className="error-container">
          <div className="error-card">
            <FiAlertCircle className="error-icon" />
            <h3>Error Loading Data</h3>
            <p>{error}</p>
            <button onClick={fetchClearedLoans} className="retry-btn">
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="modern-loans-component">
      <div className="loan-header">
        <h1>Repaid Loans History</h1>
        <p>View all successfully repaid loans and payment details</p>
      </div>

      <div className="search-container glassmorphism">
        <FiSearch className="search-icon" />
        <input
          type="text"
          placeholder="Search by customer name or username..."
          value={searchQuery}
          onChange={handleSearch}
          className="modern-search"
        />
      </div>

      <div className="stats-summary">
        <div className="stat-card">
          <div className="stat-value">{filteredLoans.length}</div>
          <div className="stat-label">Completed Loans</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {formatCurrency(
              filteredLoans.reduce(
                (sum, loan) => sum + (loan.loanDetails?.loan_amount || 0),
                0
              )
            )}
          </div>
          <div className="stat-label">Total Lent</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">
            {formatCurrency(
              filteredLoans.reduce(
                (sum, loan) => sum + (loan.loanDetails?.return_amount || 0),
                0
              )
            )}
          </div>
          <div className="stat-label">Total Repaid</div>
        </div>
      </div>

      {filteredLoans.length === 0 ? (
        <div className="empty-state glassmorphism">
          <FiCheckCircle className="empty-icon" />
          <h3>No repaid loans found</h3>
          <p>Try adjusting your search criteria</p>
        </div>
      ) : (
        <div className="loans-grid">
          {filteredLoans.map((loan, index) => (
            <motion.div
              key={loan.loanDetails?.loan_id || index}
              className={`loan-card ${expandedLoan === loan.loanDetails?.loan_id ? 'expanded' : ''}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
            >
              <div 
                className="loan-header"
                onClick={() => toggleExpandLoan(loan.loanDetails?.loan_id)}
              >
                <div className="loan-meta">
                  <div className="customer-avatar">
                    {loan.loanDetails?.owner_name?.charAt(0) || 'C'}
                  </div>
                  <div className="loan-info">
                    <h3>{loan.loanDetails?.owner_name || 'Unknown Customer'}</h3>
                    <div className="loan-tags">
                      <span className="loan-tag completed">
                        {loan.loanDetails?.status || 'Completed'}
                      </span>
                      <span className="loan-id">
                        #{loan.loanDetails?.loan_id || index}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="loan-amounts">
                  <div className="amount-display">
                    <span className="amount-label">Loan</span>
                    <span className="amount-value">
                      {formatCurrency(loan.loanDetails?.loan_amount || 0)}
                    </span>
                  </div>
                  <div className="amount-display">
                    <span className="amount-label">Repaid</span>
                    <span className="amount-value">
                      {formatCurrency(loan.loanDetails?.return_amount || 0)}
                    </span>
                  </div>
                </div>

                <button 
                  className={`expand-btn ${expandedLoan === loan.loanDetails?.loan_id ? 'expanded' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleExpandLoan(loan.loanDetails?.loan_id);
                  }}
                >
                  {expandedLoan === loan.loanDetails?.loan_id ? '▲' : '▼'}
                </button>
              </div>

              <AnimatePresence>
                {expandedLoan === loan.loanDetails?.loan_id && (
                  <motion.div
                    className="loan-details"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="detail-grid">
                      <div className="detail-item">
                        <FiUser className="detail-icon" />
                        <div>
                          <span className="detail-label">Username</span>
                          <p className="detail-value">{loan.loanDetails?.customer_id || 'N/A'}</p>
                        </div>
                      </div>

                      <div className="detail-item">
                        <FiDollarSign className="detail-icon" />
                        <div>
                          <span className="detail-label">Loan Amount</span>
                          <p className="detail-value">
                            {formatCurrency(loan.loanDetails?.loan_amount || 0)}
                          </p>
                        </div>
                      </div>

                      <div className="detail-item">
                        <FiDollarSign className="detail-icon" />
                        <div>
                          <span className="detail-label">Return Amount</span>
                          <p className="detail-value">
                            {formatCurrency(loan.loanDetails?.return_amount || 0)}
                          </p>
                        </div>
                      </div>

                      <div className="detail-item">
                        <FiPercent className="detail-icon" />
                        <div>
                          <span className="detail-label">Interest Rate</span>
                          <p className="detail-value">
                            {loan.loanDetails?.interest_rate || 0}%
                          </p>
                        </div>
                      </div>

                      <div className="detail-item">
                        <FiCalendar className="detail-icon" />
                        <div>
                          <span className="detail-label">Duration</span>
                          <p className="detail-value">
                            {loan.loanDetails?.num_weeks || 0} weeks
                          </p>
                        </div>
                      </div>

                      <div className="detail-item">
                        <FiCalendar className="detail-icon" />
                        <div>
                          <span className="detail-label">Start Date</span>
                          <p className="detail-value">
                            {formatDate(loan.loanDetails?.start_date) || 'N/A'}
                          </p>
                        </div>
                      </div>

                      <div className="detail-item">
                        <FiCalendar className="detail-icon" />
                        <div>
                          <span className="detail-label">End Date</span>
                          <p className="detail-value">
                            {formatDate(loan.loanDetails?.end_date) || 'N/A'}
                          </p>
                        </div>
                      </div>

                      <div className="detail-item">
                        <FiShield className="detail-icon" />
                        <div>
                          <span className="detail-label">Collateral</span>
                          <p className="detail-value">
                            {loan.loanDetails?.collateral || 'None'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="installments-section">
                      <h4>
                        <FiList className="section-icon" />
                        Payment Installments
                      </h4>

                      {loan.payments?.length > 0 ? (
                        <div className="modern-table-container">
                          <table className="modern-table text-nowrap">
                            <thead>
                              <tr>
                                <th>#</th>
                                <th>
                                  <FiDollarSign className="table-icon" />
                                  Amount
                                </th>
                                <th>
                                  <FiCalendar className="table-icon" />
                                  Date
                                </th>
                                <th>
                                  <FiUser className="table-icon" />
                                  Handler
                                </th>
                                <th>
                                  <FiCreditCard className="table-icon" />
                                  Payment ID
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {loan.payments.map((payment, idx) => (
                                <tr key={payment.payment_id}>
                                  <td>{idx + 1}</td>
                                  <td>{formatCurrency(payment.amount_paid)}</td>
                                  <td>{formatDate(payment.date_paid)}</td>
                                  <td>{payment.handler_name}</td>
                                  <td className="truncate-id">{payment.payment_id}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="no-payments">
                          <FiInfo className="info-icon" />
                          <p>No payment installments recorded</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RepaidLoans;