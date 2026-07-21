import { COLORS, FONTS, SIZES } from "./theme";

export const GlobalStyleSheet = {
    container: {
        padding: 15,
    },
    formControl: {
        backgroundColor: COLORS.input,
        height: 50,
        borderRadius: SIZES.radius,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        paddingHorizontal: 12,
    },
    activeInput: {
        borderWidth: 2,
        borderColor: COLORS.primary,
    },
    label: {
        ...FONTS.font,
        color: COLORS.label,
        marginBottom: 12,
    },
    inputGroup: {
        marginBottom: 5,
    },
    row: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginHorizontal: -5,
    },
    col50: {
        width: '50%',
        paddingHorizontal: 5,
    },
    col33: {
        width: '33.33%',
        paddingHorizontal: 5,
    },
    card: {
        padding: 15,
        borderRadius: SIZES.radius,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        backgroundColor: COLORS.white,
    },
    shadow: {
        shadowColor: "rgba(0,0,0,.5)",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.30,
        shadowRadius: 4.65,

        elevation: 8,
    }
}