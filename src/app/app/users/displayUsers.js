'use client';
import React, { Component } from 'react';
import DropdownMenu from '@/util/dropdown';
import './style.css';
import Image from 'next/image';
import axios from 'axios';
import Swal from 'sweetalert2';

class DisplayUsers extends Component {
  constructor(props) {
    super(props);
    this.state = {
      filter: 'all', // Filter state: 'all', 'blocked', 'admin', 'customer'
      searchQuery: '', // Search query state,
      userType: ''
    };
  }

  componentDidMount = () => {
    this.setUserType();
  }
  
  handleFilterChange = (value) => {
    this.setState({ filter: value });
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

  handleSearchChange = (event) => {
    this.setState({ searchQuery: event.target.value });
  }

  toggleAdminRole = async (username) => {
    try {
      await axios.post('/api/toggleAdminRole', { userId: username });
      this.props.refreshCallback();
      Swal.fire('Operation Successful!', `Admin role status changed for ${username}`, 'success');
    } catch (error) {
      console.log(error);
      Swal.fire('Error', 'There was an error changing admin role status', 'error');
    }
  }

  toggleBlockUser = async (username) => {
    try {
      await axios.post('/api/toggleBlockUser', { userId: username });
      this.props.refreshCallback();
      Swal.fire('Operation Successful!', `Block status changed for ${username}`, 'success');
    } catch (error) {
      console.log(error);
      Swal.fire('Error', 'There was an error changing block status', 'error');
    }
  }

  render() {
    const { users } = this.props;
    const { filter, searchQuery, userType } = this.state;

    // Filter users based on the selected filter and search query
    const filteredUsers = users.filter(user => {
      if (filter === 'blocked' && !user.isBlocked) return false;
      if (filter === 'admin' && user.userType !== 'admin') return false;
      if (filter === 'customer' && user.userType !== 'customer') return false;
      if (searchQuery && !user.name.toLowerCase().includes(searchQuery.toLowerCase()) && !user.username.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      return true;
    });

    return (
      <div className="container">
        <h2 className="my-4 --bg-themed p-2">Filter by user type or Search to find them quickly</h2>

        <div className="row mb-4 mt-2">
          {/* Filter Dropdown */}
          <div className="col-md-6">
            <DropdownMenu 
              options={[
                { id: 'all', label: 'All Users' },
                { id: 'blocked', label: 'Blocked Users' },
                { id: 'admin', label: 'Admin Users' },
                { id: 'customer', label: 'Customer Users' }
              ]}
              onSelect={this.handleFilterChange}
            />
          </div>

          {/* Search Input */}
          <div className="col-md-6 mt-2">
            <input
              type="text"
              className="form-control"
              placeholder="Search by name or username"
              value={this.state.searchQuery}
              onChange={this.handleSearchChange}
            />
          </div>
        </div>

        <div className="row">
          {filteredUsers.map((user, index) => {
            const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || ''; // Default to empty string if not set
            const dpURL = user.dp ? `${apiBaseUrl}/uploads/${user.dp}` : '/icons/default-avatar.png'; 
            if (`${user.userType}`.includes('root')) {
              return null; // Skip rendering root users
            } 
            
            return (
              <div className="col-md-6 col-lg-4 mb-4" key={index}>
                <div className="card --bg-themed">
                  <Image 
                    src={dpURL} 
                    className={`card-img-left bb-thin ${user.dp ? '' : 'img-muted'}`}
                    alt={user.name} 
                    width={300} height={300}
                  />
                  <div className="card-body">
                    <div className="card-title h5 bb-thin">{user.name}</div>
                    <div className="card-text">
                      <strong className='mb-2'><i className="bi bi-gender-ambiguous"></i> Gender:</strong> {user.gender}<br />
                      <div className={`${`${user.userType}`.includes('admin') && 'd-none'}`}><strong className='mb-2'><i className="bi bi-person-circle"></i> Username:</strong> {user.username}<br /></div>
                      <strong className='mb-2'><i className="bi bi-person-badge"></i> User Type:</strong> {user.userType}<br />
                      <strong className='mb-2'><i className="bi bi-credit-card"></i> National ID:</strong> {user.nationalIdNumber}<br />
                      <strong className='mb-2'><i className="bi bi-phone"></i> Phone:</strong> {user.phone}<br />
                      <strong className='mb-2'><i className="bi bi-envelope"></i> Email:</strong> {user.email}<br />
                      <strong className='mb-2'><i className="bi bi-shield-fill-exclamation"></i> Status:</strong> {user.isBlocked ? 'Blocked' : 'Active'}
                    </div>
                  </div>
                  <div className="card-footer d-flex flex-column flex-md-row justify-content-between">
                    <button 
                      className="btn btn-primary btn-sm mb-2 mb-md-0" 
                      onClick={() => this.toggleAdminRole(user.username)}
                      disabled={!userType.includes('root')}
                    >
                      {user.userType === 'admin' ? <><i className="bi bi-person-x"></i> Remove Admin Role</> : <><i className="bi bi-person-check"></i> Make Admin</>}
                    </button>
                    <button 
                      className="btn btn-danger btn-sm mb-2 mb-md-0" 
                      onClick={() => this.toggleBlockUser(user.username)}
                      disabled={user.userType === 'admin' && !userType.includes('root')}
                    >
                      {user.isBlocked ? <><i className="bi bi-unlock"></i> Unblock</> : <><i className="bi bi-lock"></i> Block</>}
                    </button>
                    <button 
                      className="btn btn-success btn-sm mb-2 mb-md-0" 
                      onClick={() => this.props.editCallback(true, user.username, user.name, user.genderId, user.nationalIdNumber, user.email, user.phone)}
                      disabled={user.userType === 'admin' && !userType.includes('root')}
                    >
                      <i className="bi bi-pencil-square"></i> Edit
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
}

export default DisplayUsers;
