import React, { useState, useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { loginRequest, clearLoginError } from '../../../store/slices/auth/login';
import { SignInUI } from './SignIn';

export const SignInContainer: React.FC = () => {
    const navigation = useNavigation<any>();
    const dispatch = useDispatch<any>();
    const { isLoading, error } = useSelector((state: any) => state.login);
    const { isAuthenticated } = useSelector((state: any) => state.auth);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');

    // Navigate to home when authenticated
    useEffect(() => {
        if (isAuthenticated) {
            navigation.navigate('DrawerNavigation');
        }
    }, [isAuthenticated, navigation]);

    // Clear redux error on unmount so stale errors don't show on re-mount
    useEffect(() => {
        return () => {
            dispatch(clearLoginError());
        };
    }, [dispatch]);

    // Derive alert visibility directly from Redux error
    const showAlert = Boolean(error);

    const handleAlertConfirm = () => {
        dispatch(clearLoginError());
    };

    const validateEmail = (emailStr: string) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(emailStr);
    };

    const handleLogin = () => {
        let hasError = false;

        // Reset errors
        setEmailError('');
        setPasswordError('');

        // Basic validation
        if (!email.trim()) {
            setEmailError('Please enter your email address');
            hasError = true;
        } else if (!validateEmail(email.trim())) {
            setEmailError('Please enter a valid email address');
            hasError = true;
        }

        if (!password.trim()) {
            setPasswordError('Please enter your password');
            hasError = true;
        }

        if (hasError) return;

        // Dispatch login action
        dispatch(loginRequest({ email: email.trim(), password }));
    };

    return (
        <SignInUI
            email={email}
            setEmail={setEmail}
            password={password}
            setPassword={setPassword}
            emailError={emailError}
            setEmailError={setEmailError}
            passwordError={passwordError}
            setPasswordError={setPasswordError}
            isLoading={isLoading}
            showAlert={showAlert}
            error={error}
            handleLogin={handleLogin}
            handleAlertConfirm={handleAlertConfirm}
            navigation={navigation}
        />
    );
};

export default SignInContainer;
