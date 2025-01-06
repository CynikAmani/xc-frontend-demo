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
      loading: false  
    };   
  }  

  componentDidMount = () => {  
    this.fetchInterestRates();  
    this.checkPromotionEndDate(); // Check for promotion expiration on mount  
  }  

  handleChange = (event) => {
    const {value} = event.target;
    if(value < 0) return;  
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

  applyDiscount = async (event) => {  
    event.preventDefault();  
    const {discount, endDate} = this.state;
    const payload = {discount, endDate};
    await axios.post('/api/setDiscountRate', payload);

    Swal.fire({
      icon: 'success',
      title: 'Success',
      text: 'Discount rate has been set successfully'
    });

    this.fetchInterestRates();
    try {
      
    } catch (error) {
      console.log(error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'An error occured while setting discount rate, please try again later or contact system administrator if the problem persists'
      });
    }
  }  

  resetRates = async () => {  
    try {
     await axios.post('/api/resetInterestRates');
     Swal.fire({
      icon: 'success',
      title: 'Success',
      text: 'Interets rates have been reset successfully'
     });

     this.fetchInterestRates();
    } catch (error) {
      console.log(error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'An error occured while atempting to reset loan interests, if the problem persists, contact system administrator'
       });
    }
  }  

  checkPromotionEndDate = () => {  
    const { endDate, normalInterestRate } = this.state;  
    if (endDate) {  
      const today = new Date();  
      const promotionEnd = new Date(endDate);  

      if (promotionEnd <= today) {  
        this.resetRates(); // Reset rates if the promotion has ended  
      }  
    }  
  }  

  render() {  
    const { loading, interestRates, endDate } = this.state;  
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
              <button type="submit" className="btn btn-success mb-2 mb-md-0">Apply Discount</button>  
              <button type="button" className="btn btn-warning" onClick={this.resetRates}>Reset Interest Rates</button>  
            </div>  
            </form>   
          </div>  
        </div>  

        <DisplayInterestRates loading={loading} interestRates={interestRates} refreshCallback={this.fetchInterestRates} onEdit={this.handleEditLoan} foreignMode={true}/>  
      </div>  
    );  
  }  
}  

export default Promotions;