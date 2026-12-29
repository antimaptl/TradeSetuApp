import React from 'react';
import { Image, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import { COLORS, FONTS, IMAGES } from '../constants/theme';
import FeatherIcon from 'react-native-vector-icons/Feather';
import { useDispatch, useSelector } from 'react-redux';
import { logoutRequest } from '../store/slices/auth/logout';
import { useNavigation } from '@react-navigation/native';
import DeviceInfo from 'react-native-device-info';
import UserAvatar from '../components/UserAvatar';

const CustomDrawer = ({ navigation }) => {
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);

    const [activeSubmenu, setActiveSubmenu] = React.useState('');

    const appVersion = React.useMemo(() => {
        try {
            return DeviceInfo.getVersion();
        } catch (e) {
            return '1.0.0';
        }
    }, []);

    const navItem = [
        // {
        //     icon: "home",
        //     name: "Home",
        //     navigate: "DrawerNavigation",
        // },
        // {
        //     icon: "layers",
        //     name: "Products",
        //     navigate: "Products",
        // },
        // {
        //     icon: "grid",
        //     name: "Components",
        //     navigate: "Components",
        // },
        // {
        //     icon: "list",
        //     name: "Featured",
        //     navigate: "Featured",
        // },
        {
            icon: "briefcase",
            name: "Entity",
            submenu: [
                {
                    name: "Add Entity",
                    navigate: "AddEntity",
                },
                {
                    name: "All Entity",
                    navigate: "AllEntity",
                },
            ]
        },
        {
            icon: "truck",
            name: "Loading",
            submenu: [
                {
                    name: "Add Loading",
                    navigate: "AddLoading",
                },
                {
                    name: "All Loading",
                    navigate: "AllLoading",
                },
            ]
        },
        {
            icon: "refresh-cw",
            name: "Unloading",
            submenu: (user?.role?.toLowerCase() === 'seller') ? [
                {
                    name: "All Unloading",
                    navigate: "AllUnloading",
                }
            ] : [
                {
                    name: "All Unloading",
                    navigate: "AllUnloading",
                },
                {
                    name: "Pre Unloading Details",
                    navigate: "PreUnloadingDetails",
                },
                {
                    name: "Interim Quality Report",
                    navigate: "InterimUnloadingQualityReport",
                },
                {
                    name: "Post Unloading Details",
                    navigate: "PostUnloadingDetails",
                },
                {
                    name: "Reject Consignments",
                    navigate: "RejectConsignments",
                },
            ]
        },
        {
            icon: "box",
            name: "Commodity",
            submenu: [
                {
                    name: "Add Commodity",
                    navigate: "AddCommodity",
                },
                {
                    name: "All Commodity",
                    navigate: "AllCommodity",
                },
            ]
        },
        {
            icon: "file-text",
            name: "Invoice",
            submenu: [
                {
                    name: "All Invoice",
                    navigate: "AllInvoice",
                },
                {
                    name: "Send New Invoice",
                    navigate: "SendNewInvoice",
                },
                {
                    name: "Cancel an Invoice",
                    navigate: "CancelAnInvoice",
                },
                {
                    name: "Amend an Invoice",
                    navigate: "AmendAnInvoice",
                },
            ]
        },
        {
            icon: "users",
            name: "Party",
            submenu: [
                {
                    name: "All Party",
                    navigate: "AllParty",
                },
                {
                    name: "Add Party",
                    navigate: "AddParty",
                },
            ]
        },
        {
            icon: "file-minus",
            name: "Contract",
            submenu: [
                {
                    name: "All Contracts",
                    navigate: "AllContract",
                },
                {
                    name: "New Contract",
                    navigate: "CreateNewContract",
                },
                {
                    name: "Amend Contract",
                    navigate: "AmendContract",
                },
                {
                    name: "Cancel Contract",
                    navigate: "CancelContract",
                },
            ]
        },
        {
            icon: "check-square",
            name: "Contract Settlement",
            submenu: [
                {
                    name: "Raise Settlement",
                    navigate: "RaiseSettlement",
                },
                {
                    name: "Settlement Requests",
                    navigate: "SettlementRequests",
                },
            ]
        },
        {
            icon: "shield",
            name: "Quality & Rebate",
            submenu: [
                {
                    name: "Add Quality & Rebate",
                    navigate: "AddQualityandRebate",
                },
                {
                    name: "All Quality & Rebate",
                    navigate: "AllQualityandRebate",
                },
            ]
        },
        {
            icon: "truck",
            name: "Transporter",
            submenu: [
                {
                    name: "Add Transporter",
                    navigate: "AddTransporter",
                },
                {
                    name: "All Transporter",
                    navigate: "AllTransporter",
                },
            ]
        },
        {
            icon: "send",
            name: "Transport Request",
            submenu: [
                {
                    name: "Add Transport Request",
                    navigate: "AddTransportRequest",
                },
                {
                    name: "All Transport Request",
                    navigate: "AllTransportRequest",
                },
            ]
        },
        {
            icon: "file",
            name: "Bilty",
            submenu: [
                {
                    name: "Bilty",
                    navigate: "AllBilty",
                }
            ]
        },
        {
            icon: "x-square",
            name: "Cancel Requests",
            submenu: [
                {
                    name: "Cancel Request",
                    navigate: "CancelRequest",
                },
                {
                    name: "Amend Request",
                    navigate: "AmendRequest",
                },
                // {
                //     name: "Settle Request",
                //     navigate: "SettleRequest",
                // },
            ]
        },
        // {
        //     icon: "heart",
        //     name: "Wishlist",
        //     navigate: "Wishlist",
        // },
        // {
        //     icon: "repeat",
        //     name: "Orders",
        //     navigate: 'Orders',
        // },
        // {
        //     icon: "shopping-cart",
        //     name: "My Cart",
        //     navigate: "Cart",
        // },
        // {
        //     icon: "user",
        //     name: "Profile",
        //     navigate: "Account",
        // },
        {
            icon: "users",
            name: "User",
            submenu: [
                {
                    name: "Add User",
                    navigate: "AddUser",
                },
                {
                    name: "All User",
                    navigate: "AllUser",
                },
            ]
        },
        {
            icon: "info",
            name: "About Us",
            navigate: "AboutUs",
        },
        {
            icon: "activity",
            name: "Services",
            navigate: "Services",
        },
        {
            icon: "check-square",
            name: "Terms & Conditions",
            navigate: "TermsAndConditions",
        },
    ]

    return (
        <>
            <View style={{ flex: 1, backgroundColor: COLORS.white }}>
                <View
                    style={{
                        flexDirection: 'row',
                        paddingHorizontal: 20,
                        paddingVertical: 20,
                        borderBottomWidth: 1,
                        borderBottomColor: COLORS.borderColor,
                        marginBottom: 10,
                    }}
                >
                    <UserAvatar
                        size={50}
                        style={{
                            marginRight: 12,
                        }}
                    />
                    <View
                        style={{ flex: 1, justifyContent: 'center' }}
                    >
                        <Text style={{ ...FONTS.h6, color: COLORS.title, top: 2 }}>{user?.name || user?.username || 'TradeSetu User'}</Text>
                        <Text style={{ ...FONTS.font, color: 'rgba(0,0,0,.6)' }}>{user?.email || user?.mobile || ''}</Text>
                    </View>
                </View>

                <ScrollView style={{ flex: 1 }}>
                    {navItem.map((data, index) => {
                        return (
                            <View key={index}>
                                <TouchableOpacity
                                    onPress={() => {
                                        if (data.submenu) {
                                            setActiveSubmenu(activeSubmenu === data.name ? '' : data.name);
                                        } else if (data.name === 'Logout') {
                                            // Handle logout
                                            dispatch(logoutRequest());
                                            navigation.navigate('Onboarding');
                                        } else {
                                            data.navigate == "Cart" || data.navigate == "Account" ?
                                                navigation.navigate('BottomNavigation', { screen: data.navigate })
                                                :
                                                data.navigate && navigation.navigate(data.navigate);
                                            //navigation.closeDrawer(); 
                                        }
                                    }}
                                    style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        paddingHorizontal: 20,
                                        paddingVertical: 12,
                                    }}
                                >
                                    <View style={{ marginRight: 15 }}>
                                        <FeatherIcon name={data.icon} color={'rgba(0,0,0,.3)'} size={20} />
                                    </View>
                                    <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.title, opacity: .8, flex: 1 }}>{data.name}</Text>
                                    <FeatherIcon size={16} color={COLORS.text} name={data.submenu ? (activeSubmenu === data.name ? 'chevron-down' : 'chevron-right') : 'chevron-right'} />
                                </TouchableOpacity>
                                {data.submenu && activeSubmenu === data.name &&
                                    <View style={{ paddingLeft: 55 }}>
                                        {data.submenu.map((subItem, subIndex) => (
                                            <TouchableOpacity
                                                key={subIndex}
                                                onPress={() => {
                                                    subItem.navigate && navigation.navigate(subItem.navigate);
                                                    navigation.closeDrawer();
                                                }}
                                                style={{
                                                    paddingVertical: 10,
                                                }}
                                            >
                                                <Text style={{ ...FONTS.font, color: COLORS.text }}>{subItem.name}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                }
                            </View>
                        )
                    })}
                </ScrollView>

                <View
                    style={{
                        paddingHorizontal: 20,
                        paddingVertical: 24,
                        borderTopWidth: 1,
                        borderTopColor: COLORS.borderColor,
                        marginTop: 10,
                    }}
                >
                    <Text style={{ ...FONTS.h5, color: COLORS.secondary, fontWeight: '800', marginBottom: 4, letterSpacing: 0.2 }}>
                        Trade<Text style={{ color: COLORS.primary }}>Setu</Text>
                    </Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <View style={{
                            backgroundColor: '#F5EFF3',
                            paddingHorizontal: 8,
                            paddingVertical: 3,
                            borderRadius: 6,
                            borderWidth: 0.8,
                            borderColor: '#EFE2EC'
                        }}>
                            <Text style={{
                                ...FONTS.fontXs,
                                color: COLORS.secondary,
                                fontSize: 10,
                                fontWeight: '700',
                                letterSpacing: 0.5
                            }}>
                                v{appVersion}
                            </Text>
                        </View>
                    </View>
                </View>

            </View>
        </>
    );
};

export default CustomDrawer;
