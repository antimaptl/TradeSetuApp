
import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, Image, Platform, PermissionsAndroid, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import HeaderActionPill from '../../components/HeaderActionPill';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { launchImageLibrary } from 'react-native-image-picker';
import uuid from 'react-native-uuid';
import {
    getCategoriesRequest,
    addQualityRebateScheduleRequest,
    resetAddQualityRebate,
} from '../../store/slices/QualityandRebate/addQualityandRebate';
import { getAllPartiesRequest } from '../../store/slices/party/allParty';
import { showAlert, hideAlert } from '../../store/slices/alert/alertSlice';
import IOSIndicator from '../../components/iOSIndicator';

const LabelWithIcon = ({ icon, label, required }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <View style={{ marginRight: 8 }}>{icon}</View>
        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>
            {label} {required && <Text style={{ color: COLORS.danger }}>*</Text>}
        </Text>
    </View>
);

const AddQualityandRebate = () => {

    const dispatch = useDispatch();
    const navigation = useNavigation();

    // Redux state
    const {
        categories = [],
        isLoadingCategories,
        isAdding,
        addError,
        addSuccess,
    } = useSelector(state => state.addQualityandRebate);

    const {
        parties = [],
        isLoading: isLoadingParties,
    } = useSelector(state => state.allParty);

    const [form, setForm] = useState({
        name: '',
        party: null,
        commodity: null,
    });

    const [mode, setMode] = useState('upload'); // 'upload' or 'manual'
    const [imageData, setImageData] = useState([]);
    const [tableRows, setTableRows] = useState([
        { id: uuid.v4(), description: '', parameter: '', rebate: '' }
    ]);

    // Dropdown States
    const [showPartyDropdown, setShowPartyDropdown] = useState(false);
    const [showCommodityDropdown, setShowCommodityDropdown] = useState(false);

    // Fetch active Trader parties on mount
    useEffect(() => {
        dispatch(getAllPartiesRequest({ status: 'active', register_type: 'Trader' }));
    }, [dispatch]);

    // Handle add success
    useEffect(() => {
        if (addSuccess) {
            dispatch(showAlert({
                title: 'Success',
                message: 'Quality and Rebate Schedule added successfully!',
                type: 'success',
                onConfirm: () => {
                    dispatch(resetAddQualityRebate());
                    navigation.navigate('AllQualityandRebate');
                }
            }));

            // Auto navigate and dismiss alert after 3 seconds
            const timer = setTimeout(() => {
                dispatch(hideAlert()); // dismisses the alert
                dispatch(resetAddQualityRebate());
                navigation.navigate('AllQualityandRebate');
            }, 3000);

            // Reset form
            setForm({
                name: '',
                party: null,
                commodity: null,
            });
            setImageData([]);
            setTableRows([{ id: uuid.v4(), description: '', parameter: '', rebate: '' }]);

            return () => clearTimeout(timer);
        }
    }, [addSuccess, dispatch, navigation]);

    // Handle errors
    useEffect(() => {
        if (addError) {
            dispatch(showAlert({
                title: 'Error',
                message: addError,
                type: 'error',
                onConfirm: () => {
                    dispatch(resetAddQualityRebate());
                }
            }));
        }
    }, [addError, dispatch]);

    const handleSelectParty = (item) => {
        setForm({ ...form, party: item, commodity: null });
        setShowPartyDropdown(false);
        // Load categories/commodities for the selected party's company ID
        dispatch(getCategoriesRequest(item.company_id));
    };

    const handleSelectCommodity = (item) => {
        setForm({ ...form, commodity: item });
        setShowCommodityDropdown(false);
    };

    const handleUpload = async () => {
        let options = { mediaType: 'photo', maxWidth: 500, maxHeight: 500, quality: 1 };
        launchImageLibrary(options, (response) => {
            if (!response.didCancel && response.assets) {
                const asset = response.assets[0];
                setImageData([...imageData, { 
                    id: uuid.v4(), 
                    image: asset.uri,
                    type: asset.type,
                    name: asset.fileName || `image_${Date.now()}.jpg`
                }]);
            }
        });
    };

    const removeImage = (index) => {
        setImageData(imageData.filter((_, i) => i !== index));
    };

    const addTableRow = () => {
        setTableRows([...tableRows, { id: uuid.v4(), description: '', parameter: '', rebate: '' }]);
    };

    const removeTableRow = (id) => {
        setTableRows(tableRows.filter(row => row.id !== id));
    };

    const updateTableRow = (id, field, value) => {
        setTableRows(tableRows.map(row => row.id === id ? { ...row, [field]: value } : row));
    };

    const handleSubmit = () => {
        // Validation
        if (!form.name) {
            Alert.alert('Validation Error', 'Please enter schedule name');
            return;
        }
        if (!form.party) {
            Alert.alert('Validation Error', 'Please select party');
            return;
        }
        if (!form.commodity) {
            Alert.alert('Validation Error', 'Please select commodity');
            return;
        }

        let requestPayload;

        if (mode === 'upload') {
            // Upload mode
            if (imageData.length === 0) {
                Alert.alert('Validation Error', 'Please upload at least one image');
                return;
            }

            const formData = new FormData();
            formData.append('schedule_name', form.name);
            formData.append('party_id', form.party.id.toString());
            formData.append('company_id', form.party.company_id.toString());
            formData.append('commodity_id', form.commodity.id.toString());
            formData.append('upload_type', mode);

            const imageAsset = imageData[0];
            const fileUri = imageAsset.image;
            const fileType = imageAsset.type || 'image/jpeg';
            const fileName = imageAsset.name || `image_${Date.now()}.jpg`;

            formData.append('file_path', {
                uri: fileUri,
                type: fileType,
                name: fileName,
            });

            requestPayload = formData;
        } else {
            // Manual mode
            const validRows = tableRows.filter(row => row.description && row.parameter && row.rebate);
            if (validRows.length === 0) {
                Alert.alert('Validation Error', 'Please add at least one valid row with all fields filled');
                return;
            }

            requestPayload = {
                schedule_name: form.name,
                party_id: form.party.id,
                company_id: form.party.company_id,
                commodity_id: form.commodity.id,
                upload_type: mode,
                file_path: null,
                details: validRows.map((row, index) => ({
                    description: row.description,
                    parameters_limit: row.parameter,
                    rebate_schedule: row.rebate,
                    row_order: index,
                }))
            };
        }

        dispatch(addQualityRebateScheduleRequest(requestPayload));
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Quality and Rebate'}
                rightActions={
                    <HeaderActionPill
                        label="All Schedules"
                        icon="percent"
                        navigateTo="AllQualityandRebate"
                    />
                }
            />
            <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
                <View style={GlobalStyleSheet.container}>
                    <View style={GlobalStyleSheet.card}>

                        {/* Name */}
                        <View style={GlobalStyleSheet.inputGroup}>
                            <LabelWithIcon icon={<Feather name="file-text" size={18} color={COLORS.warning} />} label="Quality And Rebate Schedule Name" required />
                            <TextInput
                                style={[GlobalStyleSheet.formControl, { paddingVertical: 0, justifyContent: 'center', textAlignVertical: 'center' }]}
                                placeholder="Enter Name"
                                placeholderTextColor={COLORS.label}
                                value={form.name}
                                onChangeText={(val) => setForm({ ...form, name: val })}
                            />
                        </View>

                        {/* Party Dropdown */}
                        <View style={GlobalStyleSheet.inputGroup}>
                            <LabelWithIcon icon={<Feather name="users" size={18} color={COLORS.primary} />} label="Party" required />
                            <TouchableOpacity
                                style={[GlobalStyleSheet.formControl, { justifyContent: 'center' }]}
                                onPress={() => setShowPartyDropdown(!showPartyDropdown)}
                            >
                                <Text style={{ ...FONTS.font, color: form.party ? COLORS.title : COLORS.label }}>
                                    {form.party ? form.party.party_name : "Select Party"}
                                </Text>
                                <Feather name="chevron-down" size={20} color={COLORS.text} style={{ position: 'absolute', right: 15, top: 15 }} />
                            </TouchableOpacity>
                            {showPartyDropdown && (
                                <View style={styles.dropdown}>
                                    {isLoadingParties ? (
                                        <View style={{ padding: 20, alignItems: 'center' }}>
                                            <ActivityIndicator size="small" color={COLORS.primary} />
                                        </View>
                                    ) : parties.length > 0 ? (
                                        parties.map((p) => (
                                            <TouchableOpacity key={p.id} style={styles.dropdownItem} onPress={() => handleSelectParty(p)}>
                                                <Text style={styles.dropdownText}>
                                                    {p.party_name} {p.entity?.address ? `(${p.entity.address.trim()})` : ''}
                                                </Text>
                                            </TouchableOpacity>
                                        ))
                                    ) : (
                                        <View style={{ padding: 10 }}>
                                            <Text style={{ ...FONTS.fontSm, color: COLORS.text, textAlign: 'center' }}>No parties found</Text>
                                        </View>
                                    )}
                                </View>
                            )}
                        </View>

                        {/* Commodity Dropdown */}
                        <View style={GlobalStyleSheet.inputGroup}>
                            <LabelWithIcon icon={<Feather name="package" size={18} color={COLORS.success} />} label="Commodity" required />
                            <TouchableOpacity
                                style={[
                                    GlobalStyleSheet.formControl, 
                                    { justifyContent: 'center' },
                                    !form.party && { backgroundColor: '#f5f5f5', opacity: 0.6 }
                                ]}
                                disabled={!form.party}
                                onPress={() => setShowCommodityDropdown(!showCommodityDropdown)}
                            >
                                <Text style={{ ...FONTS.font, color: form.commodity ? COLORS.title : COLORS.label }}>
                                    {form.commodity ? form.commodity.category_name : "Select Commodity"}
                                </Text>
                                <Feather name="chevron-down" size={20} color={COLORS.text} style={{ position: 'absolute', right: 15, top: 15 }} />
                            </TouchableOpacity>
                            {showCommodityDropdown && form.party && (
                                <View style={styles.dropdown}>
                                    {isLoadingCategories ? (
                                        <View style={{ padding: 20, alignItems: 'center' }}>
                                            <ActivityIndicator size="small" color={COLORS.primary} />
                                        </View>
                                    ) : categories.length > 0 ? (
                                        categories.map((c) => (
                                            <TouchableOpacity key={c.id} style={styles.dropdownItem} onPress={() => handleSelectCommodity(c)}>
                                                <Text style={styles.dropdownText}>{c.category_name}</Text>
                                            </TouchableOpacity>
                                        ))
                                    ) : (
                                        <View style={{ padding: 10 }}>
                                            <Text style={{ ...FONTS.fontSm, color: COLORS.text, textAlign: 'center' }}>No commodities found</Text>
                                        </View>
                                    )}
                                </View>
                            )}
                        </View>

                        {/* Mode Selection */}
                        <View style={{ marginVertical: 15 }}>
                            <Text style={{ ...FONTS.h6, color: COLORS.title, marginBottom: 10 }}>Specification & Rebate Input Mode</Text>
                            <View style={{ flexDirection: 'row', gap: 20 }}>
                                <TouchableOpacity
                                    style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
                                    onPress={() => setMode('upload')}
                                >
                                    <View style={{
                                        height: 20, width: 20, borderRadius: 10, borderWidth: 2,
                                        borderColor: mode === 'upload' ? COLORS.primary : COLORS.text,
                                        alignItems: 'center', justifyContent: 'center'
                                    }}>
                                        {mode === 'upload' && <View style={{ height: 10, width: 10, borderRadius: 5, backgroundColor: COLORS.primary }} />}
                                    </View>
                                    <Text style={{ ...FONTS.font, color: COLORS.text }}>Browse and Upload</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
                                    onPress={() => setMode('manual')}
                                >
                                    <View style={{
                                        height: 20, width: 20, borderRadius: 10, borderWidth: 2,
                                        borderColor: mode === 'manual' ? COLORS.primary : COLORS.text,
                                        alignItems: 'center', justifyContent: 'center'
                                    }}>
                                        {mode === 'manual' && <View style={{ height: 10, width: 10, borderRadius: 5, backgroundColor: COLORS.primary }} />}
                                    </View>
                                    <Text style={{ ...FONTS.font, color: COLORS.text }}>Prepare Table</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Content Area Based on Mode */}
                        <View style={{ marginTop: 10 }}>
                            {mode === 'upload' ? (
                                <View>
                                    <View style={{
                                        borderWidth: 1, borderColor: COLORS.borderColor, borderStyle: 'dashed', borderRadius: SIZES.radius,
                                        padding: 30, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FAFAFA'
                                    }}>
                                        <TouchableOpacity onPress={handleUpload} style={{ alignItems: 'center' }}>
                                            <View style={{
                                                height: 50, width: 50, borderRadius: 25, backgroundColor: COLORS.primaryLight,
                                                alignItems: 'center', justifyContent: 'center', marginBottom: 10
                                            }}>
                                                <Feather name="upload-cloud" size={24} color={COLORS.primary} />
                                            </View>
                                            <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '600' }}>Click to Upload</Text>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginTop: 5 }}>SVG, PNG, JPG (max. 5MB)</Text>
                                        </TouchableOpacity>
                                    </View>

                                    {/* Uploaded Images Preview */}
                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 15 }}>
                                        {imageData.map((item, index) => (
                                            <View key={item.id} style={{ height: 80, width: 80, borderRadius: 8, overflow: 'hidden' }}>
                                                <Image source={{ uri: item.image }} style={{ height: '100%', width: '100%' }} />
                                                <TouchableOpacity
                                                    onPress={() => removeImage(index)}
                                                    style={{ position: 'absolute', top: 2, right: 2, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 10, padding: 2 }}
                                                >
                                                    <Feather name="x" size={12} color={COLORS.white} />
                                                </TouchableOpacity>
                                            </View>
                                        ))}
                                    </View>
                                </View>
                            ) : (
                                <View>
                                    {/* Table Header */}
                                    <View style={{ flexDirection: 'row', backgroundColor: '#F0F0F0', padding: 10, borderRadius: 8, marginBottom: 10 }}>
                                        <Text style={{ flex: 2, ...FONTS.fontXs, fontWeight: 'bold', color: COLORS.title }}>Description</Text>
                                        <Text style={{ flex: 1.5, ...FONTS.fontXs, fontWeight: 'bold', color: COLORS.title }}>Limit</Text>
                                        <Text style={{ flex: 1.5, ...FONTS.fontXs, fontWeight: 'bold', color: COLORS.title }}>Rebate</Text>
                                        <Text style={{ flex: 0.5, ...FONTS.fontXs, fontWeight: 'bold', color: COLORS.title, textAlign: 'center' }}>Action</Text>
                                    </View>

                                    {/* Table Rows */}
                                    {tableRows.map((row) => (
                                        <View key={row.id} style={{ flexDirection: 'row', marginBottom: 10, alignItems: 'center', gap: 5 }}>
                                            <TextInput
                                                style={[styles.tableInput, { flex: 2 }]}
                                                placeholder="Desc"
                                                value={row.description}
                                                onChangeText={(val) => updateTableRow(row.id, 'description', val)}
                                            />
                                            <TextInput
                                                style={[styles.tableInput, { flex: 1.5 }]}
                                                placeholder="Limit"
                                                value={row.parameter}
                                                onChangeText={(val) => updateTableRow(row.id, 'parameter', val)}
                                            />
                                            <TextInput
                                                style={[styles.tableInput, { flex: 1.5 }]}
                                                placeholder="Rebate"
                                                value={row.rebate}
                                                onChangeText={(val) => updateTableRow(row.id, 'rebate', val)}
                                            />
                                            <TouchableOpacity
                                                onPress={() => removeTableRow(row.id)}
                                                style={{ flex: 0.5, alignItems: 'center', justifyContent: 'center' }}
                                            >
                                                <Feather name="trash-2" size={18} color={COLORS.danger} />
                                            </TouchableOpacity>
                                        </View>
                                    ))}

                                    <TouchableOpacity
                                        onPress={addTableRow}
                                        style={{
                                            flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
                                            padding: 10, marginTop: 5, borderWidth: 1, borderColor: COLORS.primary,
                                            borderRadius: SIZES.radius, borderStyle: 'dashed'
                                        }}
                                    >
                                        <Feather name="plus" size={16} color={COLORS.primary} />
                                        <Text style={{ ...FONTS.font, color: COLORS.primary, marginLeft: 5 }}>Add Row</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>
                    </View>

                    {/* Submit Button */}
                    <View style={{ marginTop: 20 }}>
                        <TouchableOpacity
                            disabled={isAdding}
                            onPress={handleSubmit}
                            style={{
                                backgroundColor: isAdding ? '#ccc' : COLORS.primary,
                                paddingVertical: 15,
                                borderRadius: SIZES.radius,
                                alignItems: 'center',
                                shadowColor: COLORS.primary,
                                shadowOffset: { width: 0, height: 4 },
                                shadowOpacity: 0.3,
                                shadowRadius: 5,
                                elevation: 5,
                            }}
                        >
                            {isAdding ? (
                                <IOSIndicator size={20} color={COLORS.white} />
                            ) : (
                                <Text style={{ ...FONTS.h6, color: COLORS.white }}>Submit Details</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    dropdown: {
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: SIZES.radius,
        position: 'relative',
        top: 5,
        elevation: 3,
        padding: 5,
        marginBottom: 15,
    },
    dropdownItem: {
        padding: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    dropdownText: {
        ...FONTS.font,
        color: COLORS.title,
    },
    tableInput: {
        height: 40,
        borderWidth: 1,
        borderColor: COLORS.borderColor,
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 0,
        justifyContent: 'center',
        textAlignVertical: 'center',
        ...FONTS.fontSm,
        color: COLORS.title,
    }
});

export default AddQualityandRebate;
