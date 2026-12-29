
import React, { useState, useEffect } from 'react';
import { ScrollView, Text, View, TouchableOpacity, Modal, FlatList, TouchableWithoutFeedback } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import HeaderActionPill from '../../components/HeaderActionPill';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import CustomButton from '../../components/CustomButton';
import FeatherIcon from "react-native-vector-icons/Feather";
import { getGenericCommodityListRequest } from '../../store/slices/commodity/genericCommodity/genericCommoditySlice';
import { addCommodityRequest, resetAddCommodity } from '../../store/slices/commodity/addCommodity/addCommoditySlice';
import { showAlert } from '../../store/slices/alert/alertSlice';

const LabelWithIcon = ({ icon, label }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <View style={{ marginRight: 8 }}>{icon}</View>
        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{label}</Text>
    </View>
);

const AddCommodity = (props) => {

    const dispatch = useDispatch();

    // Redux state
    const { commodities, isLoading: fetchingCommodities } = useSelector(state => state.genericCommodity);
    const { isLoading, error, success } = useSelector(state => state.addCommodity);

    const [commodityName, setCommodityName] = useState('');
    const [subcategory, setSubcategory] = useState('');
    const [variety, setVariety] = useState('');

    const [modalVisible, setModalVisible] = useState(false);

    useEffect(() => {
        // Fetch generic commodity list on mount
        dispatch(getGenericCommodityListRequest());
    }, [dispatch]);

    useEffect(() => {
        if (success) {
            dispatch(showAlert({
                title: 'Success',
                message: 'Commodity added successfully!🎉',
                type: 'success',
                onConfirm: () => {
                    dispatch(resetAddCommodity());
                    // Clear form
                    setCommodityName('');
                    setSubcategory('');
                    setVariety('');
                    // Navigate to all commodities
                    props.navigation.reset({
                        index: 1,
                        routes: [
                            { name: 'DrawerNavigation' },
                            { name: 'AllCommodity' }
                        ]
                    });
                }
            }));
        }
    }, [success, dispatch, props.navigation]);

    useEffect(() => {
        if (error) {
            dispatch(showAlert({
                title: 'Error',
                message: error,
                type: 'error',
                onConfirm: () => {
                    dispatch(resetAddCommodity());
                }
            }));
        }
    }, [error, dispatch]);

    const handleSelectCommodity = (item) => {
        setCommodityName(item.commodity_name || item.name || item.title);
        setModalVisible(false);
    }

    const openModal = () => {
        setModalVisible(true);
    }

    const handleSaveCommodity = () => {
        // Validate fields
        if (!commodityName.trim()) {
            dispatch(showAlert({
                title: 'Validation Error',
                message: 'Please select a commodity',
                type: 'error'
            }));
            return;
        }
        if (!subcategory.trim()) {
            dispatch(showAlert({
                title: 'Validation Error',
                message: 'Please enter subcategory',
                type: 'error'
            }));
            return;
        }
        if (!variety.trim()) {
            dispatch(showAlert({
                title: 'Validation Error',
                message: 'Please enter variety',
                type: 'error'
            }));
            return;
        }

        // Dispatch add commodity request with correct field names
        dispatch(addCommodityRequest({
            category_name: commodityName.trim(),
            subcategory_name: subcategory.trim(),
            variety_name: variety.trim(),
        }));
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Add Commodity'}
                rightActions={
                    <HeaderActionPill
                        label="All Commodities"
                        icon="box"
                        navigateTo="AllCommodity"
                    />
                }
            />
            <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
                <View style={GlobalStyleSheet.container}>

                    <View style={[GlobalStyleSheet.card, GlobalStyleSheet.shadow]}>

                        {/* Commodity */}
                        <View style={GlobalStyleSheet.inputGroup}>
                            <LabelWithIcon icon={<FeatherIcon name="box" size={18} color={COLORS.primary} />} label="Commodity" />
                            <TouchableOpacity onPress={openModal}>
                                <View pointerEvents="none">
                                    <CustomInput
                                        placeholder="Select Commodity"
                                        value={commodityName}
                                        icon={<FeatherIcon name="chevron-down" size={20} color={COLORS.text} />}
                                    />
                                </View>
                            </TouchableOpacity>
                        </View>

                        {/* Subcategory */}
                        <View style={GlobalStyleSheet.inputGroup}>
                            <LabelWithIcon icon={<FeatherIcon name="grid" size={18} color={COLORS.info} />} label="Subcategory" />
                            <CustomInput
                                placeholder="Enter Subcategory"
                                value={subcategory}
                                onChangeText={setSubcategory}
                            />
                        </View>

                        {/* Variety */}
                        <View style={GlobalStyleSheet.inputGroup}>
                            <LabelWithIcon icon={<FeatherIcon name="tag" size={18} color={COLORS.success} />} label=" Jins / Variety" />
                            <CustomInput
                                placeholder="Enter Variety"
                                value={variety}
                                onChangeText={setVariety}
                            />
                        </View>

                        <View style={{ marginTop: 10 }}>
                            <CustomButton
                                title="Save Commodity"
                                onPress={handleSaveCommodity}
                                isLoading={isLoading}
                            />
                        </View>

                    </View>
                </View>
            </ScrollView>

            {/* Modal for Commodity Selection */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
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
                            maxHeight: SIZES.height * 0.7,
                        }}>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 }}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>Select Commodity</Text>
                                <TouchableOpacity onPress={() => setModalVisible(false)}>
                                    <FeatherIcon name="x" size={24} color={COLORS.title} />
                                </TouchableOpacity>
                            </View>
                            {fetchingCommodities ? (
                                <View style={{ padding: 20, alignItems: 'center' }}>
                                    <Text style={{ ...FONTS.font, color: COLORS.text }}>Loading commodities...</Text>
                                </View>
                            ) : commodities.length === 0 ? (
                                <View style={{ padding: 20, alignItems: 'center' }}>
                                    <Text style={{ ...FONTS.font, color: COLORS.text }}>No commodities available</Text>
                                </View>
                            ) : (
                                <FlatList
                                    data={commodities}
                                    keyExtractor={(item, index) => index.toString()}
                                    renderItem={({ item }) => (
                                        <TouchableOpacity
                                            style={{
                                                paddingVertical: 15,
                                                borderBottomWidth: 1,
                                                borderBottomColor: COLORS.borderColor
                                            }}
                                            onPress={() => handleSelectCommodity(item)}
                                        >
                                            <Text style={{ ...FONTS.font, color: COLORS.text }}>
                                                {item.commodity_name || item.name || item.title}
                                            </Text>
                                        </TouchableOpacity>
                                    )}
                                />
                            )}
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

        </SafeAreaView>
    );
};

export default AddCommodity;
