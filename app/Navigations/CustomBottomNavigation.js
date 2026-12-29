import React from 'react';
import { Image, Text, TouchableOpacity, View, Animated } from 'react-native';
import { COLORS, FONTS, SIZES } from '../constants/theme';
import FeatherIcon from 'react-native-vector-icons/Feather';
import home from '../assets/images/icons/home.png';

import user from '../assets/images/icons/user.png';
import blog from '../assets/images/icons/blog.png';

const CustomBottomNavigation = ({ state, descriptors, navigation }) => {

    const offset = React.useRef(new Animated.Value(0)).current;
    const [barWidth, setBarWidth] = React.useState(SIZES.width);
    const tabCount = state.routes.length || 4;
    const tabWidth = barWidth / tabCount;

    React.useEffect(() => {
        Animated.timing(offset, {
            toValue: state.index * tabWidth,
            duration: 220,
            useNativeDriver: true,
        }).start();
    }, [state.index, tabWidth, offset]);

    return (
        <View
            onLayout={(e) => {
                const nextWidth = e.nativeEvent.layout.width;
                if (nextWidth > 0 && nextWidth !== barWidth) {
                    setBarWidth(nextWidth);
                }
            }}
            style={{
                height: 60,
                borderTopWidth: 1,
                borderColor: COLORS.borderColor,
                backgroundColor: COLORS.white,
                flexDirection: 'row',
                paddingTop: 4,
            }}
        >
            <Animated.View
                style={[{
                    transform: [{ translateX: offset }]
                }, {
                    width: `${100 / tabCount}%`,
                    position: 'absolute',
                    height: 5,
                    alignItems: 'center',
                    top: -1,
                    left: 0,
                }]}
            >
                <View
                    style={{
                        height: 5,
                        width: 65,
                        backgroundColor: COLORS.primary,
                        borderBottomLeftRadius: 4,
                        borderBottomRightRadius: 4,
                    }}
                />
            </Animated.View>
            {state.routes.map((route, index) => {

                const { options } = descriptors[route.key];
                const label =
                    options.tabBarLabel !== undefined
                        ? options.tabBarLabel
                        : options.title !== undefined
                            ? options.title
                            : route.name;

                const isFocused = state.index === index;

                const onPress = () => {
                    const event = navigation.emit({
                        type: 'tabPress',
                        target: route.key,
                        canPreventDefault: true,
                    });

                    if (!isFocused && !event.defaultPrevented) {
                        navigation.navigate({ name: route.name, merge: true });
                    }
                };

                return (
                    <View
                        key={index}
                        style={{
                            width: '25%',
                            alignItems: 'center',
                        }}
                    >
                        <TouchableOpacity
                            onPress={onPress}
                            style={{
                                alignItems: 'center',
                                paddingVertical: 9,
                            }}
                        >
                            {label === "Create Contract" ? (
                                <FeatherIcon
                                    name="plus-square"
                                    size={20}
                                    color={isFocused ? COLORS.primary : COLORS.title}
                                    style={{ marginBottom: 5 }}
                                />
                            ) : label === "Account" ? (
                                <FeatherIcon
                                    name="user"
                                    size={20}
                                    color={isFocused ? COLORS.primary : COLORS.title}
                                    style={{ marginBottom: 5 }}
                                />
                            ) : (
                                <Image
                                    style={{
                                        height: 20,
                                        width: 20,
                                        marginBottom: 5,
                                        tintColor: isFocused ? COLORS.primary : COLORS.title,
                                    }}
                                    source={
                                        label == "Home" ? home :
                                            label == "All Contracts" && blog
                                    }
                                />
                            )}
                            <Text style={{ ...FONTS.fontXs }}>{label}</Text>
                        </TouchableOpacity>
                    </View>
                )
            })}
        </View>
    );
};

export default CustomBottomNavigation;