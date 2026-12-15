import React from 'react';
import { Platform, Text, TouchableOpacity, View } from 'react-native';
import FeatherIcon from 'react-native-vector-icons/Feather';
import { COLORS, FONTS } from '../../constants/theme';
import UserAvatar from '../UserAvatar';

const HeaderStyle2 = (props) => {
    
    return (
        <>
            <View
                style={[{
                    shadowColor: "#000",
                    shadowOffset: {
                        width: 2,
                        height: 2,
                    },
                    shadowOpacity: .1,
                    shadowRadius: 5,
                },Platform.OS === "ios" && {
                    backgroundColor:COLORS.white,
                }]}
            >
                <View style={{
                    height:50,
                    backgroundColor: COLORS.white,
                    flexDirection:'row',
                    alignItems:'center',
                    paddingHorizontal:15,
                }}>
                    <TouchableOpacity
                        style={{
                            height:40,
                            width:40,
                            alignItems:'center',
                            justifyContent:'center',
                            borderRadius:COLORS.radius,
                            marginRight:10,
                        }}
                    >
                        <FeatherIcon size={20} color={COLORS.title} name='menu'/>
                    </TouchableOpacity>
                    <Text style={{...FONTS.h5,color:COLORS.title,flex:1}}>{props.title}</Text>
                    <TouchableOpacity
                        style={{
                            height:40,
                            width:40,
                            alignItems:'center',
                            justifyContent:'center',
                        }}
                    >
                        <View
                            style={{
                                position:'absolute',
                                bottom:8,
                                right:8,
                                zIndex:1,
                                borderWidth:2,
                                borderColor:COLORS.white,
                                backgroundColor:COLORS.success,
                                height:12,
                                width:12,
                                borderRadius:10,
                            }}
                        />
                        <UserAvatar 
                            size={32}
                        />
                    </TouchableOpacity>
                </View>
            </View>
        </>
    );
};



export default HeaderStyle2;