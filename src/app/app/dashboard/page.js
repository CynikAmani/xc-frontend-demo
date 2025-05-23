'use client';

import React, { Component } from 'react';
import CustomerDashboard from './cutomerDashboard';
import AdminDashboard from './adminDashboard';
import axios from 'axios';
import DollarWaveLoader from '../../../util/loaders/loader';
class Dashboard extends Component {

  constructor(props) {
    super(props);
    this.state = {
      userType: '',
      loading: true,
      test: null
    }
  }

  componentDidMount = () => {
    this.setUserType();
  }

  setUserType = async () => {
    try {
      const response = await axios.get('/api/getUserType');

      this.setState({ userType: response.data.userType, loading: false });

    } catch (error) {
      console.error('Error fetching user type:', error);
      this.setState({ loading: false }); 
    }
  }

  render() {
    const { userType, loading } = this.state;
  
    return (
      <div className='container d-flex justify-content-center mt-3 pb-5'>
        {
          loading ? (
            <DollarWaveLoader />
          ) : (
            userType.includes('admin') ? <AdminDashboard /> : <CustomerDashboard />
          )
        }
      </div>
    );
  }
}

export default Dashboard;
