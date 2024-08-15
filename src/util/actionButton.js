'use client'
import { Component } from 'react';

class ActionButton extends Component {
    static defaultProps = {
        size: 'sm', // Default size is 'sm'
        territory: '--btn-std', // Default territory is an empty string
        margins: 'mb-5 mt-3',
        clickable: true, // Default clickable is true (button is enabled),
        T: 'button'
    };

    render() {
        const { theme, callback, text, size, territory, clickable, margins, T} = this.props;

        const buttonClass = `btn btn-${theme} btn-${size} ${territory} ${margins}`;

        return (
            <button
                disabled={!clickable}
                className={buttonClass}
                onClick={callback}
                type={T}
            >
                {text}
            </button>
        );
    }
}

export default ActionButton;

