import React from 'react';
import { Text, View } from 'react-native';
// @ts-ignore
import Feather from 'react-native-vector-icons/Feather';
import { COLORS } from '../../../../constants/theme';
import { styles } from '../styles';

interface DiffBadgeProps {
    label: string;
    original: string;
    amended: string;
}

export const DiffBadge: React.FC<DiffBadgeProps> = ({ label, original, amended }) => {
    return (
        <View style={styles.diffBadgeContainer}>
            <Text style={styles.diffBadgeLabel}>{label}</Text>
            <View style={styles.diffBadgeRow}>
                <View style={styles.diffOriginalBadge}>
                    <Text style={styles.diffOriginalText}>{original}</Text>
                </View>
                <Feather name="arrow-right" size={14} color={COLORS.text} style={{ opacity: 0.5 }} />
                <View style={styles.diffAmendedBadge}>
                    <Text style={styles.diffAmendedText}>{amended}</Text>
                </View>
            </View>
        </View>
    );
};

export default DiffBadge;
