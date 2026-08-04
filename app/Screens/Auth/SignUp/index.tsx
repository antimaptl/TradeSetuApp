import React, { useState, useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { registerRequest, clearRegisterError, resetRegister } from '../../../store/slices/auth/register/registerSlice';
import { SignUpUI } from './SignUp';

export const SignUpContainer: React.FC = () => {
    const dispatch = useDispatch<any>();
    const navigation = useNavigation<any>();
    const { isLoading, error, user } = useSelector((state: any) => state.register);

    const [companyName, setCompanyName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [companyNameError, setCompanyNameError] = useState('');
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [confirmPasswordError, setConfirmPasswordError] = useState('');

    // Custom Alert State
    const [showAlert, setShowAlert] = useState(false);
    const [alertMessage, setAlertMessage] = useState('');
    const [alertType, setAlertType] = useState('info');

    // Clear register state on unmount/mount
    useEffect(() => {
        dispatch(resetRegister());
        return () => {
            dispatch(clearRegisterError());
        };
    }, [dispatch]);

    // Show CustomAlert on registration success
    useEffect(() => {
        if (user) {
            setAlertType('success');
            setAlertMessage('Registration Successful! 🎉🚀\nYour account has been created. Please login to continue.');
            setShowAlert(true);
        }
    }, [user]);

    // Show CustomAlert on API error
    useEffect(() => {
        if (error) {
            setAlertType('error');
            setAlertMessage(error);
            setShowAlert(true);
        }
    }, [error]);

    const handleAlertConfirm = () => {
        setShowAlert(false);
        if (alertType === 'success') {
            dispatch(resetRegister());
            navigation.navigate('SignIn');
        } else {
            dispatch(clearRegisterError());
        }
    };

    const validateEmail = (emailStr: string) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(emailStr);
    };

    const handleRegister = () => {
        let hasError = false;

        // Reset errors
        setCompanyNameError('');
        setEmailError('');
        setPasswordError('');
        setConfirmPasswordError('');

        // Basic validation
        if (!companyName.trim()) {
            setCompanyNameError('Please enter your company name');
            hasError = true;
        }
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
        } else if (password.length < 6) {
            setPasswordError('Password must be at least 6 characters');
            hasError = true;
        }
        if (password !== confirmPassword) {
            setConfirmPasswordError('Passwords do not match');
            hasError = true;
        }

        if (hasError) return;

        // Dispatch register action
        dispatch(registerRequest({
            company_name: companyName.trim(),
            email: email.trim(),
            password
        }));
    };

    return (
        <SignUpUI
            companyName={companyName}
            setCompanyName={setCompanyName}
            email={email}
            setEmail={setEmail}
            password={password}
            setPassword={setPassword}
            confirmPassword={confirmPassword}
            setConfirmPassword={setConfirmPassword}
            companyNameError={companyNameError}
            setCompanyNameError={setCompanyNameError}
            emailError={emailError}
            setEmailError={setEmailError}
            passwordError={passwordError}
            setPasswordError={setPasswordError}
            confirmPasswordError={confirmPasswordError}
            setConfirmPasswordError={setConfirmPasswordError}
            isLoading={isLoading}
            showAlert={showAlert}
            alertMessage={alertMessage}
            alertType={alertType}
            handleRegister={handleRegister}
            handleAlertConfirm={handleAlertConfirm}
            navigation={navigation}
        />
    );
};

export default SignUpContainer;
