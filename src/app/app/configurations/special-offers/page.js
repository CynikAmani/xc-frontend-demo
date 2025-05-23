'use client';
import SearchableDropdownMenu from '../../../../util/searchableDropDown';
import axios from 'axios';
import React, { Component } from 'react';
import Swal from 'sweetalert2';
import SpecialOffersReview from './displaySpecialOffers';
import DollarWaveLoader from '../../../../util/loaders/loader';
import { handleRedirect } from '../../../../util/redirect';

class SpecialOffers extends Component {
  constructor(props) {
    super(props);
    this.state = {
      customerId: '',
      customerIds: {
        value: '',
        options: []
      },
      discount: '',
      loading: true,
      isSettingOffer: true,
      submitting: false,
    };
  }



  render() {
    const { customerId, customerIds, isSettingOffer, submitting, discount, loading } = this.state;

    return <>THIS PAGE IS UNDER MAINTENANCE, PLEASE CHECK BACK LATER</>

  }
}

export default SpecialOffers;