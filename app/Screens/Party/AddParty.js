
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, ActivityIndicator, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import HeaderActionPill from '../../components/HeaderActionPill';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import LinearGradient from 'react-native-linear-gradient';
import { searchPartyRequest, clearSearchResults, addPartyRequest, resetAddParty } from '../../store/slices/party/addParty';
import { updatePartyRequest, resetUpdateParty } from '../../store/slices/party/allParty/allPartySlice';
import CustomInput from '../../components/Input/CustomInput';
import { showAlert } from '../../store/slices/alert/alertSlice';
import IOSIndicator from '../../components/iOSIndicator';
import SearchBar from '../../components/SearchBar';
import EmptyState from '../../components/EmptyState';

const LabelWithIcon = ({ icon, label }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <View style={{ marginRight: 8 }}>{icon}</View>
        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{label}</Text>
    </View>
);

const AddParty = ({ navigation, route }) => {

    const dispatch = useDispatch();

    // Redux state
    const { searchResults, isSearching, searchError, isAdding, addError, addSuccess } = useSelector(state => state.addParty);
    const { isUpdating, updateError, updateSuccess } = useSelector(state => state.allParty);

    const [form, setForm] = useState({
        partyName: '',
        panNumber: '',
        gstNumber: '',
        mobileNumber: '',
        entityId: null,
        address: '',
        registerType: '',
    });

    const [isSelected, setIsSelected] = useState(false);

    // Modal State
    const [modalVisible, setModalVisible] = useState(false);

    // Search State
    const [searchText, setSearchText] = useState('');
    const [showResults, setShowResults] = useState(false);

    // No debounce needed if user clicks search, but keeping it for flexibility or remove if strictly button only.
    // User asked for a button, so we can make the button trigger the search explicitly or keep live search.
    // Let's keep live search for UX but add the button as requested for "feel".

    useEffect(() => {
        if (route.params && route.params.selectedParty) {
            const party = route.params.selectedParty;
            autoFillForm(party);
            setModalVisible(true); // Open modal immediately for edit
        }
    }, [route.params]);

    // Handle add success
    useEffect(() => {
        if (addSuccess) {
            dispatch(showAlert({
                title: 'Success',
                message: 'Party added successfully!',
                type: 'success',
                onConfirm: () => {
                    dispatch(resetAddParty());
                    setModalVisible(false);
                    setSearchText('');
                    dispatch(clearSearchResults());
                    navigation.reset({
                        index: 1,
                        routes: [
                            { name: 'DrawerNavigation' },
                            { name: 'AllParty' }
                        ]
                    });
                }
            }));
        }
    }, [addSuccess, dispatch, navigation]);

    // Handle update success
    useEffect(() => {
        if (updateSuccess) {
            dispatch(showAlert({
                title: 'Success',
                message: 'Party updated successfully!',
                type: 'success',
                onConfirm: () => {
                    dispatch(resetUpdateParty());
                    setModalVisible(false);
                    navigation.goBack();
                }
            }));
        }
    }, [updateSuccess, dispatch, navigation]);

    // Handle errors
    useEffect(() => {
        if (addError) {
            dispatch(showAlert({
                title: 'Error',
                message: addError,
                type: 'error',
                onConfirm: () => {
                    dispatch(resetAddParty());
                }
            }));
        }
        if (updateError) {
            dispatch(showAlert({
                title: 'Error',
                message: updateError,
                type: 'error',
                onConfirm: () => {
                    dispatch(resetUpdateParty());
                }
            }));
        }
        if (searchError) {
            dispatch(showAlert({
                title: 'Search Error',
                message: searchError,
                type: 'error',
                onConfirm: () => { }
            }));
        }
    }, [addError, updateError, searchError, dispatch]);

    const autoFillForm = (entity) => {
        setForm({
            partyName: entity.entity_name || entity.name,
            panNumber: entity.pan_number || entity.pan,
            gstNumber: entity.gst_number || entity.gstin,
            mobileNumber: entity.mobile || '',
            entityId: entity.id || entity._id,
            address: entity.address || '',
            registerType: entity.register_type || '',
        });
        setIsSelected(true);
    };

    const triggerSearch = () => {
        if (searchText.length > 0) {
            dispatch(searchPartyRequest(searchText));
            setShowResults(true);
        }
    };

    const handleSelectParty = (entity) => {
        autoFillForm(entity);
        setModalVisible(true);
    };

    const handleClear = () => {
        setForm({
            partyName: '',
            panNumber: '',
            gstNumber: '',
            mobileNumber: '',
            entityId: null,
            address: '',
            registerType: '',
        });
        setIsSelected(false);
        setSearchText('');
        dispatch(clearSearchResults());
        navigation.setParams({ selectedParty: null });
    };

    const handleSaveParty = () => {
        if (!isSelected || !form.entityId) {
            dispatch(showAlert({
                title: 'Validation Error',
                message: 'Please search and select a party first',
                type: 'error'
            }));
            return;
        }

        const payload = {
            entity_id: form.entityId,
            party_name: form.partyName,
            pan_number: form.panNumber,
            gst_number: form.gstNumber,
            mobile: form.mobileNumber,
            register_type: form.registerType,
        };

        if (!payload.mobile) delete payload.mobile;

        if (route.params?.selectedParty) {
            dispatch(updatePartyRequest({
                id: form.entityId,
                data: payload
            }));
        } else {
            dispatch(addPartyRequest(payload));
        }
    };

    const renderSearchResults = () => {
        if (!showResults) return null;

        if (isSearching) {
            return (
                <View style={{ marginTop: 20, alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>Searching...</Text>
                </View>
            );
        }

        if (searchResults.length === 0 && searchText.length > 0) {
            return (
                <EmptyState
                    icon="search"
                    title="No Parties Found"
                    subtitle="We couldn't find any entity matching this PAN number. Tap the icon to clear & search again."
                    onIconPress={() => setSearchText('')}
                    containerStyle={{ marginTop: 18 }}
                />
            );
        }




        return (
            <View style={{ marginTop: 15, paddingBottom: 20 }}>
                {searchResults.map((item, index) => {
                    return (
                        <View key={item.id} style={{
                            backgroundColor: COLORS.white,
                            borderRadius: 12, // Increased radius for premium look
                            marginBottom: 20,
                            padding: 15,
                            ...GlobalStyleSheet.shadow, // Use global shadow
                            shadowOpacity: 0.15, // Slightly deeper shadow
                            elevation: 4,
                        }}>
                            {/* Header: Avatar & Name */}
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 15 }}>
                                <LinearGradient
                                    colors={[COLORS.primary, '#9fa8da']}
                                    style={{
                                        width: 50,
                                        height: 50,
                                        borderRadius: 25,
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        marginRight: 15
                                    }}
                                >
                                    <Feather name="user" size={24} color={COLORS.white} />
                                </LinearGradient>
                                <View style={{ flex: 1 }}>
                                    <Text style={{ ...FONTS.h6, color: COLORS.title, fontSize: 16 }}>{item.entity_name || item.name}</Text>
                                </View>
                            </View>

                            {/* Divider */}
                            <View style={{ height: 1, backgroundColor: '#EEEEEE', marginBottom: 15 }} />

                            {/* Details */}
                            <View style={{ marginBottom: 20, gap: 8 }}>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <Feather name="credit-card" size={16} color={COLORS.warning} style={{ width: 25 }} />
                                    <Text style={{ ...FONTS.font, color: COLORS.textLight, width: 60 }}>PAN:</Text>
                                    <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '500' }}>{item.pan_number || item.pan || '-'}</Text>
                                </View>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <Feather name="file-text" size={16} color={COLORS.info} style={{ width: 25 }} />
                                    <Text style={{ ...FONTS.font, color: COLORS.textLight, width: 60 }}>GST:</Text>
                                    <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '500' }}>{item.gst_number || item.gstin || '-'}</Text>
                                </View>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <Feather name="smartphone" size={16} color={COLORS.success} style={{ width: 25 }} />
                                    <Text style={{ ...FONTS.font, color: COLORS.textLight, width: 60 }}>Mobile:</Text>
                                    <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '500' }}>{item.mobile || 'N/A'}</Text>
                                </View>
                                <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                                    <Feather name="map-pin" size={16} color={COLORS.primary} style={{ width: 25, marginTop: 2 }} />
                                    <Text style={{ ...FONTS.font, color: COLORS.textLight, width: 60 }}>Address:</Text>
                                    <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '500', flex: 1 }}>{item.address || '-'}</Text>
                                </View>
                            </View>

                            {/* Full Width Select Button */}
                            <TouchableOpacity
                                onPress={() => handleSelectParty(item)}
                                style={{
                                    backgroundColor: COLORS.primary,
                                    paddingVertical: 12,
                                    borderRadius: 8,
                                    flexDirection: 'row',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    width: '100%',
                                    shadowColor: COLORS.primary,
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.3,
                                    shadowRadius: 5,
                                    elevation: 5
                                }}
                            >
                                <Feather name="check-circle" size={18} color={COLORS.white} style={{ marginRight: 8 }} />
                                <Text style={{ ...FONTS.fontMedium, color: COLORS.white, fontSize: 15 }}>Select</Text>
                            </TouchableOpacity>
                        </View>
                    );
                })}
            </View>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#FAFAFA' }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Add New Party'}
                rightActions={
                    <HeaderActionPill
                        label="All Parties"
                        icon="users"
                        navigateTo="AllParty"
                    />
                }
            />

            <View style={{ flex: 1 }}>
                {/* Search Header */}
                <View style={{
                    paddingHorizontal: 20,
                    paddingTop: 18,
                    paddingBottom: 8,
                    backgroundColor: '#FAFAFA',
                    zIndex: 10,
                }}>
                    {/* Clean Borderless Info Text */}
                    <View style={{
                        flexDirection: 'row',
                        alignItems: 'flex-start',
                        gap: 8,
                        marginBottom: 12,
                        paddingHorizontal: 2,
                    }}>
                        <Feather name="info" size={15} color={COLORS.label} style={{ marginTop: 2 }} />
                        <View style={{ flex: 1 }}>
                            <Text style={{ ...FONTS.fontSm, color: COLORS.title, fontWeight: '600', marginBottom: 2 }}>
                                Search Entity by PAN
                            </Text>
                            <Text style={{ ...FONTS.fontXs, color: COLORS.text, lineHeight: 17 }}>
                                Enter the complete 10-character PAN number of the entity or firm you want to add.
                            </Text>
                        </View>
                    </View>

                    <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 10,
                    }}>
                        <SearchBar
                            containerStyle={{ flex: 1 }}
                            placeholder="Enter complete PAN Number (e.g. ABCDE1234F)..."
                            value={searchText}
                            onChangeText={setSearchText}
                            onSubmitEditing={triggerSearch}
                            autoCapitalize="characters"
                            autoCorrect={false}
                        />
                        {/* <TouchableOpacity
                            activeOpacity={0.82}
                            onPress={triggerSearch}
                            accessibilityLabel="Search by PAN"
                            style={{
                                height: 46,
                                width: 46,
                                backgroundColor: COLORS.primary,
                                borderRadius: 23,
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}
                        >
                            <Feather name="search" size={18} color={COLORS.white} />
                        </TouchableOpacity> */}
                    </View>
                </View>

                {/* Scrollable Results */}
                <ScrollView
                    contentContainerStyle={{ padding: 20 }}
                    keyboardShouldPersistTaps="handled"
                    keyboardDismissMode="on-drag"
                >
                    {renderSearchResults()}
                </ScrollView>
            </View>


            {/* Center Popup Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.6)', // Slightly darker for better focus
                    justifyContent: 'center',
                    padding: 20
                }}>
                    <View style={{
                        backgroundColor: COLORS.white,
                        borderRadius: 20,
                        padding: 25,
                        width: '100%',
                        maxWidth: 400,
                        alignSelf: 'center',
                        ...GlobalStyleSheet.shadow,
                        elevation: 10 // Higher elevation for popup feel
                    }}>
                        {/* Modal Header */}
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <Text style={{ ...FONTS.h5, color: COLORS.title }}>Verify Party Details</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)} style={{ padding: 5 }}>
                                <Feather name="x" size={24} color={COLORS.textLight} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 400 }}>
                            <View style={{ marginBottom: 10 }}>
                                <View style={{
                                    backgroundColor: '#E3F2FD', // Light Blue
                                    borderRadius: 10,
                                    padding: 15,
                                    marginBottom: 20,
                                    flexDirection: 'row',
                                    alignItems: 'center'
                                }}>
                                    <Feather name="info" size={20} color={COLORS.primary} style={{ marginRight: 10 }} />
                                    <Text style={{ ...FONTS.font, color: COLORS.primary, flex: 1, lineHeight: 20 }}>
                                        Verify the details below before proceeding.
                                    </Text>
                                </View>

                                <View style={GlobalStyleSheet.inputGroup}>
                                    <LabelWithIcon icon={<Feather name="user" size={18} color={COLORS.primary} />} label="Party Name" />
                                    <CustomInput
                                        value={form.partyName}
                                        placeholder="Party Name"
                                        editable={false}
                                        icon={<Feather name="lock" size={18} color={COLORS.label} />}
                                    />
                                </View>
                                <View style={GlobalStyleSheet.inputGroup}>
                                    <LabelWithIcon icon={<Feather name="credit-card" size={18} color={COLORS.info} />} label="PAN Number" />
                                    <CustomInput
                                        value={form.panNumber}
                                        placeholder="PAN Number"
                                        editable={false}
                                        icon={<Feather name="lock" size={18} color={COLORS.label} />}
                                    />
                                </View>
                                <View style={GlobalStyleSheet.inputGroup}>
                                    <LabelWithIcon icon={<Feather name="file-text" size={18} color={COLORS.success} />} label="GST Number" />
                                    <CustomInput
                                        value={form.gstNumber}
                                        placeholder="GST Number"
                                        editable={false}
                                        icon={<Feather name="lock" size={18} color={COLORS.label} />}
                                    />
                                </View>
                                <View style={GlobalStyleSheet.inputGroup}>
                                    <LabelWithIcon icon={<Feather name="smartphone" size={18} color={COLORS.secondary} />} label="Mobile Number" />
                                    <CustomInput
                                        value={form.mobileNumber || '-'}
                                        placeholder="Mobile Number"
                                        editable={false}
                                        icon={<Feather name="lock" size={18} color={COLORS.label} />}
                                    />
                                </View>
                                <View style={GlobalStyleSheet.inputGroup}>
                                    <LabelWithIcon icon={<Feather name="map-pin" size={18} color={COLORS.primary} />} label="Address" />
                                    <CustomInput
                                        value={form.address || '-'}
                                        placeholder="Address"
                                        editable={false}
                                        icon={<Feather name="lock" size={18} color={COLORS.label} />}
                                    />
                                </View>
                            </View>
                        </ScrollView>

                        {/* Modal Actions */}
                        <View style={{ flexDirection: 'row', gap: 15, paddingTop: 20 }}>
                            <TouchableOpacity
                                onPress={() => setModalVisible(false)}
                                style={{
                                    flex: 1,
                                    height: 48,
                                    borderRadius: 10,
                                    backgroundColor: COLORS.white,
                                    borderWidth: 1,
                                    borderColor: COLORS.danger,
                                    justifyContent: 'center',
                                    alignItems: 'center'
                                }}
                            >
                                <Text style={{ ...FONTS.h6, color: COLORS.danger }}>Cancel</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={handleSaveParty}
                                disabled={isAdding || isUpdating}
                                style={{
                                    flex: 1,
                                    height: 48,
                                    borderRadius: 10,
                                    backgroundColor: COLORS.primary,
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    shadowColor: COLORS.primary,
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.2,
                                    shadowRadius: 5,
                                    elevation: 5
                                }}
                            >
                                {isAdding || isUpdating ? (
                                    <IOSIndicator size={20} color={COLORS.white} />
                                ) : (
                                    <Text style={{ ...FONTS.h6, color: COLORS.white }}>
                                        {route.params?.selectedParty ? "Update" : "Confirm"}
                                    </Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

export default AddParty;
