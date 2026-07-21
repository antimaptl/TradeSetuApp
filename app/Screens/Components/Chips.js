import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FeatherIcon from 'react-native-vector-icons/Feather';
import Header from '../../layout/Header';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import { COLORS, FONTS, IMAGES, SIZES } from '../../constants/theme';
import Chip from '../../components/Chip';

const Chips = () => {


    return (
        <>
            <SafeAreaView style={{flex:1,backgroundColor:COLORS.backgroundColor}}>
                <Header 
                    titleLeft
                    title={'Chips'}
                    leftIcon={'back'}
                />
                <ScrollView>
                    <View style={GlobalStyleSheet.container}>
                        <View style={[GlobalStyleSheet.card,GlobalStyleSheet.shadow]}>
                            <View style={{marginBottom:15}}>
                                <Text style={{...FONTS.h6,lineHeight:18,marginBottom:2,color:COLORS.title}}>Light Mode</Text>
                            </View>
                            <View style={{flexDirection:'row'}}>
                                <Chip 
                                    style={{marginRight:8}}
                                    color={COLORS.success}
                                    icon={<FeatherIcon name='check' size={18} color={COLORS.white}/>}
                                    title={'All good'}
                                />
                                <Chip 
                                    style={{marginRight:8}}
                                    color={COLORS.danger}
                                    icon={<FeatherIcon name='x' size={18} color={COLORS.white}/>}
                                    title={'Error'}
                                />
                                <Chip 
                                    style={{marginRight:8}}
                                    useAvatar
                                    title={'Profile'}
                                />
                            </View>
                        </View>

                        <View style={[GlobalStyleSheet.card,GlobalStyleSheet.shadow]}>
                            <View style={{marginBottom:15}}>
                                <Text style={{...FONTS.h6,lineHeight:18,marginBottom:2,color:COLORS.title}}>Dark Mode</Text>
                            </View>
                            <View style={{flexDirection:'row'}}>
                                <Chip 
                                    darkMode
                                    style={{marginRight:8}}
                                    color={COLORS.success}
                                    icon={<FeatherIcon name='check' dark size={18} color={COLORS.white}/>}
                                    title={'All good'}
                                />
                                <Chip 
                                    darkMode
                                    style={{marginRight:8}}
                                    color={COLORS.danger}
                                    icon={<FeatherIcon name='x' size={18} color={COLORS.white}/>}
                                    title={'Error'}
                                />
                                <Chip 
                                    darkMode
                                    style={{marginRight:8}}
                                    useAvatar
                                    title={'Profile'}
                                />
                            </View>
                        </View>

                        <View style={[GlobalStyleSheet.card,GlobalStyleSheet.shadow]}>
                            <View style={{marginBottom:15}}>
                                <Text style={{...FONTS.h6,lineHeight:18,marginBottom:2,color:COLORS.title}}>Diffrent Sizes</Text>
                            </View>
                            <View style={{flexDirection:'row',alignItems:'center'}}>
                                <Chip 
                                    style={{marginRight:8}}
                                    chipLarge
                                    icon={<FeatherIcon name='settings' size={16} color={COLORS.white}/>}
                                    title={'Large'}
                                />
                                <Chip 
                                    style={{marginRight:8}}
                                    icon={<FeatherIcon name='settings' size={16} color={COLORS.white}/>}
                                    title={'Default'}
                                />
                                <Chip 
                                    style={{marginRight:8}}
                                    chipSmall
                                    icon={<FeatherIcon name='settings' size={16} color={COLORS.white}/>}
                                    title={'Small'}
                                />
                            </View>
                        </View>

                    </View>
                </ScrollView>
            </SafeAreaView>
        </>
    );
};


export default Chips;