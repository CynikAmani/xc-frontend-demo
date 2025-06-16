import React, { Component } from 'react';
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


class RegistrationForm extends Component {
  constructor(props) {
    super(props);

    this.state = {
      editMode: false,
      fullname: {
        value: '',
        label: 'Enter Your Fullname:'
      },
      gender: {
        value: '',
        options: []
      },
      district: {
        value: '',
        options: []
      },
      nationalId: {
        value: '',
        label: 'Enter National ID Number:'
      },
      phone: {
        value: '265',
        label: 'Enter Your Phone Number:'
      },
      email: {
        value: '',
        label: 'Enter Your Email Address:'
      },
      username: {
        value: '',
        label: 'Enter Your Username:'
      },
      password: {
        value: '',
        label: 'Enter your Password:'
      },
      TnC: {
        value: 'unchecked',
        label: 'I agree to the Terms and Conditions'
      },
      alert: {
        visible: false,
        message: ''
      },
      showCloseBtn: false,
      formTriggered: false,
      fetchLoading: true,
      showPassword: false 
    };

    this.handleInputChange = this.handleInputChange.bind(this);
    this.handleSubmit = this.handleSubmit.bind(this);
  }

  componentDidMount() {
    if (this.props.editMode) {
      const {username, fullname, genderId, districtId, nationalId, email, phone} = this.props.editPayload;

      this.setState({
        editMode: this.props.editMode,
        username: {...this.state.username, value: username},
        fullname: {...this.state.fullname, value: fullname},
        gender: {...this.state.gender, value: genderId},
        district: {...this.state.district, value: districtId},
        nationalId: {...this.state.nationalId, value: nationalId},
        email: {...this.state.email, value: email},
        phone: {...this.state.phone, value: phone},
      });
    }

    if(this.props.triggered){
      this.setState({showCloseBtn: true, formTriggered: true});
    }
    
    this.fetchGender();
    this.fetchDistricts();
  }


  gotoTnC = () => {
    handleRedirect('/terms-and-conditions');
  }
  
  
  handleInputChange(field, value) {
    this.setState({
      [field]: {
        ...this.state[field],
        value
      },
      alert: {
        visible: false,
        message: ''
      }
    });
  }

  fetchGender = async () => {
    try {
      const response = await axios.get('/api/getGenders');
      this.setState({ gender: { ...this.state.gender, options: response.data }, fetchLoading: false });
    } catch (error) {
      console.error('Failed to fetch genders:', error);
    }
  }


  fetchDistricts = async () => {
    try {
      const response = await axios.get('/api/getDistricts');
      this.setState({ district: { ...this.state.district, options: response.data }, fetchLoading: false });
    } catch (error) {
      console.error('Failed to fetch districts:', error);
    }
  }

  validateFields() {
    const { phone, email, password } = this.state;
  
    // Trim and validate phone number
    const trimmedPhone = phone.value.trim();
    if (!validator.matches(trimmedPhone, /^265[89]\d{8}$/)) {
      return 'Phone number must start with 265 followed by 8 or 9 and be exactly 12 digits long (Ex: 2659876543210)';
    }
  
    // Validate email
    if (!validator.isEmail(email.value)) {
      return 'Invalid Email Address: Your email address is not correctly formatted.';
    }
  
    // Validate password
    if (!validator.isStrongPassword(password.value, { minLength: 6 })) {
      return 'Password must be at least 6 characters and include a number, a capital letter, and a special character (e.g. Th!$0N3)';
    }
  
    return null;
  }
  
  

  validatePersonalDetails() {
    const {phone, email } = this.state;

    if (!validator.isEmail(email.value)) {
      return 'Invalid Email Address: Your email address is not correctly formatted.';
    }

    if (!validator.matches(phone.value, /^265[89]\d{8}$/)) {
      return 'Phone number must start with 265 followed by 8 or 9 and be exactly 12 digits long (Ex: 265xxxxxxxxx).';
    }

    return null;
  }

  handleSubmit = async (e) => {
    e.preventDefault();
    const { fullname, gender, district, nationalId, phone, email, username, password, formTriggered} = this.state;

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

    if (this.state.editMode || this.state.formTriggered) {
      payload.formTriggered = formTriggered;
      error = this.validatePersonalDetails();
    } else {
      if (!isPayloadAllSet(payload)) {
        error = 'Please fill in all required fields.';
        console.log(payload);
        
        this.setState({
          alert: {
            visible: true,
            message: `${error}`
          }
        });
        return;
      }

      error = this.validateFields();
    }

    if (this.state.TnC.value !== 'checked' && (!this.state.editMode || !this.state.formTriggered)) {
      error = 'You must agree to the Terms and Conditions.'; 
    }
    

    if (error) {
      this.setState({
        alert: {
          visible: true,
          message: `Error: ${error}`
        }
      }, () => console.log(this.state.alert));
      return;
    }

    try {
      let response;

      if (this.state.editMode) {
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
        if (this.state.formTriggered) {
          this.props.callback();
          this.props.refreshCallback();
        }else{
          handleRedirect('/app/dashboard');
        }
      } else {
        this.setState({
          alert: {
            visible: true,
            message: 'Something went wrong. Please try again.'
          }
        });
      }
    } catch (error) {
      if (error.response && error.response.data && error.response.data.message) {
        this.setState({
          alert: {
            visible: true,
            message: `Error: ${error.response.data.message}`
          }
        });
      } else {
        this.setState({
          alert: {
            visible: true,
            message: 'An unexpected error occurred. Please try again later.'
          }
        });

        console.log(error);
      }
    }

    // Reset only the form input fields after submission
    if(!formTriggered){
      this.setState(prevState => ({
        fullname: { ...prevState.fullname, value: '' },
        gender: { ...prevState.gender, value: '' },
        district: { ...prevState.district, value: '' },
        nationalId: { ...prevState.nationalId, value: '' },
        phone: { ...prevState.phone, value: '265' },
        email: { ...prevState.email, value: '' },
        username: { ...prevState.username, value: '' },
        password: { ...prevState.password, value: '' },
        TnC: { ...prevState.TnC, value: 'unchecked' }
      }));
    }

  }


  togglePasswordVisibility = () => {
    this.setState(prevState => ({
      showPassword: !prevState.showPassword
    }));
  }


  render() {
    const { fullname, gender, district, nationalId, phone, email, username, password, TnC,  alert, showTermsAndConditions, fetchLoading, showPassword} = this.state;

    if (showTermsAndConditions) {
      return <TermsAndConditions />
    }
    
    return (
      <div className="container" >
        <div className="row justify-content-center">
          <div className="col-12 col-md-6 mt-2">
            <form onSubmit={this.handleSubmit} className="form-group p-4 rounded-3 --bg-themed opacity-std">
            <div className="mb-2 h5 text-center bb-thin pb-2">
               {fetchLoading ? (
                 <ServerBootingAnimation />
               ) : (
               <>
                 <i className="bi bi-person-fill"></i> {this.state.editMode ? 'Edit User Personal Information' : 'Create User Account'}
               </>
             )}
           </div>


              <div className="mb-4">
                <h5 className="mb-3 h6">Personal Info</h5>
                <InputField
                  label={fullname.label}
                  type="text"
                  val={fullname.value}
                  changeCallback={(e) => this.handleInputChange('fullname', e.target.value)}
                />
                <div className='mt-2'>Choose Gender:</div>
                <RadioButtonGroup
                  options={gender.options}
                  selectedValue={gender.value}
                  onSelect={(selectedId) => this.handleInputChange('gender', selectedId)}
                />
                <div className='mt-2'>Select the district you live in:</div>
                 <DropdownMenu
                  options={district.options}
                  onSelect={(selectedId) => this.handleInputChange('district', selectedId)}
                  />
                <InputField
                  label={nationalId.label}
                  type="text"
                  val={nationalId.value}
                  changeCallback={(e) => this.handleInputChange('nationalId', e.target.value)}
                />
                <InputField
                  label={phone.label}
                  type="text"
                  val={phone.value}
                  changeCallback={(e) => this.handleInputChange('phone', e.target.value.trim().replace(/\s+/g, ''))}
                />
                <InputField
                  label={email.label}
                  type="email"
                  val={email.value}
                  changeCallback={(e) => this.handleInputChange('email', e.target.value)}
                />
              </div>
              {!this.state.editMode && (
                <>
                  <hr className='mb-2' />
                  <div className="mb-4">
                    <h5 className="mb-3 h6">Login Credentials</h5>
                    <InputField
                      label={username.label}
                      type="text"
                      val={username.value}
                      changeCallback={(e) => this.handleInputChange('username', e.target.value)}
                    />
                    <InputField
                      label={password.label}
                      type={showPassword ? "text" : "password"} 
                      val={password.value}
                      changeCallback={(e) => this.handleInputChange('password', e.target.value)}
                    />
                    {
                    password.value &&
                    <div className='container d-flex justify-content-end cursor-pointer' onClick={this.togglePasswordVisibility}>
                      <span className='btn btn-outline-primary'> {<i className={`bi bi-eye${showPassword ? '-slash' : ''} mr-2`} ></i>} {showPassword ? 'Hide' : 'Show'} </span> 
                    </div>
                  }
                    <div>
                    <label>
                      <input 
                        type="checkbox" 
                        className='mr-2'
                        checked={TnC.value === 'checked'} 
                        onChange={(e) => this.handleInputChange('TnC', e.target.checked ? 'checked' : 'unchecked')} 
                      />
                      {TnC.label}
                    </label>
                    </div>

                    <div type="button" className="btn btn-link p-0" onClick={this.gotoTnC}>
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

                <button type="submit" className="btn btn-primary w-100 mb-4" disabled={fetchLoading}>
                  <i className={`bi ${this.state.editMode ? 'bi-pencil-square' : 'bi-person-plus'}`}></i>
                  {this.state.editMode ? ' Save Changes' : ' Register'}
                </button>

                <button className={`${this.state.editMode || this.state.showCloseBtn ? 'btn h6' : 'btn-link' } toggle-form --bg-themed d-block`} 
                  onClick={this.props.callback}>
                  {this.state.editMode || this.state.showCloseBtn ? 'Close' : 'Go To Login'}  
                </button>
                
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }
}

export default RegistrationForm;
