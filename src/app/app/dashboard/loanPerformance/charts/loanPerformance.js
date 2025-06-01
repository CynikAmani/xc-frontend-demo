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
    { id: 1, label: 'January' },
    { id: 2, label: 'February' },
    { id: 3, label: 'March' },
    { id: 4, label: 'April' },
    { id: 5, label: 'May' },
    { id: 6, label: 'June' },
    { id: 7, label: 'July' },
    { id: 8, label: 'August' },
    { id: 9, label: 'September' },
    { id: 10, label: 'October' },
    { id: 11, label: 'November' },
    { id: 12, label: 'December' },
  ];

  const onFocusMonth = months.find(m => m.id === selectedMonth)?.label || '';

  const years = Array.from({ length: 10 }, (_, i) => {
    const year = new Date().getFullYear() - i;
    return { id: year, label: year.toString() };
  });

  const onFocusYear = years.find(y => y.id === selectedYear)?.label || '';

  const handleMonthChange = (month) => {
    setSelectedMonth(Number(month));
  };

  const handleYearChange = (year) => {
    setSelectedYear(Number(year));
  };

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    // Detect theme
    const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setIsDarkMode(darkModeQuery.matches);

    const darkModeListener = (event) => {
      setIsDarkMode(event.matches);
    };

    darkModeQuery.addEventListener('change', darkModeListener);

    // Fetch data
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

    return () => {
      darkModeQuery.removeEventListener('change', darkModeListener);
    };
  }, [selectedMonth, selectedYear]);

  // Format date for x-axis for monthly insights (e.g., '2 Aug', '3 Aug')
  const formatDate = (dateString) => {
    const options = { day: 'numeric', month: 'short' };
    return new Intl.DateTimeFormat('en-GB', options).format(new Date(dateString));
  };

  // Convert full month name to short month name for annual data (e.g., 'January' -> 'Jan')
  const formatMonth = (monthName) => {
    const date = new Date(Date.parse(monthName + ' 1, 2020'));
    const options = { month: 'short' };
    return new Intl.DateTimeFormat('en-GB', options).format(date);
  };

  // Format large numbers with K/M/B suffixes
  const formatLargeNumber = (value) => {
    if (value >= 1000000000) {
      return (value / 1000000000).toFixed(1) + 'B';
    }
    if (value >= 1000000) {
      return (value / 1000000).toFixed(1) + 'M';
    }
    if (value >= 1000) {
      return (value / 1000).toFixed(1) + 'K';
    }
    return value.toString();
  };

  const primaryColor = '#0b5ed7';

  // Prepare chart data with consistent colors
  const prepareChartData = (data, xKey, yKey, formatFn = (val) => val, isCurrency = false) => ({
    labels: data?.map((entry) => formatFn(entry[xKey])) || [],
    datasets: [
      {
        type: 'bar',
        label: isCurrency ? 'Amount Disbursed' : 'Loans Issued',
        data: data?.map((entry) => entry[yKey]) || [],
        backgroundColor: primaryColor,
        borderColor: primaryColor,
        borderWidth: 1,
        datalabels: {
          display: windowWidth > 768,
          color: isDarkMode ? '#fff' : '#000',
          anchor: 'end',
          align: 'end',
          offset: 0,
          font: {
            size: windowWidth < 768 ? 8 : 10
          },
          formatter: (value) => {
            if (isCurrency) return formatLargeNumber(value);
            return value;
          }
        }
      },
      {
        type: 'line',
        label: isCurrency ? 'Amount Trend' : 'Loans Trend',
        data: data?.map((entry) => entry[yKey]) || [],
        borderColor: '#f39c12',
        borderWidth: 2,
        fill: false,
        tension: 0.4,
        pointBackgroundColor: '#f39c12',
        pointBorderColor: '#f39c12',
        datalabels: {
          display: false // Disabled for line chart
        }
      },
    ],
  });

  // Enhanced chart options with mobile responsiveness
  const getChartOptions = (isCurrency = false) => ({
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: {
        ticks: {
          color: isDarkMode ? '#fff' : '#000',
          maxRotation: windowWidth < 768 ? 45 : 0,
          minRotation: windowWidth < 768 ? 45 : 0,
          font: {
            size: windowWidth < 768 ? 10 : 12
          }
        },
        grid: {
          color: isDarkMode ? '#444' : '#ccc',
        },
      },
      y: {
        ticks: {
          color: isDarkMode ? '#fff' : '#000',
          font: {
            size: windowWidth < 768 ? 10 : 12
          },
          callback: function(value) {
            if (isCurrency) {
              return formatLargeNumber(value);
            }
            return value;
          }
        },
        grid: {
          color: isDarkMode ? '#444' : '#ccc',
        },
      },
    },
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: isDarkMode ? '#fff' : '#000',
          font: {
            size: windowWidth < 768 ? 10 : 12
          },
          boxWidth: 12,
          padding: 20
        },
      },
      tooltip: {
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) label += ': ';
            if (isCurrency) {
              label += new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                maximumFractionDigits: 0
              }).format(context.raw);
            } else {
              label += context.raw;
            }
            return label;
          }
        }
      }
    }
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '15vh' }}>
        <BeatLoader color="#0b5ed7" loading={loading} size={15} />
      </div>
    );
  }

  return (
    <div className='m-2 mt-4 p-0'>
      {/* Annual Loan Distribution */}
      <div style={{ marginBottom: '40px' }}>
        <h2 className='h5'>Annual Loan Distribution - {onFocusYear}</h2>
        <div>
          <DropdownMenu
            options={years}
            onSelect={handleYearChange}
            value={selectedYear}
          />
        </div>
        
        <div style={{ height: windowWidth < 768 ? '450px' : '380px' }}>
          <Bar
            data={prepareChartData(annualData, 'month', 'loan_count', formatMonth)}
            options={getChartOptions()}
          />
        </div>
      </div>
      
      {/* Annual Disbursement Amounts */}
      <div style={{ marginBottom: '40px' }}>
        <h2 className='h5'>Annual Disbursement Amounts - {onFocusYear}</h2>
        <div style={{ height: windowWidth < 768 ? '450px' : '380px' }}>
          {annualAmountData && annualAmountData.length > 0 ? (
            <Bar
              data={prepareChartData(annualAmountData, 'month', 'total_disbursed', formatMonth, true)}
              options={getChartOptions(true)}
            />
          ) : (
            <p>No disbursement data available for this year</p>
          )}
        </div>
      </div>
      
      {/* Monthly Loan Performance */}
      <div style={{ marginBottom: '40px' }}>
        <h2 className='h5'>Monthly Loan Performance - {onFocusMonth.slice(0, 3) + ', ' + onFocusYear}</h2>
        <div>
          <DropdownMenu
            options={months}
            onSelect={handleMonthChange}
            value={selectedMonth}
          />
        </div>
        <div style={{ height: windowWidth < 768 ? '450px' : '380px' }}>
          <Bar
            data={prepareChartData(monthlyData, 'date', 'loan_count', formatDate)}
            options={getChartOptions()}
          />
        </div>
      </div>
    </div>
  );
};

export default BarCharts;