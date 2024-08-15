'use client';
import React, { Component } from 'react';
import Select from 'react-select';

class SearchableDropdownMenu extends Component {
  constructor(props) {
    super(props);

    this.state = {
      selectedOption: null
    };
  }

  componentDidMount() {
    const { options, value } = this.props;
    const selectedOption = options.find(option => `${option.id}` === `${value}`);
    this.setState({ selectedOption });
  }

  handleChange = (selectedOption) => {
    this.setState({ selectedOption });
    this.props.onSelect(selectedOption ? `${selectedOption.value}` : null); 
  };

  render() {
    const { options, placeholder } = this.props;
    const { selectedOption } = this.state;

    const formattedOptions = options.map(option => ({
      value: `${option.id}`,  // Convert to string using template literal
      label: option.label
    }));

    return (
      <Select
        value={selectedOption}
        options={formattedOptions}
        onChange={this.handleChange}
        placeholder={placeholder}
        className="mb-4 mt-2"
        isSearchable
      />
    );
  }
}

export default SearchableDropdownMenu;
