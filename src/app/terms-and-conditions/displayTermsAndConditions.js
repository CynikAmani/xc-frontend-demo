'use client';
import React, { Component, version } from 'react';
import axios from 'axios';
import { handleRedirect } from '../../util/redirect';
import Swal from 'sweetalert2';
import { RingLoader } from 'react-spinners';
import './style.css';


class DisplayTermsAndConditions extends Component {
  constructor(props) {
    super(props);
    this.state = {
      termsAndConditions: [],
      loading: true,
      error: null
    };
  }

  componentDidMount() {
    this.fetchTermsAndConditions();
  }

  fetchTermsAndConditions = async () => {
    try {
      const response = await axios.get('/api/getTermsAndConditions');
      this.setState({
        termsAndConditions: response.data.termsAndConditions,
        loading: false
      });
    } catch (error) {
      console.error('Error fetching Terms and Conditions:', error);

      if (error.response && (error.response.status === 401 || error.response.status === 403)) {
        handleRedirect('/auth/login');
      } else {
        this.setState({
          error: 'There was an error fetching the Terms and Conditions.',
          loading: false
        });
      }
    }
  };

  handleDelete = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: 'Do you really want to delete this term and condition?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it',
      cancelButtonText: 'Cancel'
    });

    if (result.isConfirmed) {
      try {
        await axios.delete(`/api/deleteTermsAndConditions/${id}`);
        Swal.fire('Deleted!', 'The term and condition has been deleted.', 'success');
        this.fetchTermsAndConditions();
      } catch (error) {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
          handleRedirect('/auth/login');
        } else {
          Swal.fire('Error!', 'There was an error deleting the term and condition.', 'error');
        }
      }
    }
  };

  formatDate = (dateString) => {
    const options = { day: 'numeric', month: 'long', year: 'numeric' };
    const date = new Date(dateString).toLocaleDateString(undefined, options);
    const time = new Date(dateString).toLocaleTimeString();
    return `${date} [${time}]`;
  };

  render() {
    const { termsAndConditions, loading, error } = this.state;

    if (loading) {
      return (
        <div className="loading-spinner mt-5 d-flex justify-content-center">
          <RingLoader color="darkblue" loading={loading} size={50} />
        </div>
      );
    }

    if (error) {
      return <p>{error}</p>;
    }

    return (
      <div className=''>
        <div className='h5 mb-4 --bg-themed p-2'>Our Terms & Conditions</div>
        <div className='container'>
          {termsAndConditions.map((term) => (
            <div className='col-12 mb-3' key={term.id}>
              <div className='card --bg-themed text-justified'>
                <div className='card-body'>
                  <div className='card-title h5  bb-thin pb-2'>{term.title}</div>
                  <p className='card-text mb-4 text-justified'>{term.content}</p>
                  <p className='card-text'>
                    <small className=''>
                      Effective Date: {this.formatDate(term.effectiveDate)}
                    </small>
                  </p>
                  <p className='card-text'>
                    <small className=''>
                      Updated Date: {this.formatDate(term.updatedAt)}
                    </small>
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }
}

export default DisplayTermsAndConditions;
