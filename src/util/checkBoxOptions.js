import React, { Component } from 'react';

class CheckBoxOptions extends Component {
  state = {
    selectedValues: []
  };

  handleCheckboxChange = (e) => {
    const { value, checked } = e.target;
    const { onSelect } = this.props;
    const { selectedValues } = this.state;

    const parsedValue = isNaN(Number(value)) ? value : Number(value);

    let updatedSelectedValues;

    if (checked) {
      updatedSelectedValues = [...selectedValues, parsedValue];
    } else {
      updatedSelectedValues = selectedValues.filter(id => id !== parsedValue);
    }

    this.setState({ selectedValues: updatedSelectedValues });
    onSelect(updatedSelectedValues);
  };

  render() {
    const { options } = this.props;
    const { selectedValues } = this.state;

    return (
      <div className='mb-2 mt-2'>
        {options.map(option => (
          <div className="form-check" key={option.id}>
            <input
              type="checkbox"
              className="form-check-input"
              id={`checkbox-${option.id}`}
              value={option.id}
              checked={selectedValues.includes(option.id)}
              onChange={this.handleCheckboxChange}
            />
            <label className="form-check-label" htmlFor={`checkbox-${option.id}`}>
              {option.label}
            </label>
          </div>
        ))}
      </div>
    );
  }
}

export default CheckBoxOptions;

