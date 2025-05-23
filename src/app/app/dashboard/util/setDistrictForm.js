'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import DropdownMenu from '@/util/dropdown';
import Swal from 'sweetalert2';
import { isPayloadAllSet } from '@/util/checkPayload';

const GetDistrict = ({onSuccess}) => {
  const [district, setDistrict] = useState({ id: '', options: [] });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchDistricts = async () => {
      try {
        const response = await axios.get('/api/getDistricts');
        setDistrict(prev => ({
          ...prev,
          options: response.data,
        }));
      } catch (error) {
        console.error('Failed to load districts', error);
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to load districts. Please refresh.',
        });
      }
    };

    fetchDistricts();
  }, []);

  const handleInputChange = (field, value) => {
    setDistrict(prev => ({
      ...prev,
      id: value,
    }));
  };

  const handleSubmit = async () => {
    const payload = { districtId: district.id };

    if (!isPayloadAllSet(payload)) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing Information',
        text: 'Please select a district.',
      });
      return;
    }

    setLoading(true);

    try {
      await axios.post('/api/setResidentialDistrict', payload);

      Swal.fire({
        icon: 'success',
        title: 'Success',
        text: 'Your district has been set successfully, Thank You!',
      });

      onSuccess(true);

      setDistrict(prev => ({
        ...prev,
        id: '',
      }));

    } catch (error) {
      console.error(error);
      Swal.fire({
        icon: 'error',
        title: 'Submission Failed',
        text: 'Something went wrong while submitting. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center bg-gray-50 dark:bg-gray-900 container">
      <div className="p-8 --bg-themed w-full max-w-md rounded-3xl shadow-sm">
        <h2 className="text-2xl font-bold text-center text-gray-800 dark:text-gray-100 mb-6">
          Set Your Residential District
        </h2>

        <div className="flex flex-col gap-3 mb-5">
          <label className="text-sm font-medium text-gray-600 dark:text-gray-300">
            Select District
          </label>

          <DropdownMenu
            options={district.options}
            selectedId={district.id}
            onSelect={(selectedId) => handleInputChange('district', selectedId)}
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="btn btn-primary w-full d-flex align-items-center justify-content-center"
        >
          {loading ? (
            <>
              <div className="spinner-border spinner-border-sm me-2" role="status"></div>
              Submitting...
            </>
          ) : (
            'Submit'
          )}
        </button>
      </div>
    </div>
  );
};

export default GetDistrict;
