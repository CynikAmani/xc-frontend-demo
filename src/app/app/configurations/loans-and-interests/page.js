'use client';
import React, { Component } from 'react';
import LoanTypesForm from './loanTypesForm';
import DisplayLoanTypes from './displayLoanType';
import InterestRatesForm from './interestRatesForm';
import DisplayInterestRates from './displayInterestRates';
import axios from 'axios';
import { handleRedirect } from '../../../../util/redirect';

class LoansAndInterests extends Component {
  constructor(props) {
    super(props);
    this.state = {
      loanTypes: [],
      interestRates: [],
      editLoanPayload: {},
      editLoanTypePayload: {},
      loading: true
    };
  }

  async componentDidMount() {
    await this.fetchLoanTypes();
    this.fetchInterestRates();
  }

  handleEditLoan = editLoanPayload => {
    this.setState({editLoanPayload});
  }
  
  handleEditLoanType = (id, type) => {
    this.setState({editLoanTypePayload: {id, type}})
  }

  fetchLoanTypes = async () => {
    try {
      const response = await axios.get('/api/getLoanTypes');
      this.setState({ loanTypes: response.data });
    } catch (error) {
      if (error.response) {
        const statusCode = error.response.status;

        if (statusCode === 401 || statusCode === 403) {
          handleRedirect('/auth/login');
        } else {
          console.error('Error fetching loan types:', error.response.data.message);
        }
      } else {
        console.error('Network Error:', error.message);
      }
    }
  };

  refreshAll = () => {
    this.fetchInterestRates();
    this.fetchLoanTypes();
  }

  fetchInterestRates = async () => {
    try {
      const response = await axios.get('/api/getInterestRates');
      this.setState({ interestRates: response.data, loading: false });
    } catch (error) {
      if (error.response) {
        const statusCode = error.response.status;

        if (statusCode === 401 || statusCode === 403) {
          handleRedirect('/auth/login');
        } else {
          console.error('Error fetching interest rates:', error.response.data.message);
        }
      } else {
        console.error('Network Error:', error.message);
      }
    }
  };

  render() {
    const { loanTypes, interestRates, loading } = this.state;

    return (
      <div className='container mt-5 pb-5'>
        <div className='row'>
          <div className='col-md-6 col-12 mb-4'>
            <div className='p-3 --bg-themed'>
              <h4>Loan Types</h4>
              <LoanTypesForm refreshCallback={this.refreshAll} editPayload={this.state.editLoanTypePayload}/>
              <DisplayLoanTypes loading={loading} loanTypes={loanTypes} refreshCallback={this.fetchLoanTypes} onEdit={this.handleEditLoanType} />
            </div>
          </div>
          <div className='col-md-6 col-12 mb-4'>
            <div className='p-3 --bg-themed'>
              <InterestRatesForm refreshCallback={this.fetchInterestRates} loanTypes={loanTypes} editPayload={this.state.editLoanPayload}/>
              <DisplayInterestRates loading={loading}  interestRates={interestRates} refreshCallback={this.fetchInterestRates} onEdit={this.handleEditLoan}/>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default LoansAndInterests;
