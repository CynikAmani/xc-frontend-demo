import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  CheckCircle, 
  XCircle, 
  DollarSign, 
  FileText,
  Clock,
  User,
  Calendar,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-react';
import DollarWaveLoader from '../../../../util/loaders/loader';

const SavingsAuditTrail = () => {
  const [audits, setAudits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pagination, setPagination] = useState({
    current_page: 1,
    limit: 20,
    total_records: 0,
    total_pages: 0,
    has_next: false,
    has_previous: false
  });

  useEffect(() => {
    fetchAudits(1);
  }, []);

  const fetchAudits = async (page) => {
    try {
      setLoading(true);
      setError('');
      
      const response = await axios.get('/api/getSavingsAuditTrail', {
        params: {
          page,
          limit: 20
        }
      });
      
      setAudits(response.data.data.audits || []);
      setPagination(response.data.data.pagination || {
        current_page: page,
        limit: 20,
        total_records: 0,
        total_pages: 0,
        has_next: false,
        has_previous: false
      });
    } catch (err) {
      console.error('Error fetching audit trail:', err);
      setError('Failed to load audit trail. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getActionIcon = (actionType) => {
    switch (actionType) {
      case 'approve_application':
        return CheckCircle;
      case 'decline_application':
        return XCircle;
      case 'process_withdrawal':
        return DollarSign;
      default:
        return FileText;
    }
  };

  const getActionColorClasses = (color) => {
    const baseClasses = {
      green: 'dark:bg-green-900/20 bg-green-100 dark:text-green-400 text-green-700',
      red: 'dark:bg-red-900/20 bg-red-100 dark:text-red-400 text-red-700',
      blue: 'dark:bg-blue-900/20 bg-blue-100 dark:text-blue-400 text-blue-700',
      gray: 'dark:bg-gray-800 bg-gray-200 dark:text-gray-400 text-gray-700'
    };
    return baseClasses[color] || baseClasses.gray;
  };

  const formatPageNumbers = () => {
    const { current_page, total_pages } = pagination;
    const pages = [];
    
    if (total_pages <= 5) {
      for (let i = 1; i <= total_pages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      
      if (current_page > 3) pages.push('...');
      
      const start = Math.max(2, current_page - 1);
      const end = Math.min(total_pages - 1, current_page + 1);
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      
      if (current_page < total_pages - 2) pages.push('...');
      
      if (total_pages > 1) pages.push(total_pages);
    }
    
    return pages;
  };

  if (loading && audits.length === 0) {
    return <DollarWaveLoader />;
  }

  if (error && audits.length === 0) {
    return (
      <div className="dark:bg-gray-900 min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 dark:text-red-400 text-red-600 mx-auto mb-4" />
          <p className="dark:text-red-400 text-red-600 text-lg">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dark:bg-gray-900 bg-gray-50 min-h-screen p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <p className="dark:text-gray-400 text-gray-500 text-sm mt-1">
            Track all savings-related activities
          </p>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-hidden rounded-lg border dark:!border-gray-700 border-gray-200">
          <div className="overflow-x-auto">
            <table className="w-full divide-y dark:!divide-gray-700 divide-gray-200">
              <thead className="dark:!bg-gray-800 bg-gray-100">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium dark:text-gray-300 text-gray-700 uppercase tracking-wider">
                    Action
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium dark:text-gray-300 text-gray-700 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium dark:text-gray-300 text-gray-700 uppercase tracking-wider">
                    Performed By
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium dark:text-gray-300 text-gray-700 uppercase tracking-wider">
                    Date & Time
                  </th>
                </tr>
              </thead>
              <tbody className="dark:!bg-gray-800 bg-white divide-y dark:divide-gray-700 divide-gray-200">
                {audits.map((audit) => {
                  const ActionIcon = getActionIcon(audit.action.type);
                  return (
                    <tr 
                      key={audit.audit_id}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          <div className={`p-2 rounded-lg ${getActionColorClasses(audit.action.color)} border !border-${audit.action.color}-200`}>
                            <ActionIcon className="w-4 h-4" />
                          </div>
                          <span className={`text-sm font-medium ${getActionColorClasses(audit.action.color)}`}>
                            {audit.action.display}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 min-w-[400px]">
                        <p className="text-sm dark:text-gray-300 text-gray-700">
                          {audit.description}
                        </p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <User className="w-4 h-4 dark:text-gray-400 text-gray-500" />
                          <span className="text-sm dark:text-gray-300 text-gray-700">
                            {audit.handler.name}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex flex-col">
                          <div className="flex items-center text-sm dark:text-gray-300 text-gray-700">
                            <Calendar className="w-3 h-3 mr-2" />
                            {audit.timestamp.formatted}
                          </div>
                          <div className="flex items-center text-xs dark:text-gray-400 text-gray-500 mt-1">
                            <Clock className="w-3 h-3 mr-2" />
                            {audit.timestamp.time_ago}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-4">
          {audits.map((audit) => {
            const ActionIcon = getActionIcon(audit.action.type);
            return (
              <div
                key={audit.audit_id}
                className="dark:!bg-gray-800 bg-white rounded-lg border dark:!border-gray-700 border-gray-200 p-4"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg border !border-${audit.action.color}-200 ${getActionColorClasses(audit.action.color)}`}>
                      <ActionIcon className="w-4 h-4" />
                    </div>
                    <h3 className={`text-sm font-medium ${getActionColorClasses(audit.action.color)}`}>
                      {audit.action.display}
                    </h3>
                  </div>
                  <div className="text-xs dark:text-gray-400 text-gray-500">
                    {audit.timestamp.time_ago}
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-sm dark:text-gray-300 text-gray-700">
                    {audit.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t dark:border-gray-700 border-gray-200">
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4 dark:text-gray-400 text-gray-500" />
                    <span className="text-sm dark:text-gray-300 text-gray-700">
                      {audit.handler.name}
                    </span>
                  </div>
                  <div className="text-xs dark:text-gray-400 text-gray-500">
                    {audit.timestamp.formatted}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty State */}
        {audits.length === 0 && !loading && (
          <div className="mt-20 flex flex-col items-center text-center 
                rounded-lg border !border-dashed 
                border-gray-300 dark:!border-gray-600
                text-gray-600 dark:text-gray-400
                p-8">
            <FileText className="w-12 h-12 mb-3 opacity-70" />
            <p className="text-base font-medium">No audit records found</p>
            <p className="text-sm mt-1">Audit trail will appear here as actions are taken</p>
          </div>
        )}

        {/* Pagination - Always at the end */}
        {pagination.total_pages > 0 && (
          <div className="mt-8">
            {/* Desktop Pagination */}
            <div className="hidden md:flex items-center justify-between">
              <div className="text-sm dark:text-gray-400 text-gray-600">
                Page {pagination.current_page} of {pagination.total_pages}
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => fetchAudits(1)}
                  disabled={!pagination.has_previous}
                  className={`p-2 rounded-lg ${
                    pagination.has_previous
                      ? 'dark:bg-gray-800 dark:hover:bg-gray-700 bg-gray-200 hover:bg-gray-300 dark:text-gray-300 text-gray-700'
                      : 'dark:bg-gray-900 bg-gray-100 dark:text-gray-600 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <ChevronsLeft className="w-4 h-4" />
                </button>
                
                <button
                  onClick={() => fetchAudits(pagination.current_page - 1)}
                  disabled={!pagination.has_previous}
                  className={`p-2 rounded-lg ${
                    pagination.has_previous
                      ? 'dark:bg-gray-800 dark:hover:bg-gray-700 bg-gray-200 hover:bg-gray-300 dark:text-gray-300 text-gray-700'
                      : 'dark:bg-gray-900 bg-gray-100 dark:text-gray-600 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div className="flex items-center space-x-1">
                  {formatPageNumbers().map((pageNum, index) => (
                    pageNum === '...' ? (
                      <span key={`ellipsis-${index}`} className="px-3 py-2 dark:text-gray-400 text-gray-600">
                        ...
                      </span>
                    ) : (
                      <button
                        key={pageNum}
                        onClick={() => fetchAudits(pageNum)}
                        className={`px-3 py-2 rounded-lg text-sm font-medium ${
                          pagination.current_page === pageNum
                            ? 'dark:bg-amber-900/30 bg-amber-100 dark:text-amber-400 text-amber-700'
                            : 'dark:bg-gray-800 dark:hover:bg-gray-700 bg-gray-200 hover:bg-gray-300 dark:text-gray-300 text-gray-700'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  ))}
                </div>

                <button
                  onClick={() => fetchAudits(pagination.current_page + 1)}
                  disabled={!pagination.has_next}
                  className={`p-2 rounded-lg ${
                    pagination.has_next
                      ? 'dark:bg-gray-800 dark:hover:bg-gray-700 bg-gray-200 hover:bg-gray-300 dark:text-gray-300 text-gray-700'
                      : 'dark:bg-gray-900 bg-gray-100 dark:text-gray-600 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                
                <button
                  onClick={() => fetchAudits(pagination.total_pages)}
                  disabled={!pagination.has_next}
                  className={`p-2 rounded-lg ${
                    pagination.has_next
                      ? 'dark:bg-gray-800 dark:hover:bg-gray-700 bg-gray-200 hover:bg-gray-300 dark:text-gray-300 text-gray-700'
                      : 'dark:bg-gray-900 bg-gray-100 dark:text-gray-600 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <ChevronsRight className="w-4 h-4" />
                </button>
              </div>

              <div className="text-sm dark:text-gray-400 text-gray-600">
                {pagination.total_records.toLocaleString()} total records
              </div>
            </div>

            {/* Mobile Pagination */}
            <div className="md:hidden space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-sm dark:text-gray-400 text-gray-600">
                  Page {pagination.current_page} of {pagination.total_pages}
                </div>
                <div className="text-sm dark:text-gray-400 text-gray-600">
                  {pagination.total_records.toLocaleString()} records
                </div>
              </div>
              
              <div className="grid grid-cols-4 gap-2">
                <button
                  onClick={() => fetchAudits(1)}
                  disabled={!pagination.has_previous}
                  className={`py-2 px-3 rounded-lg text-sm flex items-center justify-center space-x-1 ${
                    pagination.has_previous
                      ? 'dark:bg-gray-800 dark:hover:bg-gray-700 bg-gray-200 hover:bg-gray-300 dark:text-gray-300 text-gray-700'
                      : 'dark:bg-gray-900 bg-gray-100 dark:text-gray-600 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <ChevronsLeft className="w-4 h-4" />
                  <span>First</span>
                </button>
                
                <button
                  onClick={() => fetchAudits(pagination.current_page - 1)}
                  disabled={!pagination.has_previous}
                  className={`py-2 px-3 rounded-lg text-sm flex items-center justify-center space-x-1 ${
                    pagination.has_previous
                      ? 'dark:bg-gray-800 dark:hover:bg-gray-700 bg-gray-200 hover:bg-gray-300 dark:text-gray-300 text-gray-700'
                      : 'dark:bg-gray-900 bg-gray-100 dark:text-gray-600 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Prev</span>
                </button>
                
                <select
                  value={pagination.current_page}
                  onChange={(e) => fetchAudits(Number(e.target.value))}
                  className="py-2 px-3 rounded-lg dark:bg-gray-800 bg-gray-200 dark:text-gray-300 text-gray-700 border-none outline-none text-center appearance-none"
                >
                  {[...Array(pagination.total_pages)].map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1}
                    </option>
                  ))}
                </select>
                
                <button
                  onClick={() => fetchAudits(pagination.current_page + 1)}
                  disabled={!pagination.has_next}
                  className={`py-2 px-3 rounded-lg text-sm flex items-center justify-center space-x-1 ${
                    pagination.has_next
                      ? 'dark:bg-gray-800 dark:hover:bg-gray-700 bg-gray-200 hover:bg-gray-300 dark:text-gray-300 text-gray-700'
                      : 'dark:bg-gray-900 bg-gray-100 dark:text-gray-600 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              
              <div className="flex justify-center">
                <button
                  onClick={() => fetchAudits(pagination.total_pages)}
                  disabled={!pagination.has_next}
                  className={`py-2 px-4 rounded-lg text-sm w-full ${
                    pagination.has_next
                      ? 'dark:bg-gray-800 dark:hover:bg-gray-700 bg-gray-200 hover:bg-gray-300 dark:text-gray-300 text-gray-700'
                      : 'dark:bg-gray-900 bg-gray-100 dark:text-gray-600 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Last Page ({pagination.total_pages})
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SavingsAuditTrail;