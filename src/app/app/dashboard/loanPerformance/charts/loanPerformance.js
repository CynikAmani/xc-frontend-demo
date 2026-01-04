import { useEffect, useState } from 'react';
import axios from 'axios';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  LineController
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { BeatLoader } from 'react-spinners';
import DropdownMenu from '../../../../../util/dropdown';

// Register Chart.js components
ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  LineController,
  ChartDataLabels
);

// New ProfitChart component with its own state
const ProfitChart = ({ isDarkMode, windowWidth }) => {
  const [profitData, setProfitData] = useState(null);
  const [selectedProfitYear, setSelectedProfitYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);

  // Generate years from 2024 to current year
  const currentYear = new Date().getFullYear();
  const profitYears = Array.from({ length: currentYear - 2024 + 1 }, (_, i) => {
    const year = 2024 + i;
    return { id: year, label: year.toString() };
  });

  const handleProfitYearChange = (year) => {
    setSelectedProfitYear(Number(year));
  };

  const fetchProfits = async (year = null) => {
    try {
      setLoading(true);
      const response = await axios.post('/api/getMonthlyProfits', { year });
      setProfitData(response.data.profits || []);
    } catch (error) {
      console.error('Error fetching profits:', error);
      setProfitData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Pass null/undefined if no year selected to use backend default (current year)
    fetchProfits(selectedProfitYear);
  }, [selectedProfitYear]);

  const formatLargeNumber = (value) => {
    if (value >= 1_000_000_000) return (value / 1_000_000_000).toFixed(1) + 'B';
    if (value >= 1_000_000) return (value / 1_000_000).toFixed(1) + 'M';
    if (value >= 1_000) return (value / 1_000).toFixed(1) + 'K';
    return value.toString();
  };

  const primaryColor = '#f59e0b';

  const prepareChartData = (data, xKey, yKey, formatFn = (val) => val, isCurrency = false, label = 'Value') => ({
    labels: data?.map((entry) => formatFn(entry[xKey])) || [],
    datasets: [
      {
        type: 'bar',
        label,
        data: data?.map((entry) => entry[yKey]) || [],
        backgroundColor: primaryColor,
        borderColor: primaryColor,
        borderWidth: 1,
        datalabels: {
          display: true,
          color: isDarkMode ? '#fff' : '#000',
          anchor: 'end',
          align: 'end',
          font: { size: windowWidth < 768 ? 8 : 10 },
          formatter: (value) => (isCurrency ? formatLargeNumber(value) : value),
        },
      },
      {
        type: 'line',
        label: `${label} Trend`,
        data: data?.map((entry) => entry[yKey]) || [],
        borderColor: '#f59e0b',
        borderWidth: 2,
        fill: false,
        tension: 0.4,
        pointBackgroundColor: '#f59e0b',
        pointBorderColor: '#f59e0b',
        datalabels: { display: false },
      },
    ],
  });

  const getChartOptions = (isCurrency = false) => ({
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        ticks: {
          color: isDarkMode ? '#fff' : '#000',
          font: { size: windowWidth < 768 ? 10 : 12 },
        },
        grid: { color: isDarkMode ? '#444' : '#ccc' },
      },
      y: {
        ticks: {
          color: isDarkMode ? '#fff' : '#000',
          callback: (value) => (isCurrency ? formatLargeNumber(value) : value),
        },
        grid: { color: isDarkMode ? '#444' : '#ccc' },
      },
    },
    plugins: {
      legend: {
        position: 'top',
        labels: { color: isDarkMode ? '#fff' : '#000', boxWidth: 12 },
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            let label = context.dataset.label || '';
            label += label ? ': ' : '';
            return isCurrency
              ? new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: 'USD',
                  maximumFractionDigits: 0,
                }).format(context.raw)
              : context.raw;
          },
        },
      },
    },
  });

  return (
    <div>
      <h2 className="h5">Monthly Cleared Loan Profits - {selectedProfitYear}</h2>
      <DropdownMenu 
        options={profitYears} 
        onSelect={handleProfitYearChange} 
        value={selectedProfitYear} 
      />
      <div style={{ height: windowWidth < 768 ? '450px' : '380px' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <BeatLoader color="#f59e0b" loading={loading} size={15} />
          </div>
        ) : profitData && profitData.length > 0 ? (
          <Bar
            data={prepareChartData(profitData, 'month', 'total_profit', (m) => m, true, 'Profit')}
            options={getChartOptions(true)}
          />
        ) : (
          <p>No profit data available for this year</p>
        )}
      </div>
    </div>
  );
};

// Collapsible Section Component - Keeping original colors
const CollapsibleSection = ({ title, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section style={{ marginBottom: '30px' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn btn-outline-warning"
        style={{ 
          marginBottom: '10px',
          width: '100%',
          textAlign: 'left'
        }}
      >
        <span style={{ marginRight: '10px' }}>
          {isOpen ? '▼' : '►'}
        </span>
        {title}
      </button>
      {isOpen && (
        <div>
          {children}
        </div>
      )}
    </section>
  );
};

const BarCharts = () => {
  const [monthlyData, setMonthlyData] = useState(null);
  const [annualData, setAnnualData] = useState(null);
  const [annualAmountData, setAnnualAmountData] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);

  // State to store selected month and year
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const months = [
    { id: 1, label: 'January' }, { id: 2, label: 'February' },
    { id: 3, label: 'March' }, { id: 4, label: 'April' },
    { id: 5, label: 'May' }, { id: 6, label: 'June' },
    { id: 7, label: 'July' }, { id: 8, label: 'August' },
    { id: 9, label: 'September' }, { id: 10, label: 'October' },
    { id: 11, label: 'November' }, { id: 12, label: 'December' },
  ];

  const onFocusMonth = months.find(m => m.id === selectedMonth)?.label || '';
  const years = Array.from({ length: 10 }, (_, i) => {
    const year = new Date().getFullYear() - i;
    return { id: year, label: year.toString() };
  });
  const onFocusYear = years.find(y => y.id === selectedYear)?.label || '';

  const handleMonthChange = (month) => setSelectedMonth(Number(month));
  const handleYearChange = (year) => setSelectedYear(Number(year));

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setIsDarkMode(darkModeQuery.matches);
    const darkModeListener = (event) => setIsDarkMode(event.matches);
    darkModeQuery.addEventListener('change', darkModeListener);

    const fetchInsights = async () => {
      const payload = { selectedMonth, selectedYear };
      try {
        setLoading(true);
        const response = await axios.post('/api/getInsights', payload);
        const { monthly, annual, annual_amount } = response.data.data;
        setMonthlyData(monthly);
        setAnnualData(annual);
        setAnnualAmountData(annual_amount);
      } catch (error) {
        console.error('Error fetching insights:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInsights();
    return () => darkModeQuery.removeEventListener('change', darkModeListener);
  }, [selectedMonth, selectedYear]);

  const formatDate = (dateString) => {
    const options = { day: 'numeric', month: 'short' };
    return new Intl.DateTimeFormat('en-GB', options).format(new Date(dateString));
  };

  const formatMonth = (monthName) => {
    const date = new Date(Date.parse(monthName + ' 1, 2020'));
    return new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(date);
  };

  const formatLargeNumber = (value) => {
    if (value >= 1_000_000_000) return (value / 1_000_000_000).toFixed(1) + 'B';
    if (value >= 1_000_000) return (value / 1_000_000).toFixed(1) + 'M';
    if (value >= 1_000) return (value / 1_000).toFixed(1) + 'K';
    return value.toString();
  };

  const primaryColor = '#f59e0b';

  const prepareChartData = (data, xKey, yKey, formatFn = (val) => val, isCurrency = false, label = 'Value') => ({
    labels: data?.map((entry) => formatFn(entry[xKey])) || [],
    datasets: [
      {
        type: 'bar',
        label,
        data: data?.map((entry) => entry[yKey]) || [],
        backgroundColor: primaryColor,
        borderColor: primaryColor,
        borderWidth: 1,
        datalabels: {
          display: true,
          color: isDarkMode ? '#fff' : '#000',
          anchor: 'end',
          align: 'end',
          font: { size: windowWidth < 768 ? 8 : 10 },
          formatter: (value) => (isCurrency ? formatLargeNumber(value) : value),
        },
      },
      {
        type: 'line',
        label: `${label} Trend`,
        data: data?.map((entry) => entry[yKey]) || [],
        borderColor: '#f59e0b',
        borderWidth: 2,
        fill: false,
        tension: 0.4,
        pointBackgroundColor: '#f59e0b',
        pointBorderColor: '#f59e0b',
        datalabels: { display: false },
      },
    ],
  });

  const getChartOptions = (isCurrency = false) => ({
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        ticks: {
          color: isDarkMode ? '#fff' : '#000',
          font: { size: windowWidth < 768 ? 10 : 12 },
        },
        grid: { color: isDarkMode ? '#444' : '#ccc' },
      },
      y: {
        ticks: {
          color: isDarkMode ? '#fff' : '#000',
          callback: (value) => (isCurrency ? formatLargeNumber(value) : value),
        },
        grid: { color: isDarkMode ? '#444' : '#ccc' },
      },
    },
    plugins: {
      legend: {
        position: 'top',
        labels: { color: isDarkMode ? '#fff' : '#000', boxWidth: 12 },
      },
      tooltip: {
        callbacks: {
          label: (context) => {
            let label = context.dataset.label || '';
            label += label ? ': ' : '';
            return isCurrency
              ? new Intl.NumberFormat('en-US', {
                  style: 'currency',
                  currency: 'USD',
                  maximumFractionDigits: 0,
                }).format(context.raw)
              : context.raw;
          },
        },
      },
    },
  });

  if (loading)
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '15vh' }}>
        <BeatLoader color="#f59e0b" loading={loading} size={15} />
      </div>
    );

  return (
    <div className="m-2 mt-4 p-0">
      {/* Annual Analytics Section */}
      <CollapsibleSection title="Annual Analytics" defaultOpen={true}>
        {/* Annual Loan Distribution */}
        <section style={{ marginBottom: '40px' }}>
          <h2 className="h6">Annual Loan Distribution By Month - {onFocusYear}</h2>
          <DropdownMenu options={years} onSelect={handleYearChange} value={selectedYear} />
          <div style={{ height: windowWidth < 768 ? '450px' : '380px' }}>
            <Bar data={prepareChartData(annualData, 'month', 'loan_count', formatMonth)} options={getChartOptions()} />
          </div>
        </section>

        {/* Annual Disbursement Amounts */}
        <section style={{ marginBottom: '40px' }}>
          <h2 className="h5">Monthly Disbursed Amounts - {onFocusYear}</h2>
          <div style={{ height: windowWidth < 768 ? '450px' : '380px' }}>
            {annualAmountData?.length ? (
              <Bar
                data={prepareChartData(annualAmountData, 'month', 'total_disbursed', formatMonth, true, 'Disbursed')}
                options={getChartOptions(true)}
              />
            ) : (
              <p>No disbursement data available for this year</p>
            )}
          </div>
        </section>
      </CollapsibleSection>

      {/* Monthly Analytics Section */}
      <CollapsibleSection title="Monthly Analytics">
        {/* Monthly Loan Performance */}
        <section style={{ marginBottom: '40px' }}>
          <h2 className="h6">
            Daily Loan Performance - {onFocusMonth.slice(0, 3)}, {onFocusYear}
          </h2>
          <DropdownMenu options={months} onSelect={handleMonthChange} value={selectedMonth} />
          <div style={{ height: windowWidth < 768 ? '450px' : '380px' }}>
            <Bar data={prepareChartData(monthlyData, 'date', 'loan_count', formatDate)} options={getChartOptions()} />
          </div>
        </section>
      </CollapsibleSection>

      {/* Profit Analysis Section */}
      <CollapsibleSection title="Profit Analysis">
        <ProfitChart isDarkMode={isDarkMode} windowWidth={windowWidth} />
      </CollapsibleSection>
    </div>
  );
};

export default BarCharts;