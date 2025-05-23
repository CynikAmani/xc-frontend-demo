import React from 'react';

class InputField extends React.Component {
  render() {
    const { label, type, val, changeCallback, keyUpCallback, placeholder, name, clickable, rightIcon } = this.props;

    return (
      <div className="form-group mb-3 w-100">
        <label className="mt-2 w-100 d-block">
          {label}
          <div className="input-group mb-4">
            <input
              type={type || 'text'}
              className="form-control b-round-thin mt-1 bg-light w-100" // Use w-100 for full width
              required
              minLength={1}
              maxLength={200}
              name={name} // Use name prop here
              value={val}
              placeholder={placeholder || ''}
              onChange={changeCallback}
              onKeyUp={keyUpCallback || undefined}
              autoComplete="on"
              disabled={clickable || false}
            />
            {rightIcon && (
              <span className="input-group-text" style={{ cursor: 'pointer' }}>
                {rightIcon}
              </span>
            )}
          </div>
        </label>
      </div>
    );
  }
}

export default InputField;
