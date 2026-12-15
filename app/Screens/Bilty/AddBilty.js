import React, { useState } from 'react';
import { ScrollView, Text, View, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import CustomButton from '../../components/CustomButton';
import FeatherIcon from "react-native-vector-icons/Feather";

const LabelWithIcon = ({ icon, label, isFocused }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
        <View style={{ 
            marginRight: 10,
            width: 32,
            height: 32,
            borderRadius: 8,
            backgroundColor: isFocused ? COLORS.primaryLight : '#F5F5F5',
            justifyContent: 'center',
            alignItems: 'center'
        }}>
            {icon}
        </View>
        <Text style={{ ...FONTS.font, color: isFocused ? COLORS.primary : COLORS.title, fontWeight: '700', fontSize: 15 }}>{label}</Text>
    </View>
);

const AddBilty = (props) => {
    const [biltyNumber, setBiltyNumber] = useState('');
    const [consignmentDetails, setConsignmentDetails] = useState('');
    const [freightAmount, setFreightAmount] = useState('');
    const [remarks, setRemarks] = useState('');
    const [focusedField, setFocusedField] = useState(null);

    const handleSubmit = () => {
        if (!biltyNumber.trim() || !freightAmount.trim()) {
            Alert.alert('Validation Error', 'Bilty Number and Freight Amount are required.');
            return;
        }

        Alert.alert(
            'Success',
            'Bilty added successfully!',
            [
                {
                    text: 'OK',
                    onPress: () => {
                        props.navigation.goBack();
                    },
                },
            ]
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#F8F9FA' }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Add Bilty'}
            />
            <ScrollView contentContainerStyle={{ paddingBottom: 40 }} showsVerticalScrollIndicator={false}>
                
                {/* Visual Accent Subheader */}
                <View style={{ paddingHorizontal: 20, paddingTop: 24, paddingBottom: 12 }}>
                    <Text style={{ ...FONTS.h4, color: COLORS.title, fontWeight: '700', fontSize: 22 }}>New Bilty Record</Text>
                    <Text style={{ ...FONTS.fontSm, color: COLORS.text, marginTop: 4, lineHeight: 18 }}>
                        Fill out the details below to generate a premium digital consignment receipt.
                    </Text>
                </View>

                <View style={GlobalStyleSheet.container}>
                    {/* Bilty Number Card */}
                    <View style={{
                        backgroundColor: COLORS.white,
                        borderRadius: 16,
                        padding: 16,
                        marginBottom: 16,
                        borderWidth: 1.5,
                        borderColor: focusedField === 'bilty' ? COLORS.primary : '#EAEAEA',
                        shadowColor: focusedField === 'bilty' ? COLORS.primary : '#000',
                        shadowOffset: { width: 0, height: focusedField === 'bilty' ? 6 : 2 },
                        shadowOpacity: focusedField === 'bilty' ? 0.15 : 0.04,
                        shadowRadius: focusedField === 'bilty' ? 8 : 4,
                        elevation: focusedField === 'bilty' ? 5 : 2,
                    }}>
                        <LabelWithIcon 
                            icon={<FeatherIcon name="file-text" size={16} color={focusedField === 'bilty' ? COLORS.primary : COLORS.label} />} 
                            label="Bilty Number" 
                            isFocused={focusedField === 'bilty'}
                        />
                        <CustomInput
                            placeholder="e.g. BLTY-2026-0042"
                            value={biltyNumber}
                            onChangeText={setBiltyNumber}
                            onFocus={() => setFocusedField('bilty')}
                            onBlur={() => setFocusedField(null)}
                        />
                    </View>

                    {/* Consignment Details Card */}
                    <View style={{
                        backgroundColor: COLORS.white,
                        borderRadius: 16,
                        padding: 16,
                        marginBottom: 16,
                        borderWidth: 1.5,
                        borderColor: focusedField === 'consignment' ? COLORS.primary : '#EAEAEA',
                        shadowColor: focusedField === 'consignment' ? COLORS.primary : '#000',
                        shadowOffset: { width: 0, height: focusedField === 'consignment' ? 6 : 2 },
                        shadowOpacity: focusedField === 'consignment' ? 0.15 : 0.04,
                        shadowRadius: focusedField === 'consignment' ? 8 : 4,
                        elevation: focusedField === 'consignment' ? 5 : 2,
                    }}>
                        <LabelWithIcon 
                            icon={<FeatherIcon name="box" size={16} color={focusedField === 'consignment' ? COLORS.primary : COLORS.label} />} 
                            label="Consignment Details" 
                            isFocused={focusedField === 'consignment'}
                        />
                        <CustomInput
                            placeholder="Enter goods type, weight, quantity..."
                            value={consignmentDetails}
                            onChangeText={setConsignmentDetails}
                            onFocus={() => setFocusedField('consignment')}
                            onBlur={() => setFocusedField(null)}
                        />
                    </View>

                    {/* Freight Amount Card */}
                    <View style={{
                        backgroundColor: COLORS.white,
                        borderRadius: 16,
                        padding: 16,
                        marginBottom: 16,
                        borderWidth: 1.5,
                        borderColor: focusedField === 'freight' ? COLORS.primary : '#EAEAEA',
                        shadowColor: focusedField === 'freight' ? COLORS.primary : '#000',
                        shadowOffset: { width: 0, height: focusedField === 'freight' ? 6 : 2 },
                        shadowOpacity: focusedField === 'freight' ? 0.15 : 0.04,
                        shadowRadius: focusedField === 'freight' ? 8 : 4,
                        elevation: focusedField === 'freight' ? 5 : 2,
                    }}>
                        <LabelWithIcon 
                            icon={<FeatherIcon name="dollar-sign" size={16} color={focusedField === 'freight' ? COLORS.primary : COLORS.label} />} 
                            label="Freight Amount (₹)" 
                            isFocused={focusedField === 'freight'}
                        />
                        <CustomInput
                            placeholder="Enter Freight Amount"
                            value={freightAmount}
                            onChangeText={setFreightAmount}
                            keyboardType="numeric"
                            onFocus={() => setFocusedField('freight')}
                            onBlur={() => setFocusedField(null)}
                        />
                    </View>

                    {/* Remarks Card */}
                    <View style={{
                        backgroundColor: COLORS.white,
                        borderRadius: 16,
                        padding: 16,
                        marginBottom: 20,
                        borderWidth: 1.5,
                        borderColor: focusedField === 'remarks' ? COLORS.primary : '#EAEAEA',
                        shadowColor: focusedField === 'remarks' ? COLORS.primary : '#000',
                        shadowOffset: { width: 0, height: focusedField === 'remarks' ? 6 : 2 },
                        shadowOpacity: focusedField === 'remarks' ? 0.15 : 0.04,
                        shadowRadius: focusedField === 'remarks' ? 8 : 4,
                        elevation: focusedField === 'remarks' ? 5 : 2,
                    }}>
                        <LabelWithIcon 
                            icon={<FeatherIcon name="align-left" size={16} color={focusedField === 'remarks' ? COLORS.primary : COLORS.label} />} 
                            label="Remarks" 
                            isFocused={focusedField === 'remarks'}
                        />
                        <CustomInput
                            placeholder="Add internal shipping notes or special instructions..."
                            value={remarks}
                            onChangeText={setRemarks}
                            multiline={true}
                            style={{ height: 90, textAlignVertical: 'top', paddingTop: 10 }}
                            onFocus={() => setFocusedField('remarks')}
                            onBlur={() => setFocusedField(null)}
                        />
                    </View>

                    {/* Submit Button */}
                    <View style={{ marginTop: 8, paddingHorizontal: 2 }}>
                        <CustomButton
                            title="Save Bilty Details"
                            onPress={handleSubmit}
                            icon={<FeatherIcon name="check" size={20} color={COLORS.white} />}
                        />
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default AddBilty;

