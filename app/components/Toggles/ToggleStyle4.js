import React, { useState, useRef } from 'react';
import { TouchableOpacity, View, Animated } from 'react-native';
import { COLORS } from '../../constants/theme';

const ToggleStyle4 = () => {
    
    const [active , setActive] = useState(false);

    const offset = useRef(new Animated.Value(0)).current;

    return (
        <View
            style={{
                height:32,
                justifyContent:'center',
            }}
        >
            <TouchableOpacity
                onPress={() => { 
                    setActive(!active);
                    Animated.spring(offset, {
                        toValue: active ? 0 : 30,
                        useNativeDriver: true,
                    }).start();
                }}
                style={[{
                    height:17,
                    width:55,
                    backgroundColor : active ? COLORS.primary : '#aab2bd',
                    borderRadius:30,
                }]}
            >
                <Animated.View
                    style={[{
                        transform: [{ translateX: offset }]
                    }, {
                        height:28,
                        width:28,
                        backgroundColor: active ? COLORS.primary : COLORS.white,
                        borderRadius:30,
                        borderWidth:1,
                        borderColor:active ? COLORS.primary : COLORS.borderColor,
                        top:-5,
                        left:-2,
                        shadowColor: "rgba(0,0,0,.6)",
                        shadowOffset: {
                            width: 0,
                            height: 4,
                        },
                        shadowOpacity: 0.30,
                        shadowRadius: 4.65,

                        elevation: 8,
                    }]}
                />
            </TouchableOpacity>
        </View>
    );
};

export default ToggleStyle4;