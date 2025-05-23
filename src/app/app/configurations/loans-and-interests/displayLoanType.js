'use client';
import React, { Component } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { handleRedirect } from '../../../../util/redirect';
import { BeatLoader } from 'react-spinners';

class DisplayLoanTypes extends Component {

  deleteLoanType = async (loanTypeId) => {
    try {
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'This will delete the loan type permanently.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!'
      });

      if (result.isConfirmed) {
        await axios.delete('/api/deleteLoanType', { data: { loanTypeId } });
        Swal.fire('Deleted!', 'The loan type has been deleted.', 'success');
        this.props.refreshCallback(); // Fetch updated list of loan types
      }
    } catch (error) {
      console.log('Error deleting loan type:', error);
      if (error.response && (error.response.status === 401 || error.response.status === 403)) {
        handleRedirect('/auth/login');
      } else {
        Swal.fire('Error!', 'This record could not be deleted, possibly because it has been referenced by other records within the system, therefore, you can only update it', 'error');
      }
    }
  }

  render() {
    const { loanTypes, loading } = this.props;

    if (loading) {
      return (
        <div className="loading-spinner mt-5 d-flex justify-content-center">
          <BeatLoader color="darkblue" loading={loading} size={50} />
        </div>
      )
    }

    return (
      <div className="container mt-4 --bg-themed">
        <h3 className="text-center mb-4 ">Existing Loan Types</h3>
        <div className="row">
          {loanTypes.map((loan) => (
            <div key={loan.id} className="col-md-4 mb-4">
              <div className="card border-secondary rounded-3 shadow-sm">
                <div className="card-body">
                  <h5 className="card-title">{loan.loanType}</h5>
                  <div className="d-flex justify-content-end">
                    <button 
                      className="btn btn-danger btn-sm me-2"
                      onClick={() => this.deleteLoanType(loan.id)}
                    >
                      <i className="bi bi-trash"></i> 
                    </button>
                    <button 
                      className="btn btn-secondary btn-sm"
                      onClick={() => this.props.onEdit(loan.id, loan.loanType)}
                    >
                      <i className="bi bi-pencil-square"></i> 
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
}

export default DisplayLoanTypes;
