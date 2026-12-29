import React, { useState, useEffect } from 'react';
import { ScrollView, Text, View, TouchableOpacity, Modal, FlatList, TouchableWithoutFeedback, ActivityIndicator, TextInput, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import HeaderActionPill from '../../components/HeaderActionPill';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import CustomButton from '../../components/CustomButton';
import FeatherIcon from "react-native-vector-icons/Feather";
import { useDispatch, useSelector } from 'react-redux';
import { addEntityRequest, clearAddEntityError, resetAddEntity } from '../../store/slices/entity/addEntity';
import { showAlert } from '../../store/slices/alert/alertSlice';

const LabelWithIcon = ({ icon, label }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <View style={{ marginRight: 8 }}>{icon}</View>
        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{label}</Text>
    </View>
);

const registerAsOptions = [
    { value: "Trader", label: "Trader" },
    { value: "Broker", label: "Broker" },
];

const entityTypes = [
    { value: "proprietorship", label: "Proprietorship" },
    { value: "partnership", label: "Partnership" },
    { value: "private_limited", label: "Private Limited" },
    { value: "public_limited", label: "Public Limited" },
    { value: "llp", label: "LLP" },
    { value: "Undertaking", label: "Undertaking" },
    { value: "Government Department", label: "Government Department" },
    { value: "Public", label: "Public" },
];

const AddEntity = (props) => {
    const dispatch = useDispatch();
    const { isLoading, error, success, entity } = useSelector((state) => state.addEntity);

    // Form states - all useState hooks must be declared before useEffect hooks
    const [registerAs, setRegisterAs] = useState('');
    const [registerAsModalVisible, setRegisterAsModalVisible] = useState(false);
    const [entityType, setEntityType] = useState('');
    const [entityTypeModalVisible, setEntityTypeModalVisible] = useState(false);
    const [gstin, setGstin] = useState('');
    const [pan, setPan] = useState('');
    const [entityName, setEntityName] = useState('');
    const [address, setAddress] = useState('');
    const [email, setEmail] = useState('');
    const [gstError, setGstError] = useState('');
    const [panError, setPanError] = useState('');

    // Validation functions
    const validatePAN = (value) => {
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
        if (value && !panRegex.test(value)) {
            setPanError('Invalid PAN format (e.g., ABCDE1234F)');
            return false;
        }
        setPanError('');
        return true;
    };

    const validateGST = (value) => {
        const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
        if (value && !gstRegex.test(value)) {
            setGstError('Invalid GST format (e.g., 22ABCDE1234F1Z5)');
            return false;
        }
        setGstError('');
        return true;
    };

    // Handle success
    useEffect(() => {
        if (success && entity) {
            dispatch(showAlert({
                title: 'Entity Added! 🎉',
                message: 'Entity has been added successfully.',
                type: 'success',
                onConfirm: () => {
                    dispatch(resetAddEntity());
                    props.navigation.reset({
                        index: 1,
                        routes: [
                            { name: 'DrawerNavigation' },
                            { name: 'AllEntity' }
                        ]
                    });
                }
            }));
        }
    }, [success, entity, dispatch, props.navigation]);

    // Handle error
    useEffect(() => {
        if (error) {
            dispatch(showAlert({
                title: 'Error',
                message: error,
                type: 'error',
                onConfirm: () => {
                    dispatch(clearAddEntityError());
                }
            }));
        }
    }, [error, dispatch]);


    const handleRegisterAsSelect = (item) => {
        setRegisterAs(item.value);
        setRegisterAsModalVisible(false);
    };

    const handleEntityTypeSelect = (item) => {
        setEntityType(item.value);
        setEntityTypeModalVisible(false);
    }

    const handleSubmit = () => {
        // Validation
        if (!registerAs) {
            dispatch(showAlert({
                title: 'Validation Error',
                message: 'Please select Register As',
                type: 'error'
            }));
            return;
        }
        if (gstin.trim()) {
            // GST validation only if provided
            if (!validateGST(gstin.trim())) {
                dispatch(showAlert({
                    title: 'Validation Error',
                    message: 'Invalid GST format. Expected format: 22ABCDE1234F1Z5',
                    type: 'error'
                }));
                return;
            }
        }

        if (!pan.trim()) {
            dispatch(showAlert({
                title: 'Validation Error',
                message: 'Please enter PAN number',
                type: 'error'
            }));
            return;
        }

        // PAN validation
        if (!validatePAN(pan.trim())) {
            dispatch(showAlert({
                title: 'Validation Error',
                message: 'Invalid PAN format. Expected format: ABCDE1234F',
                type: 'error'
            }));
            return;
        }

        if (!entityName.trim()) {
            dispatch(showAlert({
                title: 'Validation Error',
                message: 'Please enter entity name',
                type: 'error'
            }));
            return;
        }
        if (!entityType) {
            dispatch(showAlert({
                title: 'Validation Error',
                message: 'Please select entity type',
                type: 'error'
            }));
            return;
        }
        if (!address.trim()) {
            dispatch(showAlert({
                title: 'Validation Error',
                message: 'Please enter address',
                type: 'error'
            }));
            return;
        }
        // if (!email.trim()) {
        //     Alert.alert('Validation Error', 'Please enter email address');
        //     return;
        // }
        // Email validation
        // const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        // if (!emailRegex.test(email)) {
        //     Alert.alert('Validation Error', 'Please enter a valid email');
        //     return;
        // }

        // Prepare payload
        const payload = {
            register_type: registerAs,
            gst_number: gstin.trim(),
            pan_number: pan.trim(),
            entity_name: entityName.trim(),
            entity_type: entityType,
            address: address.trim(),
            email_id: email.trim(),
        };

        // Dispatch action
        dispatch(addEntityRequest(payload));
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Add Entity'}
                rightActions={
                    <HeaderActionPill
                        label="All Entities"
                        icon="briefcase"
                        navigateTo="AllEntity"
                    />
                }
            />
            <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
                <View style={GlobalStyleSheet.container}>

                    <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow]}>

                        {/* Register As (Dropdown) */}
                        <View style={GlobalStyleSheet.inputGroup}>
                            <LabelWithIcon
                                icon={<FeatherIcon name="user-check" size={18} color={COLORS.primary} />}
                                label="Register As"
                            />
                            <TouchableOpacity onPress={() => setRegisterAsModalVisible(true)}>
                                <View pointerEvents="none">
                                    <CustomInput
                                        placeholder="Select Register As"
                                        value={registerAs}
                                        icon={<FeatherIcon name="chevron-down" size={20} color={COLORS.text} />}
                                        iconPosition="right"
                                    />
                                </View>
                            </TouchableOpacity>
                        </View>

                        {/* GSTIN */}
                        <View style={GlobalStyleSheet.inputGroup}>
                            <LabelWithIcon
                                icon={<FeatherIcon name="file-text" size={18} color={COLORS.success} />}
                                label="GSTIN Number"
                            />
                            <CustomInput
                                placeholder="Enter GSTIN Number (Optional)"
                                value={gstin}
                                onChangeText={(text) => {
                                    const upperText = text.toUpperCase();
                                    setGstin(upperText);
                                    if (upperText.length === 15) {
                                        validateGST(upperText);
                                    } else if (upperText.length > 0) {
                                        setGstError('');
                                    }
                                }}
                                autoCapitalize="characters"
                                maxLength={15}
                                errorMessage={gstError}
                            />
                        </View>

                        {/* PAN */}
                        <View style={GlobalStyleSheet.inputGroup}>
                            <LabelWithIcon
                                icon={<FeatherIcon name="credit-card" size={18} color={COLORS.info} />}
                                label="PAN Number"
                            />
                            <CustomInput
                                placeholder="Enter PAN Number"
                                value={pan}
                                onChangeText={(text) => {
                                    const upperText = text.toUpperCase();
                                    setPan(upperText);
                                    if (upperText.length === 10) {
                                        validatePAN(upperText);
                                    } else if (upperText.length > 0) {
                                        setPanError('');
                                    }
                                }}
                                autoCapitalize="characters"
                                maxLength={10}
                                errorMessage={panError}
                            />
                        </View>

                        {/* Name of the Entity */}
                        <View style={GlobalStyleSheet.inputGroup}>
                            <LabelWithIcon
                                icon={<FeatherIcon name="briefcase" size={18} color={COLORS.secondary} />}
                                label="Name of the Entity"
                            />
                            <CustomInput
                                placeholder="Enter Name of the Entity"
                                value={entityName}
                                onChangeText={setEntityName}
                            />
                        </View>

                        {/* Type of the Entity (Dropdown) */}
                        <View style={GlobalStyleSheet.inputGroup}>
                            <LabelWithIcon
                                icon={<FeatherIcon name="layers" size={18} color={COLORS.warning} />}
                                label="Type of the Entity"
                            />
                            <TouchableOpacity onPress={() => setEntityTypeModalVisible(true)}>
                                <View pointerEvents="none">
                                    <CustomInput
                                        placeholder="Select Type of the Entity"
                                        value={entityTypes.find(opt => opt.value === entityType)?.label || entityType}
                                        icon={<FeatherIcon name="chevron-down" size={20} color={COLORS.text} />}
                                        iconPosition="right"
                                    />
                                </View>
                            </TouchableOpacity>
                        </View>

                        {/* Address — multiline textarea */}
                        <View style={GlobalStyleSheet.inputGroup}>
                            <LabelWithIcon
                                icon={<FeatherIcon name="map-pin" size={18} color={COLORS.danger} />}
                                label="Address"
                            />
                            <View style={styles.textareaContainer}>
                                <TextInput
                                    placeholder="Enter full address..."
                                    placeholderTextColor={COLORS.label}
                                    value={address}
                                    onChangeText={setAddress}
                                    multiline={true}
                                    numberOfLines={4}
                                    textAlignVertical="top"
                                    style={styles.textarea}
                                />
                            </View>
                        </View>

                        <View style={{ marginTop: 10 }}>
                            <CustomButton
                                title="Save Entity"
                                onPress={handleSubmit}
                                isLoading={isLoading}
                            />
                        </View>

                    </View>
                </View>
            </ScrollView>

            {/* Modal for Register As Selection */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={registerAsModalVisible}
                onRequestClose={() => setRegisterAsModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setRegisterAsModalVisible(false)}>
                    <View style={{
                        flex: 1,
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        justifyContent: 'flex-end',
                    }}>
                        <View style={{
                            backgroundColor: COLORS.white,
                            borderTopLeftRadius: 20,
                            borderTopRightRadius: 20,
                            padding: 20,
                            maxHeight: SIZES.height * 0.5,
                        }}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>Select Register As</Text>
                                <TouchableOpacity onPress={() => setRegisterAsModalVisible(false)}>
                                    <FeatherIcon name="x" size={24} color={COLORS.title} />
                                </TouchableOpacity>
                            </View>
                            <FlatList
                                data={registerAsOptions}
                                keyExtractor={(item, index) => index.toString()}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={{
                                            paddingVertical: 15,
                                            borderBottomWidth: 1,
                                            borderBottomColor: COLORS.borderColor
                                        }}
                                        onPress={() => handleRegisterAsSelect(item)}
                                    >
                                        <Text style={{ ...FONTS.font, color: COLORS.text }}>{item.label}</Text>
                                    </TouchableOpacity>
                                )}
                            />
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            {/* Modal for Entity Type Selection */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={entityTypeModalVisible}
                onRequestClose={() => setEntityTypeModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setEntityTypeModalVisible(false)}>
                    <View style={{
                        flex: 1,
                        backgroundColor: 'rgba(0,0,0,0.5)',
                        justifyContent: 'flex-end',
                    }}>
                        <View style={{
                            backgroundColor: COLORS.white,
                            borderTopLeftRadius: 20,
                            borderTopRightRadius: 20,
                            padding: 20,
                            maxHeight: SIZES.height * 0.5,
                        }}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>Select Entity Type</Text>
                                <TouchableOpacity onPress={() => setEntityTypeModalVisible(false)}>
                                    <FeatherIcon name="x" size={24} color={COLORS.title} />
                                </TouchableOpacity>
                            </View>
                            <FlatList
                                data={entityTypes}
                                keyExtractor={(item, index) => index.toString()}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={{
                                            paddingVertical: 15,
                                            borderBottomWidth: 1,
                                            borderBottomColor: COLORS.borderColor
                                        }}
                                        onPress={() => handleEntityTypeSelect(item)}
                                    >
                                        <Text style={{ ...FONTS.font, color: COLORS.text }}>{item.label}</Text>
                                    </TouchableOpacity>
                                )}
                            />
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    textareaContainer: {
        backgroundColor: '#FAFAFA',
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderRadius: 12,
        paddingHorizontal: 15,
        paddingVertical: 12,
        minHeight: 110,
    },
    textarea: {
        ...FONTS.font,
        color: COLORS.title,
        minHeight: 90,
        textAlignVertical: 'top',
        includeFontPadding: false,
        paddingVertical: 0,
    },
});

export default AddEntity;