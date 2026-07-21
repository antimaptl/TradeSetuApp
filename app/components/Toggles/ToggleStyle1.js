import React, { useEffect, useState, useRef } from 'react';
import { TouchableOpacity, Animated } from 'react-native';
import { useTheme } from '@react-navigation/native';
import { COLORS, SIZES } from '../../constants/theme';

const ToggleStyle1 = (props) => {
    
    const {colors} = useTheme();

    const [active , setActive] = useState(false);

    const offset = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if(props.active){
            setActive(true);
            Animated.spring(offset, {
                toValue: 28,
                useNativeDriver: true,
            }).start();
        }
    },[props.active])

    return (
        <>
            <TouchableOpacity
                onPress={() => { 
                    props.onToggle && props.onToggle(active);
                    setActive(!active);
                    Animated.spring(offset, {
                        toValue: active ? 0 : 28,
                        useNativeDriver: true,
                    }).start();
                }}
                style={[{
                    height:32,
                    width:60,
                    backgroundColor : active ? COLORS.success : '#e8e9ea',
                    borderRadius:30,
                }]}
            >
                <Animated.View
                    style={[{
                        transform: [{ translateX: offset }]
                    }, {
                        height:28,
                        width:28,
                        backgroundColor:"#fff",
                        borderRadius:30,
                        top:2,
                        left:2,
                    }]}
                />
            </TouchableOpacity>
        </>
    );
};

export default ToggleStyle1;