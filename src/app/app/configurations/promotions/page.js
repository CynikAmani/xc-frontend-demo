'use client';  
import React, { Component } from 'react';   
import DisplayInterestRates from '../loans-and-interests/displayInterestRates';  
import axios from 'axios';  
import Swal from 'sweetalert2';
import { handleRedirect } from '@/util/redirect';

class Promotions extends Component {  
  constructor(props) {  
    super(props);  
    this.state = {  
      discount: '',  
      endDate: '',  
      interestRates: [],  
      loading: false, // Initial loading state
      submitting: false, // New state to handle submission loading
      resetting: false, // New state to handle resetting loading
    };   
  }  

  componentDidMount = () => {  
    this.fetchInterestRates();  
    this.checkPromotionEndDate(); // Check for promotion expiration on mount  
  }  

  handleChange = (event) => {
    const { value } = event.target;
    if (value < 0) return;  
    this.setState({ discount: value });  
  }  

  handleDateChange = (event) => {  
    const selectedDate = new Date(event.target.value);  
    const today = new Date();  
    today.setHours(0, 0, 0, 0); // Set time to midnight for comparison  
  
    if (selectedDate < today) {  
      Swal.fire({  
        icon: 'error',  
        title: 'Invalid Date',  
        text: 'Please select a date that is tomorrow or later.',  
      });  
    } else {  
      this.setState({ endDate: event.target.value });  
    }  
  } 

  fetchInterestRates = async () => {  
    this.setState({ loading: true }); // Set loading to true before fetching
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
      this.setState({ loading: false }); // Reset loading on error
    }  
  };

  applyDiscount = async (event) => {  
    event.preventDefault();  
    const { discount, endDate } = this.state;
    const payload = { discount, endDate };

    // Set submitting to true to show loading state during submission
    this.setState({ submitting: true });

    try {
      await axios.post('/api/setDiscountRate', payload);
      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: 'Discount rate has been set successfully'
      });

      this.fetchInterestRates(); // Refresh the interest rates after success
    } catch (error) {
      console.log(error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'An error occurred while setting the discount rate. Please try again later.'
      });
    } finally {
      this.setState({ submitting: false }); // Reset submitting state after try-catch block
    }
  }  

  resetRates = async () => {  
    // Set resetting to true to show loading state during reset
    this.setState({ resetting: true });

    try {
      await axios.post('/api/resetInterestRates');
      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: 'Interest rates have been reset successfully'
      });

      this.fetchInterestRates(); // Refresh the interest rates after reset
    } catch (error) {
      console.log(error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'An error occurred while resetting the interest rates. Please try again later.'
      });
    } finally {
      this.setState({ resetting: false }); // Reset resetting state after try-catch block
    }
  }  

  checkPromotionEndDate = () => {  
    const { endDate } = this.state;  
    if (endDate) {  
      const today = new Date();  
      const promotionEnd = new Date(endDate);  

      if (promotionEnd <= today) {  
        this.resetRates(); // Reset rates if the promotion has ended  
      }  
    }  
  }  

  render() {  
    const { loading, interestRates, endDate, submitting, resetting } = this.state;  

    return (  
      <div className="container my-5 --bg-themed">  
        <h2 className="text-center my-4 h4 mt-2">Promotions</h2>  
        <div className="card --bg-themed bb-thin">  
          <div className="card-body --bg-themed">  
            <form onSubmit={this.applyDiscount} className="">  
              <div className="row g-3 mb-4">  
                <div className="col-sm-6">  
                  <label htmlFor="discountInput" className="form-label">Enter Discount Value:</label>  
                  <input  
                    type="number"  
                    id="discountInput"  
                    className="form-control"  
                    value={this.state.discount}  
                    onChange={this.handleChange}  
                    placeholder="discount value"  
                    required  
                  />  
                </div>  
                <div className="col-sm-6">  
                  <label htmlFor="endDateInput" className="form-label">Promotion End Date:</label>  
                  <input  
                    type="date"  
                    id="endDateInput"  
                    className="form-control"  
                    value={endDate}  
                    onChange={this.handleDateChange}  
                    required  
                  />  
                </div>  
              </div>  
              <div className="d-flex flex-column flex-md-row justify-content-md-between my-3">  
                <button type="submit" className="btn btn-success mb-2 mb-md-0" disabled={submitting}>
                  {submitting ? (
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                  ) : (
                    'Apply Discount'
                  )}
                </button>  
                <button 
                  type="button" 
                  className="btn btn-warning" 
                  onClick={this.resetRates} 
                  disabled={resetting || submitting} // Disable if resetting or submitting
                >
                  {resetting ? (
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                  ) : (
                    'Reset Interest Rates'
                  )}
                </button>
              </div>  
            </form>   
          </div>  
        </div>  

        <DisplayInterestRates 
          loading={loading} 
          interestRates={interestRates} 
          refreshCallback={this.fetchInterestRates} 
          onEdit={this.handleEditLoan} 
          foreignMode={true}
        />  
      </div>  
    );  
  }  
}  

export default Promotions;
