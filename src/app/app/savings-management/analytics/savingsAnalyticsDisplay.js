'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Clock,
  Calendar,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  PiggyBank,
  Wallet,
  BarChart3,
  Home,
  Phone,
  Users,
  DollarSign,
  User,
  MapPin
} from 'lucide-react';
import DollarWaveLoader from '../../../../util/loaders/loader';

const SavingsAnalyticsDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/getSavingsAnalytics');
      setAnalytics(response.data);
      setError('');
    } catch (err) {
      console.error('Error fetching analytics:', err);
      setError('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const formatAmount = (amount) => {
    return new Intl.NumberFormat().format(amount);
  };

  if (loading) {
    return (
      <DollarWaveLoader />
    );
  }

  if (error) {
    return (
      <div className="dark:bg-gray-900 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="dark:text-red-400 text-red-600 mb-4">{error}</p>
          <button
            onClick={fetchAnalytics}
            className="px-4 py-2 dark:bg-gray-800 bg-gray-200 dark:text-gray-300 text-gray-700 rounded-lg hover:dark:bg-gray-700 hover:bg-gray-300"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!analytics) return null;

  const { time_context, savings_status, monthly_performance, current_month, customer_insights, geographic_insights, savings_behavior, growth_analysis } = analytics;

  return (
    <div className="dark:!bg-gray-900 !bg-gray-50 min-h-screen p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="dark:!text-white !text-gray-900 text-2xl font-bold">Savings Analytics Dashboard</h1>
              <p className="dark:!text-gray-400 !text-gray-600 text-sm mt-1">
                {time_context.current_month} {time_context.current_year} • Period: {time_context.comparison_period}
              </p>
            </div>
            <button
              onClick={fetchAnalytics}
              className="flex items-center space-x-2 px-4 py-2 dark:!bg-gray-800 !bg-white dark:!text-gray-300 !text-gray-700 rounded-lg border dark:!border-gray-700 !border-gray-300 hover:dark:!bg-gray-700 hover:!bg-gray-100"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh Data</span>
            </button>
          </div>
        </div>

        {/* Row 1: Savings Status - Clear & Complete */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {/* Active Savings */}
          <div className="dark:!bg-gray-800 !bg-white p-5 rounded-xl border dark:!border-gray-700 !border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="p-2 rounded-lg dark:!bg-blue-900/30 !bg-blue-100 inline-block mb-2">
                  <Clock className="w-5 h-5 dark:!text-blue-400 !text-blue-600" />
                </div>
                <h3 className="dark:!text-white !text-gray-900 font-semibold">Active Savings</h3>
                <p className="dark:!text-gray-500 !text-gray-500 text-xs">
                  Still growing, not yet matured
                </p>
              </div>
              <div className="text-right">
                <div className="dark:!text-white !text-gray-900 font-bold text-xl">
                  {savings_status.active.count}
                </div>
                <p className="dark:!text-gray-400 !text-gray-600 text-xs">total savings</p>
              </div>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-bold dark:!text-white !text-gray-900">
                MWK {formatAmount(savings_status.active.amount)}
              </div>
              <p className="dark:!text-gray-400 !text-gray-600 text-sm mt-1">
                Total return amount when matured
              </p>
            </div>
          </div>

          {/* Matured Savings */}
          <div className="dark:!bg-gray-800 !bg-white p-5 rounded-xl border dark:!border-gray-700 !border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="p-2 rounded-lg dark:!bg-amber-900/30 !bg-amber-100 inline-block mb-2">
                  <PiggyBank className="w-5 h-5 dark:!text-amber-400 !text-amber-600" />
                </div>
                <h3 className="dark:!text-white !text-gray-900 font-semibold">Matured Savings</h3>
                <p className="dark:!text-gray-500 !text-gray-500 text-xs">
                  Ready for customer withdrawal
                </p>
              </div>
              <div className="text-right">
                <div className="dark:!text-white !text-gray-900 font-bold text-xl">
                  {savings_status.matured.count}
                </div>
                <p className="dark:!text-gray-400 !text-gray-600 text-xs">total savings</p>
              </div>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-bold dark:!text-white !text-gray-900">
                MWK {formatAmount(savings_status.matured.amount)}
              </div>
              <p className="dark:!text-gray-400 !text-gray-600 text-sm mt-1">
                Available for customers to claim now
              </p>
            </div>
          </div>

          {/* Withdrawn Savings */}
          <div className="dark:!bg-gray-800 !bg-white p-5 rounded-xl border dark:!border-gray-700 !border-gray-200">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="p-2 rounded-lg dark:!bg-green-900/30 !bg-green-100 inline-block mb-2">
                  <Wallet className="w-5 h-5 dark:!text-green-400 !text-green-600" />
                </div>
                <h3 className="dark:!text-white !text-gray-900 font-semibold">Withdrawn Savings</h3>
                <p className="dark:!text-gray-500 !text-gray-500 text-xs">
                  Already paid out to customers
                </p>
              </div>
              <div className="text-right">
                <div className="dark:!text-white !text-gray-900 font-bold text-xl">
                  {savings_status.withdrawn.count}
                </div>
                <p className="dark:!text-gray-400 !text-gray-600 text-xs">total savings</p>
              </div>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-bold dark:!text-white !text-gray-900">
                MWK {formatAmount(savings_status.withdrawn.amount)}
              </div>
              <p className="dark:!text-gray-400 !text-gray-600 text-sm mt-1">
                Total amount already withdrawn by customers
              </p>
            </div>
          </div>
        </div>

        {/* Row 2: Financial Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          {/* Total Money Owed */}
          <div className="dark:!bg-gray-800 !bg-white rounded-xl border dark:!border-gray-700 !border-gray-200 p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="p-2 rounded-lg dark:!bg-purple-900/30 !bg-purple-100 inline-block mb-2">
                  <DollarSign className="w-5 h-5 dark:!text-purple-400 !text-purple-600" />
                </div>
                <h3 className="dark:!text-white !text-gray-900 font-semibold">Total Money Owed</h3>
              </div>
            </div>
            <div className="mb-4">
              <div className="text-2xl font-bold dark:!text-white !text-gray-900">
                MWK {formatAmount(savings_status.total_money_owed)}
              </div>
              <p className="dark:!text-gray-400 !text-gray-600 text-sm mt-1">
                Combined return amount of active + matured savings
              </p>
            </div>
            <div className="pt-3 border-t dark:!border-gray-700 !border-gray-200">
              <p className="dark:!text-gray-400 !text-gray-600 text-sm">
                Total savings records: {savings_status.total_savings_records}
              </p>
            </div>
          </div>

          {/* Growth Analysis */}
          <div className="dark:!bg-gray-800 !bg-white rounded-xl border dark:!border-gray-700 !border-gray-200 p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="p-2 rounded-lg dark:!bg-indigo-900/30 !bg-indigo-100 inline-block mb-2">
                  {growth_analysis.growth_percentage >= 0 ? (
                    <TrendingUp className="w-5 h-5 dark:!text-indigo-400 !text-indigo-600" />
                  ) : (
                    <TrendingDown className="w-5 h-5 dark:!text-red-400 !text-red-600" />
                  )}
                </div>
                <h3 className="dark:!text-white !text-gray-900 font-semibold">Business Growth</h3>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="dark:!text-gray-300 !text-gray-700 font-medium">{growth_analysis.current_year.year}</p>
                  <p className="dark:!text-gray-400 !text-gray-600 text-xs">This year ({time_context.comparison_period})</p>
                </div>
                <div className="text-right">
                  <p className="dark:!text-white !text-gray-900 font-bold">
                    MWK {formatAmount(growth_analysis.current_year.amount_saved)}
                  </p>
                  <p className="dark:!text-gray-400 !text-gray-600 text-xs">
                    {growth_analysis.current_year.savings_count} savings
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="dark:!text-gray-300 !text-gray-700 font-medium">{growth_analysis.previous_year.year}</p>
                  <p className="dark:!text-gray-400 !text-gray-600 text-xs">Previous year (same period)</p>
                </div>
                <div className="text-right">
                  <p className="dark:!text-white !text-gray-900 font-bold">
                    MWK {formatAmount(growth_analysis.previous_year.amount_saved)}
                  </p>
                  <p className="dark:!text-gray-400 !text-gray-600 text-xs">
                    {growth_analysis.previous_year.savings_count} savings
                  </p>
                </div>
              </div>
              <div className="pt-3 border-t dark:!border-gray-700 !border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="dark:!text-gray-400 !text-gray-600 text-sm">Growth Rate</span>
                  <span className={`text-sm font-medium ${growth_analysis.growth_percentage >= 0 ? 'dark:!text-green-400 !text-green-600' : 'dark:!text-red-400 !text-red-600'}`}>
                    {growth_analysis.growth_percentage >= 0 ? '+' : ''}{growth_analysis.growth_percentage}%
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Current Month Cash Flow */}
          <div className="dark:!bg-gray-800 !bg-white rounded-xl border dark:!border-gray-700 !border-gray-200 p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="p-2 rounded-lg dark:!bg-cyan-900/30 !bg-cyan-100 inline-block mb-2">
                  <Calendar className="w-5 h-5 dark:!text-cyan-400 !text-cyan-600" />
                </div>
                <h3 className="dark:!text-white !text-gray-900 font-semibold">Cash Flow - {current_month.month}</h3>
              </div>
            </div>
            <div className="space-y-4">
              <div className="p-3 dark:!bg-gray-900/50 !bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="dark:!text-gray-300 !text-gray-700 font-medium">Savings Maturing</span>
                  <span className="dark:!text-white !text-gray-900 font-bold">{current_month.maturities.count}</span>
                </div>
                <p className="dark:!text-white !text-gray-900 text-lg">
                  MWK {formatAmount(current_month.maturities.amount)}
                </p>
                <p className="dark:!text-gray-400 !text-gray-600 text-xs mt-1">
                  Total return amount becoming due
                </p>
              </div>
              <div className="p-3 dark:!bg-gray-900/50 !bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="dark:!text-gray-300 !text-gray-700 font-medium">Withdrawals Processed</span>
                  <span className="dark:!text-white !text-gray-900 font-bold">{current_month.withdrawals.count}</span>
                </div>
                <p className="dark:!text-white !text-gray-900 text-lg">
                  MWK {formatAmount(current_month.withdrawals.amount)}
                </p>
                <p className="dark:!text-gray-400 !text-gray-600 text-xs mt-1">
                  Total return amount paid out
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Row 3: Savings Behavior & Monthly Performance */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          {/* Savings Behavior */}
          <div className="dark:!bg-gray-800 !bg-white rounded-xl border dark:!border-gray-700 !border-gray-200 p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="p-2 rounded-lg dark:!bg-orange-900/30 !bg-orange-100 inline-block mb-2">
                  <BarChart3 className="w-5 h-5 dark:!text-orange-400 !text-orange-600" />
                </div>
                <h3 className="dark:!text-white !text-gray-900 font-semibold">Savings Behavior</h3>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <p className="dark:!text-gray-400 !text-gray-600 text-sm mb-1">Average Savings Amount</p>
                <p className="dark:!text-white !text-gray-900 font-bold text-xl">
                  MWK {formatAmount(savings_behavior.average_savings_amount)}
                </p>
                <p className="dark:!text-gray-400 !text-gray-600 text-xs mt-1">
                  Average initial amount saved per transaction
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="dark:!text-gray-400 !text-gray-600 text-sm mb-1">Largest Single Saving</p>
                  <p className="dark:!text-white !text-gray-900 font-bold">
                    MWK {formatAmount(savings_behavior.largest_single_saving)}
                  </p>
                  <p className="dark:!text-gray-400 !text-gray-600 text-xs mt-1">
                    Highest initial amount
                  </p>
                </div>
                <div>
                  <p className="dark:!text-gray-400 !text-gray-600 text-sm mb-1">Smallest Single Saving</p>
                  <p className="dark:!text-white !text-gray-900 font-bold">
                    MWK {formatAmount(savings_behavior.smallest_single_saving)}
                  </p>
                  <p className="dark:!text-gray-400 !text-gray-600 text-xs mt-1">
                    Lowest initial amount
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Monthly Performance */}
          <div className="dark:!bg-gray-800 !bg-white rounded-xl border dark:!border-gray-700 !border-gray-200 p-5 lg:col-span-2">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="p-2 rounded-lg dark:!bg-blue-900/30 !bg-blue-100 inline-block mb-2">
                  <Calendar className="w-5 h-5 dark:!text-blue-400 !text-blue-600" />
                </div>
                <h3 className="dark:!text-white !text-gray-900 font-semibold">
                  Monthly Performance ({time_context.current_year})
                </h3>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b dark:!border-gray-700 !border-gray-200">
                    <th className="text-left py-3 dark:!text-gray-400 !text-gray-600 font-medium text-sm">Month</th>
                    <th className="text-right py-3 dark:!text-gray-400 !text-gray-600 font-medium text-sm">New Savings</th>
                    <th className="text-right py-3 dark:!text-gray-400 !text-gray-600 font-medium text-sm">Amount Saved</th>
                    <th className="text-right py-3 dark:!text-gray-400 !text-gray-600 font-medium text-sm">Expected Returns</th>
                  </tr>
                </thead>
                <tbody>
                  {monthly_performance.map((month) => (
                    <tr key={month.month} className="border-b dark:!border-gray-700/50 !border-gray-200/50">
                      <td className="py-3 dark:!text-white !text-gray-900 font-medium">
                        {month.month_name}
                      </td>
                      <td className="text-right py-3 dark:!text-white !text-gray-900 font-medium">
                        {month.new_savings} savings
                      </td>
                      <td className="text-right py-3 dark:!text-white !text-gray-900 font-medium">
                        MWK {formatAmount(month.amount_saved)}
                      </td>
                      <td className="text-right py-3 dark:!text-white !text-gray-900 font-medium">
                        MWK {formatAmount(month.expected_returns)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Row 4: Top Customers & Areas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Top Customers */}
          <div className="dark:!bg-gray-800 !bg-white rounded-xl border dark:!border-gray-700 !border-gray-200 p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="p-2 rounded-lg dark:!bg-green-900/30 !bg-green-100 inline-block mb-2">
                  <Users className="w-5 h-5 dark:!text-green-400 !text-green-600" />
                </div>
                <h3 className="dark:!text-white !text-gray-900 font-semibold">Top 5 Customers</h3>
              </div>
            </div>
            <div className="space-y-3">
              {customer_insights.top_customers.map((customer) => (
                <div key={customer.phone} className="flex items-center justify-between p-3 dark:!bg-gray-900/50 !bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full dark:!bg-gray-700 !bg-gray-200 flex items-center justify-center">
                      <div className="p-1.5 rounded-full dark:!bg-gray-600 !bg-gray-300">
                        <User className="w-3.5 h-3.5 dark:!text-gray-300 !text-gray-600" />
                      </div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="dark:!text-white !text-gray-900 font-medium truncate">{customer.fullname}</p>
                      <div className="flex items-center dark:!text-gray-400 !text-gray-600 text-sm mt-0.5">
                        <div className="p-0.5 rounded dark:!bg-gray-700 !bg-gray-300 mr-1">
                          <Phone className="w-2.5 h-2.5 dark:!text-gray-300 !text-gray-600" />
                        </div>
                        <span className="truncate">{customer.phone}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="dark:!text-white !text-gray-900 font-bold">
                      MWK {formatAmount(customer.total_amount_saved)}
                    </p>
                    <p className="dark:!text-gray-400 !text-gray-600 text-xs">
                      {customer.total_savings} savings • Max: MWK {formatAmount(customer.largest_single_saving)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Areas */}
          <div className="dark:!bg-gray-800 !bg-white rounded-xl border dark:!border-gray-700 !border-gray-200 p-5">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="p-2 rounded-lg dark:!bg-red-900/30 !bg-red-100 inline-block mb-2">
                  <MapPin className="w-5 h-5 dark:!text-red-400 !text-red-600" />
                </div>
                <h3 className="dark:!text-white !text-gray-900 font-semibold">Top 3 Performing Areas</h3>
              </div>
            </div>
            <div className="space-y-3">
              {geographic_insights.top_areas.map((area) => (
                <div key={area.district} className="flex items-center justify-between p-3 dark:!bg-gray-900/50 !bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full dark:!bg-gray-700 !bg-gray-200 flex items-center justify-center">
                      <div className="p-1.5 rounded-full dark:!bg-gray-600 !bg-gray-300">
                        <Home className="w-3.5 h-3.5 dark:!text-gray-300 !text-gray-600" />
                      </div>
                    </div>
                    <div>
                      <p className="dark:!text-white !text-gray-900 font-medium">{area.district}</p>
                      <p className="dark:!text-gray-400 !text-gray-600 text-sm">{area.savings_count} total savings</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="dark:!text-white !text-gray-900 font-bold">
                      MWK {formatAmount(area.total_saved)}
                    </p>
                    <p className="dark:!text-gray-400 !text-gray-600 text-xs">
                      Average: MWK {formatAmount(Math.round(area.total_saved / area.savings_count))}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SavingsAnalyticsDashboard;