// pages/TermsAndConditions.js
'use client';
import React, { Component } from 'react';
import TermsAndConditionsForm from './termsAndConditionsForm';
import DisplayTermsAndConditions from './displayTermsAndConditions';

class TermsAndConditions extends Component {
  constructor(props) {
    super(props);
    this.state = {
      showForm: false,
      formUpdateMode: false,
      formUpdatePayload: null
    };
  }

  toggleForm = () => {
    this.setState(
      (prevState) => ({
        showForm: !prevState.showForm
      }),
      () => {
        if (this.state.formUpdateMode) {
          this.setState({ formUpdateMode: false, formUpdatePayload: null });
        }
      }
    );
  };

  triggerUpdateMode = (payload) => {
    this.setState({ formUpdateMode: true, formUpdatePayload: payload, showForm: true });
  };

  render() {
    const { showForm, formUpdateMode, formUpdatePayload } = this.state;

    return (
      <div className='container mt-5 pb-5'>
        {showForm ? (
          <>
            <TermsAndConditionsForm
              formUpdateMode={formUpdateMode}
              formUpdatePayload={formUpdatePayload}
            />
            <button
              className='btn btn-secondary mt-3'
              onClick={this.toggleForm}
            >
              <i className="bi bi-arrow-left me-2"></i>Back to List
            </button>
          </>
        ) : (
          <div>
            <button
              className='btn btn-primary mb-3'
              onClick={this.toggleForm}
            >
              <i className="bi bi-plus-lg me-2"></i>New Terms & Conditions
            </button>
            <DisplayTermsAndConditions onUpdate={this.triggerUpdateMode} />
          </div>
        )}
      </div>
    );
  }
}

export default TermsAndConditions;
