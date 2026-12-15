import React from 'react';
import { Button as BsButton } from 'reactstrap';

const Button = ({
    children,
    variant = 'primary',
    size = 'md',
    className = '',
    ...props
}) => {
    // Map custom variants to Bootstrap colors
    const variantMap = {
        primary: 'primary',
        secondary: 'secondary',
        outline: 'outline-primary',
        ghost: 'link',
    };

    const color = variantMap[variant] || variant;

    return (
        <BsButton
            color={color}
            size={size}
            className={`d-inline-flex align-items-center justify-content-center ${className}`}
            {...props}
        >
            {children}
        </BsButton>
    );
};

export default Button;
