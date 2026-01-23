import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Phone, MessageCircle, MapPin, Clock, User, TrendingUp, Home, Search, ArrowUpDown, Inbox } from 'lucide-react';
import { FaMoneyBillWave } from 'react-icons/fa';
import Swal from 'sweetalert2';
import DollarWaveLoader from '../../../../util/loaders/loader';

const ManagementSavingsApplications = () => {
  const [applications, setApplications] = useState([]);
  const [filteredApplications, setFilteredApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState('desc'); // 'desc' or 'asc'

  useEffect(() => {
    fetchApplications();
  }, []);

  useEffect(() => {
    // Filter applications by name when search term changes
    const filtered = applications.filter(app =>
      app.applicant.fullname.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    // Sort applications by date
    const sorted = [...filtered].sort((a, b) => {
      const dateA = new Date(a.date_applied);
      const dateB = new Date(b.date_applied);
      return sortOrder === 'desc' ? dateB - dateA : dateA - dateB;
    });
    
    setFilteredApplications(sorted);
  }, [searchTerm, applications, sortOrder]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/getSavingsApplicationsForManagement');
      setApplications(response.data);
      setFilteredApplications(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching applications:', err);
      setError('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleDecline = async (payload) => {
  const result = await Swal.fire({
    icon: 'warning',
    title: 'Are you sure?',
    text: 'This action will decline the application and cannot be undone.',
    showCancelButton: true,
    confirmButtonColor: '#ef4444',
    cancelButtonColor: '#6b7280',
    confirmButtonText: 'Yes, decline it',
    cancelButtonText: 'Cancel',
  });

  if (!result.isConfirmed) return;

  try {
    await axios.post(`/api/declineSavingsApplication`, payload);
    fetchApplications();

    Swal.fire({
      icon: 'success',
      title: 'Declined',
      text: 'Application declined successfully.',
      confirmButtonColor: '#10b981',
    });
  } catch (error) {
    console.log('Error declining application:', error);

    Swal.fire({
      icon: 'error',
      title: 'Error',
      text: 'An error occurred while declining the application. Please try again later.',
      confirmButtonColor: '#ef4444',
    });
  }
};


  const handleApprove = async (application) => {
    const result = await Swal.fire({
      icon: 'warning',
      title: 'Are you sure?',
      text: 'This action will approve the application and cannot be undone.',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, approve it',
      cancelButtonText: 'Cancel',
    });

    if (!result.isConfirmed) return;

    try {
      await axios.post(`/api/approveSavingsApplication`, application);
      fetchApplications();

      Swal.fire({
        icon: 'success',
        title: 'Approved',
        text: 'Application approved successfully.',
        confirmButtonColor: '#10b981',
      });
    } catch (error) {
      console.log(`Error approving application: ${error}`);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'An error occurred while approving the application. Please try again later.',
        confirmButtonColor: '#ef4444',
      });
      
    }
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat().format(amount);
  };

  const calculateReturn = (amount, rate) => {
    return amount + (amount * rate / 100);
  };

  const openWhatsApp = (phone) => {
    const cleanPhone = phone.replace(/\D/g, '');
    window.open(`https://wa.me/${cleanPhone}`, '_blank');
  };

  const toggleSortOrder = () => {
    setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc');
  };

  if (loading) {
    return <DollarWaveLoader />;
  }

  if (error) {
    return (
      <div className="dark:bg-gray-900 min-h-screen flex items-center justify-center">
        <div className="dark:text-red-400 text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="dark:bg-gray-900 bg-gray-50 min-h-screen p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Search and Sort Header */}
        <div className="mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="relative flex-1 max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 dark:text-gray-400 text-gray-500" />
              </div>
              <input
                type="text"
                placeholder="Search by applicant name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full dark:bg-gray-800  dark:text-white text-gray-900 border dark:border-gray-700 border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
              />
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="dark:text-gray-400 text-gray-600 text-sm">
                  {filteredApplications.length} applications
                </span>
                <button
                  onClick={toggleSortOrder}
                  className="flex items-center space-x-2 px-3 py-2 bg-amber-500/30 dark:text-amber-400 text-amber-700 border dark:!border-amber-400 border-gray-300 rounded-lg hover:dark:bg-amber-800/50 hover:bg-amber-600/30 transition-colors"
                >
                  <ArrowUpDown className="h-4 w-4" />
                  <span className="text-sm">
                    {sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {
          filteredApplications.length === 0 ? (
          <div className="mt-20 flex flex-col items-center text-center 
                rounded-lg border !border-dashed 
                border-gray-300 dark:!border-gray-600
                text-gray-600 dark:text-gray-400
                p-8">
              <Inbox className="w-6 h-6 mb-3 opacity-70" />
              <p className="text-base font-medium">
                No new savings applications at the moment.
              </p>
            </div>


        ) : ( 
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredApplications.map((app) => {
            const returnAmount = calculateReturn(app.amount, app.savings_attributes.interest_rate);
            
            return (
              <div
                key={app.application_id}
                className="dark:bg-gray-800 rounded-lg shadow-sm border border-gray-400 dark:!border-0 p-4"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full dark:bg-amber-900/30 bg-amber-100 flex items-center justify-center">
                      <User className="w-4 h-4 dark:text-amber-500 text-amber-700" />
                    </div>
                    <div>
                      <h3 className="dark:text-white text-gray-900 font-medium text-sm">
                        {app.applicant.fullname}
                      </h3>
                      <div className="flex items-center dark:text-amber-400 text-amber-700 text-xs mt-0.5">
                        <Clock className="w-3 h-3 mr-1" />
                        Applied: {app.time_elapsed.display}
                      </div>
                    </div>
                  </div>
                  {app.is_edited && (
                    <span className="dark:text-amber-500 text-amber-700 text-xs font-medium">
                      Edited
                    </span>
                  ) || null}
                </div>

                {/* Financial Info - Compact */}
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center dark:text-gray-400 text-gray-600 text-xs">
                        <FaMoneyBillWave className="w-3 h-3 mr-1.5 dark:text-gray-400 text-gray-600" />
                        Amount
                    </div>
                    <div className="flex items-center dark:text-white text-gray-900 font-medium">
                      
                      MWK {formatAmount(app.amount)}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="dark:text-gray-400 text-gray-600 text-xs">Interest Rate</div>
                    <div className="dark:text-white text-gray-900 font-medium">
                      {app.savings_attributes.interest_rate}%
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="dark:text-gray-400 text-gray-600 text-xs">Total Return</div>
                    <div className="flex items-center dark:text-green-400 text-green-600 font-bold">
                      <TrendingUp className="w-3 h-3 mr-1.5" />
                      MWK {formatAmount(returnAmount)}
                    </div>
                  </div>
                </div>

                {/* Location & District */}
                <div className="mb-4 space-y-2 pt-2 border-t dark:border-gray-700 border-gray-200">
                  <div className="flex items-center dark:text-gray-400 text-gray-600 text-xs">
                    <Home className="w-3 h-3 mr-1.5" />
                    <span className="mr-2">Home District:</span>
                    <span className="dark:text-gray-300 text-gray-700 font-medium">
                      {app.applicant.district}
                    </span>
                  </div>

                  <div className="flex items-center dark:text-gray-400 text-gray-600 text-xs">
                    <MapPin className="w-3 h-3 mr-1.5" />
                    <span className="mr-2">Current In:</span>
                    <span className="dark:text-gray-300 text-gray-700 font-medium">
                      {app.residence_location}
                    </span>
                  </div>
                </div>

                {/* Contact Actions */}
                <div className="mb-4">
                  <div className="dark:text-gray-400 text-gray-600 text-xs mb-2">Contact</div>
                  <div className="flex items-center justify-between">
                    <span className="dark:text-gray-300 text-gray-700 text-sm font-medium">
                      {app.applicant.phone}
                    </span>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => window.open(`tel:${app.applicant.phone}`)}
                        className="w-8 h-8 rounded-lg dark:bg-gray-700 bg-gray-100 flex items-center justify-center hover:dark:bg-gray-600 hover:bg-gray-200"
                        title="Call"
                      >
                        <Phone className="w-3.5 h-3.5 dark:text-gray-300 text-gray-600" />
                      </button>
                      <button
                        onClick={() => openWhatsApp(app.applicant.phone)}
                        className="w-8 h-8 rounded-lg dark:bg-[#25D366]/20 bg-[#25D366]/10 flex items-center justify-center hover:dark:bg-[#25D366]/30 hover:bg-[#25D366]/20"
                        title="WhatsApp"
                      >
                        <MessageCircle className="w-3.5 h-3.5 dark:text-[#25D366] text-[#075E54]" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-2 pt-3 border-t dark:border-gray-700 border-gray-200">
                  <button className="flex-1 py-2 px-3 dark:bg-red-900/20 bg-red-50 dark:text-red-400 text-red-700 rounded text-sm font-medium hover:dark:bg-red-900/30 hover:bg-red-100"
                  onClick={() => handleDecline({applicationId: app.application_id, customerId: app.applicant.username})}
                  >
                    Decline
                  </button>
                  <button className="flex-1 py-2 px-3 dark:bg-green-900/20 bg-green-50 dark:text-green-400 text-green-700 rounded text-sm font-medium hover:dark:bg-green-900/30 hover:bg-green-100"
                  onClick={() => handleApprove(app)}
                  >
                    Accept
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        )}
      </div>
    </div>
  );
};

export default ManagementSavingsApplications;