import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Animated,
    Keyboard,
    Modal,
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
// @ts-ignore
import Feather from 'react-native-vector-icons/Feather';
import { COLORS, FONTS } from '../../constants/theme';

const TypedFeather = Feather as any;

const DEFAULT_LAT = 22.9734;
const DEFAULT_LNG = 78.6569;
const DEFAULT_ZOOM = 5;
const FOCUSED_ZOOM = 14;

export interface PickedLocation {
    address: string;
    latitude: string;
    longitude: string;
}

interface NominatimSuggestion {
    place_id: number;
    display_name: string;
    lat: string;
    lon: string;
}

interface LocationPickerModalProps {
    visible: boolean;
    title?: string;
    initialAddress?: string;
    initialLatitude?: string | number | null;
    initialLongitude?: string | number | null;
    onClose: () => void;
    onConfirm: (location: PickedLocation) => void;
}

const buildLeafletHtml = (lat: number, lng: number, zoom: number) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <style>
    * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #eef2f6; }
    .leaflet-control-attribution { font-size: 9px !important; opacity: 0.7; }
    .leaflet-control-zoom { display: none !important; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    (function () {
      var initialLat = ${lat};
      var initialLng = ${lng};
      var initialZoom = ${zoom};

      var map = L.map('map', {
        center: [initialLat, initialLng],
        zoom: initialZoom,
        zoomControl: false,
        attributionControl: true
      });

      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        maxZoom: 19,
        subdomains: 'abcd',
        attribution: '&copy; OSM &copy; CARTO'
      }).addTo(map);

      function post(payload) {
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(JSON.stringify(payload));
        }
      }

      map.on('movestart', function () {
        post({ type: 'MOVE_START' });
      });

      map.on('moveend', function () {
        var c = map.getCenter();
        post({ type: 'MOVE_END', lat: c.lat, lng: c.lng, zoom: map.getZoom() });
      });

      map.on('click', function (e) {
        var targetZoom = Math.max(map.getZoom(), 14);
        map.setView([e.latlng.lat, e.latlng.lng], targetZoom, { animate: true });
      });

      function handleCommand(raw) {
        try {
          var msg = typeof raw === 'string' ? JSON.parse(raw) : raw;
          if (!msg || !msg.type) return;
          if (msg.type === 'SET_CENTER') {
            var z = typeof msg.zoom === 'number' ? msg.zoom : Math.max(map.getZoom(), 14);
            map.setView([msg.lat, msg.lng], z, { animate: true });
          } else if (msg.type === 'ZOOM_IN') {
            map.zoomIn();
          } else if (msg.type === 'ZOOM_OUT') {
            map.zoomOut();
          }
        } catch (err) {}
      }

      window.addEventListener('message', function (e) { handleCommand(e.data); });
      document.addEventListener('message', function (e) { handleCommand(e.data); });

      setTimeout(function () {
        map.invalidateSize();
        post({ type: 'READY' });
      }, 200);
    })();
  </script>
</body>
</html>
`;

const parseCoord = (value?: string | number | null): number | null => {
    if (value === null || value === undefined || value === '') return null;
    const num = typeof value === 'number' ? value : parseFloat(String(value));
    return Number.isFinite(num) ? num : null;
};

const LocationPickerModal: React.FC<LocationPickerModalProps> = ({
    visible,
    title = 'Pick Location on Map',
    initialAddress = '',
    initialLatitude = null,
    initialLongitude = null,
    onClose,
    onConfirm,
}) => {
    const webViewRef = useRef<WebView | null>(null);
    const pinLiftAnim = useRef(new Animated.Value(0)).current;
    const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const reverseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const skipNextReverseRef = useRef(false);
    const reverseReqIdRef = useRef(0);
    const searchReqIdRef = useRef(0);

    const [sessionSeed, setSessionSeed] = useState<{ lat: number; lng: number; zoom: number }>({
        lat: DEFAULT_LAT,
        lng: DEFAULT_LNG,
        zoom: DEFAULT_ZOOM,
    });
    const [selectedCoords, setSelectedCoords] = useState<{ lat: number; lng: number }>({
        lat: DEFAULT_LAT,
        lng: DEFAULT_LNG,
    });
    const [selectedAddress, setSelectedAddress] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [suggestions, setSuggestions] = useState<NominatimSuggestion[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [isReverseLoading, setIsReverseLoading] = useState(false);
    const [isMapReady, setIsMapReady] = useState(false);
    const [hasInteracted, setHasInteracted] = useState(false);

    const reverseGeocode = useCallback(async (lat: number, lng: number) => {
        const reqId = ++reverseReqIdRef.current;
        setIsReverseLoading(true);
        try {
            const url = `https://nominatim.openstreetmap.org/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&format=json&addressdetails=1`;
            const response = await fetch(url, {
                headers: { 'User-Agent': 'TradeSetuApp/1.0' },
            });
            const data = await response.json();
            if (reqId !== reverseReqIdRef.current) return;
            if (data && data.display_name) {
                setSelectedAddress(data.display_name);
            } else {
                setSelectedAddress(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
            }
        } catch {
            if (reqId !== reverseReqIdRef.current) return;
            setSelectedAddress(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
        } finally {
            if (reqId === reverseReqIdRef.current) {
                setIsReverseLoading(false);
            }
        }
    }, []);

    // Initialize session once per modal open
    useEffect(() => {
        if (!visible) return;
        const lat = parseCoord(initialLatitude);
        const lng = parseCoord(initialLongitude);
        const hasValidInitial = lat !== null && lng !== null;

        const nextLat = hasValidInitial ? (lat as number) : DEFAULT_LAT;
        const nextLng = hasValidInitial ? (lng as number) : DEFAULT_LNG;
        const nextZoom = hasValidInitial ? FOCUSED_ZOOM : DEFAULT_ZOOM;

        setSessionSeed({ lat: nextLat, lng: nextLng, zoom: nextZoom });
        setSelectedCoords({ lat: nextLat, lng: nextLng });
        setSelectedAddress(initialAddress || '');
        setSearchQuery('');
        setSuggestions([]);
        setIsMapReady(false);
        setHasInteracted(hasValidInitial);
        skipNextReverseRef.current = false;

        if (hasValidInitial && !initialAddress) {
            reverseGeocode(nextLat, nextLng);
        }
    }, [visible, initialAddress, initialLatitude, initialLongitude, reverseGeocode]);

    // Cleanup timers on unmount
    useEffect(() => {
        return () => {
            if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
            if (reverseTimeoutRef.current) clearTimeout(reverseTimeoutRef.current);
        };
    }, []);

    const mapHtml = useMemo(
        () => buildLeafletHtml(sessionSeed.lat, sessionSeed.lng, sessionSeed.zoom),
        [sessionSeed.lat, sessionSeed.lng, sessionSeed.zoom]
    );

    const postCommand = useCallback((payload: Record<string, unknown>) => {
        const serialized = JSON.stringify(payload);
        webViewRef.current?.postMessage(serialized);
    }, []);

    const animatePin = useCallback(
        (lifted: boolean) => {
            Animated.spring(pinLiftAnim, {
                toValue: lifted ? -12 : 0,
                useNativeDriver: true,
                speed: 22,
                bounciness: lifted ? 2 : 7,
            }).start();
        },
        [pinLiftAnim]
    );

    const handleSearchChange = useCallback((text: string) => {
        setSearchQuery(text);
        if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

        if (text.trim().length < 3) {
            setSuggestions([]);
            setIsSearching(false);
            return;
        }

        setIsSearching(true);
        searchTimeoutRef.current = setTimeout(async () => {
            const reqId = ++searchReqIdRef.current;
            try {
                const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(text.trim())}&format=json&limit=5`;
                const response = await fetch(url, {
                    headers: { 'User-Agent': 'TradeSetuApp/1.0' },
                });
                const data = await response.json();
                if (reqId !== searchReqIdRef.current) return;
                setSuggestions(Array.isArray(data) ? data : []);
            } catch {
                if (reqId !== searchReqIdRef.current) return;
                setSuggestions([]);
            } finally {
                if (reqId === searchReqIdRef.current) {
                    setIsSearching(false);
                }
            }
        }, 450);
    }, []);

    const handleSelectSuggestion = useCallback(
        (item: NominatimSuggestion) => {
            const lat = parseFloat(item.lat);
            const lng = parseFloat(item.lon);
            if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

            Keyboard.dismiss();
            setSuggestions([]);
            setSearchQuery(item.display_name);
            setSelectedCoords({ lat, lng });
            setSelectedAddress(item.display_name);
            setHasInteracted(true);
            skipNextReverseRef.current = true;

            postCommand({ type: 'SET_CENTER', lat, lng, zoom: 15 });
        },
        [postCommand]
    );

    const handleWebViewMessage = useCallback(
        (event: { nativeEvent: { data: string } }) => {
            try {
                const msg = JSON.parse(event.nativeEvent.data);
                if (msg.type === 'READY') {
                    setIsMapReady(true);
                } else if (msg.type === 'MOVE_START') {
                    animatePin(true);
                } else if (msg.type === 'MOVE_END') {
                    animatePin(false);
                    const lat = parseCoord(msg.lat);
                    const lng = parseCoord(msg.lng);
                    if (lat === null || lng === null) return;

                    setSelectedCoords({ lat, lng });
                    setHasInteracted(true);

                    if (skipNextReverseRef.current) {
                        skipNextReverseRef.current = false;
                        return;
                    }

                    if (reverseTimeoutRef.current) clearTimeout(reverseTimeoutRef.current);
                    reverseTimeoutRef.current = setTimeout(() => {
                        reverseGeocode(lat, lng);
                    }, 500);
                }
            } catch {
                // Ignore malformed messages
            }
        },
        [animatePin, reverseGeocode]
    );

    const handleResetCenter = useCallback(() => {
        postCommand({
            type: 'SET_CENTER',
            lat: sessionSeed.lat,
            lng: sessionSeed.lng,
            zoom: sessionSeed.zoom,
        });
    }, [postCommand, sessionSeed]);

    const handleConfirm = useCallback(() => {
        const finalAddress =
            selectedAddress.trim() || `${selectedCoords.lat.toFixed(6)}, ${selectedCoords.lng.toFixed(6)}`;
        onConfirm({
            address: finalAddress,
            latitude: selectedCoords.lat.toFixed(6),
            longitude: selectedCoords.lng.toFixed(6),
        });
    }, [onConfirm, selectedAddress, selectedCoords]);

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent={false}
            onRequestClose={onClose}
        >
            <SafeAreaView style={styles.safeArea}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.headerBackBtn} activeOpacity={0.75}>
                        <TypedFeather name="arrow-left" size={20} color={COLORS.title} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle} numberOfLines={1}>
                        {title}
                    </Text>
                    <TouchableOpacity onPress={onClose} style={styles.headerCloseBtn} activeOpacity={0.75}>
                        <TypedFeather name="x" size={20} color={COLORS.label} />
                    </TouchableOpacity>
                </View>

                {/* Search Input Overlay */}
                <View style={styles.searchWrapper}>
                    <View style={styles.searchBox}>
                        <TypedFeather name="search" size={17} color={COLORS.label} style={{ marginRight: 8 }} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search city, mandi, area, or address..."
                            placeholderTextColor={COLORS.label}
                            value={searchQuery}
                            onChangeText={handleSearchChange}
                            returnKeyType="search"
                            numberOfLines={1}
                        />
                        {isSearching ? (
                            <ActivityIndicator size="small" color={COLORS.primary} />
                        ) : searchQuery.length > 0 ? (
                            <TouchableOpacity
                                onPress={() => {
                                    setSearchQuery('');
                                    setSuggestions([]);
                                }}
                                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                            >
                                <TypedFeather name="x-circle" size={17} color={COLORS.label} />
                            </TouchableOpacity>
                        ) : null}
                    </View>

                    {suggestions.length > 0 && (
                        <View style={styles.suggestionsDropdown}>
                            {suggestions.map((item, idx) => (
                                <TouchableOpacity
                                    key={item.place_id}
                                    style={[
                                        styles.suggestionRow,
                                        idx === suggestions.length - 1 && { borderBottomWidth: 0 },
                                    ]}
                                    onPress={() => handleSelectSuggestion(item)}
                                    activeOpacity={0.7}
                                >
                                    <TypedFeather
                                        name="map-pin"
                                        size={14}
                                        color={COLORS.primary}
                                        style={{ marginRight: 10, marginTop: 2 }}
                                    />
                                    <Text style={styles.suggestionText} numberOfLines={2}>
                                        {item.display_name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    )}
                </View>

                {/* Interactive Map Container */}
                <View style={styles.mapContainer}>
                    <WebView
                        ref={webViewRef}
                        originWhitelist={['*']}
                        source={{ html: mapHtml, baseUrl: 'https://unpkg.com' }}
                        onMessage={handleWebViewMessage}
                        javaScriptEnabled={true}
                        domStorageEnabled={true}
                        mixedContentMode="compatibility"
                        startInLoadingState={false}
                        showsHorizontalScrollIndicator={false}
                        showsVerticalScrollIndicator={false}
                        overScrollMode="never"
                        androidLayerType={Platform.OS === 'android' ? 'hardware' : undefined}
                        style={styles.webView}
                    />

                    {/* Loading overlay while map tiles initialize */}
                    {!isMapReady && (
                        <View style={styles.mapLoadingOverlay}>
                            <ActivityIndicator size="large" color={COLORS.primary} />
                            <Text style={styles.mapLoadingText}>Loading map...</Text>
                        </View>
                    )}

                    {/* Fixed Center Pin */}
                    <View pointerEvents="none" style={styles.centerPinOverlay}>
                        <Animated.View style={[styles.pinWrapper, { transform: [{ translateY: pinLiftAnim }] }]}>
                            <View style={styles.pinBubble}>
                                <TypedFeather name="map-pin" size={20} color={COLORS.white} />
                            </View>
                            <View style={styles.pinStem} />
                        </Animated.View>
                        <View style={styles.pinShadow} />
                    </View>

                    {/* Helper hint pill */}
                    <View pointerEvents="none" style={styles.hintPill}>
                        <TypedFeather name="move" size={12} color={COLORS.title} style={{ marginRight: 5 }} />
                        <Text style={styles.hintText}>Drag map or tap to place pin</Text>
                    </View>

                    {/* Zoom & Reset Floating Controls */}
                    <View style={styles.controlsCol}>
                        <TouchableOpacity
                            style={styles.controlBtn}
                            activeOpacity={0.8}
                            onPress={() => postCommand({ type: 'ZOOM_IN' })}
                        >
                            <TypedFeather name="plus" size={18} color={COLORS.title} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.controlBtn}
                            activeOpacity={0.8}
                            onPress={() => postCommand({ type: 'ZOOM_OUT' })}
                        >
                            <TypedFeather name="minus" size={18} color={COLORS.title} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.controlBtn, { marginTop: 6 }]}
                            activeOpacity={0.8}
                            onPress={handleResetCenter}
                        >
                            <TypedFeather name="crosshair" size={17} color={COLORS.primary} />
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Bottom Selected Address Sheet */}
                <View style={styles.bottomSheet}>
                    <View style={styles.addressCard}>
                        <View style={styles.addressIconBox}>
                            <TypedFeather name="map-pin" size={18} color={COLORS.primary} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                <Text style={styles.addressLabel}>Selected Location</Text>
                                {hasInteracted && (
                                    <Text style={styles.coordsBadge}>
                                        {selectedCoords.lat.toFixed(4)}, {selectedCoords.lng.toFixed(4)}
                                    </Text>
                                )}
                            </View>
                            {isReverseLoading ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                                    <ActivityIndicator size="small" color={COLORS.primary} style={{ marginRight: 6 }} />
                                    <Text style={styles.addressLoadingText}>Fetching address...</Text>
                                </View>
                            ) : (
                                <Text style={styles.addressText} numberOfLines={3}>
                                    {selectedAddress || 'Move the map or search above to pick a location'}
                                </Text>
                            )}
                        </View>
                    </View>

                    <TouchableOpacity
                        style={[styles.confirmBtn, !hasInteracted && styles.confirmBtnDisabled]}
                        activeOpacity={0.85}
                        onPress={handleConfirm}
                        disabled={!hasInteracted}
                    >
                        <TypedFeather name="check" size={18} color={COLORS.white} style={{ marginRight: 8 }} />
                        <Text style={styles.confirmBtnText}>Confirm Location</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: COLORS.white,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.borderColor,
        backgroundColor: COLORS.white,
    },
    headerBackBtn: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: COLORS.backgroundColor,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: {
        ...FONTS.h6,
        color: COLORS.title,
        flex: 1,
        textAlign: 'center',
        marginHorizontal: 8,
    },
    headerCloseBtn: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    searchWrapper: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        backgroundColor: COLORS.white,
        zIndex: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    searchBox: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 44,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 10,
        paddingHorizontal: 12,
        backgroundColor: '#f8fafc',
    },
    searchInput: {
        flex: 1,
        ...FONTS.fontSm,
        color: COLORS.title,
        paddingVertical: 0,
    },
    suggestionsDropdown: {
        marginTop: 6,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 10,
        backgroundColor: COLORS.white,
        maxHeight: 220,
        overflow: 'hidden',
        elevation: 6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.12,
        shadowRadius: 6,
    },
    suggestionRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 11,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    suggestionText: {
        ...FONTS.fontSm,
        color: COLORS.title,
        flex: 1,
        lineHeight: 18,
    },
    mapContainer: {
        flex: 1,
        position: 'relative',
        backgroundColor: '#eef2f6',
    },
    webView: {
        flex: 1,
        backgroundColor: '#eef2f6',
    },
    mapLoadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#f8fafc',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10,
    },
    mapLoadingText: {
        ...FONTS.fontSm,
        color: COLORS.label,
        marginTop: 8,
    },
    centerPinOverlay: {
        ...StyleSheet.absoluteFillObject,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 5,
    },
    pinWrapper: {
        alignItems: 'center',
        marginBottom: 50,
    },
    pinBubble: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.primary,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: COLORS.white,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    pinStem: {
        width: 4,
        height: 12,
        borderBottomLeftRadius: 2,
        borderBottomRightRadius: 2,
        backgroundColor: COLORS.primary,
        marginTop: -2,
    },
    pinShadow: {
        width: 14,
        height: 5,
        borderRadius: 7,
        backgroundColor: 'rgba(15, 23, 42, 0.25)',
        position: 'absolute',
        transform: [{ translateY: 1 }],
    },
    hintPill: {
        position: 'absolute',
        top: 12,
        alignSelf: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.94)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        zIndex: 6,
    },
    hintText: {
        ...FONTS.fontXs,
        color: COLORS.title,
        fontWeight: '600',
    },
    controlsCol: {
        position: 'absolute',
        right: 12,
        bottom: 16,
        gap: 6,
        zIndex: 6,
    },
    controlBtn: {
        width: 40,
        height: 40,
        borderRadius: 10,
        backgroundColor: COLORS.white,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.12,
        shadowRadius: 3,
    },
    bottomSheet: {
        backgroundColor: COLORS.white,
        borderTopWidth: 1,
        borderTopColor: COLORS.borderColor,
        paddingHorizontal: 14,
        paddingTop: 12,
        paddingBottom: 14,
        gap: 12,
    },
    addressCard: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
        backgroundColor: '#f8fafc',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 12,
        padding: 12,
    },
    addressIconBox: {
        width: 36,
        height: 36,
        borderRadius: 10,
        backgroundColor: '#eef2ff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    addressLabel: {
        ...FONTS.fontXs,
        fontWeight: '700',
        color: COLORS.label,
        textTransform: 'uppercase',
        letterSpacing: 0.4,
    },
    coordsBadge: {
        ...FONTS.fontXs,
        fontSize: 10,
        color: COLORS.primary,
        fontWeight: '600',
    },
    addressText: {
        ...FONTS.fontSm,
        color: COLORS.title,
        marginTop: 3,
        lineHeight: 19,
    },
    addressLoadingText: {
        ...FONTS.fontSm,
        color: COLORS.label,
        fontStyle: 'italic',
    },
    confirmBtn: {
        height: 48,
        borderRadius: 12,
        backgroundColor: COLORS.primary,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 2,
    },
    confirmBtnDisabled: {
        opacity: 0.55,
    },
    confirmBtnText: {
        ...FONTS.font,
        color: COLORS.white,
        fontWeight: '700',
    },
});

export default LocationPickerModal;
