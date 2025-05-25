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
import ChartDataLabels from 'chartjs-plugin-datalabels';
import { BeatLoader } from 'react-spinners';
import DropdownMenu from '../../../../../util/dropdown';

// Register Chart.js components
// This registration is fine outside the component as it doesn't rely on window.
ChartJS.register(
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  LineElement,
  PointElement,
  ChartDataLabels
);

const BarCharts = () => {
  const [monthlyData, setMonthlyData] = useState(null);
  const [annualData, setAnnualData] = useState(null);
  // Initialize isDarkMode to false, and let the client-side effect determine the actual value
  const [isDarkMode, setIsDarkMode] = useState(false); 
  const [loading, setLoading] = useState(true);

  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const months = [
    { id: 1, label: 'January' }, { id: 2, label: 'February' }, { id: 3, label: 'March' },
    { id: 4, label: 'April' }, { id: 5, label: 'May' }, { id: 6, label: 'June' },
    { id: 7, label: 'July' }, { id: 8, label: 'August' }, { id: 9, label: 'September' },
    { id: 10, label: 'October' }, { id: 11, label: 'November' }, { id: 12, label: 'December' },
  ];

  const onFocusMonth = months.find(m => m.id === selectedMonth)?.label || 'Current Month'; // Added nullish coalescing
  
  const years = Array.from({ length: 10 }, (_, i) => {
    const year = new Date().getFullYear() - i;
    return { id: year, label: year.toString() };
  });

  const onFocusYear = years.find(y => y.id === selectedYear)?.label || 'Current Year'; // Added nullish coalescing

  const handleMonthChange = (month) => {
    setSelectedMonth(Number(month));
  };

  const handleYearChange = (year) => {
    setSelectedYear(Number(year));
  };

  useEffect(() => {
    // Only run this code if window is defined (i.e., in the browser client-side)
    if (typeof window !== 'undefined') {
      const darkModeQuery = window.matchMedia('(prefers-color-scheme: dark)');
      setIsDarkMode(darkModeQuery.matches);

      const handler = (event) => setIsDarkMode(event.matches);
      darkModeQuery.addEventListener('change', handler);

      // Cleanup listener
      return () => {
        darkModeQuery.removeEventListener('change', handler);
      };
    }
  }, []); // Empty dependency array ensures this runs only once on client-side mount.

  // Effect to fetch data based on selected month/year
  useEffect(() => {
    const fetchInsights = async () => {
      setLoading(true); // Set loading to true before fetching
      const payload = { selectedMonth, selectedYear };
      
      try {
        const response = await axios.post('/api/getInsights', payload);
        const { monthly, annual } = response.data.data;
        
        setMonthlyData(monthly);
        setAnnualData(annual);
      } catch (error) {
        console.error('Error fetching insights:', error);
        // You might want to set an error state here to display a message to the user
      } finally {
        setLoading(false); // Set loading to false once data is fetched or an error occurs
      }
    };

    fetchInsights();
  }, [selectedMonth, selectedYear]); // This effect depends on selectedMonth and selectedYear

  const formatDate = (dateString) => {
    const options = { day: 'numeric', month: 'short' };
    return new Intl.DateTimeFormat('en-GB', options).format(new Date(dateString));
  };

  const formatMonth = (monthName) => {
    const date = new Date(Date.parse(monthName + ' 1, 2020'));
    const options = { month: 'short' };
    return new Intl.DateTimeFormat('en-GB', options).format(date);
  };

  const primaryColor = '#0b5ed7';

  const prepareHybridChartData = (data, xKey, yKey, formatFn = (val) => val) => {
    if (!data) return { labels: [], datasets: [] }; // Handle null data gracefully

    return {
      labels: data.map((entry) => formatFn(entry[xKey])),
      datasets: [
        {
          type: 'bar',
          label: 'Loans Issued (Bar)',
          data: data.map((entry) => entry[yKey]),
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
          data: data.map((entry) => entry[yKey]),
          borderColor: '#f39c12',
          borderWidth: 2,
          fill: false,
          tension: 0.4,
          pointBackgroundColor: '#f39c12',
          pointBorderColor: '#f39c12',
          datalabels: {
            display: false,
          },
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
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
          label: function (context) {
            return `${context.dataset.label}: ${context.raw}`;
          },
        },
      },
    },
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '15vh' }}>
        <BeatLoader color="#0b5ed7" loading={loading} size={15} />
      </div>
    );
  }

  // Ensure data exists before trying to render charts
  if (!monthlyData && !annualData) {
    return (
      <div style={{ textAlign: 'center', padding: '20px', color: isDarkMode ? '#fff' : '#000' }}>
        <p>No data available to display charts.</p>
      </div>
    );
  }

  return (
    <div className='m-2 mt-4 p-0'>
      <div style={{ marginBottom: '40px' }}>
        <h2 className='h5'>Annual Loan Performance - {onFocusYear}</h2>
        <div>
          <DropdownMenu
            options={years}
            onSelect={handleYearChange}
            value={selectedYear}
            onFocusLabel={onFocusYear} // Pass onFocusLabel to show current value
          />
        </div>
        
        <div style={{ height: '380px' }}>
          {annualData ? (
            <Bar
              data={prepareHybridChartData(annualData, 'month', 'loan_count', formatMonth)}
              options={chartOptions}
            />
          ) : (
            <p style={{ textAlign: 'center', color: isDarkMode ? '#fff' : '#000' }}>No annual data available for {selectedYear}.</p>
          )}
        </div>
      </div>
      
      <div style={{ marginBottom: '40px' }}>
        <h2 className='h5'>Monthly Loan Performance - {onFocusMonth}, {onFocusYear}</h2>
        <div>
          <DropdownMenu
            options={months}
            onSelect={handleMonthChange}
            value={selectedMonth}
            onFocusLabel={onFocusMonth} // Pass onFocusLabel to show current value
          />
        </div>

        <div style={{ height: '380px' }}>
          {monthlyData ? (
            <Bar
              data={prepareHybridChartData(monthlyData, 'date', 'loan_count', formatDate)}
              options={chartOptions}
            />
          ) : (
            <p style={{ textAlign: 'center', color: isDarkMode ? '#fff' : '#000' }}>No monthly data available for {onFocusMonth}, {onFocusYear}.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default BarCharts;