import React, { Component } from 'react';
import DropdownMenu from '../../../util/dropdown';
import './style.css';
import axios from 'axios';
import Swal from 'sweetalert2';
import { 
  FiUsers, FiSearch, FiUser, FiShield, FiLock, FiUnlock, 
  FiEdit2, FiUserCheck, FiUserX, FiUserPlus, FiChevronUp, 
  FiChevronDown, FiMail, FiPhone, FiMapPin, FiCreditCard,
  FiCalendar, FiInfo, FiActivity
} from 'react-icons/fi';

class DisplayUsers extends Component {
  constructor(props) {
    super(props);
    this.state = {
      filter: 'all',
      searchQuery: '',
      userType: '',
      sortConfig: { key: 'name', direction: 'asc' },
      selectedUser: null,
      loading: true,
      expandedCards: {}
    };
  }

  componentDidMount() {
    this.setUserType();
  }

  setUserType = async () => {
    try {
      const response = await axios.get('/api/getUserType');
      this.setState({ 
        userType: response.data.userType, 
        loading: false 
      });
    } catch (error) {
      console.error('Error fetching user type:', error);
      this.setState({ loading: false });
      Swal.fire({
        title: 'Error',
        text: 'Failed to load user permissions',
        icon: 'error',
        background: 'var(--card-bg)',
        color: 'var(--text)'
      });
    }
  };

  handleFilterChange = (value) => {
    this.setState({ filter: value });
  };

  handleSearchChange = (event) => {
    this.setState({ searchQuery: event.target.value });
  };

  handleSort = (key) => {
    this.setState(prevState => {
      let direction = 'asc';
      if (prevState.sortConfig.key === key && prevState.sortConfig.direction === 'asc') {
        direction = 'desc';
      }
      return { sortConfig: { key, direction } };
    });
  };

  toggleAdminRole = async (username) => {
    try {
      await axios.post('/api/toggleAdminRole', { userId: username });
      this.props.refreshCallback();
      Swal.fire({
        title: 'Success!',
        text: `Admin role status changed for ${username}`,
        icon: 'success',
        background: 'var(--card-bg)',
        color: 'var(--text)'
      });
    } catch (error) {
      Swal.fire({
        title: 'Error',
        text: 'There was an error changing admin role status',
        icon: 'error',
        background: 'var(--card-bg)',
        color: 'var(--text)'
      });
    }
  };

  toggleBlockUser = async (username) => {
    try {
      await axios.post('/api/toggleBlockUser', { userId: username });
      this.props.refreshCallback();
      Swal.fire({
        title: 'Success!',
        text: `Block status changed for ${username}`,
        icon: 'success',
        background: 'var(--card-bg)',
        color: 'var(--text)'
      });
    } catch (error) {
      Swal.fire({
        title: 'Error',
        text: 'There was an error changing block status',
        icon: 'error',
        background: 'var(--card-bg)',
        color: 'var(--text)'
      });
    }
  };

  toggleCardExpand = (userId) => {
    this.setState(prevState => ({
      expandedCards: {
        ...prevState.expandedCards,
        [userId]: !prevState.expandedCards[userId]
      }
    }));
  };

  render() {
    const { users } = this.props;
    const { filter, searchQuery, userType, sortConfig, loading, expandedCards } = this.state;

    // Filter and sort users
    const filteredUsers = users
      .filter(user => {
        if (user.userType.includes('root')) return false;
        if (filter === 'blocked' && !user.isBlocked) return false;
        if (filter === 'admin' && user.userType !== 'admin') return false;
        if (filter === 'customer' && user.userType !== 'customer') return false;
        if (searchQuery && 
            !user.name.toLowerCase().includes(searchQuery.toLowerCase()) && 
            !user.username.toLowerCase().includes(searchQuery.toLowerCase())) {
          return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });

    return (
      <div className="luxury-user-dashboard --bg-themed">
        {/* Control Panel */}
        <div className="control-panel glass-card --bg-themed">
          <div className="search-container">
            <FiSearch className="search-icon" />
            <input
              type="text"
              placeholder="Search users..."
              value={searchQuery}
              onChange={this.handleSearchChange}
            />
          </div>

          <div className="filter-sort-container ">
            <DropdownMenu 
              options={[
                { id: 'all', label: 'All Users' },
                { id: 'blocked', label: 'Blocked Users' },
                { id: 'admin', label: 'Admin Users' },
                { id: 'customer', label: 'Customer Users' }
              ]}
              onSelect={this.handleFilterChange}
              variant="luxury"
            />

            <div className="sort-options">
              <button 
                className={`sort-btn ${sortConfig.key === 'name' ? 'active' : ''}`}
                onClick={() => this.handleSort('name')}
              >
                Name 
                {sortConfig.key === 'name' && (
                  sortConfig.direction === 'asc' ? <FiChevronUp /> : <FiChevronDown />
                )}
              </button>
              <button 
                className={`sort-btn ${sortConfig.key === 'userType' ? 'active' : ''}`}
                onClick={() => this.handleSort('userType')}
              >
                Role
                {sortConfig.key === 'userType' && (
                  sortConfig.direction === 'asc' ? <FiChevronUp /> : <FiChevronDown />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="loading-state glass-card">
            <div className="loading-spinner"></div>
            <p>Loading user data...</p>
          </div>
        )}

        {/* User Cards Grid */}
        {!loading && (
          <div className="user-grid">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <div 
                  className={`user-card ${expandedCards[user.username] ? 'expanded' : ''}`}
                  key={user.username}
                >
                  <div className="card-gradient"></div>
                  
                  {/* User Header */}
                  <div 
                    className="user-card-header" 
                    onClick={() => this.toggleCardExpand(user.username)}
                  >
                    <div className="user-avatar">
                      <img 
                        src={user.dp || '/images/avatar-luxury.png'} 
                        alt={user.name}
                        onError={(e) => {
                          e.target.onerror = null; 
                          e.target.src = '/images/avatar-luxury.png';
                        }}
                      />
                      <span className={`status-dot ${user.isBlocked ? 'blocked' : 'active'}`}></span>
                    </div>

                    <div className="user-meta">
                      <h3>{user.name}</h3>
                      <div className="user-meta-details">
                        <span className={`user-badge ${user.userType.toLowerCase()}`}>
                          {user.userType === 'admin' ? <FiShield /> : <FiUser />}
                          {user.userType}
                        </span>
                        <span className={`account-status ${user.isBlocked ? 'blocked' : 'active'}`}>
                          {user.isBlocked ? 'Blocked' : 'Active'}
                        </span>
                      </div>
                    </div>

                    <button 
                      className={`expand-btn ${expandedCards[user.username] ? 'expanded' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        this.toggleCardExpand(user.username);
                      }}
                      aria-label={expandedCards[user.username] ? 'Collapse details' : 'Expand details'}
                    >
                      {expandedCards[user.username] ? <FiChevronUp /> : <FiChevronDown />}
                    </button>
                  </div>

                  {/* User Details */}
                  <div className={`user-details-container ${expandedCards[user.username] ? 'expanded' : ''}`}>
                    <div className="user-details-grid mt-4">
                      {/* Column 1 */}
                      <div className="detail-item">
                        <FiUser className="detail-icon" />
                        <div>
                          <span className="detail-label">Username</span>
                          <p className="detail-value">{user.username}</p>
                        </div>
                      </div>

                      <div className="detail-item">
                        <FiMail className="detail-icon" />
                        <div>
                          <span className="detail-label">Email</span>
                          <p className="detail-value">{user.email}</p>
                        </div>
                      </div>

                      {/* Column 2 */}
                      <div className="detail-item">
                        <FiPhone className="detail-icon" />
                        <div>
                          <span className="detail-label">Phone</span>
                          <p className="detail-value">{user.phone}</p>
                        </div>
                      </div>

                      <div className="detail-item">
                        <FiMapPin className="detail-icon" />
                        <div>
                          <span className="detail-label">Location</span>
                          <p className="detail-value">{user.district || 'Not Set'}</p>
                        </div>
                      </div>

                      {/* Column 3 */}
                      <div className="detail-item">
                        <FiInfo className="detail-icon" />
                        <div>
                          <span className="detail-label">Gender</span>
                          <p className="detail-value">{user.gender || 'Not Specified'}</p>
                        </div>
                      </div>

                      <div className="detail-item">
                        <FiCreditCard className="detail-icon" />
                        <div>
                          <span className="detail-label">National ID</span>
                          <p className="detail-value">{user.nationalIdNumber || 'Not Provided'}</p>
                        </div>
                      </div>

                      {/* Column 4 */}
                      <div className="detail-item">
                        <FiActivity className="detail-icon" />
                        <div>
                          <span className="detail-label">Account Status</span>
                          <p className="detail-value">
                            <span className={`status-indicator ${user.isBlocked ? 'blocked' : 'active'}`}>
                              {user.isBlocked ? 'Blocked' : 'Active'}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="action-buttons">
                      <button 
                        className={`action-btn ${user.userType === 'admin' ? 'danger' : 'primary'}`}
                        onClick={() => this.toggleAdminRole(user.username)}
                        disabled={!userType.includes('root')}
                      >
                        {user.userType === 'admin' ? <FiUserX /> : <FiUserCheck />}
                        {user.userType === 'admin' ? 'Demote' : 'Promote'}
                      </button>
                      
                      <button 
                        className={`action-btn ${user.isBlocked ? 'success' : 'danger'}`}
                        onClick={() => this.toggleBlockUser(user.username)}
                        disabled={user.userType === 'admin' && !userType.includes('root')}
                      >
                        {user.isBlocked ? <FiUnlock /> : <FiLock />}
                        {user.isBlocked ? 'Unblock' : 'Block'}
                      </button>
                      
                      <button 
                        className="action-btn secondary"
                        onClick={() => this.props.editCallback(
                          true, 
                          user.username, 
                          user.name, 
                          user.genderId, 
                          user.nationalIdNumber, 
                          user.email, 
                          user.phone
                        )}
                      >
                        <FiEdit2 />
                        Edit
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state glass-card">
                <div className="empty-content">
                  <FiUsers className="empty-icon" />
                  <h3>No users found</h3>
                  <p>Try adjusting your search or filter criteria</p>
                  <button 
                    className="refresh-btn" 
                    onClick={this.props.refreshCallback}
                  >
                    Refresh Data
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Floating Action Button */}
        <button 
          className="fab" 
          onClick={() => this.props.editCallback(true)}
          aria-label="Add new user"
        >
          <FiUserPlus />
        </button>
      </div>
    );
  }
}

export default DisplayUsers;