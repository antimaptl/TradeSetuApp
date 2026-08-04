import React from 'react';
import { Text, View } from 'react-native';
import { styles } from '../styles';

interface DetailItemProps {
    label: string;
    value: string;
    fullWidth?: boolean;
}

export const DetailItem: React.FC<DetailItemProps> = ({ label, value, fullWidth = false }) => {
    return (
        <View style={[styles.detailItemContainer, { width: fullWidth ? '100%' : '48%' }]}>
            <Text style={styles.detailItemLabel}>{label}</Text>
            <Text style={styles.detailItemValue}>{value}</Text>
        </View>
    );
};

export default DetailItem;
