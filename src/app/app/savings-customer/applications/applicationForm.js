'use client';

import { useState } from 'react';
import { MapPin, Check, X } from 'lucide-react';
import { GiMoneyStack } from 'react-icons/gi';
import axios from 'axios';
import Swal from 'sweetalert2';

export default function SavingsForm({ onClose }) {
  const [amount, setAmount] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [touched, setTouched] = useState({ amount: false, location: false });

  // Fixed validation logic: check if amount has value AND is >= 500000
  const isAmountValid = amount && Number(amount) >= 500000;
  // Only show validation indicator if touched AND has value
  const showAmountValidation = touched.amount && amount;

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!isAmountValid || !location) {
      Swal.fire({
        icon: 'error',
        title: 'Validation Error',
        text: 'Please fill in all required fields correctly.',
        confirmButtonColor: '#f59e0b',
      });
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post('/api/saveSavingsApplication', {
        amount: Number(amount),
        residenceLocation: location
      });

      // Success alert
      await Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: response.data.message || 'Application submitted successfully!',
        confirmButtonColor: '#10b981',
        timer: 3000,
        timerProgressBar: true,
      });

      // Reset form
      setAmount('');
      setLocation('');
      setTouched({ amount: false, location: false });

    } catch (error) {
      console.error('Submission error:', error);
      
      // Error alert
      await Swal.fire({
        icon: 'error',
        title: 'Submission Failed',
        text: error.response?.data?.message || error.message || 'An error occurred. Please try again.',
        confirmButtonColor: '#ef4444',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto p-8 dark:bg-gray-800 rounded-2xl shadow-xl relative">
      {/* Close Button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 p-2 rounded-md dark:bg-amber-600 bg-amber-500 hover:bg-amber-600 dark:hover:bg-amber-700 transition-all"
      >
        <X className="w-5 h-5 dark:text-gray-100 text-gray-900" />
      </button>

      <h2 className="dark:text-gray-100 text-gray-900 text-2xl font-bold mb-8">
        New Savings Application
      </h2>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Amount Field */}
        <div>
          <label className="dark:text-gray-300 text-gray-700 font-medium mb-3 block">
            <GiMoneyStack className="inline w-5 h-5 mr-2" />
            Amount to Save (MWK)
          </label>

          {/* Amount Indicator - only show when user has entered something */}
          {showAmountValidation && (
            <div className={`mb-2 flex items-center gap-2 text-sm font-medium ${
              isAmountValid ? 'dark:text-emerald-400 text-emerald-600' : 'dark:text-red-400 text-red-600'
            }`}>
              {isAmountValid ? <Check size={18} /> : <X size={18} />}
              {isAmountValid ? 'Valid amount' : 'Minimum: 500,000 MWK'}
            </div>
          )}

          <input
            type="number"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setTouched({ ...touched, amount: true });
            }}
            onBlur={() => setTouched({ ...touched, amount: true })}
            className={`dark:bg-gray-900 bg-gray-50 dark:text-gray-100 text-gray-900 w-full px-4 py-3 rounded-xl border dark:border-gray-700 border-gray-300 focus:dark:ring-amber-500 focus:ring-amber-500 focus:ring-2 focus:outline-none transition-all ${
              touched.amount && amount && !isAmountValid ? 'dark:border-red-500 border-red-500' : ''
            }`}
            placeholder="Enter amount (min 500,000)"
            disabled={loading}
          />
        </div>

        {/* Location Field */}
        <div>
          <label className="dark:text-gray-300 text-gray-700 font-medium mb-3 block">
            <MapPin className="inline w-5 h-5 mr-2" />
            Current Residence Location
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setTouched({ ...touched, location: true });
            }}
            onBlur={() => setTouched({ ...touched, location: true })}
            className="dark:bg-gray-900 bg-gray-50 dark:text-gray-100 text-gray-900 w-full px-4 py-3 rounded-xl border dark:border-gray-700 border-gray-300 focus:dark:ring-amber-500 focus:ring-amber-500 focus:ring-2 focus:outline-none transition-all"
            placeholder="Enter your current address"
            disabled={loading}
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={!isAmountValid || !location || loading}
          className="dark:bg-amber-600 bg-amber-500 dark:hover:bg-amber-700 hover:bg-amber-600 dark:text-gray-900 text-white w-full py-3 px-6 font-semibold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 text-lg"
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Submitting...
            </span>
          ) : 'Submit Application'}
        </button>
      </form>
    </div>
  );
}
