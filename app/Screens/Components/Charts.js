import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../../layout/Header';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import { COLORS, FONTS } from '../../constants/theme';
import BasicLineChart from '../../components/Charts/LineChart';
import BasicBarChart from '../../components/Charts/BarChart';
import BasicPieChart from '../../components/Charts/PieChart';

const Charts = () => {

    return (
        <>
            <SafeAreaView style={{flex:1,backgroundColor:COLORS.backgroundColor}}>
                <Header 
                    titleLeft
                    title={'Charts'} 
                    leftIcon={'back'}
                />
                <ScrollView>
                    <View style={GlobalStyleSheet.container}>
                        <View style={[GlobalStyleSheet.card,GlobalStyleSheet.shadow]}>
                            <View style={{marginBottom:15}}>
                                <Text style={{...FONTS.h6,lineHeight:18,marginBottom:2,color:COLORS.title}}>Line Chart</Text>
                            </View>
                            <BasicLineChart/>
                        </View>

                        <View style={[GlobalStyleSheet.card,GlobalStyleSheet.shadow]}>
                            <View style={{marginBottom:15}}>
                                <Text style={{...FONTS.h6,lineHeight:18,marginBottom:2,color:COLORS.title}}>Bar Chart</Text>
                            </View>

                            <BasicBarChart/>

                        </View>

                        <View style={[GlobalStyleSheet.card,GlobalStyleSheet.shadow]}>
                            <View style={{marginBottom:15}}>
                                <Text style={{...FONTS.h6,lineHeight:18,marginBottom:2,color:COLORS.title}}>Pie Chart</Text>
                            </View>
                            
                            <BasicPieChart/>

                        </View>
                       
                    </View>
                </ScrollView>
            </SafeAreaView>
        </>
    );
};

export default Charts;