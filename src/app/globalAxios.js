'use client';
import axios from 'axios';
import { useEffect } from 'react';

export default function GlobalAxios() {
  useEffect(() => {
    axios.defaults.withCredentials = true;
  }, []);

  return null;
}