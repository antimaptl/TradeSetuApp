import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Header from '../../layout/Header';
import { GlobalStyleSheet } from '../../constants/StyleSheet';
import { COLORS, FONTS } from '../../constants/theme';
import ClassicAccordion from '../../components/Accordion/ClassicAccordion';
import AccordionHighlight from '../../components/Accordion/AccordionHighlight';
import AccordionSeprator from '../../components/Accordion/AccordionSeprator';

const AccordionScreen = () => {

    return (
        <>
            <SafeAreaView style={{flex:1,backgroundColor:COLORS.backgroundColor}}>
                <Header 
                    titleLeft 
                    title={'Accordions'} 
                    leftIcon={'back'}
                />
                <ScrollView>
                    <View style={GlobalStyleSheet.container}>
                        <View style={[GlobalStyleSheet.card,GlobalStyleSheet.shadow]}>
                            <View style={{marginBottom:15}}>
                                <Text style={{...FONTS.h6,lineHeight:18,marginBottom:2,color:COLORS.title}}>Classic Accordion</Text>
                                <Text style={{...FONTS.fontSm,color:COLORS.text}}>You can use accordion with icon or without icon.</Text>
                            </View>
                            <ClassicAccordion/>
                        </View>
                        <View style={[GlobalStyleSheet.card,GlobalStyleSheet.shadow]}>
                            <View style={{marginBottom:20}}>
                                <Text style={{...FONTS.h6,lineHeight:18,marginBottom:2,color:COLORS.title}}>Accordion Highlight</Text>
                                <Text style={{...FONTS.fontSm,color:COLORS.text}}>You can use accordion with icon or without icon.</Text>
                            </View>
                            <AccordionHighlight/>
                        </View>
                        <View style={[GlobalStyleSheet.card,GlobalStyleSheet.shadow]}>
                            <View style={{marginBottom:20}}>
                                <Text style={{...FONTS.h6,lineHeight:18,marginBottom:2,color:COLORS.title}}>Accordion Seprator</Text>
                                <Text style={{...FONTS.fontSm,color:COLORS.text}}>You can use accordion with icon or without icon.</Text>
                            </View>
                            <AccordionSeprator/>
                        </View>
                    </View>
                </ScrollView>
            </SafeAreaView>
        </>
    );
};

export default AccordionScreen;