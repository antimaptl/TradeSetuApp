import React, { useState, useCallback, forwardRef, memo } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import FeatherIcon from 'react-native-vector-icons/Feather';

/**
 * Production-ready CustomInput component.
 *
 * Each instance manages its OWN focus state completely independently.
 * Icon color and border are driven purely by that local state,
 * so clicking one input can never cause siblings to re-render or blink.
 *
 * Props:
 *  label            - string: field label shown above the input
 *  placeholder      - string: placeholder text
 *  value            - string: controlled value
 *  onChangeText     - function: called with new text
 *  errorMessage     - string: red error text shown below
 *  icon             - ReactElement: left icon (e.g. <FeatherIcon name="mail" size={20} color="..." />)
 *                     The color you pass here is used in the default/unfocused state.
 *                     On focus the icon tints to COLORS.primary automatically (if using FeatherIcon).
 *  iconPosition     - 'left' | 'right' (default: 'left')
 *  iconBackgroundColor - string: if set, icon is wrapped in a colored pill background
 *  type             - 'password' | 'email' | 'text' etc.
 *  inputSize        - 'sm' | 'md' | 'lg' (default: 'md')
 *  rounded          - bool: extra border-radius
 *  borderless       - bool: underline-only mode
 *  disabled         - bool
 *  containerStyle   - ViewStyle: wraps the whole component
 *  style            - TextInputStyle: extra styles on the TextInput
 *  isVisible        - bool: external password visibility control
 *  onToggle         - function: external eye-icon toggle handler
 */
const CustomInput = memo(
  forwardRef((props, ref) => {
    const {
      label,
      required,
      errorMessage,
      placeholder,
      value,
      onChangeText,
      icon,
      iconPosition = 'left',
      type,
      inputSize = 'md',
      rounded = false,
      borderless = false,
      disabled = false,
      containerStyle,
      iconBackgroundColor,
      style,
      isVisible,
      onToggle,
      ...rest
    } = props;

    /* ---- self-contained state, never shared with other inputs ---- */
    const [isFocused, setIsFocused] = useState(false);
    const [internalPasswordVisible, setInternalPasswordVisible] = useState(false);

    const passwordVisible =
      type === 'password'
        ? typeof isVisible === 'boolean'
          ? isVisible
          : internalPasswordVisible
        : false;

    /* stable callbacks so they don't recreate on every parent render */
    const handleFocus = useCallback(() => setIsFocused(true), []);
    const handleBlur = useCallback(() => setIsFocused(false), []);
    const handleTogglePassword = useCallback(() => {
      if (onToggle) {
        onToggle();
      } else {
        setInternalPasswordVisible((prev) => !prev);
      }
    }, [onToggle]);

    /* ---- size config ---- */
    const sizeConfig = {
      sm: { height: 45, fontSize: 13, iconSize: 18 },
      md: { height: 50, fontSize: 14, iconSize: 20 },
      lg: { height: 55, fontSize: 15, iconSize: 20 },
    };
    const size = sizeConfig[inputSize] || sizeConfig.md;

    /* ---- icon tinting ---- */
    const iconColor = isFocused ? COLORS.primary : COLORS.text;

    /* Safely clone the icon to update its color on focus.
       If the icon does NOT accept a `color` prop, it is rendered as-is. */
    const renderIcon = (iconElement) => {
      if (!iconElement) return null;
      try {
        return React.cloneElement(iconElement, { color: iconColor });
      } catch {
        return iconElement;
      }
    };

    /* ---- render ---- */
    return (
      <View style={[styles.container, containerStyle]}>
        {/* Label */}
        {label ? (
          <Text style={[styles.label, disabled && styles.labelDisabled]}>
            {label}
            {required && <Text style={{ color: 'red' }}> *</Text>}
          </Text>
        ) : null}

        {/* Row container (icon + textInput + eye) */}
        <View
          style={[
            styles.row,
            { height: size.height },
            rounded && { borderRadius: SIZES.radius * 2 },
            borderless && styles.rowBorderless,
            isFocused && styles.rowFocused,
            disabled && styles.rowDisabled,
          ]}
          pointerEvents={disabled ? 'none' : 'auto'}
        >
          {/* Left icon */}
          {icon && iconPosition === 'left' ? (
            <View style={styles.iconWrap}>
              {iconBackgroundColor ? (
                <View
                  style={[
                    styles.iconBackground,
                    { backgroundColor: iconBackgroundColor },
                  ]}
                >
                  {renderIcon(icon)}
                </View>
              ) : (
                renderIcon(icon)
              )}
            </View>
          ) : null}

          {/* TextInput */}
          <TextInput
            ref={ref}
            placeholder={placeholder}
            placeholderTextColor={COLORS.label}
            value={value}
            onChangeText={onChangeText}
            editable={!disabled}
            secureTextEntry={type === 'password' ? !passwordVisible : false}
            onFocus={handleFocus}
            onBlur={handleBlur}
            style={[
              styles.textInput,
              { fontSize: size.fontSize },
              style,
            ]}
            {...rest}
          />

          {/* Right icon (non-password) */}
          {icon && iconPosition === 'right' && type !== 'password' ? (
            <View style={styles.iconWrap}>
              {iconBackgroundColor ? (
                <View
                  style={[
                    styles.iconBackground,
                    { backgroundColor: iconBackgroundColor },
                  ]}
                >
                  {renderIcon(icon)}
                </View>
              ) : (
                renderIcon(icon)
              )}
            </View>
          ) : null}

          {/* Password eye toggle */}
          {type === 'password' ? (
            <TouchableOpacity
              onPress={handleTogglePassword}
              style={styles.eyeButton}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessible
              accessibilityLabel="Toggle password visibility"
            >
              <FeatherIcon
                name={passwordVisible ? 'eye' : 'eye-off'}
                size={size.iconSize}
                color={COLORS.secondary}
              />
            </TouchableOpacity>
          ) : null}
        </View>

        {/* Error */}
        {errorMessage ? (
          <Text style={styles.error}>{errorMessage}</Text>
        ) : null}
      </View>
    );
  })
);

const styles = StyleSheet.create({
  container: {
    marginBottom: 15,
  },
  label: {
    ...FONTS.font,
    color: COLORS.title,
    fontWeight: '600',
    marginBottom: 8,
  },
  labelDisabled: {
    color: COLORS.borderColor,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FAFAFA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: SIZES.radius, // 12
    paddingHorizontal: 15,
    overflow: 'hidden',
  },
  rowFocused: {
    borderColor: COLORS.primary,
    // Android elevation gives a visible glow; iOS uses shadow props
    elevation: 3,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },
  rowBorderless: {
    borderWidth: 0,
    borderBottomWidth: 1,
    borderColor: COLORS.borderColor,
    borderRadius: 0,
    backgroundColor: 'transparent',
  },
  rowDisabled: {
    opacity: 0.55,
  },
  iconWrap: {
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconBackground: {
    height: 36,
    width: 36,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textInput: {
    flex: 1,
    ...FONTS.font,
    color: COLORS.title,
    // Remove default Android underline
    includeFontPadding: false,
    paddingVertical: 0,
  },
  eyeButton: {
    paddingLeft: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  error: {
    ...FONTS.fontXs,
    color: COLORS.danger,
    marginTop: 5,
  },
});

export default CustomInput;