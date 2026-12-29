import React, { useState, useEffect } from 'react';
import { ScrollView, Text, View, TouchableOpacity, TextInput, Alert, Dimensions, Modal, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import {
    searchTransporterRequest,
    addTransporterRequest,
    resetAddState,
    clearSearchResults
} from '../../store/slices/transporter/transporterSlice';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import HeaderActionPill from '../../components/HeaderActionPill';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import FeatherIcon from "react-native-vector-icons/Feather";
import LinearGradient from 'react-native-linear-gradient';
import CustomInput from '../../components/Input/CustomInput';
import CustomAlert from '../../components/Modal/CustomAlert';

const { width } = Dimensions.get('window');

const LabelWithIcon = ({ icon, label }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <View style={{ marginRight: 8 }}>{icon}</View>
        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{label}</Text>
    </View>
);

const AddTransporter = (props) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearched, setIsSearched] = useState(false);

    // Modal state
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedTransporter, setSelectedTransporter] = useState(null);

    const dispatch = useDispatch();
    const { searchResults, isSearching, isAdding, addSuccess, addError, searchError } = useSelector(state => state.transporter);
    
    // CustomAlert State
    const [alertVisible, setAlertVisible] = useState(false);
    const [alertConfig, setAlertConfig] = useState({ title: '', message: '', type: 'info', onConfirm: null });

    const hideAlert = () => {
        setAlertVisible(false);
        if (alertConfig.onConfirm) {
            alertConfig.onConfirm();
        }
    };

    // Cleanup and handle success
    useEffect(() => {
        return () => {
            dispatch(clearSearchResults());
            dispatch(resetAddState());
        };
    }, [dispatch]);

    useEffect(() => {
        if (addSuccess) {
            setModalVisible(false);
            setAlertConfig({
                title: 'Success',
                message: 'Transporter added successfully!',
                type: 'success',
                onConfirm: () => {
                    dispatch(resetAddState());
                    props.navigation.goBack();
                }
            });
            setAlertVisible(true);
        }
    }, [addSuccess, dispatch, props.navigation]);

    useEffect(() => {
        if (addError) {
            setModalVisible(false);
            setAlertConfig({
                title: 'Error',
                message: addError,
                type: 'error',
                onConfirm: () => dispatch(resetAddState())
            });
            setAlertVisible(true);
        }
    }, [addError, dispatch]);

    useEffect(() => {
        if (searchError) {
            setAlertConfig({
                title: 'Error',
                message: searchError,
                type: 'error',
                onConfirm: () => dispatch(clearSearchResults())
            });
            setAlertVisible(true);
        }
    }, [searchError, dispatch]);

    const handleSearch = () => {
        if (!searchQuery.trim()) {
            setAlertConfig({
                title: 'Error',
                message: 'Please enter a search query',
                type: 'error'
            });
            setAlertVisible(true);
            return;
        }
        setIsSearched(true);
        dispatch(searchTransporterRequest(searchQuery));
    };

    const handleSelectTransporter = (item) => {
        setSelectedTransporter(item);
        setModalVisible(true);
    };

    const handleSaveTransporter = () => {
        if (selectedTransporter) {
            const formattedPayload = {
                id: selectedTransporter.id,
                company_code: selectedTransporter.company_code || selectedTransporter.companyCode,
                company_name: selectedTransporter.company_name || selectedTransporter.companyName || selectedTransporter.name,
                email: selectedTransporter.email,
                phone: selectedTransporter.phone,
                address: selectedTransporter.address || null,
                panNumber: selectedTransporter.panNumber || selectedTransporter.pan_number || selectedTransporter.pan,
                gstNumber: selectedTransporter.gstNumber || selectedTransporter.gst_number || selectedTransporter.gstin || null,
                companyType: selectedTransporter.companyType || selectedTransporter.company_type || selectedTransporter.companytype || "TRANSPORTER",
            };
            dispatch(addTransporterRequest(formattedPayload));
        }
    };

    const renderSearchResults = () => {
        if (!isSearched) return null;

        if (isSearching) {
            return (
                <View style={{ marginTop: 40, alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>Searching transporters...</Text>
                </View>
            );
        }

        if (searchResults.length === 0) {
            return (
                <View style={{ marginTop: 40, alignItems: 'center' }}>
                    <FeatherIcon name="inbox" size={50} color={COLORS.textLight} style={{ opacity: 0.5, marginBottom: 15 }} />
                    <Text style={{ ...FONTS.font, color: COLORS.text }}>No transporters found matching your query.</Text>
                </View>
            );
        }

        return (
            <View style={{ marginTop: 15, paddingBottom: 20 }}>
                {searchResults.map((item, index) => {
                    return (
                        <View key={item.id} style={{
                            backgroundColor: COLORS.white,
                            borderRadius: 16,
                            marginBottom: 20,
                            padding: 16,
                            borderWidth: 1,
                            borderColor: COLORS.borderColor,
                            borderLeftWidth: 5,
                            borderLeftColor: COLORS.primary,
                            ...GlobalStyleSheet.shadow,
                            elevation: 3,
                        }}>
                            {/* Header: Avatar & Name */}
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
                                <LinearGradient
                                    colors={[COLORS.primary, COLORS.secondary]}
                                    style={{
                                        width: 48,
                                        height: 48,
                                        borderRadius: 24,
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        marginRight: 12
                                    }}
                                >
                                    <FeatherIcon name="truck" size={20} color={COLORS.white} />
                                </LinearGradient>
                                <View style={{ flex: 1, marginRight: 8 }}>
                                    <Text numberOfLines={1} style={{ ...FONTS.fontBold, color: COLORS.title, fontSize: 16, marginBottom: 4 }}>
                                        {item.company_name || item.name || 'N/A'}
                                    </Text>
                                    <View style={{ backgroundColor: COLORS.primaryLight, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, alignSelf: 'flex-start' }}>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.primary, fontWeight: '700', fontSize: 10 }}>
                                            <FeatherIcon name="hash" size={10} /> {item.company_code || item.id || 'N/A'}
                                        </Text>
                                    </View>
                                </View>
                                {(() => {
                                    const cType = item.companyType || item.company_type || item.companytype;
                                    if (!cType) return null;
                                    return (
                                        <View style={{ backgroundColor: '#F0EAF3', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                                            <Text style={{ ...FONTS.fontXs, color: COLORS.secondary, fontWeight: '700', fontSize: 11 }}>{cType}</Text>
                                        </View>
                                    );
                                })()}
                            </View>

                            {/* Details Grid */}
                            <View style={{ 
                                flexDirection: 'row', 
                                justifyContent: 'space-between', 
                                marginBottom: 16,
                                borderTopWidth: 1,
                                borderTopColor: '#F0F2F5',
                                paddingTop: 12
                            }}>
                                {/* Grid Item: PAN */}
                                <View style={{ width: '48%', flexDirection: 'row', alignItems: 'center' }}>
                                    <View style={{ 
                                        height: 32, 
                                        width: 32, 
                                        borderRadius: 16, 
                                        backgroundColor: '#F8F9FB', 
                                        justifyContent: 'center', 
                                        alignItems: 'center',
                                        marginRight: 8
                                    }}>
                                        <FeatherIcon name="credit-card" size={14} color={COLORS.secondary} />
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.label, fontSize: 10, fontWeight: '600' }}>PAN</Text>
                                        <Text numberOfLines={1} style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 12 }}>
                                            {item.panNumber || item.pan_number || '-'}
                                        </Text>
                                    </View>
                                </View>

                                {/* Grid Item: Phone */}
                                <View style={{ width: '48%', flexDirection: 'row', alignItems: 'center' }}>
                                    <View style={{ 
                                        height: 32, 
                                        width: 32, 
                                        borderRadius: 16, 
                                        backgroundColor: '#F8F9FB', 
                                        justifyContent: 'center', 
                                        alignItems: 'center',
                                        marginRight: 8
                                    }}>
                                        <FeatherIcon name="smartphone" size={14} color={COLORS.secondary} />
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={{ ...FONTS.fontXs, color: COLORS.label, fontSize: 10, fontWeight: '600' }}>Phone</Text>
                                        <Text numberOfLines={1} style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 12 }}>
                                            {item.phone || '-'}
                                        </Text>
                                    </View>
                                </View>
                            </View>

                            {/* Full Width Select Button */}
                            <TouchableOpacity
                                onPress={() => handleSelectTransporter(item)}
                                style={{
                                    backgroundColor: COLORS.primary,
                                    height: 48,
                                    borderRadius: 12,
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
                                <FeatherIcon name="check-circle" size={18} color={COLORS.white} style={{ marginRight: 8 }} />
                                <Text style={{ ...FONTS.fontBold, color: COLORS.white, fontSize: 15 }}>Select Transporter</Text>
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
                title={'Add Transporter'}
                rightActions={
                    <HeaderActionPill
                        label="All Transporters"
                        icon="truck"
                        navigateTo="AllTransporter"
                    />
                }
            />
            <View style={{ flex: 1 }}>
                {/* Search Header */}
                <View style={{
                    paddingHorizontal: 20,
                    paddingTop: 20,
                    backgroundColor: '#FAFAFA',
                    zIndex: 10
                }}>
                    <View style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 10
                    }}>
                        <View style={{
                            flex: 1,
                            flexDirection: 'row',
                            alignItems: 'center',
                            backgroundColor: COLORS.white,
                            borderRadius: 12, // assuming SIZES.radius is 12 or similar
                            borderWidth: 1,
                            borderColor: COLORS.borderColor,
                            paddingHorizontal: 15,
                            height: 50,
                            ...GlobalStyleSheet.shadow
                        }}>
                            <FeatherIcon name="search" size={20} color={'rgba(0,0,0,0.4)'} />
                            <TextInput
                                style={{ ...FONTS.font, color: COLORS.title, flex: 1, marginLeft: 10, height: '100%' }}
                                placeholder="Search by Company Code, Name..."
                                placeholderTextColor={'rgba(0,0,0,0.4)'}
                                value={searchQuery}
                                onChangeText={setSearchQuery}
                                onSubmitEditing={handleSearch}
                            />
                            {searchQuery.length > 0 && (
                                <TouchableOpacity onPress={() => setSearchQuery('')}>
                                    <FeatherIcon name="x" size={18} color={'rgba(0,0,0,0.4)'} />
                                </TouchableOpacity>
                            )}
                        </View>
                        <TouchableOpacity
                            onPress={handleSearch}
                            style={{
                                height: 50,
                                width: 50,
                                backgroundColor: COLORS.primary,
                                borderRadius: 12,
                                justifyContent: 'center',
                                alignItems: 'center',
                                ...GlobalStyleSheet.shadow
                            }}
                        >
                            <FeatherIcon name="search" size={24} color={COLORS.white} />
                        </TouchableOpacity>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12 }}>
                        <FeatherIcon name="info" size={14} color={COLORS.text} style={{ opacity: 0.5, marginRight: 6 }} />
                        <Text style={{ ...FONTS.fontXs, color: COLORS.text, opacity: 0.6 }}>
                            Queries the external transporter registry database
                        </Text>
                    </View>
                </View>

                <ScrollView contentContainerStyle={{ padding: 20 }}>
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
                            <Text style={{ ...FONTS.h5, color: COLORS.title }}>Verify Transporter Details</Text>
                            <TouchableOpacity onPress={() => setModalVisible(false)} style={{ padding: 5 }}>
                                <FeatherIcon name="x" size={24} color={COLORS.textLight || 'rgba(0,0,0,0.5)'} />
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
                                    <FeatherIcon name="info" size={20} color={COLORS.primary} style={{ marginRight: 10 }} />
                                    <Text style={{ ...FONTS.font, color: COLORS.primary, flex: 1, lineHeight: 20 }}>
                                        Verify the details below before proceeding.
                                    </Text>
                                </View>

                                {selectedTransporter && (
                                    <>
                                        <View style={GlobalStyleSheet.inputGroup}>
                                            <LabelWithIcon icon={<FeatherIcon name="truck" size={18} color={COLORS.primary} />} label="Transporter Name" />
                                            <CustomInput
                                                value={selectedTransporter.company_name || selectedTransporter.name || ''}
                                                placeholder="Transporter Name"
                                                editable={false}
                                                icon={<FeatherIcon name="lock" size={18} color={'rgba(0,0,0,0.5)'} />}
                                            />
                                        </View>
                                        <View style={GlobalStyleSheet.inputGroup}>
                                            <LabelWithIcon icon={<FeatherIcon name="tag" size={18} color={COLORS.secondary} />} label="Company Type" />
                                            <CustomInput
                                                value={selectedTransporter.companyType || selectedTransporter.company_type || selectedTransporter.companytype || 'N/A'}
                                                placeholder="Company Type"
                                                editable={false}
                                                icon={<FeatherIcon name="lock" size={18} color={'rgba(0,0,0,0.5)'} />}
                                            />
                                        </View>
                                        <View style={GlobalStyleSheet.inputGroup}>
                                            <LabelWithIcon icon={<FeatherIcon name="hash" size={18} color={COLORS.info} />} label="Company Code" />
                                            <CustomInput
                                                value={selectedTransporter.company_code || selectedTransporter.id || ''}
                                                placeholder="Company Code"
                                                editable={false}
                                                icon={<FeatherIcon name="lock" size={18} color={'rgba(0,0,0,0.5)'} />}
                                            />
                                        </View>
                                        <View style={GlobalStyleSheet.inputGroup}>
                                            <LabelWithIcon icon={<FeatherIcon name="credit-card" size={18} color={COLORS.warning} />} label="PAN Number" />
                                            <CustomInput
                                                value={selectedTransporter.panNumber || selectedTransporter.pan_number || ''}
                                                placeholder="PAN Number"
                                                editable={false}
                                                icon={<FeatherIcon name="lock" size={18} color={'rgba(0,0,0,0.5)'} />}
                                            />
                                        </View>
                                        <View style={GlobalStyleSheet.inputGroup}>
                                            <LabelWithIcon icon={<FeatherIcon name="mail" size={18} color={COLORS.primary} />} label="Email Address" />
                                            <CustomInput
                                                value={selectedTransporter.email || 'N/A'}
                                                placeholder="Email Address"
                                                editable={false}
                                                icon={<FeatherIcon name="lock" size={18} color={'rgba(0,0,0,0.5)'} />}
                                            />
                                        </View>
                                        <View style={GlobalStyleSheet.inputGroup}>
                                            <LabelWithIcon icon={<FeatherIcon name="smartphone" size={18} color={COLORS.success} />} label="Phone Number" />
                                            <CustomInput
                                                value={selectedTransporter.phone || 'N/A'}
                                                placeholder="Phone Number"
                                                editable={false}
                                                icon={<FeatherIcon name="lock" size={18} color={'rgba(0,0,0,0.5)'} />}
                                            />
                                        </View>
                                        <View style={GlobalStyleSheet.inputGroup}>
                                            <LabelWithIcon icon={<FeatherIcon name="file-text" size={18} color={COLORS.info} />} label="GST Number" />
                                            <CustomInput
                                                value={selectedTransporter.gstNumber || 'N/A'}
                                                placeholder="GST Number"
                                                editable={false}
                                                icon={<FeatherIcon name="lock" size={18} color={'rgba(0,0,0,0.5)'} />}
                                            />
                                        </View>
                                    </>
                                )}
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
                                onPress={handleSaveTransporter}
                                disabled={isAdding}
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
                                {isAdding ? (
                                    <ActivityIndicator size="small" color={COLORS.white} />
                                ) : (
                                    <Text style={{ ...FONTS.h6, color: COLORS.white }}>Confirm</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
            
            <CustomAlert
                visible={alertVisible}
                title={alertConfig.title}
                message={alertConfig.message}
                type={alertConfig.type}
                onClose={hideAlert}
            />
        </SafeAreaView>
    );
};

export default AddTransporter;
