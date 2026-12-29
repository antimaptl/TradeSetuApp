
import React, { useState, useEffect } from 'react';
import { ScrollView, Text, View, TouchableOpacity, Modal, FlatList, TouchableWithoutFeedback, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import HeaderActionPill from '../../components/HeaderActionPill';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import CustomInput from '../../components/Input/CustomInput';
import CustomButton from '../../components/CustomButton';
import FeatherIcon from "react-native-vector-icons/Feather";
import { useDispatch, useSelector } from 'react-redux';
import { addUserRequest, clearAddUserError, resetAddUser } from '../../store/slices/user/addUser';
import { getAllEntitiesRequest } from '../../store/slices/entity/allEntity';
import { showAlert } from '../../store/slices/alert/alertSlice';

const LabelWithIcon = ({ icon, label }) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <View style={{ marginRight: 8 }}>{icon}</View>
        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{label}</Text>
    </View>
);

const roles = [
    { value: "admin", label: "Admin" },
    { value: "manager", label: "Manager" },
    { value: "user", label: "User" },
];

const AddUser = (props) => {
    const dispatch = useDispatch();
    const { isLoading, error, success } = useSelector((state) => state.addUser);
    const { entities } = useSelector((state) => state.allEntity);

    // Form states
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('');
    const [selectedEntities, setSelectedEntities] = useState([]);

    // Generic Modal State
    const [modalVisible, setModalVisible] = useState(false);
    const [activeSelection, setActiveSelection] = useState(''); // 'role' or 'entities'

    const [errors, setErrors] = useState({});

    // Fetch entities on mount
    useEffect(() => {
        dispatch(getAllEntitiesRequest());
    }, []);

    // Prerequisite Check
    const [showPrerequisiteModal, setShowPrerequisiteModal] = useState(false);
    const [missingItems, setMissingItems] = useState([]);

    useEffect(() => {
        // Wait for a brief moment or check loading state if available to avoid flash
        // For now, checking if entities is empty array after mount
        if (entities !== undefined) {
            const missing = [];
            if (!entities || entities.length < 1) {
                missing.push({
                    type: 'Entity',
                    label: 'No Entities Found',
                    desc: 'To add a user, you first need to add at least one Entity to associate them with.',
                    btnLabel: 'Go to Add Entity',
                    route: 'AddEntity'
                });
            }

            if (missing.length > 0) {
                setMissingItems(missing);
                setShowPrerequisiteModal(true);
            } else {
                setShowPrerequisiteModal(false);
            }
        }
    }, [entities]);

    const navigateToPrereq = (route) => {
        setShowPrerequisiteModal(false);
        props.navigation.navigate(route);
    };

    // Handle success
    useEffect(() => {
        if (success) {
            dispatch(showAlert({
                title: 'User Added! 🎉',
                message: 'User has been added successfully.',
                type: 'success',
                onConfirm: () => {
                    dispatch(resetAddUser());
                    props.navigation.reset({
                        index: 1,
                        routes: [
                            { name: 'DrawerNavigation' },
                            { name: 'AllUser' }
                        ]
                    });
                }
            }));
        }
    }, [success, dispatch, props.navigation]);

    // Handle error
    useEffect(() => {
        if (error) {
            dispatch(showAlert({
                title: 'Error',
                message: error,
                type: 'error',
                onConfirm: () => {
                    dispatch(clearAddUserError());
                }
            }));
        }
    }, [error, dispatch]);

    const handleSelectOption = (item) => {
        if (activeSelection === 'role') {
            setRole(item.value);
            setErrors({ ...errors, role: null });
            setModalVisible(false);
        } else if (activeSelection === 'entities') {
            if (selectedEntities.includes(item.id)) {
                setSelectedEntities(selectedEntities.filter(e => e !== item.id));
            } else {
                setSelectedEntities([...selectedEntities, item.id]);
            }
            setErrors({ ...errors, entities: null });
            // Do not close modal for multi-select
        }
    }

    const openModal = (type) => {
        setActiveSelection(type);
        setModalVisible(true);
    }

    const getOptionsData = () => {
        if (activeSelection === 'role') return roles;
        if (activeSelection === 'entities') return entities;
        return [];
    }

    const getModalTitle = () => {
        if (activeSelection === 'role') return "Select Role";
        if (activeSelection === 'entities') return "Select Entities";
        return "Select Option";
    }

    const getSelectedEntityNames = () => {
        return entities
            .filter(entity => selectedEntities.includes(entity.id))
            .map(entity => entity.entity_name)
            .join(", ");
    };

    const validate = () => {
        let valid = true;
        let newErrors = {};

        if (!name.trim()) { newErrors.name = "Full Name is required"; valid = false; }
        if (!email.trim()) {
            newErrors.email = "Email is required";
            valid = false;
        } else {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                newErrors.email = "Please enter a valid email";
                valid = false;
            }
        }
        if (!password.trim()) { newErrors.password = "Password is required"; valid = false; }
        if (!role) { newErrors.role = "Role is required"; valid = false; }
        if (selectedEntities.length === 0) { newErrors.entities = "Select at least one entity"; valid = false; }

        setErrors(newErrors);
        return valid;
    }

    const handleSubmit = () => {
        if (validate()) {
            const payload = {
                email: email.trim(),
                password: password.trim(),
                role: role,
                name: name.trim(),
                full_name: name.trim(),
                associated_entities: selectedEntities
            };

            console.log("Submitting payload:", payload);
            dispatch(addUserRequest(payload));
        }
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={'Add User'}
                rightActions={
                    <HeaderActionPill
                        label="All Users"
                        icon="users"
                        navigateTo="AllUser"
                    />
                }
            />
            <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
                <View style={GlobalStyleSheet.container}>

                    {/* Full Name */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <LabelWithIcon icon={<FeatherIcon name="user" size={18} color={COLORS.primary} />} label="Full Name" />
                        <CustomInput
                            placeholder="Enter Full Name"
                            value={name}
                            onChangeText={(v) => { setName(v); setErrors({ ...errors, name: null }) }}
                        />
                        {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
                    </View>

                    {/* Email */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <LabelWithIcon icon={<FeatherIcon name="mail" size={18} color={COLORS.info} />} label="Email" />
                        <CustomInput
                            placeholder="Enter Email"
                            value={email}
                            onChangeText={(v) => { setEmail(v); setErrors({ ...errors, email: null }) }}
                            keyboardType="email-address"
                        />
                        {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
                    </View>

                    {/* Password */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <LabelWithIcon icon={<FeatherIcon name="lock" size={18} color={COLORS.warning} />} label="Password" />
                        <CustomInput
                            placeholder="Enter Password"
                            value={password}
                            onChangeText={(v) => { setPassword(v); setErrors({ ...errors, password: null }) }}
                            type="password"
                        />
                        {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
                    </View>

                    {/* Role Dropdown */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <LabelWithIcon icon={<FeatherIcon name="shield" size={18} color={COLORS.success} />} label="Role" />
                        <TouchableOpacity onPress={() => openModal('role')}>
                            <View pointerEvents="none">
                                <CustomInput
                                    placeholder="Select Role"
                                    value={role}
                                    icon={<FeatherIcon name="chevron-down" size={20} color={COLORS.text} />}
                                    iconPosition="right"
                                />
                            </View>
                        </TouchableOpacity>
                        {errors.role && <Text style={styles.errorText}>{errors.role}</Text>}
                    </View>

                    {/* Entities Multi-Select */}
                    <View style={GlobalStyleSheet.inputGroup}>
                        <LabelWithIcon icon={<FeatherIcon name="layers" size={18} color={COLORS.secondary} />} label="Associated Entities" />
                        <TouchableOpacity onPress={() => openModal('entities')}>
                            <View pointerEvents="none">
                                <CustomInput
                                    placeholder="Select Entities"
                                    value={getSelectedEntityNames()}
                                    icon={<FeatherIcon name="chevron-down" size={20} color={COLORS.text} />}
                                    iconPosition="right"
                                />
                            </View>
                        </TouchableOpacity>
                        {errors.entities && <Text style={styles.errorText}>{errors.entities}</Text>}
                    </View>

                    <View style={{ marginTop: 10 }}>
                        <CustomButton
                            title={isLoading ? "Saving..." : "Save User"}
                            onPress={handleSubmit}
                            disabled={isLoading}
                        />
                        {isLoading && (
                            <View style={{ marginTop: 10, alignItems: 'center' }}>
                                <ActivityIndicator size="small" color={COLORS.primary} />
                            </View>
                        )}
                    </View>
                </View>
            </ScrollView>

            {/* Generic Modal */}
            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContainer}>
                            <View style={styles.modalHeader}>
                                <Text style={{ ...FONTS.h5, color: COLORS.title }}>{getModalTitle()}</Text>
                                <TouchableOpacity onPress={() => setModalVisible(false)}>
                                    <FeatherIcon name="x" size={24} color={COLORS.title} />
                                </TouchableOpacity>
                            </View>
                            <FlatList
                                data={getOptionsData()}
                                keyExtractor={(item, index) => index.toString()}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={styles.modalItem}
                                        onPress={() => handleSelectOption(item)}
                                    >
                                        <Text style={{ ...FONTS.font, color: COLORS.text, flex: 1 }}>
                                            {activeSelection === 'role' ? item.label : item.entity_name}
                                        </Text>
                                        {activeSelection === 'entities' && selectedEntities.includes(item.id) && (
                                            <FeatherIcon name="check" size={20} color={COLORS.primary} />
                                        )}
                                    </TouchableOpacity>
                                )}
                            />
                            {activeSelection === 'entities' && (
                                <View style={{ marginTop: 15 }}>
                                    <CustomButton title="Done" onPress={() => setModalVisible(false)} />
                                </View>
                            )}
                        </View>
                    </View>
                </TouchableWithoutFeedback>
            </Modal>

            {/* Prerequisites Modal */}
            <Modal
                animationType="fade"
                transparent={true}
                visible={showPrerequisiteModal}
                onRequestClose={() => {
                    props.navigation.goBack();
                }}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.6)',
                    justifyContent: 'center',
                    padding: 20
                }}>
                    <View style={{
                        backgroundColor: COLORS.white,
                        borderRadius: SIZES.radius_md,
                        padding: 25,
                        ...GlobalStyleSheet.shadow
                    }}>
                        <View style={{ alignItems: 'center', marginBottom: 20 }}>
                            <View style={{
                                width: 60,
                                height: 60,
                                borderRadius: 30,
                                backgroundColor: COLORS.primaryLight,
                                justifyContent: 'center',
                                alignItems: 'center',
                                marginBottom: 15
                            }}>
                                <FeatherIcon name="alert-triangle" size={32} color={COLORS.primary} />
                            </View>
                            <Text style={{ ...FONTS.h4, color: COLORS.title, textAlign: 'center', marginBottom: 8 }}>
                                Action Required
                            </Text>
                            <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center' }}>
                                Please complete the following requirements to add a user.
                            </Text>
                        </View>

                        <ScrollView style={{ marginBottom: 20, maxHeight: 400 }}>
                            {missingItems.map((item, index) => (
                                <View key={index} style={{
                                    marginBottom: 15,
                                    padding: 20,
                                    borderRadius: 16, // Slightly more rounded
                                    borderWidth: 1,
                                    borderColor: 'rgba(254, 68, 135, 0.1)', // Subtle primary border
                                    backgroundColor: '#FFF5F8', // Beautiful subtle pink background
                                    // Soft colored shadow
                                    shadowColor: COLORS.primary,
                                    shadowOffset: { width: 0, height: 4 },
                                    shadowOpacity: 0.08,
                                    shadowRadius: 12,
                                    elevation: 3,
                                }}>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                                        <View style={{
                                            padding: 8,
                                            borderRadius: 8,
                                            backgroundColor: COLORS.white,
                                            marginRight: 12
                                        }}>
                                            <FeatherIcon
                                                name={item.type === 'Entity' ? 'briefcase' : 'alert-circle'}
                                                size={20}
                                                color={COLORS.primary}
                                            />
                                        </View>
                                        <Text style={{ ...FONTS.h6, color: COLORS.title, fontSize: 16 }}>{item.label}</Text>
                                    </View>

                                    <Text style={{
                                        ...FONTS.font,
                                        color: COLORS.text,
                                        marginBottom: 18,
                                        lineHeight: 22,
                                        fontSize: 13,
                                        opacity: 0.8
                                    }}>
                                        {item.desc}
                                    </Text>

                                    <TouchableOpacity
                                        onPress={() => navigateToPrereq(item.route)}
                                        style={{
                                            backgroundColor: COLORS.white,
                                            borderRadius: 12,
                                            paddingVertical: 12,
                                            alignItems: 'center',
                                            width: '100%',
                                            shadowColor: "rgba(0,0,0,0.05)",
                                            shadowOffset: { width: 0, height: 2 },
                                            shadowOpacity: 1,
                                            shadowRadius: 4,
                                            elevation: 1
                                        }}
                                    >
                                        <Text style={{ ...FONTS.font, color: COLORS.primary, fontWeight: '700' }}>{item.btnLabel}</Text>
                                    </TouchableOpacity>
                                </View>
                            ))}
                        </ScrollView>

                        <CustomButton
                            title="Go Back"
                            onPress={() => props.navigation.goBack()}
                            color={COLORS.light}
                            textColor={COLORS.title}
                        />
                    </View>
                </View>
            </Modal>

        </SafeAreaView>
    );
};

const styles = {
    errorText: {
        ...FONTS.fontXs,
        color: COLORS.danger,
        marginTop: 5,
        marginLeft: 5
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContainer: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        maxHeight: SIZES.height * 0.7,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 15
    },
    modalItem: {
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColor,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    }
}

export default AddUser;
