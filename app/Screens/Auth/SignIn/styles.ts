import { StyleSheet } from 'react-native';
import { COLORS, FONTS } from '../../../constants/theme';
import { GlobalStyleSheet } from '../../../constants/StyleSheet';

export const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    keyboardView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
    },
    container: {
        ...GlobalStyleSheet.container,
        flex: 1,
        backgroundColor: COLORS.white,
    },
    logoContainer: {
        alignItems: 'center',
        paddingVertical: 30,
    },
    logo: {
        height: 120,
        width: 250,
        resizeMode: 'contain',
    },
    welcomeBlock: {
        marginBottom: 20,
    },
    buttonContainer: {
        marginTop: 15,
    },
    loaderContainer: {
        marginTop: 10,
        alignItems: 'center',
    },
    resetPasswordRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginTop: 15,
    },
    registerContainer: {
        marginTop: 20,
    },
    registerPrompt: {
        ...FONTS.font,
        color: COLORS.title,
        textAlign: 'center',
        marginBottom: 12,
    },
});
