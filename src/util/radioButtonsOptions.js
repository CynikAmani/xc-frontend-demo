import React, { Component } from 'react';

class RadioButtonGroup extends Component {
  render() {
    const { options, name, selectedValue, onSelect } = this.props;

    return (
      <div className="form-group mb-3">
        {options.map(option => 
          <div className="form-check" key={option.id}>
            <input
              className="form-check-input"
              type="radio"
              name={name}
              id={`${name}-${option.id}`}
              value={option.id}
              checked={selectedValue === option.id}
              onChange={() => onSelect(option.id)}
            />
            <label className="form-check-label" htmlFor={`${name}-${option.id}`}>
              {option.label}
            </label>
          </div>
        )}
      </div>
    );
  }
}

export default RadioButtonGroup;

