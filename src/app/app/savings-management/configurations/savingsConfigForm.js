'use client';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Percent, DollarSign, TrendingUp, Users, Save } from 'lucide-react';
import Swal from 'sweetalert2';
import DollarWaveLoader from '../../../../util/loaders/loader';

const SavingsConfigurationForm = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [configExists, setConfigExists] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    interest_rate: '',
    max_amount: '',
    min_amount: '',
    max_active_applications: ''
  });

  // Fetch current savings configuration
  const fetchConfiguration = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/fetchSavingsConfig');
      const { exists, data } = response.data;
      
      setConfigExists(exists);
      
      if (exists && data) {
        // Prefill form with existing data
        setFormData({
          interest_rate: data.interest_rate?.toString() || '',
          max_amount: data.max_amount?.toString() || '',
          min_amount: data.min_amount?.toString() || '',
          max_active_applications: data.max_active_applications?.toString() || ''
        });
      }
    } catch (err) {
      console.error('Error fetching savings configuration:', err);
      
      Swal.fire({
        icon: 'error',
        title: 'Failed to Load',
        text: 'Could not load savings configuration.',
        confirmButtonColor: '#ef4444',
        timer: 3000
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConfiguration();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name !== 'interest_rate' && name !== 'max_active_applications') {
      const numericValue = value.replace(/[^\d.]/g, '');
      setFormData(prev => ({ ...prev, [name]: numericValue }));
    } else {
      const intValue = value.replace(/\D/g, '');
      setFormData(prev => ({ ...prev, [name]: intValue }));
    }
  };

  const validateForm = () => {
    const errors = [];

    if (!formData.interest_rate) errors.push('Interest rate is required');
    if (!formData.max_amount) errors.push('Maximum amount is required');
    if (!formData.min_amount) errors.push('Minimum amount is required');
    if (!formData.max_active_applications) errors.push('Maximum active applications is required');

    if (parseFloat(formData.min_amount) >= parseFloat(formData.max_amount)) {
      errors.push('Minimum amount must be less than maximum amount');
    }

    if (parseFloat(formData.interest_rate) <= 0) {
      errors.push('Interest rate must be greater than 0');
    }

    if (parseInt(formData.max_active_applications) <= 0) {
      errors.push('Maximum active applications must be greater than 0');
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Validation Required',
        html: validationErrors.map(err => `<p>• ${err}</p>`).join(''),
        confirmButtonColor: '#ef4444',
        timer: 5000
      });
      return;
    }

    const actionText = configExists ? 'Update' : 'Create';
    
    const result = await Swal.fire({
      icon: 'question',
      title: `${actionText} Configuration?`,
      html: `
        <div class="text-left space-y-1 text-sm">
          <p><strong>Interest Rate:</strong> ${formData.interest_rate}%</p>
          <p><strong>Minimum Amount:</strong> MWK ${parseFloat(formData.min_amount).toLocaleString()}</p>
          <p><strong>Maximum Amount:</strong> MWK ${parseFloat(formData.max_amount).toLocaleString()}</p>
          <p><strong>Max Active Applications:</strong> ${formData.max_active_applications} per user</p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonColor: '#10b981',
      cancelButtonColor: '#6b7280',
      confirmButtonText: `Confirm ${actionText}`,
      cancelButtonText: 'Cancel'
    });

    if (!result.isConfirmed) return;

    try {
      setSaving(true);
      
      const payload = {
        interest_rate: parseInt(formData.interest_rate),
        max_amount: parseFloat(formData.max_amount),
        min_amount: parseFloat(formData.min_amount),
        max_active_applications: parseInt(formData.max_active_applications)
      };

      const response = await axios.post('/api/setSavingsConfigurations', payload);
      
      await Swal.fire({
        icon: 'success',
        title: `${actionText} Successful`,
        text: response.data.message,
        confirmButtonColor: '#10b981',
        timer: 3000
      });
      
      // Refresh configuration
      await fetchConfiguration();
      
    } catch (err) {
      console.error('Error saving configuration:', err);
      
      Swal.fire({
        icon: 'error',
        title: `${actionText} Failed`,
        text: err.response?.data?.message || 'An error occurred. Please try again.',
        confirmButtonColor: '#ef4444',
        timer: 4000
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DollarWaveLoader />
    );
  }

  return (
    <div className="dark:!bg-gray-900 !bg-gray-50 min-h-screen p-0 mt-5 md:p-6">
      <div className="max-w-2xl mx-auto">
        {/* Configuration Form */}
        <div className="dark:!bg-gray-800 !bg-white rounded-lg border dark:!border-gray-700 !border-gray-200">
          <div className="p-5 md:p-6">
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <h2 className="dark:!text-white !text-gray-900 text-xl font-semibold">
                  {configExists ? 'Update Configuration' : 'Create Configuration'}
                </h2>
                <div className="p-2 rounded dark:!bg-amber-900/30 !bg-amber-100">
                  <Save className="w-5 h-5 dark:!text-amber-400 !text-amber-600" />
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Interest Rate */}
              <div>
                <label className="block dark:!text-gray-300 !text-gray-700 font-medium mb-2">
                  <div className="flex items-center">
                    <Percent className="w-4 h-4 dark:!text-gray-400 !text-gray-500 mr-2" />
                    Interest Rate (%)
                  </div>
                </label>
                <input
                  type="text"
                  name="interest_rate"
                  value={formData.interest_rate}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 dark:!bg-gray-900 !bg-gray-50 dark:!text-white !text-gray-900 border dark:!border-gray-700 !border-gray-300 rounded focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                  placeholder="5"
                  maxLength={3}
                />
              </div>

              {/* Amount Range */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Minimum Amount */}
                <div>
                  <label className="block dark:!text-gray-300 !text-gray-700 font-medium mb-2">
                    <div className="flex items-center">
                      <DollarSign className="w-4 h-4 dark:!text-gray-400 !text-gray-500 mr-2" />
                      Minimum Amount (MWK)
                    </div>
                  </label>
                  <input
                    type="text"
                    name="min_amount"
                    value={formData.min_amount}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 dark:!bg-gray-900 !bg-gray-50 dark:!text-white !text-gray-900 border dark:!border-gray-700 !border-gray-300 rounded focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                    placeholder="10000"
                  />
                </div>

                {/* Maximum Amount */}
                <div>
                  <label className="block dark:!text-gray-300 !text-gray-700 font-medium mb-2">
                    <div className="flex items-center">
                      <TrendingUp className="w-4 h-4 dark:!text-gray-400 !text-gray-500 mr-2" />
                      Maximum Amount (MWK)
                    </div>
                  </label>
                  <input
                    type="text"
                    name="max_amount"
                    value={formData.max_amount}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 dark:!bg-gray-900 !bg-gray-50 dark:!text-white !text-gray-900 border dark:!border-gray-700 !border-gray-300 rounded focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                    placeholder="1000000"
                  />
                </div>
              </div>

              {/* Max Active Applications */}
              <div>
                <label className="block dark:!text-gray-300 !text-gray-700 font-medium mb-2">
                  <div className="flex items-center">
                    <Users className="w-4 h-4 dark:!text-gray-400 !text-gray-500 mr-2" />
                    Maximum Active Applications per User
                  </div>
                </label>
                <input
                  type="text"
                  name="max_active_applications"
                  value={formData.max_active_applications}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 dark:!bg-gray-900 !bg-gray-50 dark:!text-white !text-gray-900 border dark:!border-gray-700 !border-gray-300 rounded focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none"
                  placeholder="3"
                  maxLength={2}
                />
              </div>

              {/* Form Actions */}
              <div className="pt-4 border-t dark:!border-gray-700 !border-gray-200">
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-6 py-3 dark:!bg-amber-900/30 !bg-amber-100 dark:!text-amber-400 !text-amber-700 rounded font-medium hover:dark:!bg-amber-900/50 hover:!bg-amber-200 transition-colors disabled:opacity-50 flex items-center"
                  >
                    {saving ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-amber-500 dark:border-amber-400 mr-2"></div>
                        {configExists ? 'Updating...' : 'Creating...'}
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        {configExists ? 'Update Configuration' : 'Create Configuration'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SavingsConfigurationForm;