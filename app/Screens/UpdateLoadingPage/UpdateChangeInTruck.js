import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View, TouchableOpacity, StyleSheet, Platform, TextInput, Image, Alert, PermissionsAndroid, Modal, TouchableWithoutFeedback, FlatList, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import Feather from "react-native-vector-icons/Feather";
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { useDispatch, useSelector } from 'react-redux';
import { addVehicleChange, resetLoading } from '../../store/slices/LoadingAndUnloading/loadingSlice';
import CustomAlert from '../../components/Modal/CustomAlert';

const UpdateChangeInTruck = ({ navigation, route }) => {
    // Attempt to get contract from route params
    const { contract } = route.params || {};

    // Form State
    const [changeDate, setChangeDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);

    const [placeOfChange, setPlaceOfChange] = useState('');
    const [newTruckNo, setNewTruckNo] = useState('');
    const [qualityShifted, setQualityShifted] = useState('');
    const [newDriverName, setNewDriverName] = useState('');
    const [newDriverMobile, setNewDriverMobile] = useState('');
    const [reason, setReason] = useState('');

    // Truck Selection State (Old Truck)
    const [showTruckModal, setShowTruckModal] = useState(false);
    const [selectedTruck, setSelectedTruck] = useState(null);

    // Get loadings list from contract
    const loadingsList = contract?.loadings || (contract?.contract_loading_details ? [contract.contract_loading_details] : []);

    // Initial selection if only one loading exists
    useEffect(() => {
        if (loadingsList.length === 1 && !selectedTruck) {
            setSelectedTruck(loadingsList[0]);
        }
    }, [loadingsList]);

    const onDateChange = (event, selectedDate) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (selectedDate) {
            setShowDatePicker(false);
            setChangeDate(selectedDate);
        } else {
            setShowDatePicker(false);
        }
    };

    const dispatch = useDispatch();
    const { success, error, loading } = useSelector((state) => state.loadingAndUnloading);

    // Centralized Response Modal States
    const [responseModalVisible, setResponseModalVisible] = useState(false);
    const [responseModalSuccess, setResponseModalSuccess] = useState(false);
    const [responseModalMessage, setResponseModalMessage] = useState('');

    useEffect(() => {
        if (success) {
            setResponseModalSuccess(true);
            setResponseModalMessage("Vehicle Change Added Successfully!");
            setResponseModalVisible(true);
        }
        if (error) {
            setResponseModalSuccess(false);
            setResponseModalMessage(typeof error === 'string' ? error : (error.message || JSON.stringify(error)));
            setResponseModalVisible(true);
        }
    }, [success, error]);

    const handleCloseResponseModal = () => {
        setResponseModalVisible(false);
        dispatch(resetLoading());
        if (responseModalSuccess) {
            navigation.goBack();
        }
    };

    const handleSubmit = () => {
        // Validation
        if (!selectedTruck) {
            Alert.alert("Required", "Please select Old Truck Number");
            return;
        }
        if (!placeOfChange || !newTruckNo || !qualityShifted || !newDriverName || !newDriverMobile || !reason) {
            Alert.alert("Required", "Please fill all fields");
            return;
        }

        const loadingId = selectedTruck.id;

        if (!loadingId) {
            Alert.alert("Error", "Selected truck has no valid ID.");
            return;
        }

        // Construct JSON Payload
        const payload = {
            truck_no: newTruckNo,
            driver_name: newDriverName,
            driver_mobile_no: newDriverMobile,
            quantity_shifted: parseFloat(qualityShifted) || 0,
            reason_for_change: reason,
            place_of_change: placeOfChange,
            date_of_change: format(changeDate, "yyyy-MM-dd'T'HH:mm:ss"), // ISO format
        };

        console.log(`Submitting Vehicle Change for Loading ID ${loadingId} (JSON):`, JSON.stringify(payload, null, 2));
        dispatch(addVehicleChange({ id: loadingId, data: payload }));
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header titleLeft leftIcon={'back'} title={'Update Change in Truck'} />

            <ScrollView contentContainerStyle={{ paddingBottom: 40, paddingHorizontal: 15, paddingTop: 15 }}>
                {/* Contract Summary Card */}
                {contract && (
                    <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20, backgroundColor: COLORS.white, borderRadius: 12 }]}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                            <View style={{
                                height: 40,
                                width: 40,
                                borderRadius: 8,
                                backgroundColor: COLORS.primaryLight,
                                alignItems: 'center',
                                justifyContent: 'center',
                                marginRight: 12
                            }}>
                                <Feather name="file-text" size={20} color={COLORS.primary} />
                            </View>
                            <View>
                                <Text style={{ ...FONTS.font, color: COLORS.label, marginBottom: 2 }}>Contract ID</Text>
                                <Text style={{ ...FONTS.h6, color: COLORS.title }}>#{contract.id}</Text>
                            </View>
                        </View>
                        <View style={{ height: 1, backgroundColor: COLORS.borderColor, marginBottom: 15 }} />
                        <Text style={{ ...FONTS.font, color: COLORS.text, lineHeight: 20 }}>
                            Manage vehicle change request for this contract.
                        </Text>
                    </View>
                )}

                {/* Main Form Card */}
                <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow, { marginBottom: 20, borderRadius: 12, paddingVertical: 20 }]}>
                    <Text style={{ ...FONTS.h5, color: COLORS.title, marginBottom: 20, paddingLeft: 5, borderLeftWidth: 4, borderLeftColor: COLORS.primary }}>Change Details</Text>

                    {/* Old Truck No (Dropdown) */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Old Truck No <Text style={{ color: COLORS.danger }}>*</Text></Text>
                        <TouchableOpacity
                            onPress={() => setShowTruckModal(true)}
                            style={{
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContext: 'space-between',
                                borderWidth: 1,
                                borderColor: COLORS.borderColor,
                                borderRadius: SIZES.radius,
                                paddingHorizontal: 15,
                                paddingVertical: 14,
                                backgroundColor: COLORS.input,
                            }}
                        >
                            <Text style={{ ...FONTS.font, color: selectedTruck ? COLORS.title : COLORS.placeholder }}>
                                {selectedTruck
                                    ? `${selectedTruck.truck_no} - ${selectedTruck.driver_name || 'N/A'}`
                                    : "Select Old Truck"}
                            </Text>
                            <Feather name="chevron-down" size={20} color={COLORS.text} style={{ marginLeft: 'auto' }} />
                        </TouchableOpacity>
                        {selectedTruck && (
                            <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginTop: 5, marginLeft: 2 }}>
                                Current Qty: <Text style={{ fontWeight: '600', color: COLORS.title }}>{selectedTruck.loaded_quantity || '0'}</Text>
                            </Text>
                        )}
                    </View>

                    {/* Date and Place Row */}
                    <View style={{ flexDirection: 'row', gap: 15 }}>
                        <View style={[GlobalStyleSheet.inputGroup, { flex: 1 }]}>
                            <Text style={GlobalStyleSheet.label}>Date<Text style={{ color: COLORS.danger }}>*</Text></Text>
                            <TouchableOpacity onPress={() => setShowDatePicker(true)}>
                                <View pointerEvents="none">
                                    <CustomInput
                                        value={format(changeDate, 'dd-MM-yyyy HH:mm')}
                                        icon={<Feather name="calendar" size={18} color={COLORS.primary} />}
                                        iconPosition="right"
                                        editable={false}
                                    />
                                </View>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View style={{ flexDirection: 'row', gap: 15 }}>
                        <View style={[GlobalStyleSheet.inputGroup, { flex: 1 }]}>
                            <Text style={GlobalStyleSheet.label}>Place<Text style={{ color: COLORS.danger }}>*</Text></Text>
                            <CustomInput
                                placeholder="Place"
                                value={placeOfChange}
                                onChangeText={setPlaceOfChange}
                                icon={<Feather name="map-pin" size={18} color={COLORS.secondary} />}
                                iconPosition="right"
                            />
                        </View>
                    </View>

                    {/* New Truck & Quantity Row */}
                    <View style={{ flexDirection: 'row', gap: 15 }}>
                        <View style={[GlobalStyleSheet.inputGroup, { flex: 6 }]}>
                            <Text style={GlobalStyleSheet.label}>New Truck No<Text style={{ color: COLORS.danger }}>*</Text></Text>
                            <CustomInput
                                placeholder="New Truck No"
                                value={newTruckNo}
                                onChangeText={setNewTruckNo}
                                autoCapitalize="characters"
                                icon={<Feather name="truck" size={18} color={COLORS.warning} />}
                                iconPosition="right"
                            />
                        </View>
                        <View style={[GlobalStyleSheet.inputGroup, { flex: 4 }]}>
                            <Text style={GlobalStyleSheet.label}>Qty Shifted<Text style={{ color: COLORS.danger }}>*</Text></Text>
                            <CustomInput
                                placeholder="0.00"
                                value={qualityShifted}
                                onChangeText={setQualityShifted}
                                keyboardType="numeric"
                            />
                        </View>
                    </View>

                    {/* New Driver Details Section */}
                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginTop: 10, marginBottom: 15 }}>New Driver Details</Text>

                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Driver Name<Text style={{ color: COLORS.danger }}>*</Text></Text>
                        <CustomInput
                            placeholder="Enter Name"
                            value={newDriverName}
                            onChangeText={setNewDriverName}
                            icon={<Feather name="user" size={18} color={COLORS.info} />}
                            iconPosition="right"
                        />
                    </View>

                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Driver Mobile No<Text style={{ color: COLORS.danger }}>*</Text></Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <View style={{ flex: 1 }}>
                                <CustomInput
                                    placeholder="Enter Mobile Number"
                                    value={newDriverMobile}
                                    onChangeText={setNewDriverMobile}
                                    keyboardType="phone-pad"
                                    maxLength={10}
                                />
                            </View>
                        </View>
                    </View>

                    {/* Reason of Change */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <Text style={GlobalStyleSheet.label}>Reason for Change<Text style={{ color: COLORS.danger }}>*</Text></Text>
                        <TextInput
                            style={[GlobalStyleSheet.formControl, { height: 100, textAlignVertical: 'top', paddingTop: 12 }]}
                            placeholder="Enter detail reason..."
                            placeholderTextColor={COLORS.placeholder}
                            multiline={true}
                            value={reason}
                            onChangeText={setReason}
                        />
                    </View>
                </View>

                {/* Submit Button with Loader & Disable features */}
                <TouchableOpacity
                    onPress={handleSubmit}
                    disabled={loading}
                    activeOpacity={0.8}
                    style={{
                        backgroundColor: loading ? COLORS.borderColor : COLORS.primary,
                        borderRadius: SIZES.radius,
                        paddingVertical: 16,
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexDirection: 'row',
                        gap: 10,
                        shadowColor: COLORS.primary,
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.3,
                        shadowRadius: 5,
                        elevation: 5,
                        marginBottom: 20
                    }}
                >
                    {loading ? (
                        <ActivityIndicator size="small" color={COLORS.white} />
                    ) : (
                        <>
                            <Text style={{ ...FONTS.h6, color: COLORS.white }}>Submit Change</Text>
                            <Feather name="arrow-right-circle" size={20} color={COLORS.white} />
                        </>
                    )}
                </TouchableOpacity>
            </ScrollView>

            {/* Date Picker */}
            {showDatePicker && (
                <DateTimePicker
                    value={changeDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onDateChange}
                />
            )}

            {/* Old Truck Selection Modal */}
            <Modal
                visible={showTruckModal}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowTruckModal(false)}
            >
                <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}>
                    <TouchableOpacity style={{ flex: 1 }} onPress={() => setShowTruckModal(false)} />
                    <View style={{ backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '60%' }}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor }}>
                            <Text style={{ ...FONTS.h5, color: COLORS.title }}>Select Old Truck</Text>
                            <TouchableOpacity onPress={() => setShowTruckModal(false)} style={{ padding: 5 }}>
                                <Feather name="x" size={24} color={COLORS.title} />
                            </TouchableOpacity>
                        </View>
                        <FlatList
                            data={loadingsList}
                            keyExtractor={(item) => item.id.toString()}
                            contentContainerStyle={{ paddingBottom: 30 }}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    onPress={() => {
                                        setSelectedTruck(item);
                                        setShowTruckModal(false);
                                    }}
                                    style={{
                                        padding: 15,
                                        borderBottomWidth: 1,
                                        borderBottomColor: COLORS.borderColor,
                                        backgroundColor: selectedTruck?.id === item.id ? COLORS.primaryLight : COLORS.white,
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        justifyContent: 'space-between'
                                    }}
                                >
                                    <View>
                                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', marginBottom: 4 }}>{item.truck_no}</Text>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>Driver: {item.driver_name || 'N/A'}</Text>
                                    </View>
                                    <View style={{ alignItems: 'flex-end' }}>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.label }}>Qty</Text>
                                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{item.loaded_quantity}</Text>
                                    </View>
                                </TouchableOpacity>
                            )}
                            ListEmptyComponent={
                                <View style={{ padding: 40, alignItems: 'center' }}>
                                    <Feather name="truck" size={40} color={COLORS.borderColor} />
                                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>No trucks found</Text>
                                </View>
                            }
                        />
                    </View>
                </View>
            </Modal>

            {/* Centralized Response Modal */}
            <CustomAlert
                visible={responseModalVisible}
                isSuccess={responseModalSuccess}
                message={responseModalMessage}
                onClose={handleCloseResponseModal}
            />
        </SafeAreaView>
    );
};

export default UpdateChangeInTruck;
