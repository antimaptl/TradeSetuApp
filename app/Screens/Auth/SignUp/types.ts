export interface SignUpUIProps {
    companyName: string;
    setCompanyName: (text: string) => void;
    email: string;
    setEmail: (text: string) => void;
    password: string;
    setPassword: (text: string) => void;
    confirmPassword: string;
    setConfirmPassword: (text: string) => void;
    companyNameError: string;
    setCompanyNameError: (text: string) => void;
    emailError: string;
    setEmailError: (text: string) => void;
    passwordError: string;
    setPasswordError: (text: string) => void;
    confirmPasswordError: string;
    setConfirmPasswordError: (text: string) => void;
    isLoading: boolean;
    showAlert: boolean;
    alertMessage: string;
    alertType: string;
    handleRegister: () => void;
    handleAlertConfirm: () => void;
    navigation: any;
}
