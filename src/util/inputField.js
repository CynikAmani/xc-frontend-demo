// InputField.js
import React, { Component } from 'react';

class InputField extends Component {
  render() {
    const { label, type, val, changeCallback, keyUpCallback, placeholder, name, clickable } = this.props;

    return (
      <div className="form-group mb-3">
        <label className="mt-2">
          {label} <br />
          <input
            type={type || 'text'}
            className="form-control b-round-thin mt-1"
            required
            minLength={1}
            maxLength={30}
            name={name} // Use name prop here
            value={val}
            placeholder={placeholder || ''}
            onChange={changeCallback}
            onKeyUp={keyUpCallback || undefined}
            autoComplete="on"
            disabled={clickable || false}
          />
        </label>
      </div>
    );
  }
}

export default InputField;
