import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Calendar, Clock, TrendingUp, Timer, CheckCircle, Wallet, Filter, ChevronDown, Check } from 'lucide-react';
import { FaMoneyBillWave } from 'react-icons/fa';
import DollarWaveLoader from '../../../../util/loaders/loader';

const CustomerApprovedSavings = () => {
  const [savings, setSavings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('active');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const filters = [
    { id: 'active', label: 'Active Savings', icon: Timer, color: 'amber' },
    { id: 'matured', label: 'Matured Savings', icon: CheckCircle, color: 'green' },
    { id: 'withdrawn', label: 'Withdrawn Savings', icon: Wallet, color: 'gray' }
  ];

  const activeFilter = filters.find(f => f.id === filter);

  useEffect(() => {
    fetchSavings();
  }, [filter]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchSavings = async () => {
    try {
      setLoading(true);
      const response = await axios.post('/api/getCustomerApprovedSavings', {
        filter: filter
      });
      setSavings(response.data.data || []);
      setError('');
    } catch (err) {
      console.error('Error fetching savings:', err);
      setError('Failed to load savings');
    } finally {
      setLoading(false);
    }
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat().format(amount);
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
        {/* Header with Filter */}
        <div className="mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="dark:text-white text-gray-900 text-xl font-semibold">
                My Savings
              </h1>
              <p className="dark:text-gray-400 text-gray-500 text-sm mt-1">
                {savings.length} record{savings.length !== 1 ? 's' : ''} found
              </p>
            </div>
            
            {/* Custom Dropdown */}
            <div className="flex flex-col" ref={dropdownRef}>
              <label className="dark:text-gray-400 text-gray-600 text-xs font-medium mb-1">
                <Filter className="w-3 h-3 inline mr-1" />
                Filter by status
              </label>
              
              <div className="relative max-w-xs">
                {/* Selected Filter Button */}
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="!border-gray-400 dark:!border-gray-700 !border w-full dark:!bg-gray-800 !bg-white rounded-lg px-4 py-2.5 flex items-center justify-between hover:!border-amber-500 dark:hover:!border-amber-400 transition-all group"
                >
                  <div className="flex items-center space-x-3">
                    {activeFilter && (
                      <>
                        <activeFilter.icon className={`w-4 h-4 ${
                          activeFilter.color === 'amber' 
                            ? 'dark:text-amber-400 text-amber-600'
                            : activeFilter.color === 'green'
                            ? 'dark:text-green-400 text-green-600'
                            : 'dark:text-gray-400 text-gray-600'
                        }`} />
                        <span className="dark:text-white text-gray-900 font-medium">
                          {activeFilter.label}
                        </span>
                      </>
                    )}
                  </div>
                  <ChevronDown className={`w-4 h-4 dark:text-gray-400 text-gray-600 transition-transform duration-200 ${
                    dropdownOpen ? 'rotate-180' : ''
                  }`} />
                </button>

                {/* Dropdown Menu */}
                {dropdownOpen && (
                  <div className="absolute z-50 w-full mt-1 dark:!bg-gray-800 !bg-white rounded-lg shadow-xl border !border-gray-300 dark:!border-gray-700 overflow-hidden">
                    {filters.map((filterOption) => {
                      const Icon = filterOption.icon;
                      const isActive = filter === filterOption.id;
                      
                      return (
                        <button
                          key={filterOption.id}
                          onClick={() => {
                            setFilter(filterOption.id);
                            setDropdownOpen(false);
                          }}
                          className={`w-full px-4 py-3 flex items-center justify-between hover:dark:!bg-gray-700 hover:!bg-gray-100 transition-colors ${
                            isActive 
                              ? 'dark:!bg-amber-900/20 !bg-amber-50 dark:!border-amber-500/30 !border-amber-200'
                              : ''
                          } ${filterOption.id === 'withdrawn' ? 'border-t dark:!border-gray-700 !border-gray-200' : ''}`}
                        >
                          <div className="flex items-center space-x-3">
                            <div className={`p-2 rounded-lg ${
                              filterOption.color === 'amber'
                                ? 'dark:bg-amber-900/30 bg-amber-100'
                                : filterOption.color === 'green'
                                ? 'dark:bg-green-900/30 bg-green-100'
                                : 'dark:bg-gray-700 bg-gray-200'
                            }`}>
                              <Icon className={`w-4 h-4 ${
                                filterOption.color === 'amber'
                                  ? 'dark:text-amber-400 text-amber-600'
                                  : filterOption.color === 'green'
                                  ? 'dark:text-green-400 text-green-600'
                                  : 'dark:text-gray-400 text-gray-600'
                              }`} />
                            </div>
                            <div className="text-left">
                              <div className={`font-medium ${
                                isActive
                                  ? filterOption.color === 'amber'
                                    ? 'dark:text-amber-400 text-amber-700'
                                    : filterOption.color === 'green'
                                    ? 'dark:text-green-400 text-green-700'
                                    : 'dark:text-gray-300 text-gray-700'
                                  : 'dark:text-gray-300 text-gray-700'
                              }`}>
                                {filterOption.label}
                              </div>
                              <div className={`text-xs ${
                                isActive
                                  ? filterOption.color === 'amber'
                                    ? 'dark:text-amber-500/70 text-amber-600/70'
                                    : filterOption.color === 'green'
                                    ? 'dark:text-green-500/70 text-green-600/70'
                                    : 'dark:text-gray-400 text-gray-500'
                                  : 'dark:text-gray-400 text-gray-500'
                              }`}>
                                {filterOption.id === 'active' && 'Growing savings'}
                                {filterOption.id === 'matured' && 'Ready for withdrawal'}
                                {filterOption.id === 'withdrawn' && 'Historical records'}
                              </div>
                            </div>
                          </div>
                          
                          {isActive && (
                            <Check className={`w-4 h-4 ${
                              filterOption.color === 'amber'
                                ? 'dark:text-amber-400 text-amber-600'
                                : filterOption.color === 'green'
                                ? 'dark:text-green-400 text-green-600'
                                : 'dark:text-gray-400 text-gray-600'
                            }`} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {savings.length === 0 ? (
          <div className="mt-20 flex flex-col items-center text-center 
                rounded-lg border !border-dashed 
                !border-gray-300 dark:!border-gray-600
                text-gray-600 dark:text-gray-400
                p-8">
            <FaMoneyBillWave className="w-8 h-8 mb-3 opacity-70" />
            <p className="text-base font-medium">
              {filter === 'active' 
                ? 'No active savings'
                : filter === 'matured'
                ? 'No matured savings'
                : 'No withdrawn savings'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {savings.map((record) => (
              <div
                key={record.savings_id}
                className="dark:bg-gray-800 rounded-lg shadow-sm !border-gray-400 dark:!border-0 p-4"
              >
                {/* Header - With clear context */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    {filter === 'active' ? (
                      <>
                        <Timer className="w-3 h-3 dark:text-amber-400 text-amber-700" />
                        <div className="flex items-baseline space-x-1">
                          <span className="dark:text-amber-400 text-amber-700 text-xs">
                            Matures in:
                          </span>
                          <span className="dark:text-amber-400 text-amber-700 text-xs font-medium">
                            {record.time_info?.display || 'N/A'}
                          </span>
                        </div>
                      </>
                    ) : filter === 'matured' ? (
                      <>
                        <CheckCircle className="w-3 h-3 dark:text-green-400 text-green-600" />
                        <div className="flex items-baseline space-x-1">
                          <span className="dark:text-green-400 text-green-600 text-xs">
                            Matured:
                          </span>
                          <span className="dark:text-green-400 text-green-600 text-xs font-medium">
                            {record.time_info?.display || 'N/A'}
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <Wallet className="w-3 h-3 dark:text-gray-400 text-gray-600" />
                        <div className="flex items-baseline space-x-1">
                          <span className="dark:text-gray-400 text-gray-600 text-xs">
                            Withdrawn
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                  
                  {/* Status Badge */}
                  <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                    filter === 'active' 
                      ? 'dark:bg-amber-900/30 bg-amber-100 dark:text-amber-400 text-amber-700'
                      : filter === 'matured'
                      ? 'dark:bg-green-900/30 bg-green-100 dark:text-green-400 text-green-700'
                      : 'dark:bg-gray-700 bg-gray-200 dark:text-gray-400 text-gray-600'
                  }`}>
                    {filter === 'active' ? 'Active' : filter === 'matured' ? 'Matured' : 'Withdrawn'}
                  </span>
                </div>

                {/* Financial Info - Compact */}
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center dark:text-gray-400 text-gray-600 text-xs">
                      <FaMoneyBillWave className="w-3 h-3 mr-1.5 dark:text-gray-400 text-gray-600" />
                      Amount
                    </div>
                    <div className="dark:text-white text-gray-900 font-medium">
                      MWK {formatAmount(record.amount_saved)}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="dark:text-gray-400 text-gray-600 text-xs">Interest Rate</div>
                    <div className="dark:text-white text-gray-900 font-medium">
                      {record.interest_rate}%
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t dark:!border-gray-700 !border-gray-200">
                    <div className="dark:text-gray-400 text-gray-600 text-xs">Total Return</div>
                    <div className="flex items-center dark:text-green-400 text-green-600 font-bold">
                      <TrendingUp className="w-3 h-3 mr-1.5" />
                      MWK {formatAmount(record.return_amount)}
                    </div>
                  </div>
                </div>

                {/* Dates */}
                <div className="mb-4 space-y-2 pt-2 border-t dark:!border-gray-700 !border-gray-200">
                  <div className="flex items-center dark:text-gray-400 text-gray-600 text-xs">
                    <Calendar className="w-3 h-3 mr-1.5" />
                    <span className="mr-2">Started:</span>
                    <span className="dark:text-gray-300 text-gray-700 font-medium">
                      {record.dates.start_date}
                    </span>
                  </div>

                  <div className="flex items-center dark:text-gray-400 text-gray-600 text-xs">
                    <Calendar className="w-3 h-3 mr-1.5" />
                    <span className="mr-2">Maturity:</span>
                    <span className={`font-medium ${
                      filter === 'active' 
                        ? 'dark:text-amber-400 text-amber-700'
                        : 'dark:text-green-400 text-green-600'
                    }`}>
                      {record.dates.return_date}
                    </span>
                  </div>
                </div>

                {/* Withdrawal Date - Only for withdrawn */}
                {filter === 'withdrawn' && record.dates.date_withdrawn && (
                  <div className="pt-2 border-t dark:!border-gray-700 !border-gray-200">
                    <div className="flex items-center dark:text-gray-400 text-gray-600 text-xs mb-1">
                      <Wallet className="w-3 h-3 mr-1.5" />
                      <span className="mr-2">Withdrawn On:</span>
                      <span className="dark:text-gray-300 text-gray-700 font-medium">
                        {record.dates.date_withdrawn}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerApprovedSavings;