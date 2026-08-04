export interface SignInUIProps {
    email: string;
    setEmail: (text: string) => void;
    password: string;
    setPassword: (text: string) => void;
    emailError: string;
    setEmailError: (text: string) => void;
    passwordError: string;
    setPasswordError: (text: string) => void;
    isLoading: boolean;
    showAlert: boolean;
    error: string | null;
    handleLogin: () => void;
    handleAlertConfirm: () => void;
    navigation: any;
}
