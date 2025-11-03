import { useEffect, useState } from 'react';
import axios from 'axios';
import { BeatLoader } from 'react-spinners';
import { 
  BarChart, Bar, LabelList, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

// Collapsible Section Component - Preserving original styling
const CollapsibleSection = ({ title, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section style={{ marginBottom: '30px' }}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="btn btn-outline-primary"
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

const DashAnalysis = () => {
  const [loading, setLoading] = useState(true);
  const [genderData, setGenderData] = useState(null);
  const [districtData, setDistrictData] = useState(null);
  const [error, setError] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Check for dark mode preference
  useEffect(() => {
    const darkModeMediaQuery = window.matchMedia('(prefers-color-scheme: dark)'); 
    setIsDarkMode(darkModeMediaQuery.matches);
    
    const handler = (e) => setIsDarkMode(e.matches);
    darkModeMediaQuery.addListener(handler);
    return () => darkModeMediaQuery.removeListener(handler);
  }, []);

  // Color schemes that adapt to dark/light mode
  const COLORS = isDarkMode 
    ? ['#3a86ff', '#4cc9f0', '#f8961e', '#f94144', '#8338ec']
    : ['#105fff', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  const textColor = isDarkMode ? '#e2e8f0' : '#1e293b'; 
  const gridColor = isDarkMode ? '#495057' : '#dee2e6';
  const cardBg = isDarkMode ? '#1e293b' : '#ffffff';
  const borderColor = isDarkMode ? '#2b2d42' : '#dee2e6';

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const endpoints = [
          '/api/getDashboardAnalysis/gender-analysis',
          '/api/getDashboardAnalysis/district-distribution'
        ];

        const responses = await Promise.all(
          endpoints.map(endpoint => axios.get(endpoint))
        );

        setGenderData(responses[0].data?.data);
        setDistrictData(responses[1].data?.data);
        
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to fetch dashboard data');
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Custom tooltip for gender pie chart
  const GenderTooltip = ({ active, payload }) => {
    if (!active || !payload || !payload.length) return null;
    
    const data = payload[0].payload;
    return (
      <div className="custom-tooltip" style={{
        backgroundColor: cardBg,
        border: `1px solid ${borderColor}`,
        padding: '10px',
        borderRadius: '4px'
      }}>
        <p className="label" style={{ 
          fontWeight: 'bold',
          color: textColor,
          marginBottom: '5px'
        }}>{data.gender}</p>
        <p style={{ color: textColor }}>
          Customers: <span style={{ fontWeight: 'bold' }}>{data.count.toLocaleString()}</span>
        </p>
        <p style={{ color: textColor }}>
          Percentage: <span style={{ fontWeight: 'bold' }}>{data.percentage}%</span>
        </p>
      </div>
    );
  };

  // Custom tooltip for district bar chart
  const DistrictTooltip = ({ active, payload }) => {
    if (!active || !payload || !payload.length) return null;
    
    const data = payload[0].payload;
    return (
      <div className="custom-tooltip" style={{
        backgroundColor: cardBg,
        border: `1px solid ${borderColor}`,
        padding: '10px',
        borderRadius: '4px'
      }}>
        <p className="label" style={{ 
          fontWeight: 'bold',
          color: textColor,
          marginBottom: '5px'
        }}>{data.district || 'Unknown'}</p>
        <p style={{ color: textColor }}>
          Users: <span style={{ fontWeight: 'bold' }}>{data.user_count.toLocaleString()}</span>
        </p>
        <p style={{ color: textColor }}>
          Percentage: <span style={{ fontWeight: 'bold' }}>{data.percentage}%</span>
        </p>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        <BeatLoader color={isDarkMode ? '#3a86ff' : '#0d6efd'} size={15} />
      </div>
    );
  }

  if (error) {
    return (
      <div className={`alert alert-danger ${isDarkMode ? 'bg-dark text-light' : ''}`}>
        <i className="bi bi-exclamation-triangle-fill me-2"></i>
        {error}
      </div>
    );
  }

  return (
    <div className="container-fluid p-0 m-0 mt-5" style={{ color: textColor }}>
      
      {/* Gender Analysis Section */}
      <CollapsibleSection title="Customer Gender Distribution" defaultOpen={false}>
        <div className="card mb-4 border-none rounded-2" style={{ 
          backgroundColor: cardBg
        }}>
          <div className="card-body">
            {genderData ? (
              <div className="row p-0 m-0">
                <div className="col-md-6 mb-4 mb-md-0 rounded-2" style={{ border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                  <div style={{ height: '300px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={genderData.breakdown}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          innerRadius={60}
                          paddingAngle={2}
                          dataKey="count"
                        >
                          {genderData.breakdown.map((entry, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={COLORS[index % COLORS.length]} 
                            />
                          ))}
                        </Pie>
                        <Tooltip content={<GenderTooltip />} />
                        <Legend 
                          layout="vertical" 
                          verticalAlign="middle" 
                          align="right"
                          wrapperStyle={{ color: textColor }}
                          formatter={(value, entry) => {
                            // entry.payload contains the original data object for this legend item
                            return <span style={{ color: textColor }}>{entry.payload.gender}</span>;
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="col-md-6">
                  <div className="d-flex flex-column h-100 justify-content-center">
                    <div className="mb-4">
                      <h3 className="h6" style={{ color: isDarkMode ? '#adb5bd' : '#6c757d' }}>Summary</h3>
                      <div className="d-flex align-items-center">
                        <div className="p-3 rounded me-3" style={{ 
                          backgroundColor: isDarkMode ? 'rgba(58, 134, 255, 0.1)' : 'rgba(13, 110, 253, 0.1)'
                        }}>
                          <i className="bi bi-people-fill" style={{
                            color: isDarkMode ? '#3a86ff' : '#0d6efd',
                            fontSize: '1.5rem'
                          }}></i>
                        </div>
                        <div>
                          <p className="mb-0 h5" style={{ color: isDarkMode ? '#adb5bd' : '#6c757d' }}>Total Customers</p>
                          <h4 className="mb-0" style={{ color: isDarkMode ? 'whitesmoke' : '#6c757d' }}>{genderData.summary.count.toLocaleString()}</h4>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h3 className="h6 mb-3" style={{ color: isDarkMode ? '#adb5bd' : '#6c757d' }}>Gender Breakdown</h3>
                      <div className="table-responsive">
                        <table className={`table ${isDarkMode ? 'table-dark' : ''}`}>
                          <thead>
                            <tr>
                              <th>Gender</th>
                              <th className="text-end">Customers</th>
                              <th className="text-end">Percentage</th>
                            </tr>
                          </thead>
                          <tbody>
                            {genderData.breakdown.map((item, index) => (
                              <tr key={item.gender}>
                                <td>
                                  <span 
                                    className="rounded-circle me-2 d-inline-block"
                                    style={{
                                      width: '10px',
                                      height: '10px',
                                      backgroundColor: COLORS[index % COLORS.length]
                                    }}
                                  />
                                  {item.gender}
                                </td>
                                <td className="text-end">{item.count.toLocaleString()}</td>
                                <td className="text-end">{item.percentage}%</td>
                              </tr>
                            ))}
                          </tbody>
                          <tfoot>
                            <tr>
                              <th>Total</th>
                              <th className="text-end">{genderData.summary.count.toLocaleString()}</th>
                              <th className="text-end">100%</th>
                            </tr>
                          </tfoot>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-4" style={{ color: isDarkMode ? '#adb5bd' : '#6c757d' }}>
                No gender data available
              </div>
            )}
          </div>
        </div>
      </CollapsibleSection>

      {/* District Distribution Section */}
      <CollapsibleSection title="Customer Distribution by District">
        <div className="card mb-4 rounded-2 border-none" style={{ 
          backgroundColor: cardBg
        }}>
          <div className="card-body">
            {districtData ? (
              <div className="row">
                <div className="col-lg-6 mb-4 mb-lg-0 rounded-2" style={{ border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                  <div style={{ height: '300px' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={districtData.topDistricts}
                        layout="vertical"
                        margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
                      >
                        <CartesianGrid 
                          strokeDasharray="3 3" 
                          stroke={gridColor} 
                          horizontal={false}
                        />
                        <XAxis 
                          type="number" 
                          stroke={textColor}
                          tickFormatter={(value) => value.toLocaleString()}
                        />
                        <YAxis 
                          dataKey="district" 
                          type="category" 
                          width={120}
                          stroke={textColor}
                          tickFormatter={value => value || 'Unknown'}
                        />
                        <Tooltip 
                          content={<DistrictTooltip />}
                          cursor={{ fill: isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)' }}
                        />
                        <Bar 
                          dataKey="user_count" 
                          name="Users"
                          radius={[0, 4, 4, 0]}
                        >
                          {districtData.topDistricts.map((entry, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={COLORS[index % COLORS.length]} 
                            />
                          ))}
                          <LabelList 
                            dataKey="user_count" 
                            position="right" 
                            formatter={(value) => value.toLocaleString()}
                            fill={textColor}
                          />
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="col-lg-6">
                  <div className="table-responsive">
                    <table className={`table ${isDarkMode ? 'table-dark' : ''}`}>
                      <thead>
                        <tr>
                          <th>District</th>
                          <th className="text-end">Users</th>
                          <th className="text-end">Percentage</th>
                        </tr>
                      </thead>
                      <tbody>
                        {districtData.topDistricts.map((district, index) => (
                          <tr key={index}>
                            <td>
                              <span 
                                className="rounded-circle me-2 d-inline-block"
                                style={{
                                  width: '10px',
                                  height: '10px',
                                  backgroundColor: COLORS[index % COLORS.length]
                                }}
                              />
                              {district.district || 'Unknown'}
                            </td>
                            <td className="text-end">{district.user_count?.toLocaleString()}</td>
                            <td className="text-end">{district.percentage}%</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr>
                          <th>Total Users</th>
                          <th className="text-end">{districtData.totalUsers.toLocaleString()}</th>
                          <th className="text-end">100%</th>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-4" style={{ color: isDarkMode ? '#adb5bd' : '#6c757d' }}>
                No district data available
              </div>
            )}
          </div>
        </div>
      </CollapsibleSection>

      {/* Custom styles for mobile devices */}
      <style jsx>{`
        @media (max-width: 768px) {
          .card {
            margin-bottom: 1.5rem;
          }
          
          .card-body {
            padding: 1rem;
          }
          
          .table-responsive {
            font-size: 0.875rem;
          }
        }
      `}</style>
    </div>
  );
};

export default DashAnalysis;