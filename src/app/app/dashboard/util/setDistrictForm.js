// components/GetDistrict.jsx
'use client';
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import DropdownMenu from '@/util/dropdown'; // Assuming this is your custom dropdown
import { isPayloadAllSet } from '@/util/checkPayload'; // Assuming this utility exists

import styles from './setDistrictForm.module.css'; // Import the CSS module

const GetDistrict = ({ onSuccess }) => {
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

  const handleInputChange = (value) => {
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
    <div className={styles.formContainer}>
      <div className={styles.formCard}>
        <h2 className={styles.formTitle}>
          Set Your Residential District
        </h2>

        <div className={styles.inputGroup}>
          <label htmlFor="district-select" className={styles.inputLabel}>
            Select District
          </label>
          <DropdownMenu
            options={district.options}
            selectedId={district.id}
            onSelect={handleInputChange}
            id="district-select"
          />
        </div>

        <button
          onClick={handleSubmit}
          disabled={loading}
          className={styles.submitButton}
        >
          {loading ? (
            <>
              <span className={styles.spinner}></span>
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