import React from 'react';
import './noLoanRecords.css';

class NoLoanRecords extends React.Component {
  render() {
    return (
      <div className="no-loan-records text-center --bg-themed">
        <i className="bi bi-folder2-open fs-1 mb-3"></i>
        <h4>No Loan Applications Found</h4>
        <p className="">You currently have no loan applications. Start by applying for a loan.</p>
        <button className="btn btn-primary mt-3" onClick={this.props.onApply}>
          <i className="bi bi-plus-circle me-2"></i>Apply Now
        </button>
      </div>
    );
  }
}

export default NoLoanRecords;
