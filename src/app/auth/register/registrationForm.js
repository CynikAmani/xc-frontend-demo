import React, { useState, useEffect } from 'react';
import InputField from '../../../util/inputField';
import RadioButtonGroup from '../../../util/radioButtonsOptions';
import '../login/styles.css';
import axios from 'axios';
import { isPayloadAllSet } from '../../../util/checkPayload';
import validator from 'validator';
import { handleRedirect } from '../../../util/redirect';
import Swal from 'sweetalert2';
import TermsAndConditions from '../../../app/app/configurations/terms-and-conditions/page';
import ServerBootingAnimation from './booter';
import DropdownMenu from '../../../util/dropdown';

const RegistrationForm = (props) => {
  const [editMode, setEditMode] = useState(false);
  const [fullname, setFullname] = useState({
    value: '',
    label: 'Enter Your Fullname:'
  });
  const [gender, setGender] = useState({
    value: '',
    options: []
  });
  const [district, setDistrict] = useState({
    value: '',
    options: []
  });
  const [nationalId, setNationalId] = useState({
    value: '',
    label: 'Enter National ID Number:'
  });
  const [phone, setPhone] = useState({
    value: '265',
    label: 'Enter Your Phone Number:'
  });
  const [email, setEmail] = useState({
    value: '',
    label: 'Enter Your Email Address:'
  });
  const [username, setUsername] = useState({
    value: '',
    label: 'Enter Your Username:'
  });
  const [password, setPassword] = useState({
    value: '',
    label: 'Enter your Password:'
  });
  const [TnC, setTnC] = useState({
    value: 'unchecked',
    label: 'I agree to the Terms and Conditions'
  });
  const [alert, setAlert] = useState({
    visible: false,
    message: ''
  });
  const [showCloseBtn, setShowCloseBtn] = useState(false);
  const [formTriggered, setFormTriggered] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showTermsAndConditions, setShowTermsAndConditions] = useState(false);

  useEffect(() => {
    if (props.editMode) {
      const {username, fullname, genderId, districtId, nationalId: nid, email: userEmail, phone: userPhone} = props.editPayload;

      setEditMode(true);
      setUsername({...username, value: username});
      setFullname({...fullname, value: fullname});
      setGender({...gender, value: genderId});
      setDistrict({...district, value: districtId});
      setNationalId({...nationalId, value: nid});
      setEmail({...email, value: userEmail});
      setPhone({...phone, value: userPhone});
    }

    if(props.triggered){
      setShowCloseBtn(true);
      setFormTriggered(true);
    }
    
    fetchGender();
    fetchDistricts();
  }, []);

  const gotoTnC = () => {
    handleRedirect('/terms-and-conditions');
  };
  
  const handleInputChange = (field, value) => {
    const setters = {
      'fullname': setFullname,
      'gender': setGender,
      'district': setDistrict,
      'nationalId': setNationalId,
      'phone': setPhone,
      'email': setEmail,
      'username': setUsername,
      'password': setPassword,
      'TnC': setTnC
    };

    if (setters[field]) {
      setters[field](prev => ({...prev, value}));
    }
    
    setAlert({
      visible: false,
      message: ''
    });
  };

  const fetchGender = async () => {
    try {
      const response = await axios.get('/api/getGenders');
      setGender(prev => ({...prev, options: response.data}));
      setFetchLoading(false);
    } catch (error) {
      console.error('Failed to fetch genders:', error);
    }
  };

  const fetchDistricts = async () => {
    try {
      const response = await axios.get('/api/getDistricts');
      setDistrict(prev => ({...prev, options: response.data}));
      setFetchLoading(false);
    } catch (error) {
      console.error('Failed to fetch districts:', error);
    }
  };

  const validateFields = () => {
    const trimmedPhone = phone.value.trim();
    if (!validator.matches(trimmedPhone, /^265[89]\d{8}$/)) {
      return 'Phone number must start with 265 followed by 8 or 9 and be exactly 12 digits long (Ex: 2659876543210)';
    }
  
    if (!validator.isEmail(email.value)) {
      return 'Invalid Email Address: Your email address is not correctly formatted.';
    }
  
    if (!validator.isStrongPassword(password.value, { minLength: 6 })) {
      return 'Password must be at least 6 characters and include a number, a capital letter, and a special character (e.g. Th!$0N3)';
    }
  
    return null;
  };

  const validatePersonalDetails = () => {
    if (!validator.isEmail(email.value)) {
      return 'Invalid Email Address: Your email address is not correctly formatted.';
    }

    if (!validator.matches(phone.value, /^265[89]\d{8}$/)) {
      return 'Phone number must start with 265 followed by 8 or 9 and be exactly 12 digits long (Ex: 265xxxxxxxxx).';
    }

    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const payload = {
      fullname: fullname.value,
      genderId: gender.value,
      districtId: district.value,
      nationalIdNumber: nationalId.value,
      phone: phone.value.trim(),
      email: email.value.trim(),
      username: username.value.trim(),
      password: password.value.trim(),
      userType: 'customer'
    };

    let error;

    if (editMode || formTriggered) {
      payload.formTriggered = formTriggered;
      error = validatePersonalDetails();
    } else {
      if (!isPayloadAllSet(payload)) {
        error = 'Please fill in all required fields.';
        console.log(payload);
        
        setAlert({
          visible: true,
          message: `${error}`
        });
        return;
      }

      error = validateFields();
    }

    if (TnC.value !== 'checked' && (!editMode || !formTriggered)) {
      error = 'You must agree to the Terms and Conditions.'; 
    }
    

    if (error) {
      setAlert({
        visible: true,
        message: `Error: ${error}`
      });
      return;
    }

    try {
      let response;

      if (editMode) {
        response = await axios.post('/api/updateProfile', payload);
        Swal.fire({
          title: 'Update Successful',
          text: 'The user details have been updated successfully.',
          icon: 'success',
          confirmButtonText: 'OK'
        });
      } else {
        response = await axios.post('/api/registerUser', payload);
      }

      if (response.status === 200 || response.status === 201) {
        if (formTriggered) {
          props.callback();
          props.refreshCallback();
        } else {
          handleRedirect('/app/dashboard');
        }
      } else {
        setAlert({
          visible: true,
          message: 'Something went wrong. Please try again.'
        });
      }
    } catch (error) {
      if (error.response && error.response.data && error.response.data.message) {
        setAlert({
          visible: true,
          message: `Error: ${error.response.data.message}`
        });
      } else {
        setAlert({
          visible: true,
          message: 'An unexpected error occurred. Please try again later.'
        });

        console.log(error);
      }
    }

    // Reset only the form input fields after submission
    if(!formTriggered){
      setFullname(prev => ({...prev, value: ''}));
      setGender(prev => ({...prev, value: ''}));
      setDistrict(prev => ({...prev, value: ''}));
      setNationalId(prev => ({...prev, value: ''}));
      setPhone(prev => ({...prev, value: '265'}));
      setEmail(prev => ({...prev, value: ''}));
      setUsername(prev => ({...prev, value: ''}));
      setPassword(prev => ({...prev, value: ''}));
      setTnC(prev => ({...prev, value: 'unchecked'}));
    }
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  if (showTermsAndConditions) {
    return <TermsAndConditions />
  }
  
  return (
    <div className="container" >
      <div className="row justify-content-center">
        <div className="col-12 col-md-6 mt-2">
          <form onSubmit={handleSubmit} className="form-group p-4 rounded-3 --bg-themed opacity-std">
            <div className="mb-2 h5 text-center bb-thin pb-2 text-amber-500">
               {fetchLoading ? (
                 <ServerBootingAnimation />
               ) : (
               <>
                 <i className="bi bi-person-fill"></i> {editMode ? 'Edit User Personal Information' : 'Create User Account'}
               </>
             )}
           </div>

            <div className="mb-4">
              <h5 className="mb-3 h6">Personal Info</h5>
              <InputField
                label={fullname.label}
                type="text"
                val={fullname.value}
                changeCallback={(e) => handleInputChange('fullname', e.target.value)}
              />
              <div className='mt-2'>Choose Gender:</div>
              <RadioButtonGroup
                options={gender.options}
                selectedValue={gender.value}
                onSelect={(selectedId) => handleInputChange('gender', selectedId)}
              />
              <div className='mt-2'>Select the district you live in:</div>
               <DropdownMenu
                options={district.options}
                onSelect={(selectedId) => handleInputChange('district', selectedId)}
                />
              <InputField
                label={nationalId.label}
                type="text"
                val={nationalId.value}
                changeCallback={(e) => handleInputChange('nationalId', e.target.value)}
              />
              <InputField
                label={phone.label}
                type="text"
                val={phone.value}
                changeCallback={(e) => handleInputChange('phone', e.target.value.trim().replace(/\s+/g, ''))}
              />
              <InputField
                label={email.label}
                type="email"
                val={email.value}
                changeCallback={(e) => handleInputChange('email', e.target.value)}
              />
            </div>
            {!editMode && (
              <>
                <hr className='mb-2' />
                <div className="mb-4">
                  <h5 className="mb-3 h6">Login Credentials</h5>
                  <InputField
                    label={username.label}
                    type="text"
                    val={username.value}
                    changeCallback={(e) => handleInputChange('username', e.target.value)}
                  />
                  <InputField
                    label={password.label}
                    type={showPassword ? "text" : "password"} 
                    val={password.value}
                    changeCallback={(e) => handleInputChange('password', e.target.value)}
                  />
                  {
                  password.value &&
                  <div className='container d-flex justify-content-end cursor-pointer' onClick={togglePasswordVisibility}>
                    <span className='btn border-amber-500 text-amber-500 hover:bg-amber-500 hover:text-white transition-colors'> 
                      <i className={`bi bi-eye${showPassword ? '-slash' : ''} mr-2`}></i> {showPassword ? 'Hide' : 'Show'} 
                    </span> 
                  </div>
                }
                  <div>
                  <label className="text-amber-500">
                    <input 
                      type="checkbox" 
                      className='mr-2'
                      checked={TnC.value === 'checked'} 
                      onChange={(e) => handleInputChange('TnC', e.target.checked ? 'checked' : 'unchecked')} 
                    />
                    {TnC.label}
                  </label>
                  </div>

                  <div type="button" className="btn btn-link p-0 text-amber-500 hover:text-amber-600" onClick={gotoTnC}>
                    <i className="bi bi-eye ml-0 mr-2"></i>View Terms & Conditions
                  </div>

                </div>
              </>
            )}
            {alert.visible && (
              <div className="alert alert-danger" role="alert">
                {alert.message}
              </div>
            )}
            <div className='d-flex flex-column align-items-end justify-content-between cursor'>

              <button 
                type="submit" 
                className="btn w-100 mb-4 bg-amber-500 border-amber-500 text-black hover:bg-amber-600 hover:border-amber-600" 
                disabled={fetchLoading}
              >
                <i className={`bi ${editMode ? 'bi-pencil-square' : 'bi-person-plus'}`}></i>
                {editMode ? ' Save Changes' : ' Register'}
              </button>

              <button 
                className={`${editMode || showCloseBtn ? 'btn h6' : 'btn-link'} toggle-form d-block border-amber-500 text-amber-500 hover:bg-amber-500 hover:text-white transition-colors`} 
                onClick={props.callback}
              >
                {editMode || showCloseBtn ? 'Close' : 'Go To Login'}  
              </button>
              
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegistrationForm;