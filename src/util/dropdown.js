
import React, { Component } from 'react';

class DropdownMenu extends Component {
  render() {
    const { options, onSelect } = this.props;

    return (
      <select className="form-select mb-4 mt-2" onChange={(e) => onSelect(e.target.value)}>
        <option value="">Select an option</option>
        {options.map(option => (
          <option key={option.id} value={option.id.toString()}>
            {option.label}
          </option>
        ))}
      </select>
    );
  }
}

export default DropdownMenu;
