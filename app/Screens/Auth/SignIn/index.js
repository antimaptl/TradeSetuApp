import React, { useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginRequest, clearLoginError } from '../../../store/slices/auth/login';
import { SignInUI } from './SignIn';
import { signInSchema } from './schema';

/**
 * SignIn Container Component
 * Handles Redux integration & Form state management using react-hook-form + zod
 */
export const SignInContainer = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const { isLoading, error } = useSelector((state) => state.login);
    const { isAuthenticated } = useSelector((state) => state.auth);

    // React Hook Form initialization with Zod resolver
    const {
        control,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: zodResolver(signInSchema),
        defaultValues: {
            email: '',
            password: '',
        },
    });

    // Navigate to home when authenticated
    useEffect(() => {
        if (isAuthenticated) {
            navigation.navigate('DrawerNavigation');
        }
    }, [isAuthenticated, navigation]);

    // Clear redux error on unmount
    useEffect(() => {
        return () => {
            dispatch(clearLoginError());
        };
    }, [dispatch]);

    const showAlert = Boolean(error);

    const handleAlertConfirm = () => {
        dispatch(clearLoginError());
    };

    // Form submit handler
    const onSubmit = (data) => {
        dispatch(loginRequest(data));
    };

    return (
        <SignInUI
            control={control}
            errors={errors}
            handleSubmit={handleSubmit(onSubmit)}
            isLoading={isLoading}
            showAlert={showAlert}
            error={error}
            handleAlertConfirm={handleAlertConfirm}
            navigation={navigation}
        />
    );
};

export default SignInContainer;
