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
       activeTab: 'new'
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
  

  getUserNotifications = async () => {
    try {
      const response = await axios.get('/api/getUserNotifications');
      const notifications = response.data;
  
      // Extract IDs of unviewed notifications
      const unviewedNotificationIds = notifications
        .filter((notification) => !notification.is_viewed)
        .map((notification) => notification.id);
  
      this.setState({ 
        notifications, 
        unviewedNotificationIds, 
        loading: false 
      });
    } catch (error) {
      const statusCode = error.response.status;
      if (statusCode === 401) {
        handleRedirect('/auth/login');
      }else{
      console.error('Error fetching notifications:', error.message);
      Swal.fire('Error!', 'Failed to fetch notifications. Please try again.', 'error');
      this.setState({ loading: false });
      }
    }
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

        this.setState({ markedNotifications: [] });

        this.getUserNotifications();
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
        this.getUserNotifications();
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
    const { notifications, markedNotifications, loading, activeTab } = this.state;

    if (loading) {
      return <DollarWaveLoader />;
    }

    const newNotifications = notifications.filter((n) => !n.is_viewed);
    const viewedNotifications = notifications.filter((n) => n.is_viewed);

    if (!newNotifications.length && !viewedNotifications.length) {
      return (
        <div className="notifications-empty-state">
          <i className="bi bi-bell-slash"></i>
          <h3>No Notifications</h3>
          <p>You do not have any notifications at the moment</p>
        </div>
      );
    }

    return (
      <div className="notifications-container">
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
          {activeTab === 'new' && (
            newNotifications.length > 0 ? (
              newNotifications.map(notification => this.renderNotificationCard(notification))
            ) : (
              <div className="notifications-empty-tab">
                <i className="bi bi-check-circle"></i>
                <p>No new notifications</p>
              </div>
            )
          )}

          {activeTab === 'viewed' && (
            viewedNotifications.length > 0 ? (
              viewedNotifications.map(notification => this.renderNotificationCard(notification))
            ) : (
              <div className="notifications-empty-tab">
                <i className="bi bi-check-circle"></i>
                <p>No viewed notifications</p>
              </div>
            )
          )}
        </div>
      </div>
    );
  }
}

export default Notifications;