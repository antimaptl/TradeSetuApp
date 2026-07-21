import React, { useRef, useEffect, useState } from 'react';
import { StyleSheet, Text, View, Modal, TouchableOpacity, Animated, TextInput, ActivityIndicator } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { COLORS, FONTS } from '../../constants/theme';

const AmendConfirmModal = ({
    visible,
    actionType, // 'accepted' | 'rejected'
    contractNumber,
    date,
    seller,
    buyer,
    isLoading = false,
    onConfirm,
    onCancel
}) => {
    const scaleAnim = useRef(new Animated.Value(0.3)).current;
    const opacityAnim = useRef(new Animated.Value(0)).current;
    const [remarks, setRemarks] = useState('');

    useEffect(() => {
        if (visible) {
            setRemarks('');
            Animated.parallel([
                Animated.spring(scaleAnim, {
                    toValue: 1,
                    friction: 8,
                    tension: 50,
                    useNativeDriver: true,
                }),
                Animated.timing(opacityAnim, {
                    toValue: 1,
                    duration: 200,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            scaleAnim.setValue(0.3);
            opacityAnim.setValue(0);
        }
    }, [visible]);

    const isApprove = actionType === 'accepted';

    return (
        <Modal
            transparent
            visible={visible}
            animationType="none"
            onRequestClose={onCancel}
        >
            <View style={styles.modalOverlay}>
                <TouchableOpacity 
                    style={styles.backdrop} 
                    activeOpacity={1} 
                    onPress={onCancel} 
                />
                
                <Animated.View style={[
                    styles.modalContainer,
                    {
                        opacity: opacityAnim,
                        transform: [{ scale: scaleAnim }]
                    }
                ]}>
                    {/* Header Icon */}
                    <View style={[
                        styles.iconContainer,
                        {
                            backgroundColor: isApprove ? '#E6F7ED' : '#FEE2E2',
                            borderColor: isApprove ? 'rgba(0, 186, 136, 0.15)' : 'rgba(239, 68, 68, 0.15)'
                        }
                    ]}>
                        <Feather 
                            name={isApprove ? "check-circle" : "alert-triangle"} 
                            size={32} 
                            color={isApprove ? '#00BA88' : '#EF4444'} 
                        />
                    </View>

                    {/* Title */}
                    <Text style={styles.title}>
                        {isApprove ? 'Confirm Approval' : 'Confirm Rejection'}
                    </Text>

                    {/* Short Contract Details */}
                    <View style={styles.detailsBox}>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Contract Ref:</Text>
                            <Text style={styles.detailVal}>{contractNumber}</Text>
                        </View>
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Date:</Text>
                            <Text style={styles.detailVal}>{date}</Text>
                        </View>
                    </View>

                    {/* Warning / Prompt message */}
                    <Text style={styles.promptText}>
                        {isApprove 
                            ? 'You are about to approve this contract amendment.' 
                            : 'Please enter a reason for rejecting this amendment.'}
                    </Text>

                    {/* Input Field */}
                    <TextInput
                        style={[
                            styles.textInput,
                            { borderColor: !isApprove && !remarks.trim() ? '#EF444450' : '#E2E8F0' }
                        ]}
                        placeholder={isApprove ? "Enter remarks (optional)..." : "Reason for rejection (required)..."}
                        placeholderTextColor={COLORS.label}
                        multiline
                        numberOfLines={3}
                        value={remarks}
                        onChangeText={setRemarks}
                    />

                    {/* Action Buttons */}
                    <View style={styles.btnRow}>
                        <TouchableOpacity 
                            style={styles.cancelBtn} 
                            onPress={onCancel}
                            disabled={isLoading}
                        >
                            <Text style={styles.cancelText}>Cancel</Text>
                        </TouchableOpacity>
                        
                        <TouchableOpacity 
                            style={[
                                styles.confirmBtn, 
                                { backgroundColor: isApprove ? '#00BA88' : '#EF4444' }
                            ]} 
                            onPress={() => onConfirm(remarks)}
                            disabled={isLoading || (!isApprove && !remarks.trim())}
                        >
                            {isLoading ? (
                                <ActivityIndicator size="small" color={COLORS.white} />
                            ) : (
                                <Text style={styles.confirmText}>
                                    Confirm {isApprove ? 'Approval' : 'Rejection'}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </Animated.View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    backdrop: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    modalContainer: {
        width: '100%',
        maxWidth: 340,
        backgroundColor: '#FFFFFF',
        borderRadius: 20,
        padding: 20,
        alignItems: 'center',
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 15,
        elevation: 10,
    },
    iconContainer: {
        width: 60,
        height: 60,
        borderRadius: 30,
        borderWidth: 1.5,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 14,
    },
    title: {
        ...FONTS.h6,
        fontWeight: '700',
        color: COLORS.title,
        marginBottom: 12,
    },
    detailsBox: {
        width: '100%',
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        marginBottom: 12,
        gap: 6
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    detailLabel: {
        ...FONTS.fontXs,
        color: '#64748B',
        fontWeight: '600',
    },
    detailVal: {
        ...FONTS.fontXs,
        color: '#0F172A',
        fontWeight: '700',
        maxWidth: '65%'
    },
    promptText: {
        ...FONTS.fontXs,
        color: '#475569',
        textAlign: 'center',
        marginBottom: 10,
    },
    textInput: {
        width: '100%',
        borderWidth: 1.5,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 8,
        minHeight: 60,
        textAlignVertical: 'top',
        color: '#0F172A',
        backgroundColor: '#FCFDFE',
        ...FONTS.fontSm,
        marginBottom: 16,
    },
    btnRow: {
        flexDirection: 'row',
        gap: 10,
        width: '100%',
    },
    cancelBtn: {
        flex: 1,
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cancelText: {
        ...FONTS.font,
        fontWeight: '700',
        color: '#475569',
    },
    confirmBtn: {
        flex: 1.5,
        borderRadius: 12,
        paddingVertical: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    confirmText: {
        ...FONTS.font,
        fontWeight: '700',
        color: '#FFFFFF',
    },
});

export default AmendConfirmModal;
