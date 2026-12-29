import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
// @ts-ignore
import Feather from 'react-native-vector-icons/Feather';
import { COLORS, FONTS } from '../../constants/theme';

const TypedFeather = Feather as any;

export interface SummaryRow {
    label: string;
    value?: string | number | null;
}

export interface SummarySection {
    key: string;
    stepIndex: number;
    title: string;
    icon: string;
    completed: boolean;
    rows: SummaryRow[];
}

export interface ContractSummaryStepProps {
    sections: SummarySection[];
    completedCount: number;
    totalRequiredSteps: number;
    onEditStep: (stepIndex: number) => void;
}

/**
 * Full live contract summary review rendered as the final wizard step.
 * Allows jumping straight back to any step via the card's Edit action.
 */
const ContractSummaryStep: React.FC<ContractSummaryStepProps> = ({
    sections,
    completedCount,
    totalRequiredSteps,
    onEditStep,
}) => {
    const isReady = completedCount >= totalRequiredSteps;
    const missingCount = Math.max(0, totalRequiredSteps - completedCount);

    return (
        <View style={styles.container}>
            {/* Readiness Banner */}
            <View
                style={[
                    styles.statusBanner,
                    isReady ? styles.statusBannerReady : styles.statusBannerPending,
                ]}
            >
                <View
                    style={[
                        styles.statusIconWrap,
                        { backgroundColor: isReady ? COLORS.success : COLORS.warning },
                    ]}
                >
                    <TypedFeather
                        name={isReady ? 'check' : 'alert-circle'}
                        size={18}
                        color={COLORS.white}
                    />
                </View>
                <View style={styles.statusTextWrap}>
                    <Text style={styles.statusTitle}>
                        {isReady ? 'Ready to Submit Contract' : `${missingCount} Step${missingCount > 1 ? 's' : ''} Incomplete`}
                    </Text>
                    <Text style={styles.statusSubtitle}>
                        {isReady
                            ? 'Review all details below and tap Submit Contract when ready.'
                            : 'Complete the remaining required fields before submitting.'}
                    </Text>
                </View>
            </View>

            {/* Section Review Cards */}
            {sections.map((section) => (
                <View key={section.key} style={styles.card}>
                    <View style={styles.cardHeader}>
                        <View style={styles.cardTitleRow}>
                            <View
                                style={[
                                    styles.cardIconWrap,
                                    {
                                        backgroundColor: section.completed
                                            ? COLORS.greenAlertBg
                                            : COLORS.pinkLight,
                                    },
                                ]}
                            >
                                <TypedFeather
                                    name={section.icon}
                                    size={15}
                                    color={section.completed ? COLORS.success : COLORS.primary}
                                />
                            </View>
                            <Text style={styles.cardTitle}>{section.title}</Text>
                        </View>

                        <View style={styles.headerRight}>
                            <View
                                style={[
                                    styles.badge,
                                    {
                                        backgroundColor: section.completed
                                            ? COLORS.greenAlertBg
                                            : COLORS.orangeBg,
                                    },
                                ]}
                            >
                                <Text
                                    style={[
                                        styles.badgeText,
                                        {
                                            color: section.completed
                                                ? COLORS.greenText
                                                : COLORS.orangeText,
                                        },
                                    ]}
                                >
                                    {section.completed ? 'Done' : 'Pending'}
                                </Text>
                            </View>

                            <TouchableOpacity
                                activeOpacity={0.75}
                                onPress={() => onEditStep(section.stepIndex)}
                                style={styles.editBtn}
                            >
                                <TypedFeather name="edit-2" size={12} color={COLORS.primary} />
                                <Text style={styles.editText}>Edit</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={styles.rowsWrap}>
                        {section.rows.map((row, idx) => {
                            const hasValue = row.value !== undefined && row.value !== null && String(row.value).trim() !== '';
                            return (
                                <View
                                    key={`${section.key}-${idx}`}
                                    style={[
                                        styles.row,
                                        idx === section.rows.length - 1 && styles.rowLast,
                                    ]}
                                >
                                    <Text style={styles.rowLabel}>{row.label}</Text>
                                    <Text
                                        style={[
                                            styles.rowValue,
                                            !hasValue && styles.rowValueEmpty,
                                        ]}
                                    >
                                        {hasValue ? String(row.value) : 'Not selected'}
                                    </Text>
                                </View>
                            );
                        })}
                    </View>
                </View>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        gap: 12,
    },
    statusBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 16,
        padding: 14,
        borderWidth: 1,
        gap: 12,
    },
    statusBannerReady: {
        backgroundColor: COLORS.greenAlertBg,
        borderColor: COLORS.greenBorder,
    },
    statusBannerPending: {
        backgroundColor: COLORS.orangeBg,
        borderColor: COLORS.orangeBorder,
    },
    statusIconWrap: {
        width: 34,
        height: 34,
        borderRadius: 17,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statusTextWrap: {
        flex: 1,
    },
    statusTitle: {
        ...FONTS.font,
        fontSize: 14,
        fontFamily: 'OpenSans-SemiBold',
        fontWeight: '700',
        color: COLORS.title,
        marginBottom: 2,
    },
    statusSubtitle: {
        ...FONTS.fontXs,
        color: COLORS.text,
        lineHeight: 17,
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: COLORS.borderColorLight,
        padding: 15,
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 6,
        elevation: 1,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 12,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    cardTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 9,
        flex: 1,
    },
    cardIconWrap: {
        width: 30,
        height: 30,
        borderRadius: 9,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardTitle: {
        ...FONTS.font,
        fontSize: 14,
        fontFamily: 'OpenSans-SemiBold',
        fontWeight: '700',
        color: COLORS.title,
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 999,
    },
    badgeText: {
        fontSize: 10.5,
        fontFamily: 'OpenSans-SemiBold',
        fontWeight: '700',
    },
    editBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 999,
        backgroundColor: COLORS.pinkLight,
    },
    editText: {
        fontSize: 11.5,
        fontFamily: 'OpenSans-SemiBold',
        fontWeight: '600',
        color: COLORS.primary,
    },
    rowsWrap: {
        gap: 8,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 12,
        paddingBottom: 6,
        borderBottomWidth: 1,
        borderBottomColor: '#F8F9FA',
    },
    rowLast: {
        borderBottomWidth: 0,
        paddingBottom: 0,
    },
    rowLabel: {
        fontSize: 12.5,
        fontFamily: 'OpenSans-Regular',
        color: COLORS.label,
        flex: 0.45,
    },
    rowValue: {
        fontSize: 12.5,
        fontFamily: 'OpenSans-SemiBold',
        fontWeight: '600',
        color: COLORS.title,
        flex: 0.55,
        textAlign: 'right',
    },
    rowValueEmpty: {
        color: COLORS.label,
        fontFamily: 'OpenSans-Regular',
        fontWeight: '400',
        fontStyle: 'italic',
    },
});

export default ContractSummaryStep;
