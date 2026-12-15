import React from 'react';
import { View, Text, TouchableOpacity, Modal, Animated } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { COLORS, FONTS } from '../../constants/theme';

const UploadSourceModal = ({ visible, onClose, onSelectSource, animValue }) => {
    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
                <TouchableOpacity style={{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0 }} onPress={onClose} />

                <Animated.View style={{
                    backgroundColor: COLORS.white,
                    borderRadius: 20,
                    padding: 24,
                    width: '100%',
                    maxWidth: 340,
                    transform: animValue ? [{ translateX: animValue }] : [],
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 10 },
                    shadowOpacity: 0.25,
                    shadowRadius: 10,
                    elevation: 10,
                }}>
                    <View style={{ alignItems: 'center', marginBottom: 20 }}>
                        <View style={{ height: 60, width: 60, borderRadius: 30, backgroundColor: COLORS.primaryLight, alignItems: 'center', justifyContent: 'center', marginBottom: 15 }}>
                            <Feather name="upload-cloud" size={28} color={COLORS.primary} />
                        </View>
                        <Text style={{ ...FONTS.h5, color: COLORS.title }}>Upload Invoice</Text>
                        <Text style={{ ...FONTS.font, color: COLORS.text, textAlign: 'center', marginTop: 5 }}>Select the source to upload your invoice document</Text>
                    </View>

                    <View style={{ gap: 12 }}>
                        <TouchableOpacity
                            onPress={() => onSelectSource('Camera')}
                            style={{ flexDirection: 'row', alignItems: 'center', padding: 15, borderRadius: 12, backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0' }}
                        >
                            <View style={{ height: 40, width: 40, borderRadius: 20, backgroundColor: '#E0F5F1', alignItems: 'center', justifyContent: 'center', marginRight: 15 }}>
                                <Feather name="camera" size={18} color="#00BA88" />
                            </View>
                            <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 15 }}>Take a Photo</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => onSelectSource('Gallery')}
                            style={{ flexDirection: 'row', alignItems: 'center', padding: 15, borderRadius: 12, backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#e2e8f0' }}
                        >
                            <View style={{ height: 40, width: 40, borderRadius: 20, backgroundColor: '#E6F2F7', alignItems: 'center', justifyContent: 'center', marginRight: 15 }}>
                                <Feather name="image" size={18} color="#5388D8" />
                            </View>
                            <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '600', fontSize: 15 }}>Choose from Gallery</Text>
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        onPress={onClose}
                        style={{
                            marginTop: 20,
                            paddingVertical: 12,
                            alignItems: 'center',
                            backgroundColor: '#F3F4F6',
                            borderRadius: 12
                        }}
                    >
                        <Text style={{ ...FONTS.font, color: COLORS.title, fontWeight: '700', fontSize: 15 }}>Cancel</Text>
                    </TouchableOpacity>
                </Animated.View>
            </View>
        </Modal>
    );
};

export default UploadSourceModal;
