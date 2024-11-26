import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import emailjs from 'emailjs-com';
//import './createMobilePayment.css';

const CreateMobilePayment = () => {
  const location = useLocation();
  const { amount: defaultAmount, userEmail } = location.state || {};

  const [phone, setPhone] = useState('+265995167536');
  const [responseMessage, setResponseMessage] = useState('');

  const handlePayment = async (event) => {
    event.preventDefault();

    const formData = new FormData();
    formData.append('airtel', '1');
    formData.append('token', '1a18ea86815889e79c81702ce9d4aec0');
    formData.append('registration', 'BEDS13020');
    formData.append('amount', defaultAmount);
    formData.append('phone', phone);

    try {
      const response = await axios.post('https://api-sandbox.ctechpay.com/student/mobile/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.status.success) {
        const serviceId = 'service_krovqrm';
        const templateId = 'template_vzecax4';
        const publicKey = '56087UrGtktL_DNUu';
        const templateParams = {
          user_email: userEmail || 'halmitonphiriwk@gmail.com', // Dynamic email recipient
          message: `Hello! Your payment of MWK ${defaultAmount} was successful. Thank you!`,
        };

        emailjs.send(serviceId, templateId, templateParams, publicKey)
          .then((response) => {
            console.log('Success email sent!', response.status, response.text);
          })
          .catch((error) => {
            console.error('Failed to send success email.', error.message);
          });
      }

      setResponseMessage(`Payment successful: ${JSON.stringify(response.data)}`);
    } catch (error) {
      console.error('Error initiating payment:', error);
      //setResponseMessage(`Payment failed: ${error.message}`);

      // Send email notification for failed transaction
      const serviceId = 'service_krovqrm';
      const templateId = 'template_vzecax4';
      const publicKey = '56087UrGtktL_DNUu';
      const failureTemplateParams = {
        user_email: userEmail || 'halmitonphiriwk@gmail.com', // Dynamic email recipient
        message: `Unfortunately, your payment of MWK ${defaultAmount} has failed. Please try again or contact support.`,
      };

      emailjs.send(serviceId, templateId, failureTemplateParams, publicKey)
        .then((response) => {
          console.log('Failure email sent!', response.status, response.text);
        })
        .catch((error) => {
          console.error('Failed to send failure email.', error.message);
        });
    }
  };

  return (
    <div className="payment-container">
      <h1 className="payment-title">Initiate Mobile Payment</h1>
      <form onSubmit={handlePayment} className="payment-form">
        <div className="form-group">
          <label className="form-label">Amount:</label>
          <p className="amount-display">MWK {defaultAmount}</p> {/* Displaying amount as text */}
        </div>
        <div className="form-group">
          <label className="form-label">Phone Number:</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="form-input"
          />
        </div>
        <button type="submit" className="submit-button">Pay</button>
      </form>
      {responseMessage && <p className="response-message">{responseMessage}</p>}
    </div>
  );
};

export default CreateMobilePayment;