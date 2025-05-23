'use client';
import React, { Component } from 'react';
import axios from 'axios';
import { handleRedirect } from '../../../../util/redirect';
import Swal from 'sweetalert2';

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
      return <p>Loading...</p>;
    }

    if (error) {
      return <p>{error}</p>;
    }

    return (
      <div>
        <h4 className='h5 --bg-themed p-2'>
          <i className="bi bi-card-text me-2"></i>Terms & Conditions
        </h4>
        <div className='row'>
          {termsAndConditions.map((term) => (
            <div className='col-12 mb-3' key={term.id}>
              <div className='card --bg-themed'>
                <div className='card-body --bg-themed'>
                  <div className='card-title h5 bb-thin pb-2'>
                    <i className="bi bi-file-earmark-text me-2"></i>{term.title}
                  </div>
                  <p className='card-text mb-4'>{term.content}</p>
                  <p className='card-text'>
                    <small>
                      <i className="bi bi-calendar3 me-2"></i>Effective Date: {this.formatDate(term.effectiveDate)}
                    </small>
                  </p>
                  <p className='card-text'>
                    <small>
                      <i className="bi bi-pencil-square me-2"></i>Updated Date: {this.formatDate(term.updatedAt)}
                    </small>
                  </p>
                  <div className='container container-fluid d-flex justify-content-end'>
                    <button
                      className='btn btn-primary me-2'
                      onClick={() => this.props.onUpdate({id: term.id, version: term.version, title: term.title})}
                    >
                      <i className="bi bi-pencil me-2"></i>Update
                    </button>
                    <button
                      className='btn btn-danger'
                      onClick={() => this.handleDelete(term.id)}
                    >
                      <i className="bi bi-trash me-2"></i>Delete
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

export default DisplayTermsAndConditions;
