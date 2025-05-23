'use client';

import React from 'react';
import Swal from 'sweetalert2';
import axios from 'axios';
import { handleRedirect } from '../../../../util/redirect';
import { BeatLoader } from 'react-spinners';
import './displayRates.css';

class DisplayInterestRates extends React.Component {
  deleteInterestRate = async (id) => {
    console.log(id);
    try {
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'This will delete the interest rate permanently.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!'
      });

      if (result.isConfirmed) {
        await axios.delete('/api/deleteInterestRates', { data: { id } });
        Swal.fire('Deleted!', 'The interest rate has been deleted.', 'success');
        this.props.refreshCallback(); // Refresh the interest rates after deletion
      }
    } catch (error) {
      console.log('Error deleting interest rate:', error);
      if (error.response && (error.response.status === 401 || error.response.status === 403)) {
        handleRedirect('/auth/login');
      } else {
        Swal.fire('Error!', 'There was an error deleting the interest rate.', 'error');
      }
    }
  }

  render() {
    const { interestRates, loading } = this.props;

    if (loading) {
      return (
        <div className="loading-spinner mt-5 d-flex justify-content-center">
          <BeatLoader color="darkblue" loading={loading} size={50} />
        </div>
      )
    }

    return (
      <div>
        <div className='h5 --bg-themed p-2 mb-4'>Interest Rates</div>
        <div className='table-responsive'>
          <table className='table table-striped'>
            <thead>
              <tr>
                <th scope='col' className='text-no-wrap'>#</th>
                <th scope='col' className='text-no-wrap'><i className="bi bi-briefcase-fill"></i> Loan Type</th>
                <th scope='col' className='text-no-wrap'><i className="bi bi-calendar3 me-2"></i> Weeks</th>
                <th scope='col' className='text-no-wrap'><i className="bi bi-percent"></i> Active Rate</th>
                <th scope='col' className='text-no-wrap'><i className="bi bi-exclamation-triangle-fill"></i> Standard Rate</th>
                {!this.props.foreignMode && <th scope='col' className='text-no-wrap'><i className="bi bi-tools"></i> Action</th>}
              </tr>
            </thead>
            <tbody>
              {interestRates.map((rate, index) => (
                <tr key={rate.id}>
                  <th scope='row' className='text-no-wrap'>{index + 1}</th>
                  <td className='text-no-wrap'>{rate.loanType}</td>
                  <td className='text-no-wrap'>{rate.numWeeks}</td>
                  <td className='text-no-wrap'>{rate.normalRate}%</td>
                  <td className='text-no-wrap'>{rate.standardRate}%</td>
                  {!this.props.foreignMode && <td className='text-no-wrap'>
                    <button 
                      className='btn btn-sm btn-danger' 
                      onClick={() => this.deleteInterestRate(rate.id)}
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                    <button 
                      className='btn btn-sm btn-warning ms-2' 
                      onClick={() => this.props.onEdit({loadId: rate.id, loanType: rate.loanType, numWeeks: rate.numWeeks, normalRate: rate.normalRate, overdueRate: rate.overdueRate})}
                    >
                      <i className="bi bi-pencil-square"></i>
                    </button>
                  </td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }
}

export default DisplayInterestRates;
