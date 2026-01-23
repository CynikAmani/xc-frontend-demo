import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Calendar,
  PieChart,
  Target,
  BarChart3,
  Wallet,
  Coins
} from 'lucide-react';
import { FaMoneyBillWave } from 'react-icons/fa';
import { GiMoneyStack } from 'react-icons/gi';
import DollarWaveLoader from '../../../../util/loaders/loader';

const CustomerSavingsInsights = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/getCustomerSavingsInsights/stats');
      setStats(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching savings insights:', err);
      setError('Failed to load savings insights');
    } finally {
      setLoading(false);
    }
  };

  const formatAmount = (amount) => {
    return new Intl.NumberFormat().format(amount);
  };

  if (loading) {
    return (
      <DollarWaveLoader />
    );
  }

  if (!error) {
    (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="dark:!text-red-400 !text-red-600">An error occured while loading savings insights, please try again later.</div>
        <p>If the problem persists, try to logout and login again</p>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div className="dark:!bg-gray-900 !bg-gray-50 min-h-screen p-3 md:p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <div className="mb-4">
            <h1 className="dark:!text-white !text-gray-900 text-xl font-bold">Savings Insights</h1>
            <p className="dark:!text-gray-400 !text-gray-600 text-sm mt-1">
              Track your savings performance
            </p>
          </div>

          {/* Quick Stats Row - Mobile Optimized */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
            <div className="dark:!bg-gray-800 !bg-white rounded-lg p-3 md:p-4 border dark:!border-gray-700 !border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <div className="p-2 rounded-lg dark:!bg-green-900/30 !bg-green-100">
                  <GiMoneyStack className="w-4 h-4 md:w-5 md:h-5 dark:!text-green-400 !text-green-600" />
                </div>
                <span className="text-[10px] md:text-xs font-medium px-1.5 py-0.5 rounded-full dark:!bg-gray-700 !bg-gray-100 dark:!text-gray-300 !text-gray-700">
                  Total Value
                </span>
              </div>
              <h3 className="dark:!text-white !text-gray-900 text-base md:text-xl font-bold mb-0.5">
                MWK {formatAmount(stats.financial.total_portfolio_value)}
              </h3>
              <p className="dark:!text-gray-400 !text-gray-600 text-xs">
                Future returns + collected profits
              </p>
            </div>

            <div className="dark:!bg-gray-800 !bg-white rounded-lg p-3 md:p-4 border dark:!border-gray-700 !border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <div className="p-2 rounded-lg dark:!bg-amber-900/30 !bg-amber-100">
                  <TrendingUp className="w-4 h-4 md:w-5 md:h-5 dark:!text-amber-400 !text-amber-600" />
                </div>
                <span className="text-[10px] md:text-xs font-medium px-1.5 py-0.5 rounded-full dark:!bg-gray-700 !bg-gray-100 dark:!text-gray-300 !text-gray-700">
                  Earned
                </span>
              </div>
              <h3 className="dark:!text-white !text-gray-900 text-base md:text-xl font-bold mb-0.5">
                MWK {formatAmount(stats.financial.total_earned_interest)}
              </h3>
              <p className="dark:!text-gray-400 !text-gray-600 text-xs">
                Total interest earned: {stats.applications.approved.withdrawn} withdrawals
              </p>
            </div>

            <div className="dark:!bg-gray-800 !bg-white rounded-lg p-3 md:p-4 border dark:!border-gray-700 !border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <div className="p-2 rounded-lg dark:!bg-blue-900/30 !bg-blue-100">
                  <PieChart className="w-4 h-4 md:w-5 md:h-5 dark:!text-blue-400 !text-blue-600" />
                </div>
                <span className="text-[10px] md:text-xs font-medium px-1.5 py-0.5 rounded-full dark:!bg-gray-700 !bg-gray-100 dark:!text-gray-300 !text-gray-700">
                  Success
                </span>
              </div>
              <h3 className="dark:!text-white !text-gray-900 text-base md:text-xl font-bold mb-0.5">
                {stats.approval_rate}%
              </h3>
              <p className="dark:!text-gray-400 !text-gray-600 text-xs">
                Approval rate: {stats.applications.approved.total} of {stats.applications.total} approved
              </p>
            </div>

            <div className="dark:!bg-gray-800 !bg-white rounded-lg p-3 md:p-4 border dark:!border-gray-700 !border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <div className="p-2 rounded-lg dark:!bg-purple-900/30 !bg-purple-100">
                  <Target className="w-4 h-4 md:w-5 md:h-5 dark:!text-purple-400 !text-purple-600" />
                </div>
                <span className="text-[10px] md:text-xs font-medium px-1.5 py-0.5 rounded-full dark:!bg-gray-700 !bg-gray-100 dark:!text-gray-300 !text-gray-700">
                  Average
                </span>
              </div>
              <h3 className="dark:!text-white !text-gray-900 text-base md:text-xl font-bold mb-0.5">
                MWK {formatAmount(stats.financial.average_savings_amount)}
              </h3>
              <p className="dark:!text-gray-400 !text-gray-600 text-xs">
                Per savings
              </p>
            </div>
          </div>
        </div>

        {/* Main Content Grid - Mobile Optimized */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
          {/* Left Column - Applications & Savings */}
          <div className="lg:col-span-2 space-y-4 md:space-y-6">
            {/* Applications Overview */}
            <div className="dark:!bg-gray-800 !bg-white rounded-lg border dark:!border-gray-700 !border-gray-200 overflow-hidden">
              <div className="p-3 md:p-4 border-b dark:!border-gray-700 !border-gray-200">
                <h2 className="dark:!text-white !text-gray-900 text-base md:text-lg font-semibold flex items-center">
                  <BarChart3 className="w-4 h-4 md:w-5 md:h-5 mr-2 dark:!text-amber-400 !text-amber-600" />
                  Applications Overview
                </h2>
              </div>
              <div className="p-3 md:p-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 mb-4 md:mb-6">
                  <div className="text-center p-2 md:p-3 rounded-lg dark:!bg-gray-900/50 !bg-gray-50">
                    <div className="dark:!text-white !text-gray-900 text-lg md:text-xl font-bold mb-0.5">
                      {stats.applications.total}
                    </div>
                    <div className="dark:!text-gray-400 !text-gray-600 text-xs">Total</div>
                  </div>
                  <div className="text-center p-2 md:p-3 rounded-lg dark:!bg-amber-900/20 !bg-amber-50">
                    <div className="dark:!text-amber-400 !text-amber-700 text-lg md:text-xl font-bold mb-0.5">
                      {stats.applications.pending}
                    </div>
                    <div className="dark:!text-amber-400 !text-amber-600 text-xs">Pending</div>
                  </div>
                  <div className="text-center p-2 md:p-3 rounded-lg dark:!bg-green-900/20 !bg-green-50">
                    <div className="dark:!text-green-400 !text-green-700 text-lg md:text-xl font-bold mb-0.5">
                      {stats.applications.approved.total}
                    </div>
                    <div className="dark:!text-green-400 !text-green-600 text-xs">Approved</div>
                  </div>
                  <div className="text-center p-2 md:p-3 rounded-lg dark:!bg-red-900/20 !bg-red-50">
                    <div className="dark:!text-red-400 !text-red-700 text-lg md:text-xl font-bold mb-0.5">
                      {stats.applications.declined}
                    </div>
                    <div className="dark:!text-red-400 !text-red-600 text-xs">Declined</div>
                  </div>
                </div>

                {/* Approved Breakdown */}
                <div className="mb-3">
                  <h3 className="dark:!text-gray-300 !text-gray-700 text-xs md:text-sm font-medium mb-2">Approved Savings Status</h3>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-center p-2 rounded-lg dark:!bg-blue-900/20 !bg-blue-50">
                      <div className="dark:!text-blue-400 !text-blue-700 text-base md:text-lg font-bold mb-0.5">
                        {stats.applications.approved.active}
                      </div>
                      <div className="dark:!text-blue-400 !text-blue-600 text-xs">Active</div>
                    </div>
                    <div className="text-center p-2 rounded-lg dark:!bg-yellow-900/20 !bg-yellow-50">
                      <div className="dark:!text-yellow-400 !text-yellow-700 text-base md:text-lg font-bold mb-0.5">
                        {stats.applications.approved.matured_not_withdrawn}
                      </div>
                      <div className="dark:!text-yellow-400 !text-yellow-600 text-xs">Matured</div>
                    </div>
                    <div className="text-center p-2 rounded-lg dark:!bg-gray-900/50 !bg-gray-100">
                      <div className="dark:!text-gray-400 !text-gray-700 text-base md:text-lg font-bold mb-0.5">
                        {stats.applications.approved.withdrawn}
                      </div>
                      <div className="dark:!text-gray-400 !text-gray-600 text-xs">Withdrawn</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Savings Performance */}
            <div className="dark:!bg-gray-800 !bg-white rounded-lg border dark:!border-gray-700 !border-gray-200 overflow-hidden">
              <div className="p-3 md:p-4 border-b dark:!border-gray-700 !border-gray-200">
                <h2 className="dark:!text-white !text-gray-900 text-base md:text-lg font-semibold flex items-center">
                  <TrendingUp className="w-4 h-4 md:w-5 md:h-5 mr-2 dark:!text-green-400 !text-green-600" />
                  Savings Performance
                </h2>
              </div>
              <div className="p-3 md:p-4">
                <div className="space-y-3">
                  {/* Total Invested */}
                  <div className="flex justify-between items-center p-2 md:p-3 rounded-lg dark:!bg-gray-900/50 !bg-gray-50">
                    <div className="flex items-center">
                      <FaMoneyBillWave className="w-3 h-3 md:w-4 md:h-4 mr-2 dark:!text-gray-400 !text-gray-600" />
                      <span className="dark:!text-gray-300 !text-gray-700 text-sm">Total Invested</span>
                    </div>
                    <span className="dark:!text-white !text-gray-900 font-bold text-sm md:text-base">
                      MWK {formatAmount(stats.savings.total_amount_saved)}
                    </span>
                  </div>
                  
                  {/* Already Withdrawn */}
                  <div className="flex justify-between items-center p-2 md:p-3 rounded-lg dark:!bg-green-900/20 !bg-green-50">
                    <div className="flex items-center">
                      <Wallet className="w-3 h-3 md:w-4 md:h-4 mr-2 dark:!text-green-400 !text-green-600" />
                      <span className="dark:!text-gray-300 !text-gray-700 text-sm">Already Withdrawn</span>
                    </div>
                    <span className="dark:!text-green-400 !text-green-700 font-bold text-sm md:text-base">
                      MWK {formatAmount(stats.savings.total_collected_profit + stats.applications.approved.withdrawn * stats.financial.average_savings_amount)}
                    </span>
                  </div>
                  
                  {/* Already Gained Profit */}
                  <div className="flex justify-between items-center p-2 md:p-3 rounded-lg dark:!bg-amber-900/20 !bg-amber-50">
                    <div className="flex items-center">
                      <TrendingUp className="w-3 h-3 md:w-4 md:h-4 mr-2 dark:!text-amber-400 !text-amber-600" />
                      <span className="dark:!text-gray-300 !text-gray-700 text-sm">Already Gained Profit</span>
                    </div>
                    <span className="dark:!text-amber-400 !text-amber-700 font-bold text-sm md:text-base">
                      MWK {formatAmount(stats.savings.total_collected_profit)}
                    </span>
                  </div>
                  
                  {/* Expected Returns */}
                  <div className="flex justify-between items-center p-2 md:p-3 rounded-lg dark:!bg-blue-900/20 !bg-blue-50">
                    <div className="flex items-center">
                      <AlertCircle className="w-3 h-3 md:w-4 md:h-4 mr-2 dark:!text-blue-400 !text-blue-600" />
                      <span className="dark:!text-gray-300 !text-gray-700 text-sm">Expected Returns</span>
                    </div>
                    <span className="dark:!text-blue-400 !text-blue-700 font-bold text-sm md:text-base">
                      MWK {formatAmount(stats.savings.total_expected_returns)}
                    </span>
                  </div>
                  
                  {/* Ready for Withdrawal */}
                  <div className="flex justify-between items-center p-2 md:p-3 rounded-lg dark:!bg-purple-900/20 !bg-purple-50">
                    <div className="flex items-center">
                      <CheckCircle className="w-3 h-3 md:w-4 md:h-4 mr-2 dark:!text-purple-400 !text-purple-600" />
                      <span className="dark:!text-gray-300 !text-gray-700 text-sm">Ready for Withdrawal</span>
                    </div>
                    <span className="dark:!text-purple-400 !text-purple-700 font-bold text-sm md:text-base">
                      MWK {formatAmount(stats.savings.matured_ready.amount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Time Metrics & Approval Rate */}
          <div className="space-y-4 md:space-y-6">
            {/* Time Metrics */}
            <div className="dark:!bg-gray-800 !bg-white rounded-lg border dark:!border-gray-700 !border-gray-200 overflow-hidden">
              <div className="p-3 md:p-4 border-b dark:!border-gray-700 !border-gray-200">
                <h2 className="dark:!text-white !text-gray-900 text-base md:text-lg font-semibold flex items-center">
                  <Clock className="w-4 h-4 md:w-5 md:h-5 mr-2 dark:!text-blue-400 !text-blue-600" />
                  Time Metrics
                </h2>
              </div>
              <div className="p-3 md:p-4">
                <div className="space-y-3">
                  {/* Last Application */}
                  <div className="p-2 md:p-3 rounded-lg dark:!bg-gray-900/50 !bg-gray-50">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="dark:!text-gray-300 !text-gray-700 text-xs md:text-sm font-medium">Last Application</span>
                      <Calendar className="w-3 h-3 md:w-4 md:h-4 dark:!text-gray-400 !text-gray-600" />
                    </div>
                    {stats.time.last_application_date ? (
                      <>
                        <div className="dark:!text-white !text-gray-900 font-bold text-sm md:text-base">
                          {stats.time.last_application_date}
                        </div>
                        <div className="dark:!text-gray-400 !text-gray-600 text-xs mt-0.5">
                          {stats.time.days_since_last_application === 0 
                            ? 'Today' 
                            : `${stats.time.days_since_last_application} days ago`}
                        </div>
                      </>
                    ) : (
                      <div className="dark:!text-gray-400 !text-gray-600 text-xs">No applications yet</div>
                    )}
                  </div>
                  
                  {/* Last Approval */}
                  <div className="p-2 md:p-3 rounded-lg dark:!bg-gray-900/50 !bg-gray-50">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="dark:!text-gray-300 !text-gray-700 text-xs md:text-sm font-medium">Last Approval</span>
                      <CheckCircle className="w-3 h-3 md:w-4 md:h-4 dark:!text-green-400 !text-green-600" />
                    </div>
                    {stats.time.last_approval_date ? (
                      <>
                        <div className="dark:!text-white !text-gray-900 font-bold text-sm md:text-base">
                          {stats.time.last_approval_date}
                        </div>
                        <div className="dark:!text-gray-400 !text-gray-600 text-xs mt-0.5">
                          {stats.time.days_since_last_approval === 0 
                            ? 'Today' 
                            : `${stats.time.days_since_last_approval} days ago`}
                        </div>
                      </>
                    ) : (
                      <div className="dark:!text-gray-400 !text-gray-600 text-xs">No approvals yet</div>
                    )}
                  </div>
                  
                  {/* Next Maturity */}
                  {stats.time.days_to_next_maturity !== null && (
                    <div className="p-2 md:p-3 rounded-lg dark:!bg-amber-900/20 !bg-amber-50">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="dark:!text-gray-300 !text-gray-700 text-xs md:text-sm font-medium">Next Maturity</span>
                        <AlertCircle className="w-3 h-3 md:w-4 md:h-4 dark:!text-amber-400 !text-amber-600" />
                      </div>
                      <div className="dark:!text-amber-400 !text-amber-700 font-bold text-sm md:text-base">
                        {stats.time.next_maturity_date}
                      </div>
                      <div className="dark:!text-amber-400/70 !text-amber-600/70 text-xs mt-0.5">
                        In {stats.time.days_to_next_maturity} days
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Approval Rate Card */}
            <div className="dark:!bg-gray-800 !bg-white rounded-lg border dark:!border-gray-700 !border-gray-200 overflow-hidden">
              <div className="p-3 md:p-4 border-b dark:!border-gray-700 !border-gray-200">
                <h2 className="dark:!text-white !text-gray-900 text-base md:text-lg font-semibold flex items-center">
                  <Target className="w-4 h-4 md:w-5 md:h-5 mr-2 dark:!text-green-400 !text-green-600" />
                  Approval Rate
                </h2>
              </div>
              <div className="p-3 md:p-4">
                <div className="text-center">
                  <div className="relative inline-flex items-center justify-center">
                    <div className="relative">
                      <div className="w-24 h-24 md:w-32 md:h-32 rounded-full dark:!bg-gray-700 !bg-gray-200 flex items-center justify-center">
                        <div 
                          className="absolute inset-0 rounded-full"
                          style={{
                            background: `conic-gradient(#10b981 ${stats.approval_rate * 3.6}deg, #e5e7eb 0deg)`
                          }}
                        />
                        <div className="absolute inset-3 md:inset-4 rounded-full dark:!bg-gray-800 !bg-white" />
                        <div className="relative z-10">
                          <div className="dark:!text-white !text-gray-900 text-xl md:text-2xl font-bold">
                            {stats.approval_rate}%
                          </div>
                          <div className="dark:!text-gray-400 !text-gray-600 text-[10px] md:text-xs mt-0.5">
                            Success Rate
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 text-xs md:text-sm dark:!text-gray-300 !text-gray-700">
                    {stats.applications.approved.total} out of {stats.applications.total} applications approved
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerSavingsInsights;