import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Modal, TouchableWithoutFeedback, Animated, Dimensions, Easing, Alert, ActivityIndicator, RefreshControl, TextInput, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';
import { useDispatch, useSelector } from 'react-redux';
import { getAllEntitiesRequest, deleteEntityRequest, updateEntityRequest, clearAllEntityError, clearAllEntityMessage, resetAllEntity } from '../../store/slices/entity/allEntity';
import IOSIndicator from '../../components/iOSIndicator';
import CustomAlert from '../../components/Modal/CustomAlert';
import FloatingButton from '../../components/Button/FloatingButton';
import EmptyState from '../../components/EmptyState';
import AnimatedSearchFilterBar from '../../components/Filter/AnimatedSearchFilterBar';
import FilterBottomSheet from '../../components/Filter/FilterBottomSheet';
import useDebouncedValue from '../../hooks/useDebouncedValue';
import { filterEntities } from '../../utils/entityFilter';

const entitySearchTerms = ['Entity Name', 'GST Number', 'Entity Type'];

const { width } = Dimensions.get('window');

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

const registerAsOptions = [
    { value: "Trader", label: "Trader" },
    { value: "Broker", label: "Broker" },
];

const registerFilterTabs = [
    { value: 'all', label: 'All' },
    { value: 'Trader', label: 'Trader' },
    { value: 'Broker', label: 'Broker' },
    { value: 'Both', label: 'Both' },
];

const entityTypeFilterOptions = [
    { value: 'all', label: 'All Types' },
    { value: 'partnership', label: 'Partnership' },
    { value: 'public_limited', label: 'Public Limited' },
];

const getEntityTypeLabel = (value) => {
    const option = entityTypes.find(opt => opt.value === value);
    return option ? option.label : value;
};

const AllEntity = (props) => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const { entities, isLoading, error, message } = useSelector((state) => state.allEntity);

    const [modalVisible, setModalVisible] = useState(false);
    const [selectedEntity, setSelectedEntity] = useState(null);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedRegisterFilter, setSelectedRegisterFilter] = useState('all');
    const [selectedEntityTypeFilter, setSelectedEntityTypeFilter] = useState('all');
    const [searchText, setSearchText] = useState('');
    const [filterSheetVisible, setFilterSheetVisible] = useState(false);

    const debouncedSearchText = useDebouncedValue(searchText, 300);
    const listFadeAnim = useRef(new Animated.Value(1)).current;

    // Edit Mode State
    const [isEditing, setIsEditing] = useState(false);
    const [editedEntityName, setEditedEntityName] = useState('');
    const [editedGstNumber, setEditedGstNumber] = useState('');
    const [editedPanNumber, setEditedPanNumber] = useState('');
    const [editedRegisterType, setEditedRegisterType] = useState('');
    const [editedEntityType, setEditedEntityType] = useState('');
    const [editedEmail, setEditedEmail] = useState('');
    const [editedAddress, setEditedAddress] = useState('');

    // Modal Dropdown State
    const [registerAsModalVisible, setRegisterAsModalVisible] = useState(false);
    const [entityTypeModalVisible, setEntityTypeModalVisible] = useState(false);

    // Loading & Popups State
    const [isSaving, setIsSaving] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [alertConfig, setAlertConfig] = useState({
        visible: false,
        title: '',
        message: '',
        type: 'info',
        onConfirm: () => { },
        onCancel: () => { },
        confirmText: '',
    });

    const slideAnim = useRef(new Animated.Value(width)).current;
    const prevLoading = useRef(isLoading);

    // Fetch entities on mount
    useEffect(() => {
        dispatch(getAllEntitiesRequest());
    }, [dispatch]);

    // Log entities data to inspect createdAt and updatedAt
    useEffect(() => {
        if (entities) {
            // console.log('ALL ENTITIES DATA:', JSON.stringify(entities, null, 2));
        }
    }, [entities]);

    // Handle API Response success / error tracking
    useEffect(() => {
        if (prevLoading.current && !isLoading) {
            if (isSaving) {
                setIsSaving(false);
                if (error) {
                    setAlertConfig({
                        visible: true,
                        title: 'Update Failed',
                        message: error,
                        type: 'error',
                        onConfirm: () => {
                            setAlertConfig(prev => ({ ...prev, visible: false }));
                            dispatch(clearAllEntityError());
                        }
                    });
                } else {
                    setAlertConfig({
                        visible: true,
                        title: 'Success',
                        message: 'Entity updated successfully',
                        type: 'success',
                        onConfirm: () => {
                            setAlertConfig(prev => ({ ...prev, visible: false }));
                            setIsEditing(false);
                            closeModal();
                            dispatch(getAllEntitiesRequest());
                        }
                    });
                    dispatch(clearAllEntityMessage());
                }
            } else if (isDeleting) {
                setIsDeleting(false);
                if (error) {
                    setAlertConfig({
                        visible: true,
                        title: 'Delete Failed',
                        message: error,
                        type: 'error',
                        onConfirm: () => {
                            setAlertConfig(prev => ({ ...prev, visible: false }));
                            dispatch(clearAllEntityError());
                        }
                    });
                } else {
                    setAlertConfig({
                        visible: true,
                        title: 'Deleted',
                        message: 'Entity deleted successfully',
                        type: 'success',
                        onConfirm: () => {
                            setAlertConfig(prev => ({ ...prev, visible: false }));
                            closeModal();
                            dispatch(getAllEntitiesRequest());
                        }
                    });
                    dispatch(clearAllEntityMessage());
                }
            }
        }
        prevLoading.current = isLoading;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isLoading, error, isSaving, isDeleting, dispatch]);

    // Handle general error
    useEffect(() => {
        if (error && !isSaving && !isDeleting) {
            setAlertConfig({
                visible: true,
                title: 'Error',
                message: error,
                type: 'error',
                onConfirm: () => {
                    setAlertConfig(prev => ({ ...prev, visible: false }));
                    dispatch(clearAllEntityError());
                }
            });
        }
    }, [error, isSaving, isDeleting, dispatch]);

    // Handle general success message
    useEffect(() => {
        if (message && !isSaving && !isDeleting) {
            setAlertConfig({
                visible: true,
                title: 'Notification',
                message: message,
                type: 'success',
                onConfirm: () => {
                    setAlertConfig(prev => ({ ...prev, visible: false }));
                    dispatch(clearAllEntityMessage());
                }
            });
        }
    }, [message, isSaving, isDeleting, dispatch]);

    // Refresh handler
    const onRefresh = () => {
        setRefreshing(true);
        dispatch(getAllEntitiesRequest());
        setTimeout(() => setRefreshing(false), 1000);
    };

    const filteredEntities = useMemo(() => {
        return filterEntities(entities, {
            query: debouncedSearchText,
            registerType: selectedRegisterFilter,
            entityType: selectedEntityTypeFilter,
            getEntityTypeLabel,
        });
    }, [entities, debouncedSearchText, selectedRegisterFilter, selectedEntityTypeFilter]);

    // Smooth result / empty-state transition on search or filter updates
    useEffect(() => {
        listFadeAnim.setValue(0.65);
        Animated.timing(listFadeAnim, {
            toValue: 1,
            duration: 220,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
        }).start();
    }, [debouncedSearchText, selectedRegisterFilter, selectedEntityTypeFilter, listFadeAnim]);

    const handleResetFilters = useCallback(() => {
        setSelectedRegisterFilter('all');
        setSelectedEntityTypeFilter('all');
    }, []);

    const handleClearAllSearchAndFilters = useCallback(() => {
        setSearchText('');
        setSelectedRegisterFilter('all');
        setSelectedEntityTypeFilter('all');
    }, []);

    const activeFilterCount =
        (selectedRegisterFilter !== 'all' ? 1 : 0) +
        (selectedEntityTypeFilter !== 'all' ? 1 : 0);
    const isFilterActive = activeFilterCount > 0;
    const hasSearchOrFilter = isFilterActive || Boolean(debouncedSearchText.trim());

    const filterSections = useMemo(() => ([
        {
            key: 'registerType',
            title: 'Register Type',
            variant: 'chips',
            options: registerFilterTabs,
            selectedValue: selectedRegisterFilter,
            onSelect: setSelectedRegisterFilter,
        },
        {
            key: 'entityType',
            title: 'Entity Type',
            variant: 'list',
            options: entityTypeFilterOptions,
            selectedValue: selectedEntityTypeFilter,
            onSelect: setSelectedEntityTypeFilter,
        },
    ]), [selectedRegisterFilter, selectedEntityTypeFilter]);

    // Delete handler
    const handleDelete = (entityId) => {
        if (!entityId) {
            setAlertConfig({
                visible: true,
                title: 'Error',
                message: 'Invalid entity ID',
                type: 'error',
                onConfirm: () => setAlertConfig(prev => ({ ...prev, visible: false }))
            });
            return;
        }

        setAlertConfig({
            visible: true,
            title: 'Delete Entity',
            message: 'Are you sure you want to delete this entity?',
            type: 'confirm',
            confirmText: 'Delete',
            onConfirm: () => {
                setAlertConfig(prev => ({ ...prev, visible: false }));
                setIsDeleting(true);
                dispatch(deleteEntityRequest(entityId));
            },
            onCancel: () => {
                setAlertConfig(prev => ({ ...prev, visible: false }));
            }
        });
    };

    // Update Handler
    const handleUpdate = () => {
        if (!editedEntityName.trim() || !editedPanNumber.trim()) {
            setAlertConfig({
                visible: true,
                title: 'Validation Error',
                message: 'Name and PAN are required',
                type: 'error',
                onConfirm: () => setAlertConfig(prev => ({ ...prev, visible: false }))
            });
            return;
        }

        const payload = {
            id: selectedEntity.id,
            entity_name: editedEntityName,
            gst_number: editedGstNumber,
            pan_number: editedPanNumber,
            register_type: editedRegisterType,
            entity_type: editedEntityType,
            email_id: editedEmail,
            address: editedAddress,
        };

        setIsSaving(true);
        dispatch(updateEntityRequest(payload));
    };

    const openModal = (entity) => {
        setSelectedEntity(entity);
        setModalVisible(true);
        setIsEditing(false); // Default to view mode

        // Initialize form fields
        setEditedEntityName(entity.entity_name || '');
        setEditedGstNumber(entity.gst_number || '');
        setEditedPanNumber(entity.pan_number || '');
        setEditedRegisterType(entity.register_type || '');
        setEditedEntityType(entity.entity_type || '');
        setEditedEmail(entity.email_id || '');
        setEditedAddress(entity.address || '');

        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.out(Easing.ease),
        }).start();
    };

    const closeModal = () => {
        Animated.timing(slideAnim, {
            toValue: width,
            duration: 300,
            useNativeDriver: true,
            easing: Easing.in(Easing.ease),
        }).start(() => {
            setModalVisible(false);
            setSelectedEntity(null);
            setIsEditing(false);
        });
    };

    const renderDetailItem = ({ label, value, fullWidth = false, editable = false, onChangeText, multiline = false, isDropdown = false, onPress }) => (
        <View style={{ marginBottom: 18, width: fullWidth ? '100%' : '48%' }} key={label}>
            <Text style={{ ...FONTS.fontXs, color: COLORS.text, marginBottom: 6, opacity: 0.7 }}>{label}</Text>
            {isEditing && editable ? (
                isDropdown ? (
                    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: COLORS.primary, paddingVertical: 4 }}>
                            <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.title, fontSize: 14, flex: 1 }}>
                                {value || 'Select Option'}
                            </Text>
                            <Feather name="chevron-down" size={16} color={COLORS.primary} />
                        </View>
                    </TouchableOpacity>
                ) : (
                    <TextInput
                        style={{
                            ...FONTS.font,
                            ...FONTS.fontBold,
                            color: COLORS.title,
                            fontSize: 14,
                            borderBottomWidth: 1,
                            borderBottomColor: COLORS.primary,
                            paddingVertical: 4,
                            maxHeight: multiline ? 80 : undefined
                        }}
                        value={value}
                        onChangeText={onChangeText}
                        multiline={multiline}
                    />
                )
            ) : (
                <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.title, fontSize: 14 }}>{value}</Text>
            )}
        </View>
    );

    // Icon mapping based on register type
    const getEntityIcon = (registerType) => {
        switch (registerType?.toLowerCase()) {
            case 'trader':
                return { icon: 'briefcase', color: '#FFF7E6', iconColor: '#FFB020' };
            case 'broker':
                return { icon: 'save', color: '#E6F2F7', iconColor: '#5388D8' };
            case 'both trader and broker':
                return { icon: 'users', color: '#F3E5F5', iconColor: '#9C27B0' };
            default:
                return { icon: 'clipboard', color: '#E0F5F1', iconColor: '#00BA88' };
        }
    };

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'All Entities'}
            />
            {isLoading && entities.length === 0 ? (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color={COLORS.primary} />
                    <Text style={{ ...FONTS.font, color: COLORS.text, marginTop: 10 }}>Loading entities...</Text>
                </View>
            ) : (
                <View style={{ flex: 1 }}>
                    <View style={{ paddingHorizontal: 15, paddingTop: 15, paddingBottom: 10 }}>
                        <AnimatedSearchFilterBar
                            value={searchText}
                            onChangeText={setSearchText}
                            onClear={() => setSearchText('')}
                            placeholder="Search entity..."
                            animatedPrefix="Search for "
                            animatedTerms={entitySearchTerms}
                            isFilterOpen={filterSheetVisible}
                            hasActiveFilter={isFilterActive}
                            activeFilterCount={activeFilterCount}
                            onFilterPress={() => setFilterSheetVisible(true)}
                        />
                    </View>

                    <Animated.View style={{ flex: 1, opacity: listFadeAnim }}>
                        <FlatList
                            data={filteredEntities}
                            keyExtractor={(item, index) => String(item.id || index)}
                            contentContainerStyle={{ paddingHorizontal: 15, paddingTop: 4, paddingBottom: 100, flexGrow: 1 }}
                            keyboardShouldPersistTaps="handled"
                            keyboardDismissMode="on-drag"
                            showsVerticalScrollIndicator={false}
                            refreshControl={
                                <RefreshControl
                                    refreshing={refreshing}
                                    onRefresh={onRefresh}
                                    colors={[COLORS.primary]}
                                />
                            }
                            renderItem={({ item: data }) => {
                                const iconData = getEntityIcon(data.register_type);
                                return (
                                    <TouchableOpacity
                                        activeOpacity={0.8}
                                        onPress={() => openModal(data)}
                                        style={{
                                            ...GlobalStyleSheet.card,
                                            padding: 15,
                                            marginBottom: 10,
                                            ...GlobalStyleSheet.shadow,
                                            flexDirection: 'row',
                                            alignItems: 'center',
                                            borderRadius: 12,
                                        }}
                                    >
                                        <View
                                            style={{
                                                height: 45,
                                                width: 45,
                                                borderRadius: 10,
                                                backgroundColor: iconData.color,
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginRight: 15,
                                            }}
                                        >
                                            <Feather name={iconData.icon} size={22} color={iconData.iconColor} />
                                        </View>

                                        <View style={{ flex: 1 }}>
                                            <Text style={{ ...FONTS.h6, marginBottom: 2 }}>{data.entity_name}</Text>
                                            <Text style={{ ...FONTS.font, fontSize: 13, color: COLORS.text }}>{getEntityTypeLabel(data.entity_type)}</Text>
                                        </View>

                                        <View style={{ alignItems: 'flex-end' }}>
                                            <Text style={{ ...FONTS.font, fontSize: 13, color: COLORS.text, textAlign: 'right' }}>
                                                {data.gst_number}
                                            </Text>
                                        </View>
                                    </TouchableOpacity>
                                );
                            }}
                            ListEmptyComponent={
                                <EmptyState
                                    icon={hasSearchOrFilter ? 'search' : 'inbox'}
                                    title={hasSearchOrFilter ? 'No Matching Entities' : 'No Entities Found'}
                                    subtitle={
                                        hasSearchOrFilter
                                            ? 'Try changing your search keyword or resetting the applied filters.'
                                            : 'Add your first entity to start creating contracts.'
                                    }
                                    actionLabel={hasSearchOrFilter ? 'Reset Search & Filters' : undefined}
                                    actionIcon={hasSearchOrFilter ? 'rotate-ccw' : undefined}
                                    onActionPress={hasSearchOrFilter ? handleClearAllSearchAndFilters : undefined}
                                    containerStyle={{ flex: 1, paddingVertical: 70 }}
                                />
                            }
                        />
                    </Animated.View>
                </View>
            )}

            <FilterBottomSheet
                visible={filterSheetVisible}
                onClose={() => setFilterSheetVisible(false)}
                title="Filter Entities"
                sections={filterSections}
                onReset={handleResetFilters}
                hasActiveFilter={isFilterActive}
                resultCount={filteredEntities.length}
                resultLabel="entity"
                resultLabelPlural="entities"
            />

            <Modal
                animationType="fade"
                transparent={true}
                visible={modalVisible}
                onRequestClose={closeModal}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    paddingHorizontal: 20
                }}>
                    <TouchableWithoutFeedback onPress={closeModal}>
                        <View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} />
                    </TouchableWithoutFeedback>

                    <Animated.View style={{
                        width: '100%',
                        maxWidth: 400,
                        backgroundColor: COLORS.white,
                        borderRadius: 24,
                        padding: 25,
                        transform: [{ translateX: slideAnim }],
                        shadowColor: "#000",
                        shadowOffset: {
                            width: 0,
                            height: 10,
                        },
                        shadowOpacity: 0.25,
                        shadowRadius: 10,
                        elevation: 10,
                    }}>
                        {selectedEntity && (
                            <View>
                                {/* Modal Header */}
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                                        <View
                                            style={{
                                                height: 54,
                                                width: 54,
                                                borderRadius: 16,
                                                backgroundColor: getEntityIcon(selectedEntity.register_type).color,
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                marginRight: 15,
                                            }}
                                        >
                                            <Feather name={getEntityIcon(selectedEntity.register_type).icon} size={26} color={getEntityIcon(selectedEntity.register_type).iconColor} />
                                        </View>
                                        <View style={{ flex: 1 }}>
                                            {isEditing ? (
                                                <TextInput
                                                    style={{ ...FONTS.h5, color: COLORS.title, fontSize: 18, borderBottomWidth: 1, borderBottomColor: COLORS.primary }}
                                                    value={editedEntityName}
                                                    onChangeText={setEditedEntityName}
                                                    placeholder="Entity Name"
                                                />
                                            ) : (
                                                <Text style={{ ...FONTS.h5, color: COLORS.title, fontSize: 18 }}>{selectedEntity.entity_name}</Text>
                                            )}
                                            {isEditing ? (
                                                <TouchableOpacity onPress={() => setEntityTypeModalVisible(true)} activeOpacity={0.8}>
                                                    <View style={{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: COLORS.primary, paddingBottom: 2, marginTop: 4 }}>
                                                        <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '600', marginRight: 5 }}>
                                                            {getEntityTypeLabel(editedEntityType) || 'Select Entity Type'}
                                                        </Text>
                                                        <Feather name="chevron-down" size={14} color={COLORS.primary} />
                                                    </View>
                                                </TouchableOpacity>
                                            ) : (
                                                <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '600', marginTop: 2 }}>
                                                    {getEntityTypeLabel(selectedEntity.entity_type)}
                                                </Text>
                                            )}
                                        </View>
                                    </View>
                                    <TouchableOpacity
                                        onPress={closeModal}
                                        style={{
                                            height: 36,
                                            width: 36,
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            backgroundColor: COLORS.background,
                                            borderRadius: 18
                                        }}
                                    >
                                        <Feather name="x" size={20} color={COLORS.title} />
                                    </TouchableOpacity>
                                </View>

                                {/* Divider */}
                                <View style={{ height: 1, backgroundColor: COLORS.borderColor, marginBottom: 25 }} />

                                {/* Details Grid */}
                                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                                    {renderDetailItem({
                                        label: "GST Number",
                                        value: isEditing ? editedGstNumber : (selectedEntity.gst_number || '-'),
                                        editable: true,
                                        onChangeText: setEditedGstNumber
                                    })}
                                    {renderDetailItem({
                                        label: "PAN Number",
                                        value: isEditing ? editedPanNumber : (selectedEntity.pan_number || '-'),
                                        editable: true,
                                        onChangeText: setEditedPanNumber
                                    })}
                                    {renderDetailItem({
                                        label: "Register Type",
                                        value: isEditing ? editedRegisterType : (selectedEntity.register_type || '-'),
                                        editable: true,
                                        isDropdown: true,
                                        onPress: () => setRegisterAsModalVisible(true)
                                    })}
                                    {renderDetailItem({
                                        label: "Entity Type",
                                        value: isEditing ? getEntityTypeLabel(editedEntityType) : getEntityTypeLabel(selectedEntity.entity_type || '-'),
                                        editable: true,
                                        isDropdown: true,
                                        onPress: () => setEntityTypeModalVisible(true)
                                    })}
                                    {renderDetailItem({
                                        label: "Email",
                                        value: isEditing ? editedEmail : (selectedEntity.email_id || '-'),
                                        editable: true,
                                        onChangeText: setEditedEmail
                                    })}
                                    {renderDetailItem({
                                        label: "Created At",
                                        value: formatDate(selectedEntity.created_at || selectedEntity.createdAt)
                                    })}
                                    {renderDetailItem({
                                        label: "Updated At",
                                        value: formatDate(selectedEntity.updated_at || selectedEntity.updatedAt)
                                    })}
                                    {renderDetailItem({
                                        fullWidth: true,
                                        label: "Address",
                                        value: isEditing ? editedAddress : (selectedEntity.address || '-'),
                                        editable: true,
                                        onChangeText: setEditedAddress,
                                        multiline: true
                                    })}
                                </View>

                                {/* Actions */}
                                {isEditing ? (
                                    <View style={{ flexDirection: 'row', gap: 15, marginTop: 10 }}>
                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            style={{
                                                flex: 1,
                                                backgroundColor: COLORS.success,
                                                borderRadius: 14,
                                                paddingVertical: 14,
                                                alignItems: 'center',
                                                flexDirection: 'row',
                                                justifyContent: 'center',
                                                gap: 8,
                                                shadowColor: COLORS.success,
                                                shadowOffset: { width: 0, height: 4 },
                                                shadowOpacity: 0.3,
                                                shadowRadius: 5,
                                                elevation: 5,
                                            }}
                                            onPress={handleUpdate}
                                            disabled={isSaving}
                                        >
                                            {isSaving ? (
                                                <IOSIndicator size={20} color={COLORS.white} />
                                            ) : (
                                                <>
                                                    <Feather name="check" size={18} color={COLORS.white} />
                                                    <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white, fontSize: 15 }}>Save</Text>
                                                </>
                                            )}
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            style={{
                                                flex: 1,
                                                backgroundColor: COLORS.background,
                                                borderRadius: 14,
                                                paddingVertical: 14,
                                                alignItems: 'center',
                                                flexDirection: 'row',
                                                justifyContent: 'center',
                                                gap: 8,
                                            }}
                                            onPress={() => setIsEditing(false)}
                                        >
                                            <Feather name="x" size={18} color={COLORS.text} />
                                            <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.text, fontSize: 15 }}>Cancel</Text>
                                        </TouchableOpacity>
                                    </View>
                                ) : (
                                    <View style={{ flexDirection: 'row', gap: 15, marginTop: 10 }}>
                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            style={{
                                                flex: 1,
                                                backgroundColor: COLORS.primary,
                                                borderRadius: 14,
                                                paddingVertical: 14,
                                                alignItems: 'center',
                                                flexDirection: 'row',
                                                justifyContent: 'center',
                                                gap: 8,
                                                shadowColor: COLORS.primary,
                                                shadowOffset: { width: 0, height: 4 },
                                                shadowOpacity: 0.3,
                                                shadowRadius: 5,
                                                elevation: 5,
                                            }}
                                            onPress={() => setIsEditing(true)}
                                        >
                                            <Feather name="edit-2" size={18} color={COLORS.white} />
                                            <Text style={{ ...FONTS.font, fontWeight: '700', color: COLORS.white, fontSize: 15 }}>Edit</Text>
                                        </TouchableOpacity>

                                        <TouchableOpacity
                                            activeOpacity={0.8}
                                            style={{
                                                flex: 1,
                                                backgroundColor: '#fee2e2',
                                                borderRadius: 14,
                                                paddingVertical: 14,
                                                alignItems: 'center',
                                                flexDirection: 'row',
                                                justifyContent: 'center',
                                                gap: 8,
                                            }}
                                            onPress={() => handleDelete(selectedEntity.id)}
                                            disabled={isDeleting}
                                        >
                                            {isDeleting ? (
                                                <IOSIndicator size={20} color="#ef4444" />
                                            ) : (
                                                <>
                                                    <Feather name="trash-2" size={18} color="#ef4444" />
                                                    <Text style={{ ...FONTS.font, fontWeight: '700', color: '#ef4444', fontSize: 15 }}>Delete</Text>
                                                </>
                                            )}
                                        </TouchableOpacity>
                                    </View>
                                )}
                            </View>
                        )}
                    </Animated.View>
                </View>
            </Modal>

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
                                    <Feather name="x" size={24} color={COLORS.title} />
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
                                        onPress={() => {
                                            setEditedRegisterType(item.value);
                                            setRegisterAsModalVisible(false);
                                        }}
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
                                    <Feather name="x" size={24} color={COLORS.title} />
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
                                        onPress={() => {
                                            setEditedEntityType(item.value);
                                            setEntityTypeModalVisible(false);
                                        }}
                                    >
                                        <Text style={{ ...FONTS.font, color: COLORS.text }}>{item.label}</Text>
                                    </TouchableOpacity>
                                )}
                            />
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            <FloatingButton onPress={() => navigation.navigate('AddEntity')} />

            <CustomAlert
                visible={alertConfig.visible}
                title={alertConfig.title}
                message={alertConfig.message}
                type={alertConfig.type}
                onConfirm={alertConfig.onConfirm}
                onCancel={alertConfig.onCancel}
                confirmText={alertConfig.confirmText}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({})

export default AllEntity;
