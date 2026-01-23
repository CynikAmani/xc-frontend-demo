'use client';

import { useState, useEffect } from 'react';
import { MapPin, Calendar, Clock, TrendingUp, CheckCircle, User } from 'lucide-react';
import { FaMoneyBillWave } from 'react-icons/fa';
import axios from 'axios';

export default function SavingsApplicationsList() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/getSavingsApplications');
      setApplications(response.data);
      setError(null);
    } catch (err) {
      console.error('Error fetching applications:', err);
      setError(err.response?.data?.message || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  // Format date like "15 Jan, 2024"
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // Format time like "10:30 AM"
  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).toLowerCase();
  };

  // Format amount with MWK
  const formatAmount = (amount) => {
    return new Intl.NumberFormat('en-US').format(amount);
  };

  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="dark:!bg-gray-800 bg-white rounded-xl p-5 animate-pulse border dark:!border-gray-700 border-gray-200">
              <div className="flex items-center justify-between mb-5">
                <div className="h-8 w-20 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
                <div className="h-4 w-16 bg-gray-300 dark:bg-gray-700 rounded"></div>
              </div>
              <div className="space-y-4">
                <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-3/4"></div>
                <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-full"></div>
                <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-5/6"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full max-w-2xl mx-auto p-4">
        <div className="dark:bg-gray-800 bg-white rounded-xl p-6 text-center border dark:border-gray-700 border-gray-200 shadow-sm">
          <div className="dark:text-red-400 text-red-600 mb-4 font-medium text-sm">{error}</div>
          <button
            onClick={fetchApplications}
            className="dark:bg-amber-600 bg-amber-500 hover:opacity-90 text-white py-2.5 px-5 font-medium rounded-lg transition-all duration-200 text-sm"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (applications.length === 0) {
    return (
      <div className="w-full max-w-2xl mx-auto p-4">
        <div className="dark:bg-gray-800 bg-white rounded-xl p-8 text-center border dark:border-gray-700 border-gray-200 shadow-sm">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full dark:bg-gray-700/50 bg-gray-100 flex items-center justify-center">
            <FaMoneyBillWave className="w-8 h-8 dark:text-gray-400 text-gray-500" />
          </div>
          <h3 className="dark:text-gray-300 text-gray-700 font-medium mb-2">No Applications Yet</h3>
          <p className="dark:text-gray-500 text-gray-600 text-sm mb-4">You haven't submitted any savings applications yet.</p>
          <button className="text-sm dark:text-amber-400 text-amber-600 hover:underline">
            Apply for savings
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl px-2 md:px-4">
      <div className="mb-6">
        <h2 className="dark:text-white text-gray-900 text-xl font-semibold">Your Savings Applications</h2>
        <p className="dark:text-gray-400 text-gray-500 text-sm mt-1">
          {applications.length} application{applications.length !== 1 ? 's' : ''} submitted
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-4">
        {applications.map((app) => (
          <div 
            key={app.application_id} 
            className="group dark:!bg-gray-800 bg-white rounded-xl border dark:!border-gray-700 border-gray-200 p-5 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
          >
            {/* Header with Status and Time */}
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full dark:bg-amber-900/30 bg-amber-100 flex items-center justify-center">
                  <User className="w-4 h-4 dark:text-amber-500 text-amber-700" />
                </div>
                <div>
                  <div className="flex items-center dark:text-amber-400 text-amber-700 text-xs font-medium">
                    <Clock className="w-3 h-3 mr-1" />
                    {app.time_elapsed.display}
                  </div>
                </div>
              </div>
              {app.is_edited && (
                <span className="dark:text-amber-500 text-amber-700 text-xs font-medium px-2 py-1 dark:bg-amber-900/30 bg-amber-100 rounded-full">
                  Edited
                </span>
              ) || null}
            </div>

            {/* Main Content */}
            <div className="space-y-5">
              {/* Amount Section */}
              <div className="space-y-2">
                <div className="flex items-center dark:text-gray-400 text-gray-600 text-xs">
                  <FaMoneyBillWave className="w-3.5 h-3.5 mr-1.5 dark:text-gray-400 text-gray-600" />
                  Amount
                </div>
                <div className="dark:bg-gray-900/50 bg-gray-50 p-3 rounded-lg border dark:!border-gray-700 border-gray-200">
                  <div className="dark:text-white text-gray-900 text-lg font-bold">
                    MWK {formatAmount(app.amount)}
                  </div>
                </div>
              </div>

              {/* Location Section */}
              <div className="space-y-2">
                <div className="flex items-center dark:text-gray-400 text-gray-600 text-xs">
                  <MapPin className="w-3.5 h-3.5 mr-1.5" />
                  Location
                </div>
                <div className="dark:text-gray-300 text-gray-700 text-sm font-medium px-3 py-2 dark:bg-gray-900/30 bg-gray-100 rounded-lg">
                  {app.residence_location}
                </div>
              </div>

              {/* Date Section */}
              <div className="space-y-2 pt-3 border-t dark:border-gray-700 border-gray-200">
                <div className="flex items-center dark:text-gray-400 text-gray-600 text-xs">
                  <Calendar className="w-3.5 h-3.5 mr-1.5" />
                  Applied On
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="dark:text-gray-300 text-gray-700 text-sm font-medium">
                      {formatDate(app.date_applied)}
                    </div>
                    <div className="dark:text-gray-400 text-gray-500 text-xs">
                      {formatTime(app.date_applied)}
                    </div>
                  </div>
                  <div className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                    app.is_edited 
                      ? 'dark:bg-blue-900/30 bg-blue-100 dark:text-blue-400 text-blue-700'
                      : 'dark:bg-green-900/30 bg-green-100 dark:text-green-400 text-green-700'
                  }`}>
                    {app.is_edited ? 'Updated' : 'Submitted'}
                  </div>
                </div>
              </div>

              {/* Status Footer */}
              <div className="pt-4 border-t dark:border-gray-700 border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center dark:text-gray-400 text-gray-600 text-xs">
                    <TrendingUp className="w-3.5 h-3.5 mr-1.5" />
                    Status
                  </div>
                  <div className="flex items-center dark:text-amber-400 text-amber-700 text-xs font-medium">
                    <CheckCircle className="w-3.5 h-3.5 mr-1.5" />
                    Under Review
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}