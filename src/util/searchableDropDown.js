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
    const { options, placeholder, isDarkMode } = this.props; // isDarkMode prop added
    const { selectedOption } = this.state;

    const formattedOptions = options.map(option => ({
      value: `${option.id}`,  // Convert to string using template literal
      label: option.label
    }));

    // Custom styles for react-select, adjusting for dark mode
    const customStyles = {
      control: (styles) => ({
        ...styles,
        backgroundColor: isDarkMode ? '#333' : '#fff',
        color: isDarkMode ? '#fff' : '#000',
        borderColor: isDarkMode ? '#555' : '#ccc'
      }),
      singleValue: (styles) => ({
        ...styles,
        color: isDarkMode ? '#fff' : '#000'
      }),
      input: (styles) => ({
        ...styles,
        color: isDarkMode ? '#fff' : '#000'
      }),
      menu: (styles) => ({
        ...styles,
        backgroundColor: isDarkMode ? '#333' : '#fff'
      }),
      option: (styles, { isFocused, isSelected }) => ({
        ...styles,
        backgroundColor: isFocused
          ? (isDarkMode ? '#555' : '#eee')
          : (isSelected ? (isDarkMode ? '#444' : '#ddd') : 'transparent'),
        color: isDarkMode ? '#fff' : '#000'
      })
    };

    return (
      <Select
        value={selectedOption}
        options={formattedOptions}
        onChange={this.handleChange}
        placeholder={placeholder}
        className="mb-4 mt-2 --bg-themed"
        isSearchable
        styles={customStyles} // Apply the custom styles
      />
    );
  }
}

export default SearchableDropdownMenu;
