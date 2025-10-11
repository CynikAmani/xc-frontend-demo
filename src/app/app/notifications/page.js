'use client';
import React, { Component } from 'react';
import DollarWaveLoader from '../../../util/loaders/loader';
import { formatDate } from '../../../util/formatDate';
import axios from 'axios';
import Swal from 'sweetalert2';
import { handleRedirect } from '../../../util/redirect';
import './style.css';

class Notifications extends Component {
  constructor(props) {
    super(props);

    this.state = {
      notifications: [],
      markedNotifications: [], // To store IDs of marked notifications
      unviewedNotificationIds: [], // To store IDs of unviewed notifications
      loading: true,
      loadingMore: false,
      activeTab: 'new',
      hasMore: true,
      lastId: null
    };
  }

  componentDidMount = () => {
    this.getUserNotifications();
  };

  componentWillUnmount = () => {
    const { unviewedNotificationIds } = this.state;
  
    if (unviewedNotificationIds.length > 0) {
      axios
        .put('/api/markViewedNotifications', { notificationIds: unviewedNotificationIds })
        .catch((error) => {
          console.error('Failed to mark viewed notifications:', error.message);
        });
    }
  };

  getUserNotifications = async (loadMore = false) => {
    try {
      if (loadMore) {
        this.setState({ loadingMore: true });
      } else {
        this.setState({ loading: true });
      }

      const { lastId } = this.state;
      const params = {};
      
      if (loadMore && lastId) {
        params.lastId = lastId;
      }

      const response = await axios.get('/api/getUserNotifications', { params });
      const newNotifications = response.data;

      if (newNotifications.length === 0) {
        this.setState({ hasMore: false });
        if (loadMore) {
          this.setState({ loadingMore: false });
        } else {
          this.setState({ loading: false });
        }
        return;
      }

      // Extract IDs of unviewed notifications from new data
      const newUnviewedNotificationIds = newNotifications
        .filter((notification) => !notification.is_viewed)
        .map((notification) => notification.id);

      this.setState((prevState) => {
        const notifications = loadMore 
          ? [...prevState.notifications, ...newNotifications]
          : newNotifications;

        const unviewedNotificationIds = loadMore
          ? [...prevState.unviewedNotificationIds, ...newUnviewedNotificationIds]
          : newUnviewedNotificationIds;

        // Set lastId to the smallest ID from the new batch (since we're ordering DESC)
        const newLastId = newNotifications[newNotifications.length - 1].id;

        return {
          notifications,
          unviewedNotificationIds,
          lastId: newLastId,
          hasMore: newNotifications.length >= 20, // Assuming limit is 20
          loading: false,
          loadingMore: false
        };
      });

    } catch (error) {
      const statusCode = error.response?.status;
      if (statusCode === 401) {
        handleRedirect('/auth/login');
      } else {
        console.error('Error fetching notifications:', error.message);
        Swal.fire('Error!', 'Failed to fetch notifications. Please try again.', 'error');
      }
      this.setState({ 
        loading: false, 
        loadingMore: false 
      });
    }
  };

  handleLoadMore = () => {
    this.getUserNotifications(true);
  };

  toggleMarkNotification = (notificationId) => {
    this.setState((prevState) => {
      const isMarked = prevState.markedNotifications.includes(notificationId);
      const markedNotifications = isMarked
        ? prevState.markedNotifications.filter((id) => id !== notificationId)
        : [...prevState.markedNotifications, notificationId];

      return { markedNotifications };
    });
  };

  toggleSelectAll = () => {
    this.setState((prevState) => {
      const allSelected =
        prevState.notifications.length === prevState.markedNotifications.length;
      const markedNotifications = allSelected
        ? []
        : prevState.notifications.map((n) => n.id);

      return { markedNotifications };
    });
  };

  deleteMarkedNotifications = async () => {
    try {
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: `This will permanently delete ${this.state.markedNotifications.length} notification(s).`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete them!',
        cancelButtonText: 'Cancel',
      });

      if (result.isConfirmed) {
        const notificationIds = this.state.markedNotifications;
        await axios.delete('/api/deleteNotifications', {
          data: { notificationIds },
        });
        Swal.fire(
          'Deleted!',
          `${notificationIds.length} notification(s) have been deleted successfully.`,
          'success'
        );

        this.setState({ 
          markedNotifications: [],
          // Reset pagination state and reload from beginning
          lastId: null,
          hasMore: true
        });

        this.getUserNotifications(false);
      }
    } catch (error) {
      console.error(error);
      Swal.fire(
        'Error!',
        'We encountered a problem while deleting the notifications. Please try again later.',
        'error'
      );
    }
  };

  deleteNotification = async (notificationId) => {
    try {
      const result = await Swal.fire({
        title: 'Are you sure?',
        text: 'This action will permanently delete the notification.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'Cancel',
      });

      if (result.isConfirmed) {
        await axios.delete('/api/deleteNotification', {
          data: { notificationId },
        });
        Swal.fire(
          'Deleted!',
          'The notification has been deleted successfully.',
          'success'
        );
        
        // Reset pagination state and reload from beginning since deletion changes the dataset
        this.setState({ 
          lastId: null,
          hasMore: true
        });
        this.getUserNotifications(false);
      }
    } catch (error) {
      console.error(error);
      Swal.fire(
        'Error!',
        'We encountered a problem while deleting the notification. Please try again later.',
        'error'
      );
    }
  };

  renderNotificationIcon(type) {
    const iconMap = {
      reminder: { icon: 'bi-bell-fill', color: 'text-warning' },
      alert: { icon: 'bi-exclamation-triangle-fill', color: 'text-danger' },
      info: { icon: 'bi-info-circle-fill', color: 'text-info' },
      default: { icon: 'bi-chat-dots-fill', color: 'text-secondary' }
    };

    const { icon, color } = iconMap[type.toLowerCase()] || iconMap.default;
    return <i className={`bi ${icon} ${color} notification-icon`}></i>;
  }

  renderNotificationCard(notification) {
    const isMarked = this.state.markedNotifications.includes(notification.id);
    const isNew = !notification.is_viewed;

    return (
      <div
        key={notification.id}
        className={`notification-card ${isMarked ? 'marked' : ''} ${isNew ? 'unread' : ''}`}
        onClick={() => this.toggleMarkNotification(notification.id)}
        onContextMenu={(e) => {
          e.preventDefault();
          this.toggleMarkNotification(notification.id);
        }}
      >
        <div className="notification-header">
          <div className="notification-type">
            {this.renderNotificationIcon(notification.type)}
            <span className="notification-type-label">{notification.type}</span>
            {isNew && <span className="notification-badge">New</span>}
          </div>
          <button
            className="notification-delete-btn"
            onClick={(e) => {
              e.stopPropagation();
              this.deleteNotification(notification.id);
            }}
          >
            <i className="bi bi-trash"></i> Delete
          </button>
        </div>
        <div className="notification-content">
          {notification.content}
        </div>
        <div className="notification-footer">
          <span className="notification-date">
            <i className="bi bi-clock"></i> {formatDate(notification.date)}
          </span>
          {isMarked && (
            <span className="notification-marked">
              <i className="bi bi-check-circle-fill"></i> Selected
            </span>
          )}
        </div>
      </div>
    );
  }

  render() {
    const { 
      notifications, 
      markedNotifications, 
      loading, 
      loadingMore, 
      activeTab, 
      hasMore 
    } = this.state;

    if (loading) {
      return <DollarWaveLoader />;
    }

    const newNotifications = notifications.filter((n) => !n.is_viewed);
    const viewedNotifications = notifications.filter((n) => n.is_viewed);

    const currentTabNotifications = activeTab === 'new' ? newNotifications : viewedNotifications;

    if (!notifications.length && !loading) {
      return (
        <div className="notifications-empty-state">
          <i className="bi bi-bell-slash"></i>
          <h3>No Notifications</h3>
          <p>You do not have any notifications at the moment</p>
        </div>
      );
    }

    return (
      <div className="notifications-container pb-5">
        <div className="notifications-tabs">
          <button
            className={`notifications-tab ${activeTab === 'new' ? 'active' : ''}`}
            onClick={() => this.setState({ activeTab: 'new' })}
          >
            New ({newNotifications.length})
          </button>
          <button
            className={`notifications-tab ${activeTab === 'viewed' ? 'active' : ''}`}
            onClick={() => this.setState({ activeTab: 'viewed' })}
          >
            Viewed ({viewedNotifications.length})
          </button>
        </div>

        {markedNotifications.length > 0 && (
          <div className="notifications-actions">
            <button
              className="notifications-delete-btn"
              onClick={this.deleteMarkedNotifications}
            >
              <i className="bi bi-trash-fill"></i> Delete Selected ({markedNotifications.length})
            </button>
            <button
              className="notifications-select-btn"
              onClick={this.toggleSelectAll}
            >
              {notifications.length === markedNotifications.length ? (
                <>
                  <i className="bi bi-dash-circle"></i> Deselect All
                </>
              ) : (
                <>
                  <i className="bi bi-check-circle"></i> Select All
                </>
              )}
            </button>
          </div>
        )}

        <div className="notifications-list">
          {currentTabNotifications.length > 0 ? (
            currentTabNotifications.map(notification => this.renderNotificationCard(notification))
          ) : (
            <div className="notifications-empty-tab">
              <i className="bi bi-check-circle"></i>
              <p>No {activeTab} notifications</p>
            </div>
          )}
        </div>

        {hasMore && currentTabNotifications.length ? (
          <div className="notifications-load-more flex justify-center mt-2 mb-5">
            <button
              className="btn bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md flex items-center gap-2"
              onClick={this.handleLoadMore}
              disabled={loadingMore}
            >
              {loadingMore ? (
                <>
                  <i className="bi bi-arrow-repeat spin"></i> Loading...
                </>
              ) : (
                <>
                  <i className="bi bi-plus-circle"></i> Load More
                </>
              )}
            </button>
          </div>
        ) : null }

        {loadingMore && (
          <div className="notifications-loading-more">
            <DollarWaveLoader />
          </div>
        )}
      </div>
    );
  }
}

export default Notifications;