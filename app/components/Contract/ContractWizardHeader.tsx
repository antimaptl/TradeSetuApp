import React, { useEffect, useRef } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
// @ts-ignore
import Feather from 'react-native-vector-icons/Feather';
import { COLORS, FONTS } from '../../constants/theme';

const TypedFeather = Feather as any;

export interface WizardStepMeta {
    index: number;
    stepNumber: number;
    label: string;
    subtitle: string;
    completed: boolean;
    error: boolean;
    isSummary?: boolean;
}

export interface ContractWizardHeaderProps {
    steps: WizardStepMeta[];
    activeStepIndex: number;
    onStepPress: (stepIndex: number) => void;
}

/**
 * Minimal, airy horizontal step indicator bar for the contract wizard.
 * Users can freely tap any step to navigate without completing previous steps first.
 */
const ContractWizardHeader: React.FC<ContractWizardHeaderProps> = ({
    steps,
    activeStepIndex,
    onStepPress,
}) => {
    const scrollRef = useRef<ScrollView>(null);

    useEffect(() => {
        const position = steps.findIndex(s => s.index === activeStepIndex);
        if (position >= 0 && scrollRef.current) {
            scrollRef.current.scrollTo({
                x: Math.max(0, position * 80 - 60),
                animated: true,
            });
        }
    }, [activeStepIndex, steps]);

    return (
        <View style={styles.container}>
            <ScrollView
                ref={scrollRef}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.stepperScroll}
            >
                {steps.map((step, idx) => {
                    const isActive = step.index === activeStepIndex;
                    const isCompleted = step.completed && !step.isSummary;
                    const isError = step.error && !isCompleted;
                    const isLast = idx === steps.length - 1;

                    return (
                        <View key={step.index} style={styles.stepItemWrap}>
                            <TouchableOpacity
                                activeOpacity={0.72}
                                onPress={() => onStepPress(step.index)}
                                style={styles.stepTouch}
                            >
                                <View
                                    style={[
                                        styles.circle,
                                        isCompleted && styles.circleCompleted,
                                        isError && styles.circleError,
                                        isActive && styles.circleActive,
                                    ]}
                                >
                                    {isCompleted ? (
                                        <TypedFeather name="check" size={12} color={COLORS.white} />
                                    ) : step.isSummary ? (
                                        <TypedFeather
                                            name="file-text"
                                            size={12}
                                            color={isActive ? COLORS.white : COLORS.label}
                                        />
                                    ) : isError ? (
                                        <TypedFeather name="alert-circle" size={12} color={COLORS.white} />
                                    ) : (
                                        <Text
                                            style={[
                                                styles.circleText,
                                                isActive && styles.circleTextActive,
                                            ]}
                                        >
                                            {step.stepNumber}
                                        </Text>
                                    )}
                                </View>

                                <Text
                                    numberOfLines={1}
                                    style={[
                                        styles.stepLabel,
                                        isActive && styles.stepLabelActive,
                                        isCompleted && !isActive && styles.stepLabelCompleted,
                                        isError && !isActive && styles.stepLabelError,
                                    ]}
                                >
                                    {step.label}
                                </Text>
                            </TouchableOpacity>

                            {!isLast && (
                                <View
                                    style={[
                                        styles.connector,
                                        isCompleted && styles.connectorCompleted,
                                    ]}
                                />
                            )}
                        </View>
                    );
                })}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: COLORS.white,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColorLight,
        paddingTop: 18,
        paddingBottom: 10,
    },
    stepperScroll: {
        paddingHorizontal: 14,
        alignItems: 'flex-start',
    },
    stepItemWrap: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    stepTouch: {
        alignItems: 'center',
        width: 60,
    },
    circle: {
        width: 26,
        height: 26,
        borderRadius: 13,
        backgroundColor: '#F3F4F6',
        borderWidth: 1.2,
        borderColor: '#E5E7EB',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 4,
    },
    circleActive: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    circleCompleted: {
        backgroundColor: COLORS.success,
        borderColor: COLORS.success,
    },
    circleError: {
        backgroundColor: COLORS.danger,
        borderColor: COLORS.danger,
    },
    circleText: {
        fontSize: 11,
        fontFamily: 'OpenSans-SemiBold',
        fontWeight: '600',
        color: COLORS.label,
    },
    circleTextActive: {
        color: COLORS.white,
    },
    stepLabel: {
        ...FONTS.fontXs,
        fontSize: 10.5,
        color: COLORS.label,
        textAlign: 'center',
    },
    stepLabelActive: {
        color: COLORS.primary,
        fontFamily: 'OpenSans-SemiBold',
        fontWeight: '700',
    },
    stepLabelCompleted: {
        color: COLORS.title,
        fontFamily: 'OpenSans-Medium',
    },
    stepLabelError: {
        color: COLORS.danger,
        fontFamily: 'OpenSans-Medium',
    },
    connector: {
        width: 18,
        height: 1.5,
        borderRadius: 1,
        backgroundColor: '#E5E7EB',
        marginTop: 12,
    },
    connectorCompleted: {
        backgroundColor: COLORS.success,
    },
});

export default ContractWizardHeader;
