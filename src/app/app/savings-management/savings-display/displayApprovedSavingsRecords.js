import { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Phone, MessageCircle, MapPin, Clock, HandCoins, User, TrendingUp, Home, Search, ArrowUpDown, Inbox, Calendar, Timer, CheckCircle, AlertCircle } from 'lucide-react';
import { FaMoneyBillWave } from 'react-icons/fa';
import DollarWaveLoader from '../../../../util/loaders/loader';
import Swal from 'sweetalert2';

const ApprovedSavingsRecords = ({ filter = 'active' }) => {
  const [savings, setSavings] = useState([]);
  const [filteredSavings, setFilteredSavings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchSavingsRecords();
  }, [filter]);

  useEffect(() => {
    // Filter savings by name when search term changes
    const filtered = savings.filter(record =>
      record.applicant.fullname.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredSavings(filtered);
  }, [searchTerm, savings]);

  const fetchSavingsRecords = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`/api/getSavingsRecords/${filter}`);
      setSavings(response.data.data || []);
      setFilteredSavings(response.data.data || []);
      setError('');
    } catch (err) {
      console.error('Error fetching savings records:', err);
      setError('Failed to load savings records');
    } finally {
      setLoading(false);
    }
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat().format(amount);
  };

  const openWhatsApp = (phone) => {
    const cleanPhone = phone.replace(/\D/g, '');
    window.open(`https://wa.me/${cleanPhone}`, '_blank');
  };

  const handleWithdraw = async (savingsRecord) => {
    const result = await Swal.fire({
      icon: 'question',
      title: 'Process Withdrawal?',
      text: 'This action will mark this savings record as withdrawn, make sure the payment to the customer has been made.',
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, process withdrawal',
      cancelButtonText: 'Cancel',
    });

    if (!result.isConfirmed) return;

    try {
      // API call to process withdrawal
      await axios.post('/api/withdrawMaturedSavings', { savingsRecord });
      fetchSavingsRecords();

      Swal.fire({
        icon: 'success',
        title: 'Withdrawal Processed',
        text: 'Payment has been processed successfully.',
        confirmButtonColor: '#10b981',
      });
    } catch (error) {
      console.log(`Error processing withdrawal: ${error}`);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'An error occurred while processing the withdrawal.',
        confirmButtonColor: '#ef4444',
      });
    }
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
        {/* Header with Search */}
        <div className="mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="dark:text-white text-gray-900 text-xl font-semibold">
                {filter === 'active' ? 'Active Savings' : 'Matured Savings'}
              </h1>
              <p className="dark:text-gray-400 text-gray-500 text-sm mt-1">
                {filteredSavings.length} records found
              </p>
            </div>
            
            <div className="relative flex-1 max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 dark:text-gray-400 text-gray-500" />
              </div>
              <input
                type="text"
                placeholder="Search by applicant name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full dark:bg-gray-800 dark:text-white text-gray-900 border dark:border-gray-700 border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none transition-all"
              />
            </div>
          </div>
        </div>

        {filteredSavings.length === 0 ? (
          <div className="mt-20 flex flex-col items-center text-center 
                rounded-lg border !border-dashed 
                border-gray-300 dark:!border-gray-600
                text-gray-600 dark:text-gray-400
                p-8">
            <Inbox className="w-6 h-6 mb-3 opacity-70" />
            <p className="text-base font-medium">
              {filter === 'active' 
                ? 'No active savings records at the moment.'
                : 'No matured savings records available at the moment.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3  gap-4">
            {filteredSavings.map((record) => (
              <div
                key={record.savings_id}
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
                        {record.applicant.fullname}
                      </h3>
                      <div className="flex items-center dark:text-gray-400 text-gray-500 text-xs mt-0.5">
                        {filter === 'active' ? (
                          <>
                            <Timer className="w-3 h-3 mr-1" />
                            <span className="dark:text-amber-400 text-amber-700">
                              Matures in: {record.time_remaining?.display}
                            </span>
                          </>
                        ) : (
                          <>
                            <CheckCircle className="w-3 h-3 mr-1 text-green-500" />
                            <span className="dark:text-green-400 text-green-600 font-medium">
                              {record.is_withdrawn ? 'Withdrawn' : 'Ready for withdrawal'}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  {/* Status Badge */}
                  <div className={`text-xs font-medium px-2 py-1 rounded-full ${
                    filter === 'active' 
                      ? 'dark:bg-blue-900/30 bg-blue-100 dark:text-blue-400 text-blue-700'
                      : 'dark:bg-green-900/30 bg-green-100 dark:text-green-400 text-green-700'
                  }`}>
                    {filter === 'active' ? 'Active' : 'Matured'}
                  </div>
                </div>

                {/* Financial Info */}
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center dark:text-gray-400 text-gray-600 text-xs">
                      <FaMoneyBillWave className="w-3 h-3 mr-1.5 dark:text-gray-400 text-gray-600" />
                      Amount Saved
                    </div>
                    <div className="dark:text-white text-gray-900 font-medium">
                      MWK {formatAmount(record.amount_saved)}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="dark:text-gray-400 text-gray-600 text-xs">
                      Interest Rate
                    </div>
                    <div className="dark:text-white text-gray-900 font-medium">
                      {record.interest_rate}%
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t dark:border-gray-700 border-gray-200">
                    <div className="dark:text-gray-400 text-gray-600 text-xs">
                      Total Return
                    </div>
                    <div className="flex items-center dark:text-green-400 text-green-600 font-bold">
                      <TrendingUp className="w-3 h-3 mr-1.5" />
                      MWK {formatAmount(record.return_amount)}
                    </div>
                  </div>
                </div>

                {/* Dates */}
                <div className="mb-4 space-y-2 pt-2 border-t dark:border-gray-700 border-gray-200">
                  <div className="flex items-center dark:text-gray-400 text-gray-600 text-xs">
                    <Calendar className="w-3 h-3 mr-1.5" />
                    <span className="mr-2">Started:</span>
                    <span className="dark:text-gray-300 text-gray-700 font-medium">
                      {record.dates.start_date}
                    </span>
                  </div>

                  <div className="flex items-center dark:text-gray-400 text-gray-600 text-xs">
                    <Calendar className="w-3 h-3 mr-1.5" />
                    <span className="mr-2"> {filter === 'active' ? 'Matures in' : 'Matured'}:</span>
                    <span className={`font-medium ${
                      filter === 'active' 
                        ? 'dark:text-amber-400 text-amber-700'
                        : 'dark:text-green-400 text-green-600'
                    }`}>
                      {record.dates.return_date}
                    </span>
                  </div>
                </div>

                {/* District & Contact */}
                <div className="mb-4 space-y-2">
                  <div className="flex items-center dark:text-gray-400 text-gray-600 text-xs">
                    <Home className="w-3 h-3 mr-1.5" />
                    <span className="mr-2">District:</span>
                    <span className="dark:text-gray-300 text-gray-700 font-medium">
                      {record.applicant.district}
                    </span>
                  </div>

                  <div className="dark:text-gray-400 text-gray-600 text-xs mb-1">Contact</div>
                  <div className="flex items-center justify-between">
                    <span className="dark:text-gray-300 text-gray-700 text-sm font-medium">
                      {record.applicant.phone}
                    </span>
                    <div className="flex space-x-2">
                      <button
                        onClick={() => window.open(`tel:${record.applicant.phone}`)}
                        className="w-8 h-8 rounded-lg dark:bg-gray-700 bg-gray-100 flex items-center justify-center hover:dark:bg-gray-600 hover:bg-gray-200"
                        title="Call"
                      >
                        <Phone className="w-3.5 h-3.5 dark:text-gray-300 text-gray-600" />
                      </button>
                      <button
                        onClick={() => openWhatsApp(record.applicant.phone)}
                        className="w-8 h-8 rounded-lg dark:bg-[#25D366]/20 bg-[#25D366]/10 flex items-center justify-center hover:dark:bg-[#25D366]/30 hover:bg-[#25D366]/20"
                        title="WhatsApp"
                      >
                        <MessageCircle className="w-3.5 h-3.5 dark:text-[#25D366] text-[#075E54]" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                {filter === 'matured' && !record.is_withdrawn ? (
                  <div className="pt-3 border-t dark:border-gray-700 border-gray-200">
                    
                   <button
                      onClick={() => handleWithdraw(record)}
                      className="w-full py-2.5 px-4 dark:bg-amber-700/20 bg-amber-100 dark:text-amber-400 text-amber-700 rounded-lg text-sm font-medium hover:dark:bg-amber-900/30 hover:bg-amber-200 flex items-center justify-center border !border-amber-700 dark:!border-amber-400"
                    >
                      <HandCoins className="w-4 h-4 mr-2" />
                      Process Withdrawal
                    </button>
                  </div>
                ) : record.is_withdrawn ? (
                  <div className="pt-3 border-t dark:border-gray-700 border-gray-200">
                    <div className="w-full py-2.5 px-4 dark:bg-gray-900/50 bg-gray-100 rounded-lg text-sm font-medium flex items-center justify-center dark:text-gray-400 text-gray-600">
                      <CheckCircle className="w-4 h-4 mr-2 text-amber-500" />
                      Withdrawn on: {record.dates.date_withdrawn}
                    </div>
                  </div>
                ) : (
                  <div></div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ApprovedSavingsRecords;