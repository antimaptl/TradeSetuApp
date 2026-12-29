import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
// @ts-ignore
import Feather from 'react-native-vector-icons/Feather';
import { COLORS, FONTS } from '../../constants/theme';

const TypedFeather = Feather as any;

export interface LocationSuggestionItem {
    place_id: string | number;
    display_name: string;
    lat: string;
    lon: string;
}

interface RouteLocationFieldsProps {
    originLabel?: string;
    originPlaceholder?: string;
    originValue: string;
    originRequired?: boolean;
    hasOriginPin?: boolean;
    originSuggestions: LocationSuggestionItem[];
    onChangeOrigin: (text: string) => void;
    onSelectOriginSuggestion: (item: LocationSuggestionItem) => void;
    onOpenOriginMap: () => void;

    destinationLabel?: string;
    destinationPlaceholder?: string;
    destinationValue: string;
    destinationRequired?: boolean;
    hasDestinationPin?: boolean;
    destinationSuggestions: LocationSuggestionItem[];
    onChangeDestination: (text: string) => void;
    onSelectDestinationSuggestion: (item: LocationSuggestionItem) => void;
    onOpenDestinationMap: () => void;

    helperText?: string;
}

const RouteLocationFields: React.FC<RouteLocationFieldsProps> = ({
    originLabel = 'Origin / Loading Location',
    originPlaceholder = 'Enter origin...',
    originValue,
    originRequired = false,
    hasOriginPin = false,
    originSuggestions,
    onChangeOrigin,
    onSelectOriginSuggestion,
    onOpenOriginMap,

    destinationLabel = 'Destination / Unloading Location',
    destinationPlaceholder = 'Enter destination...',
    destinationValue,
    destinationRequired = false,
    hasDestinationPin = false,
    destinationSuggestions,
    onChangeDestination,
    onSelectDestinationSuggestion,
    onOpenDestinationMap,

    helperText = 'Type 3+ characters to search or tap the pin icon to open map',
}) => {
    return (
        <View style={styles.wrapper}>
            <View style={styles.routeCard}>
                {/* ORIGIN ROW */}
                <View style={styles.row}>
                    <View style={styles.rail}>
                        <View style={styles.railTopSpacer} />
                        <View style={styles.originDot} />
                        <View style={styles.connectorLine} />
                    </View>
                    <View style={styles.fieldCol}>
                        <View style={styles.labelRow}>
                            <Text style={styles.fieldLabel} numberOfLines={1}>
                                {originLabel}
                                {originRequired ? <Text style={styles.requiredMark}> *</Text> : null}
                            </Text>
                            {hasOriginPin ? (
                                <View style={styles.pinBadge}>
                                    <Text style={styles.pinBadgeText}>Pin set</Text>
                                </View>
                            ) : null}
                        </View>

                        <View style={styles.inputShell}>
                            <TextInput
                                style={styles.textInput}
                                placeholder={originPlaceholder}
                                placeholderTextColor="#94A3B8"
                                value={originValue}
                                onChangeText={onChangeOrigin}
                                numberOfLines={1}
                            />
                            <View style={styles.inputDivider} />
                            <TouchableOpacity
                                style={[styles.pinBtn, hasOriginPin && styles.pinBtnActive]}
                                activeOpacity={0.7}
                                onPress={onOpenOriginMap}
                                hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                                accessibilityLabel="Pick origin on map"
                            >
                                <TypedFeather
                                    name="map-pin"
                                    size={16}
                                    color={hasOriginPin ? COLORS.primary : '#64748B'}
                                />
                            </TouchableOpacity>
                        </View>

                        {originSuggestions.length > 0 && (
                            <View style={styles.suggestionsBox}>
                                {originSuggestions.map((item, idx) => (
                                    <TouchableOpacity
                                        key={item.place_id}
                                        style={[
                                            styles.suggestionItem,
                                            idx === originSuggestions.length - 1 && { borderBottomWidth: 0 },
                                        ]}
                                        onPress={() => onSelectOriginSuggestion(item)}
                                        activeOpacity={0.7}
                                    >
                                        <TypedFeather
                                            name="map-pin"
                                            size={13}
                                            color="#94A3B8"
                                            style={{ marginRight: 8, marginTop: 2 }}
                                        />
                                        <Text style={styles.suggestionText} numberOfLines={2}>
                                            {item.display_name}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </View>
                </View>

                {/* DESTINATION ROW */}
                <View style={styles.row}>
                    <View style={styles.rail}>
                        <View style={styles.connectorLineTop} />
                        <View style={styles.destinationDot} />
                        <View style={styles.railBottomSpacer} />
                    </View>
                    <View style={[styles.fieldCol, { paddingTop: 12 }]}>
                        <View style={styles.labelRow}>
                            <Text style={styles.fieldLabel} numberOfLines={1}>
                                {destinationLabel}
                                {destinationRequired ? <Text style={styles.requiredMark}> *</Text> : null}
                            </Text>
                            {hasDestinationPin ? (
                                <View style={styles.pinBadge}>
                                    <Text style={styles.pinBadgeText}>Pin set</Text>
                                </View>
                            ) : null}
                        </View>

                        <View style={styles.inputShell}>
                            <TextInput
                                style={styles.textInput}
                                placeholder={destinationPlaceholder}
                                placeholderTextColor="#94A3B8"
                                value={destinationValue}
                                onChangeText={onChangeDestination}
                                numberOfLines={1}
                            />
                            <View style={styles.inputDivider} />
                            <TouchableOpacity
                                style={[styles.pinBtn, hasDestinationPin && styles.pinBtnActive]}
                                activeOpacity={0.7}
                                onPress={onOpenDestinationMap}
                                hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
                                accessibilityLabel="Pick destination on map"
                            >
                                <TypedFeather
                                    name="map-pin"
                                    size={16}
                                    color={hasDestinationPin ? COLORS.primary : '#64748B'}
                                />
                            </TouchableOpacity>
                        </View>

                        {destinationSuggestions.length > 0 && (
                            <View style={styles.suggestionsBox}>
                                {destinationSuggestions.map((item, idx) => (
                                    <TouchableOpacity
                                        key={item.place_id}
                                        style={[
                                            styles.suggestionItem,
                                            idx === destinationSuggestions.length - 1 && { borderBottomWidth: 0 },
                                        ]}
                                        onPress={() => onSelectDestinationSuggestion(item)}
                                        activeOpacity={0.7}
                                    >
                                        <TypedFeather
                                            name="map-pin"
                                            size={13}
                                            color="#94A3B8"
                                            style={{ marginRight: 8, marginTop: 2 }}
                                        />
                                        <Text style={styles.suggestionText} numberOfLines={2}>
                                            {item.display_name}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </View>
                </View>
            </View>

            {helperText ? <Text style={styles.helperText}>{helperText}</Text> : null}
        </View>
    );
};

const styles = StyleSheet.create({
    wrapper: {
        marginBottom: 14,
    },
    routeCard: {
        backgroundColor: '#FAFBFD',
        borderWidth: 1,
        borderColor: '#E5E9F0',
        borderRadius: 14,
        paddingHorizontal: 12,
        paddingVertical: 14,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'stretch',
    },
    rail: {
        width: 18,
        alignItems: 'center',
        marginRight: 10,
    },
    railTopSpacer: {
        height: 41,
    },
    originDot: {
        width: 11,
        height: 11,
        borderRadius: 5.5,
        borderWidth: 2.5,
        borderColor: '#0AB39C',
        backgroundColor: COLORS.white,
    },
    connectorLine: {
        width: 1.5,
        flex: 1,
        backgroundColor: '#CBD5E1',
        marginTop: 4,
    },
    connectorLineTop: {
        width: 1.5,
        height: 49,
        backgroundColor: '#CBD5E1',
        marginBottom: 4,
    },
    destinationDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: COLORS.primary,
    },
    railBottomSpacer: {
        flex: 1,
    },
    fieldCol: {
        flex: 1,
    },
    labelRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 6,
        minHeight: 18,
    },
    fieldLabel: {
        ...FONTS.fontSm,
        fontWeight: '600',
        color: COLORS.title,
        flex: 1,
        marginRight: 6,
    },
    requiredMark: {
        color: COLORS.danger,
    },
    pinBadge: {
        backgroundColor: '#ECFDF5',
        borderWidth: 1,
        borderColor: '#A7F3D0',
        borderRadius: 8,
        paddingHorizontal: 6,
        paddingVertical: 1,
    },
    pinBadgeText: {
        ...FONTS.fontXs,
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.success,
    },
    inputShell: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 46,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: '#DCE2EA',
        borderRadius: 10,
        overflow: 'hidden',
    },
    textInput: {
        flex: 1,
        ...FONTS.font,
        fontSize: 13.5,
        color: COLORS.title,
        paddingHorizontal: 12,
        paddingVertical: 0,
    },
    inputDivider: {
        width: 1,
        height: 22,
        backgroundColor: '#E2E8F0',
    },
    pinBtn: {
        width: 44,
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'transparent',
    },
    pinBtnActive: {
        backgroundColor: `${COLORS.primary}10`,
    },
    suggestionsBox: {
        marginTop: 6,
        backgroundColor: COLORS.white,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 10,
        overflow: 'hidden',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
    },
    suggestionItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingVertical: 10,
        paddingHorizontal: 11,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    suggestionText: {
        ...FONTS.fontSm,
        color: COLORS.title,
        flex: 1,
        lineHeight: 18,
    },
    helperText: {
        ...FONTS.fontXs,
        color: COLORS.label,
        marginTop: 6,
        marginLeft: 2,
    },
});

export default RouteLocationFields;
