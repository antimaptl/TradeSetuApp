import React, { useState } from 'react';
import { Modal, View, Text, TouchableOpacity, TextInput, ActivityIndicator, StyleSheet } from 'react-native';
import { COLORS, FONTS } from '../../constants/theme';

interface AmendConfirmModalProps {
    visible: boolean;
    actionType: 'accepted' | 'rejected' | null;
    contractNumber?: string;
    date?: string;
    seller?: string;
    buyer?: string;
    isLoading?: boolean;
    onConfirm: (remarks: string) => void;
    onCancel: () => void;
}

const AmendConfirmModal: React.FC<AmendConfirmModalProps> = ({
    visible,
    actionType,
    contractNumber,
    isLoading = false,
    onConfirm,
    onCancel,
}) => {
    const [remarks, setRemarks] = useState('');

    const isApprove = actionType === 'accepted';

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onCancel}
        >
            <View style={styles.overlay}>
                <View style={styles.container}>
                    <Text style={styles.title}>
                        {isApprove ? 'Approve Revision' : 'Reject Revision'}
                    </Text>
                    <Text style={styles.subtitle}>
                        Contract #{contractNumber || 'N/A'}
                    </Text>

                    <Text style={styles.inputLabel}>Remarks (Optional)</Text>
                    <TextInput
                        style={styles.textInput}
                        placeholder="Enter remarks..."
                        placeholderTextColor="#999"
                        value={remarks}
                        onChangeText={setRemarks}
                        multiline
                        numberOfLines={3}
                    />

                    <View style={styles.buttonRow}>
                        <TouchableOpacity
                            style={[styles.btn, styles.cancelBtn]}
                            onPress={onCancel}
                            disabled={isLoading}
                        >
                            <Text style={styles.cancelBtnText}>Cancel</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.btn,
                                isApprove ? styles.approveBtn : styles.rejectBtn
                            ]}
                            onPress={() => {
                                onConfirm(remarks);
                                setRemarks('');
                            }}
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#fff" size="small" />
                            ) : (
                                <Text style={styles.confirmBtnText}>
                                    {isApprove ? 'Approve' : 'Reject'}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    container: {
        width: '100%',
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
    },
    title: {
        ...FONTS.h4,
        color: COLORS.title,
        marginBottom: 4,
    },
    subtitle: {
        ...FONTS.fontXs,
        color: COLORS.text,
        marginBottom: 16,
    },
    inputLabel: {
        ...FONTS.fontXs,
        color: COLORS.title,
        fontWeight: '600',
        marginBottom: 6,
    },
    textInput: {
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 8,
        padding: 10,
        fontSize: 14,
        textAlignVertical: 'top',
        minHeight: 80,
        marginBottom: 20,
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 12,
    },
    btn: {
        paddingVertical: 10,
        paddingHorizontal: 18,
        borderRadius: 8,
    },
    cancelBtn: {
        backgroundColor: '#F3F4F6',
    },
    cancelBtnText: {
        color: COLORS.title,
        fontWeight: '600',
    },
    approveBtn: {
        backgroundColor: COLORS.primary,
    },
    rejectBtn: {
        backgroundColor: '#EF4444',
    },
    confirmBtnText: {
        color: '#fff',
        fontWeight: '600',
    },
});

export default AmendConfirmModal;
