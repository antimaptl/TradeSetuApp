
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, TextInput, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import Header from '../../layout/Header';
import { COLORS, FONTS, SIZES } from '../../constants/theme';
import Feather from 'react-native-vector-icons/Feather';

const MOCK_PARTIES = [
    { id: 101, name: "Reliance Industries Ltd", pan: "AAACR1234A", gstin: "27AAACR1234A1Z5", mobile: "9876543210", status: 'Active' },
    { id: 102, name: "Tata Consultancy Services", pan: "BBBCR5678B", gstin: "27BBBCR5678B1Z5", mobile: "9876543211", status: 'Active' },
    { id: 103, name: "Infosys Limited", pan: "CCBCR9101C", gstin: "27CCBCR9101C1Z5", mobile: "9876543212", status: 'Pending' },
    { id: 104, name: "HDFC Bank", pan: "DDBCR1121D", gstin: "27DDBCR1121D1Z5", mobile: "9876543213", status: 'Active' },
    { id: 105, name: "Wipro Enterprises", pan: "EEBCR3141E", gstin: "27EEBCR3141E1Z5", mobile: "9876543214", status: 'Inactive' },
    { id: 106, name: "TradeSetu Pvt Ltd", pan: "FFBCR5161F", gstin: "27FFBCR5161F1Z5", mobile: "9876543215", status: 'Active' },
];

const AddParty = ({ navigation, route }) => {

    const [form, setForm] = useState({
        partyName: '',
        panNumber: '',
        gstNumber: '',
        mobileNumber: '',
        status: 'Active',
        createdAt: new Date().toLocaleDateString('en-GB'),
    });

    const [isSelected, setIsSelected] = useState(false);

    // Search State
    const [searchText, setSearchText] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [showResults, setShowResults] = useState(false);

    useEffect(() => {
        if (route.params && route.params.selectedParty) {
            const party = route.params.selectedParty;
            autoFillForm(party);
        }
    }, [route.params]);

    const autoFillForm = (party) => {
        setForm({
            partyName: party.name,
            panNumber: party.pan,
            gstNumber: party.gstin,
            mobileNumber: party.mobile || '',
            status: party.status || 'Active',
            createdAt: party.createdAt || new Date().toLocaleDateString('en-GB'),
        });
        setIsSelected(true);
    };

    const handleSearch = (text) => {
        setSearchText(text);
        if (text.length > 0) {
            // Simulate Server-side search
            const results = MOCK_PARTIES.filter(p =>
                p.name.toLowerCase().includes(text.toLowerCase()) ||
                p.pan.toLowerCase().includes(text.toLowerCase())
            );
            setSearchResults(results);
            setShowResults(true);
        } else {
            setSearchResults([]);
            setShowResults(false);
        }
    };

    const handleSelectParty = (party) => {
        autoFillForm(party);
        setSearchText('');
        setShowResults(false);
    };

    const handleClear = () => {
        setForm({
            partyName: '',
            panNumber: '',
            gstNumber: '',
            mobileNumber: '',
            status: 'Active',
            createdAt: new Date().toLocaleDateString('en-GB'),
        });
        setIsSelected(false);
        setSearchText('');
        navigation.setParams({ selectedParty: null });
    };

    const renderSearchResults = () => {
        if (!showResults || searchResults.length === 0) return null;

        return (
            <View style={{
                backgroundColor: COLORS.white,
                borderRadius: SIZES.radius,
                borderWidth: 1,
                borderColor: COLORS.borderColor,
                maxHeight: 200,
                marginBottom: 15,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.1,
                shadowRadius: 5,
                elevation: 5,
                marginTop: -10, // Overlap slightly or behave as dropdown
                zIndex: 100,
            }}>
                <ScrollView nestedScrollEnabled={true}>
                    {searchResults.map((item, index) => (
                        <TouchableOpacity
                            key={item.id}
                            onPress={() => handleSelectParty(item)}
                            style={{
                                padding: 12,
                                borderBottomWidth: index === searchResults.length - 1 ? 0 : 1,
                                borderBottomColor: COLORS.borderColor,
                            }}
                        >
                            <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600' }}>{item.name}</Text>
                            <View style={{ flexDirection: 'row', gap: 10, marginTop: 4 }}>
                                <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>PAN: {item.pan}</Text>
                                <Text style={{ ...FONTS.fontXs, color: COLORS.text }}>GST: {item.gstin}</Text>
                            </View>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
            </View>
        );
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: COLORS.backgroundColor }}>
            <Header
                titleLeft
                leftIcon={'back'}
                title={isSelected ? 'Edit Party' : 'Add Party'}
            />
            <ScrollView contentContainerStyle={{ paddingBottom: 20 }} keyboardShouldPersistTaps="handled">
                <View style={GlobalStyleSheet.container}>

                    <View style={GlobalStyleSheet.card}>

                        {/* Search & Select Area */}
                        {!isSelected ? (
                            <View style={{ marginBottom: 15, zIndex: 100 }}>
                                <View style={{
                                    flexDirection: 'row',
                                    alignItems: 'center',
                                    backgroundColor: COLORS.input,
                                    borderRadius: SIZES.radius,
                                    borderWidth: 1,
                                    borderColor: COLORS.borderColor,
                                    paddingHorizontal: 12,
                                    height: 48,
                                    marginBottom: 10,
                                }}>
                                    <Feather name="search" size={20} color={COLORS.text} />
                                    <TextInput
                                        style={{ ...FONTS.font, color: COLORS.title, flex: 1, marginLeft: 10, height: '100%' }}
                                        placeholder="Type to search (e.g. TCS)..."
                                        placeholderTextColor={COLORS.label}
                                        value={searchText}
                                        onChangeText={handleSearch}
                                    />
                                    {searchText.length > 0 && (
                                        <TouchableOpacity onPress={() => handleSearch('')}>
                                            <Feather name="x-circle" size={18} color={COLORS.text} />
                                        </TouchableOpacity>
                                    )}
                                </View>
                                {renderSearchResults()}
                            </View>
                        ) : (
                            // Selected Party Banner
                            <View style={{
                                backgroundColor: '#E6F7ED',
                                borderRadius: SIZES.radius,
                                padding: 15,
                                marginBottom: 20,
                                flexDirection: 'row',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                borderWidth: 1,
                                borderColor: COLORS.success,
                            }}>
                                <View style={{ flex: 1 }}>
                                    <Text style={{ ...FONTS.fontXs, color: COLORS.success, fontWeight: 'bold' }}>SELECTED PARTY</Text>
                                    <Text style={{ ...FONTS.h6, color: COLORS.title, marginTop: 4 }}>{form.partyName}</Text>
                                </View>
                                <TouchableOpacity
                                    onPress={handleClear}
                                    style={{
                                        padding: 8,
                                        backgroundColor: COLORS.white,
                                        borderRadius: 8,
                                    }}
                                >
                                    <Feather name="trash-2" size={18} color={COLORS.danger} />
                                </TouchableOpacity>
                            </View>
                        )}



                        <View style={GlobalStyleSheet.inputGroup}>
                            <TextInput
                                style={[GlobalStyleSheet.formControl, isSelected && { backgroundColor: '#f0f0f0', color: '#999' }]}
                                value={form.partyName}
                                placeholder="Party Name (Auto-filled)"
                                placeholderTextColor={COLORS.label}
                                editable={false} // Always read-only as per "read-only if selected" and selection is mandatory-ish or implied by flow
                            />
                        </View>
                        <View style={GlobalStyleSheet.inputGroup}>
                            <TextInput
                                style={[GlobalStyleSheet.formControl, isSelected && { backgroundColor: '#f0f0f0', color: '#999' }]}
                                value={form.panNumber}
                                placeholder="PAN Number (Auto-filled)"
                                placeholderTextColor={COLORS.label}
                                editable={false}
                            />
                        </View>
                        <View style={GlobalStyleSheet.inputGroup}>
                            <TextInput
                                style={[GlobalStyleSheet.formControl, isSelected && { backgroundColor: '#f0f0f0', color: '#999' }]}
                                value={form.gstNumber}
                                placeholder="GST Number (Auto-filled)"
                                placeholderTextColor={COLORS.label}
                                editable={false}
                            />
                        </View>
                        <View style={GlobalStyleSheet.inputGroup}>
                            <TextInput
                                style={GlobalStyleSheet.formControl}
                                value={form.mobileNumber}
                                placeholder="Enter mobile number"
                                placeholderTextColor={COLORS.label}
                                keyboardType='numeric'
                                onChangeText={(value) => setForm({ ...form, mobileNumber: value })}
                                editable={true}
                            />
                        </View>

                        <View style={GlobalStyleSheet.inputGroup}>
                            <TextInput
                                style={[GlobalStyleSheet.formControl, { backgroundColor: '#f0f0f0', color: '#666' }]}
                                value={form.createdAt}
                                placeholder="Created At"
                                editable={false}
                            />
                        </View>

                        <View style={{ marginTop: 10, flexDirection: 'row', gap: 10 }}>
                            <TouchableOpacity
                                activeOpacity={0.8}
                                disabled={!isSelected}
                                onPress={() => navigation.goBack()}
                                style={{
                                    flex: 1,
                                    backgroundColor: isSelected ? COLORS.primary : '#ccc',
                                    height: 48,
                                    borderRadius: SIZES.radius,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.white }}>Save Party</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => navigation.goBack()}
                                style={{
                                    flex: 1,
                                    backgroundColor: 'transparent',
                                    height: 48,
                                    borderRadius: SIZES.radius,
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderWidth: 1,
                                    borderColor: COLORS.danger,
                                }}
                            >
                                <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.danger }}>Cancel</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default AddParty;
