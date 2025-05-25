import React, { useState, useEffect, useMemo, useCallback } from 'react';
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

// Define UserCard component outside DisplayUsers
// This improves code organization and helps with React DevTools debugging.
const UserCard = React.memo(({ user, expandedCards, toggleCardExpand, toggleAdminRole, toggleBlockUser, editCallback, userType }) => {
  const isExpanded = !!expandedCards[user.username];
  
  return (
    <div className={`user-card ${isExpanded ? 'expanded' : ''}`}>
      <div className="card-gradient"></div>
      
      <div className="user-card-header" onClick={() => toggleCardExpand(user.username)}>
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
          className={`expand-btn ${isExpanded ? 'expanded' : ''}`}
          onClick={(e) => {
            e.stopPropagation(); // Prevent card from collapsing when button is clicked
            toggleCardExpand(user.username);
          }}
          aria-label={isExpanded ? 'Collapse details' : 'Expand details'}
        >
          {isExpanded ? <FiChevronUp /> : <FiChevronDown />}
        </button>
      </div>

      {isExpanded && (
        <div className="user-details-container expanded">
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
          
          <div className="action-buttons">
            <button 
              className={`action-btn ${user.userType === 'admin' ? 'danger' : 'primary'}`}
              onClick={() => toggleAdminRole(user.username)}
              disabled={!userType.includes('root')}
            >
              {user.userType === 'admin' ? <FiUserX /> : <FiUserCheck />}
              {user.userType === 'admin' ? 'Demote' : 'Promote'}
            </button>
            
            <button 
              className={`action-btn ${user.isBlocked ? 'success' : 'danger'}`}
              onClick={() => toggleBlockUser(user.username)}
              disabled={user.userType === 'admin' && !userType.includes('root')}
            >
              {user.isBlocked ? <FiUnlock /> : <FiLock />}
              {user.isBlocked ? 'Unblock' : 'Block'}
            </button>
            
            <button 
              className="action-btn secondary"
              onClick={() => editCallback(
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
      )}
    </div>
  );
});

// Explicitly set displayName for UserCard for better debugging in React DevTools
UserCard.displayName = 'UserCard';

const DisplayUsers = ({ users, refreshCallback, editCallback }) => {
  // State management
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [userType, setUserType] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
  const [expandedCards, setExpandedCards] = useState({});
  const [loading, setLoading] = useState(true);

  // Memoized filtered and sorted users to prevent unnecessary re-calculations
  const filteredUsers = useMemo(() => {
    return users.filter(user => {
      // Exclude 'root' users from the display
      if (user.userType.includes('root')) return false;
      // Apply filters based on 'blocked', 'admin', or 'customer' status
      if (filter === 'blocked' && !user.isBlocked) return false;
      if (filter === 'admin' && user.userType !== 'admin') return false;
      if (filter === 'customer' && user.userType !== 'customer') return false;
      // Apply search query filter
      if (searchQuery && 
          !user.name.toLowerCase().includes(searchQuery.toLowerCase()) && 
          !user.username.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      // Sort users based on the current sort configuration
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];
      
      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  }, [users, filter, searchQuery, sortConfig]);

  // Fetch user type on component mount
  useEffect(() => {
    const fetchUserType = async () => {
      try {
        const response = await axios.get('/api/getUserType');
        setUserType(response.data.userType);
      } catch (error) {
        console.error('Error fetching user type:', error);
        Swal.fire({
          title: 'Error',
          text: 'Failed to load user permissions',
          icon: 'error',
          background: 'var(--card-bg)',
          color: 'var(--text)'
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUserType();
  }, []);

  // Handlers with useCallback to prevent unnecessary re-renders when passed to children
  const handleFilterChange = useCallback((value) => {
    setFilter(value);
  }, []);

  const handleSearchChange = useCallback((e) => {
    setSearchQuery(e.target.value);
  }, []);

  const handleSort = useCallback((key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  }, []);

  const toggleAdminRole = useCallback(async (username) => {
    try {
      await Swal.fire({
        title: 'Confirm Action',
        text: `Are you sure you want to change the admin role for ${username}?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, proceed!',
        background: 'var(--card-bg)',
        color: 'var(--text)'
      }).then(async (result) => {
        if (result.isConfirmed) {
          await axios.post('/api/toggleAdminRole', { userId: username });
          refreshCallback();
          Swal.fire({
            title: 'Success!',
            text: `Admin role status changed for ${username}`,
            icon: 'success',
            background: 'var(--card-bg)',
            color: 'var(--text)'
          });
        }
      });
    } catch (error) {
      console.error('Error toggling admin role:', error);
      Swal.fire({
        title: 'Error',
        text: 'There was an error changing admin role status',
        icon: 'error',
        background: 'var(--card-bg)',
        color: 'var(--text)'
      });
    }
  }, [refreshCallback]);

  const toggleBlockUser = useCallback(async (username) => {
    try {
      await Swal.fire({
        title: 'Confirm Action',
        text: `Are you sure you want to change the block status for ${username}?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, proceed!',
        background: 'var(--card-bg)',
        color: 'var(--text)'
      }).then(async (result) => {
        if (result.isConfirmed) {
          await axios.post('/api/toggleBlockUser', { userId: username });
          refreshCallback();
          Swal.fire({
            title: 'Success!',
            text: `Block status changed for ${username}`,
            icon: 'success',
            background: 'var(--card-bg)',
            color: 'var(--text)'
          });
        }
      });
    } catch (error) {
      console.error('Error toggling block status:', error);
      Swal.fire({
        title: 'Error',
        text: 'There was an error changing block status',
        icon: 'error',
        background: 'var(--card-bg)',
        color: 'var(--text)'
      });
    }
  }, [refreshCallback]);

  const toggleCardExpand = useCallback((userId) => {
    setExpandedCards(prev => ({
      ...prev,
      [userId]: !prev[userId]
    }));
  }, []);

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
            onChange={handleSearchChange}
          />
        </div>

        <div className="filter-sort-container">
          <DropdownMenu 
            options={[
              { id: 'all', label: 'All Users' },
              { id: 'blocked', label: 'Blocked Users' },
              { id: 'admin', label: 'Admin Users' },
              { id: 'customer', label: 'Customer Users' }
            ]}
            onSelect={handleFilterChange}
            variant="luxury"
          />

          <div className="sort-options">
            <button 
              className={`sort-btn ${sortConfig.key === 'name' ? 'active' : ''}`}
              onClick={() => handleSort('name')}
            >
              Name 
              {sortConfig.key === 'name' && (
                sortConfig.direction === 'asc' ? <FiChevronUp /> : <FiChevronDown />
              )}
            </button>
            <button 
              className={`sort-btn ${sortConfig.key === 'userType' ? 'active' : ''}`}
              onClick={() => handleSort('userType')}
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
      {loading ? (
        <div className="loading-state glass-card">
          <div className="loading-spinner"></div>
          <p>Loading user data...</p>
        </div>
      ) : (
        /* User Cards Grid */
        <div className="user-grid">
          {filteredUsers.length > 0 ? (
            filteredUsers.map((user) => (
              <UserCard 
                key={user.username} 
                user={user} 
                expandedCards={expandedCards} 
                toggleCardExpand={toggleCardExpand}
                toggleAdminRole={toggleAdminRole}
                toggleBlockUser={toggleBlockUser}
                editCallback={editCallback}
                userType={userType}
              />
            ))
          ) : (
            <div className="empty-state glass-card">
              <div className="empty-content">
                <FiUsers className="empty-icon" />
                <h3>No users found</h3>
                <p>Try adjusting your search or filter criteria</p>
                <button 
                  className="refresh-btn" 
                  onClick={refreshCallback}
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
        onClick={() => editCallback(true)}
        aria-label="Add new user"
      >
        <FiUserPlus />
      </button>
    </div>
  );
};

// Explicitly set displayName for DisplayUsers as well, good for React DevTools
DisplayUsers.displayName = 'DisplayUsers';

export default React.memo(DisplayUsers);