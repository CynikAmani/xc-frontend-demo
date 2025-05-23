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
} from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels'; // Import ChartDataLabels plugin
import { BeatLoader } from 'react-spinners'; // Import BeatLoader from react-spinners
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
  ChartDataLabels // Register the datalabels plugin
);

const BarCharts = () => {
  const [monthlyData, setMonthlyData] = useState(null);
  const [annualData, setAnnualData] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [loading, setLoading] = useState(true); // Add loading state

  // State to store selected month and year
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1); // Default to current month
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear()); // Default to current year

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

  const onFocusMonth = months.find(m => m.id === selectedMonth).label

  const years = Array.from({ length: 10 }, (_, i) => {
    const year = new Date().getFullYear() - i;
    return { id: year, label: year.toString() };
  });

  const onFocusYear = years.find(y => y.id === selectedYear).label
  // Handle month and year selection
  const handleMonthChange = (month) => {
    setSelectedMonth(Number(month));
  };

  const handleYearChange = (year) => {
    setSelectedYear(Number(year));
  };

  useEffect(() => {
    // Detect theme
    const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
    setIsDarkMode(darkModeQuery.matches);

    darkModeQuery.addEventListener('change', (event) => {
      setIsDarkMode(event.matches);
    });

    // Fetch data
    const fetchInsights = async () => {

      const payload = {selectedMonth, selectedYear};
      
      
      try {
        const response = await axios.post('/api/getInsights', payload);
        const { monthly, annual } = response.data.data;
        
        setMonthlyData(monthly);
        setAnnualData(annual);
      } catch (error) {
        console.error('Error fetching insights:', error);
      } finally {
        setLoading(false); // Set loading to false once data is fetched
      }
    };

    fetchInsights();
  }, [selectedMonth, selectedYear]);

  // Format date for x-axis for monthly insights (e.g., '2 Aug', '3 Aug')
  const formatDate = (dateString) => {
    const options = { day: 'numeric', month: 'short' };
    return new Intl.DateTimeFormat('en-GB', options).format(new Date(dateString));
  };

  // Convert full month name to short month name for annual data (e.g., 'January' -> 'Jan')
  const formatMonth = (monthName) => {
    const date = new Date(Date.parse(monthName + ' 1, 2020')); // Parse the full month name into a date
    const options = { month: 'short' }; // Short month format
    return new Intl.DateTimeFormat('en-GB', options).format(date);
  };

  // Slightly darker Bootstrap primary color
  const primaryColor = '#0b5ed7';

  // Prepare hybrid chart data (Bar + Line)
  const prepareHybridChartData = (data, xKey, yKey, formatFn = (val) => val) => ({
    labels: data.map((entry) => formatFn(entry[xKey])), // Format x-axis labels
    datasets: [
      {
        type: 'bar',
        label: 'Loans Issued (Bar)',
        data: data.map((entry) => entry[yKey]), // y-axis values
        backgroundColor: primaryColor,
        borderColor: primaryColor,
        borderWidth: 1,
        datalabels: {
          display: true,
          color: isDarkMode ? '#fff' : '#000',
          align: 'end',
          anchor: 'end',
          font: {
            size: 12,
            weight: 'bold',
          },
        },
      },
      {
        type: 'line',
        label: 'Loans Issued (Line)',
        data: data.map((entry) => entry[yKey]), // y-axis values
        borderColor: '#f39c12', // Orange color for line
        borderWidth: 2,
        fill: false,
        tension: 0.4, // Smooth curve
        pointBackgroundColor: '#f39c12',
        pointBorderColor: '#f39c12',
        datalabels: {
          display: false, // Disable datalabels for the line
        },
      },
    ],
  });

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false, // Allows height adjustment
    scales: {
      x: {
        ticks: {
          color: isDarkMode ? '#fff' : '#000',
        },
        grid: {
          color: isDarkMode ? '#444' : '#ccc',
        },
      },
      y: {
        ticks: {
          color: isDarkMode ? '#fff' : '#000',
        },
        grid: {
          color: isDarkMode ? '#444' : '#ccc',
        },
      },
    },
    plugins: {
      legend: {
        labels: {
          color: isDarkMode ? '#fff' : '#000',
        },
      },
      tooltip: {
        callbacks: {
          // Customize tooltip for hybrid chart
          label: function (context) {
            return `${context.dataset.label}: ${context.raw}`;
          },
        },
      },
    },
  };

  // While data is loading, display the BeatLoader
  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '15vh' }}>
        <BeatLoader color="#0b5ed7" loading={loading} size={15} />
      </div>
    );
  }

  return (
    <div className='m-2 mt-4 p-0'>
      <div style={{ marginBottom: '40px' }}>
        <h2 className='h5'>Annual Loan Performance - {new Date().getFullYear()}</h2>
        <div>
        <DropdownMenu
            options={years}
            onSelect={handleYearChange}
            value={selectedYear}
          />
        </div>
        
        <div style={{ height: '380px' }}>
          <Bar
            data={prepareHybridChartData(annualData, 'month', 'loan_count', formatMonth)}
            options={chartOptions}
          />
        </div>
      </div>
      
      <div style={{ marginBottom: '40px' }}>
        <h2 className='h5'>Monthly Loan Performance - {onFocusMonth.slice(0, 3) + ', ' + onFocusYear}</h2>

        <div>
          <DropdownMenu
            options={months}
            onSelect={handleMonthChange}
            value={selectedMonth}
          />
        </div>

        <div style={{ height: '380px' }}>
          <Bar
            data={prepareHybridChartData(monthlyData, 'date', 'loan_count', formatDate)}
            options={chartOptions}
          />
        </div>
      </div>

    </div>
  );
};

export default BarCharts;
