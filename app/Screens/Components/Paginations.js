import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DefaultPagination from '../../components/Paginations/DefaultPagination';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import { COLORS, FONTS } from '../../constants/theme';
import Header from '../../layout/Header';
import RoundedPagination from '../../components/Paginations/RoundedPagination';

const Paginations = () => {

    return (
        <>
            <SafeAreaView style={{flex:1,backgroundColor:COLORS.backgroundColor}}>
                <Header title={'Paginations'} titleLeft leftIcon={'back'}/>
                <ScrollView>
                    <View style={GlobalStyleSheet.container}>
                        <View style={[GlobalStyleSheet.card,GlobalStyleSheet.shadow]}>
                            <View style={{borderBottomWidth:1,borderColor:COLORS.borderColor,paddingBottom:8,marginBottom:20}}>
                                <Text style={{...FONTS.h6,color:COLORS.title}}>Default Pagination</Text>
                            </View>

                            <DefaultPagination/>

                        </View>

                        <View style={[GlobalStyleSheet.card,GlobalStyleSheet.shadow]}>
                            <View style={{borderBottomWidth:1,borderColor:COLORS.borderColor,paddingBottom:8,marginBottom:20}}>
                                <Text style={{...FONTS.h6,color:COLORS.title}}>Rounded Pagination</Text>
                            </View>

                            <RoundedPagination/>

                        </View>

                        <View style={[GlobalStyleSheet.card,GlobalStyleSheet.shadow]}>
                            <View style={{borderBottomWidth:1,borderColor:COLORS.borderColor,paddingBottom:8,marginBottom:20}}>
                                <Text style={{...FONTS.h6,color:COLORS.title}}>Pagination Sizes</Text>
                            </View>

                            <View style={{marginBottom:15}}>
                                <DefaultPagination paginationLg/>
                            </View>
                            <View style={{marginBottom:15}}>
                                <DefaultPagination/>
                            </View>
                            <View style={{marginBottom:15}}>
                                <DefaultPagination paginationSm/>
                            </View>

                        </View>
                    </View>
                </ScrollView>
            </SafeAreaView>
        </>
    );
};

export default Paginations;