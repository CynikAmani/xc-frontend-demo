// globalAxios.js
import axios from 'axios';

if (typeof window !== 'undefined') {
  axios.defaults.withCredentials = true; // runs immediately
}

export default axios;