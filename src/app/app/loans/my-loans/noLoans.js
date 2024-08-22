import React from 'react';
import './noLoans.css'; // Custom styling

class NoLoans extends React.Component {
  render() {
    return (
      <div className="no-loans-message text-center mt-5 --bg-themed">
        <i className="bi bi-book size-icon mb-3"></i>
        <h4 className="no-loans-title">No Loan Records Available</h4>
        <p className="no-loans-text">You currently have no loan records. Your loan records will appear here once granted.</p>
      </div>
    );
  }
}

export default NoLoans;
