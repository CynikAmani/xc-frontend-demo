import axios from 'axios';

if (typeof window !== 'undefined') {
  axios.defaults.withCredentials = true;
}

export default axios;