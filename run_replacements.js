const fs = require('fs');
const file = 'c:\\MyProjects\\TradeSetu\\app\\Screens\\Invoice\\SendNewInvoice.js';
let content = fs.readFileSync(file, 'utf8');

// 1. Replace states
content = content.replace(
    /const \[invoiceType, setInvoiceType\] = useState\('Proforma Invoice'\);\s+const \[invoiceNo, setInvoiceNo\] = useState\(''\);\s+const \[invoiceAmount, setInvoiceAmount\] = useState\(''\);\s+const \[invoiceDate, setInvoiceDate\] = useState\(''\); \/\/ YYYY-MM-DD\s+const \[paymentDueDate, setPaymentDueDate\] = useState\(''\); \/\/ YYYY-MM-DD/,
    `const [invoiceDate, setInvoiceDate] = useState(''); // YYYY-MM-DD
    const [paymentDueDate, setPaymentDueDate] = useState(''); // YYYY-MM-DD

    const [invoiceCommodityDetails, setInvoiceCommodityDetails] = useState([]);
    const [contractValue, setContractValue] = useState(0);
    const [advancePaymentMethod, setAdvancePaymentMethod] = useState("percentage");
    const [advancePercentage, setAdvancePercentage] = useState(20);
    const [advanceAmount, setAdvanceAmount] = useState(0);`
);

// 2. Add helpers right before 'useEffect(() => { dispatch(getAllPartiesRequest());'
content = content.replace(
    /\/\/ Fetch initial data on mount/,
    `// --- Helpers ---
    const convertToKG = (quantity, unit) => {
        const conversions = { 'Quintal': 100, 'Metric Ton': 1000, 'KG': 1, 'Liter': 1 };
        return quantity * (conversions[unit] || 1);
    }

    const getContractCommodities = contract => contract?.commodityDetails || contract?.commodity_details || [];

    const calculateContractValue = commodities => {
        if (!commodities || commodities.length === 0) return 0;
        return commodities.reduce((total, commodity) => {
            const quantity = parseFloat(commodity.quantity) || 0;
            const price = parseFloat(commodity.price) || 0;
            const quantityUnit = commodity.quantity_unit || 'Quintal';
            const priceUnit = commodity.price_unit || 'Quintal';
            const quantityInKG = convertToKG(quantity, quantityUnit);
            const pricePerKG = price / convertToKG(1, priceUnit);
            return total + (quantityInKG * pricePerKG);
        }, 0);
    }

    const calculateContractValueFromInvoiceRows = rows => {
        if (!rows || rows.length === 0) return 0;
        return rows.reduce((total, item) => {
            if (!item.selected) return total;
            const quantity = parseFloat(item.invoice_quantity) || 0;
            if (!quantity) return total;
            const price = parseFloat(item.price) || 0;
            const quantityUnit = item.quantity_unit || 'Quintal';
            const priceUnit = item.price_unit || 'Quintal';
            const quantityInKG = convertToKG(quantity, quantityUnit);
            const pricePerKG = price / convertToKG(1, priceUnit);
            return total + (quantityInKG * pricePerKG);
        }, 0);
    }

    useEffect(() => {
        setContractValue(calculateContractValueFromInvoiceRows(invoiceCommodityDetails));
    }, [invoiceCommodityDetails]);

    useEffect(() => {
        if (advancePaymentMethod === 'percentage') {
            setAdvanceAmount((contractValue * (parseFloat(advancePercentage) || 0)) / 100);
        } else if (advancePaymentMethod === 'amount') {
            setAdvancePercentage(contractValue > 0 ? ((parseFloat(advanceAmount) || 0) / contractValue) * 100 : 0);
        }
    }, [advancePaymentMethod, contractValue, advancePercentage, advanceAmount]);

    const handleToggleInvoiceCommodity = index => {
        setInvoiceCommodityDetails(prev => {
            const next = [...prev];
            next[index] = { ...next[index], selected: !next[index].selected };
            return next;
        });
    }

    const handleInvoiceCommodityQuantityChange = (index, value) => {
        setInvoiceCommodityDetails(prev => {
            const next = [...prev];
            next[index] = { ...next[index], invoice_quantity: value };
            return next;
        });
    }

    // Fetch initial data on mount`
);

// 3. Reset form fields in useEffect
content = content.replace(
    /setInvoiceType\('Proforma Invoice'\);\s+setInvoiceNo\(''\);\s+setInvoiceAmount\(''\);\s+setInvoiceDate\(''\);\s+setPaymentDueDate\(''\);\s+setUploadedImage\(null\);\s+setSelectedContract\(null\);/,
    `setInvoiceDate('');
            setPaymentDueDate('');
            setUploadedImage(null);
            setSelectedContract(null);
            setInvoiceCommodityDetails([]);`
);

// 4. Update handleOpenInvoiceModal
content = content.replace(
    /const handleOpenInvoiceModal = \(contract\) => \{\s+setSelectedContract\(contract\);\s+setInvoiceModalVisible\(true\);\s+Animated.timing\(slideAnim, \{\s+toValue: 0,\s+duration: 400,\s+useNativeDriver: true,\s+easing: Easing.out\(Easing.ease\),\s+\}\).start\(\);\s+\}/,
    `const handleOpenInvoiceModal = (contract) => {
        setSelectedContract(contract);
        
        const commodities = getContractCommodities(contract);
        const calculatedValue = calculateContractValue(commodities);
        
        const invoiceRows = commodities.map((commodity, index) => {
            const availableQuantity = parseFloat(commodity.quantity) || 0;
            return {
                local_id: commodity.id || commodity.contract_commodity_detail_id || \`\${index}\`,
                contract_commodity_detail_id: commodity.id || commodity.contract_commodity_detail_id,
                commodity_name: commodity.commodity_name || 'N/A',
                commodity_variety_name: commodity.commodity_variety_name || 'N/A',
                quantity_unit: commodity.quantity_unit || '',
                price_unit: commodity.price_unit || '',
                price: commodity.price || 0,
                available_quantity: availableQuantity,
                invoice_quantity: availableQuantity.toString(),
                selected: true,
            };
        });

        setInvoiceCommodityDetails(invoiceRows);
        setContractValue(calculatedValue);
        
        setAdvancePaymentMethod('percentage');
        setAdvancePercentage(20);
        setAdvanceAmount((calculatedValue * 20) / 100);

        setInvoiceModalVisible(true);
        Animated.timing(slideAnim, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
            easing: Easing.out(Easing.ease),
        }).start();
    }`
);

// 5. Update handleSubmitInvoice
content = content.replace(
    /if \(!selectedContract\) \{\s+alert\('No contract selected'\);\s+return;\s+\}\s+if \(!invoiceNo.trim\(\)\) \{\s+alert\('Please enter invoice number'\);\s+return;\s+\}\s+if \(!invoiceAmount.trim\(\)\) \{\s+alert\('Please enter invoice amount'\);\s+return;\s+\}\s+if \(!invoiceDate\) \{\s+alert\('Please select invoice date'\);\s+return;\s+\}\s+if \(!paymentDueDate\) \{\s+alert\('Please select payment due date'\);\s+return;\s+\}\s+\/\/ Prepare invoice data\s+const invoiceData = \{\s+contract_number: selectedContract.contract_number \|\| selectedContract.id,\s+contract_id: selectedContract.id,\s+type_of_invoice: invoiceType,\s+invoice_no: invoiceNo.trim\(\),\s+invoiced_amount: parseFloat\(invoiceAmount\),\s+invoice_date: invoiceDate,\s+payment_due_date: paymentDueDate,\s+upload_invoice: uploadedImage \|\| null,\s+\};/,
    `if (!selectedContract) {
            alert('No contract selected');
            return;
        }

        const selectedCommodities = invoiceCommodityDetails
            .filter(item => item.selected)
            .map(item => ({
                contract_commodity_detail_id: item.contract_commodity_detail_id,
                quantity: parseFloat(item.invoice_quantity) || 0,
            }))
            .filter(item => item.contract_commodity_detail_id && item.quantity > 0);

        if (selectedCommodities.length === 0) {
            alert('Select at least one commodity and enter a valid quantity.');
            return;
        }

        const invoiceData = {
            contract_id: parseInt(selectedContract.id),
            invoice_type: 'Proforma Invoice',
            invoiceCommodityDetails: selectedCommodities,
            contract_value: parseFloat(contractValue),
            advance_payment_input_method: advancePaymentMethod,
            advance_percentage: parseFloat(Number(advancePercentage).toFixed(2)),
            advance_amount: parseFloat(Number(advanceAmount).toFixed(2)),
        };

        if (invoiceDate) invoiceData.invoice_date = invoiceDate;
        if (paymentDueDate) invoiceData.payment_due_date = paymentDueDate;
        if (uploadedImage) invoiceData.upload_invoice = uploadedImage;`
);

// 6. Update JSX Modal
content = content.replace(
    /\{\/\* Options \*\/\}[\\s\\S]*?<View style=\{GlobalStyleSheet.inputGroup\}>\s+<Text style=\{GlobalStyleSheet.label\}>Invoiced Amount \(Rs\)<\/Text>\s+<CustomInput placeholder="Enter Amount" value=\{invoiceAmount\} onChangeText=\{setInvoiceAmount\} keyboardType="numeric" \/>\s+<\/View>/,
    `{/* Commodities Table */}
                            <Text style={{ ...FONTS.h6, marginBottom: 12, color: COLORS.title, fontSize: 16 }}>Commodities</Text>
                            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 15 }}>
                                <View>
                                    <View style={{ flexDirection: 'row', backgroundColor: COLORS.light, paddingVertical: 8, paddingHorizontal: 5, borderRadius: 5 }}>
                                        <Text style={{ ...FONTS.fontSm, ...FONTS.fontBold, color: COLORS.title, width: 40, textAlign: 'center' }}>Select</Text>
                                        <Text style={{ ...FONTS.fontSm, ...FONTS.fontBold, color: COLORS.title, width: 100 }}>Commodity</Text>
                                        <Text style={{ ...FONTS.fontSm, ...FONTS.fontBold, color: COLORS.title, width: 100 }}>Available Qty</Text>
                                        <Text style={{ ...FONTS.fontSm, ...FONTS.fontBold, color: COLORS.title, width: 100 }}>Invoice Qty</Text>
                                        <Text style={{ ...FONTS.fontSm, ...FONTS.fontBold, color: COLORS.title, width: 80 }}>Price</Text>
                                        <Text style={{ ...FONTS.fontSm, ...FONTS.fontBold, color: COLORS.title, width: 100, textAlign: 'right' }}>Line Value</Text>
                                    </View>
                                    
                                    {invoiceCommodityDetails.map((item, index) => {
                                        const qtyInKg = convertToKG(parseFloat(item.invoice_quantity) || 0, item.quantity_unit || 'Quintal');
                                        const pricePerKg = (parseFloat(item.price) || 0) / convertToKG(1, item.price_unit || 'Quintal');
                                        const lineValue = qtyInKg * pricePerKg;

                                        return (
                                            <View key={item.local_id} style={{ flexDirection: 'row', paddingVertical: 10, paddingHorizontal: 5, borderBottomWidth: 1, borderBottomColor: COLORS.borderColor, alignItems: 'center' }}>
                                                <TouchableOpacity onPress={() => handleToggleInvoiceCommodity(index)} style={{ width: 40, alignItems: 'center' }}>
                                                    <View style={{ height: 18, width: 18, borderRadius: 3, borderWidth: 1, borderColor: item.selected ? COLORS.primary : COLORS.text, backgroundColor: item.selected ? COLORS.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                                                        {item.selected && <Feather name="check" size={14} color={COLORS.white} />}
                                                    </View>
                                                </TouchableOpacity>
                                                
                                                <View style={{ width: 100 }}>
                                                    <Text style={{ ...FONTS.fontSm, color: COLORS.text }}>{item.commodity_name}</Text>
                                                    <Text style={{ ...FONTS.fontXs, color: COLORS.textLight }}>{item.commodity_variety_name}</Text>
                                                </View>
                                                
                                                <Text style={{ ...FONTS.fontSm, color: COLORS.text, width: 100 }}>{item.available_quantity} {item.quantity_unit}</Text>
                                                
                                                <View style={{ width: 100, paddingRight: 10 }}>
                                                    <TextInput 
                                                        style={{ borderWidth: 1, borderColor: COLORS.borderColor, borderRadius: 5, paddingVertical: 4, paddingHorizontal: 8, ...FONTS.fontSm, color: COLORS.title }}
                                                        keyboardType="numeric"
                                                        value={item.invoice_quantity}
                                                        onChangeText={(val) => handleInvoiceCommodityQuantityChange(index, val)}
                                                        editable={item.selected}
                                                    />
                                                </View>
                                                
                                                <Text style={{ ...FONTS.fontSm, color: COLORS.text, width: 80 }}>{item.price} / {item.price_unit}</Text>
                                                
                                                <Text style={{ ...FONTS.fontSm, color: COLORS.title, width: 100, textAlign: 'right' }}>₹{lineValue.toFixed(2)}</Text>
                                            </View>
                                        );
                                    })}
                                </View>
                            </ScrollView>

                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20, padding: 10, backgroundColor: COLORS.primaryLight, borderRadius: 8 }}>
                                <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.title }}>Contract Value</Text>
                                <Text style={{ ...FONTS.font, ...FONTS.fontBold, color: COLORS.primary }}>₹{contractValue.toFixed(2)}</Text>
                            </View>

                            <Text style={{ ...FONTS.h6, marginBottom: 12, color: COLORS.title, fontSize: 16 }}>Advance Payment Options</Text>
                            <View style={{ flexDirection: 'row', marginBottom: 15 }}>
                                <TouchableOpacity onPress={() => setAdvancePaymentMethod('percentage')} style={{ flexDirection: 'row', alignItems: 'center', marginRight: 20 }}>
                                    <View style={{ height: 18, width: 18, borderRadius: 9, borderWidth: 1, borderColor: advancePaymentMethod === 'percentage' ? COLORS.primary : COLORS.text, alignItems: 'center', justifyContent: 'center', marginRight: 8 }}>
                                        {advancePaymentMethod === 'percentage' && <View style={{ height: 10, width: 10, borderRadius: 5, backgroundColor: COLORS.primary }} />}
                                    </View>
                                    <Text style={{ ...FONTS.font, color: COLORS.text }}>Percentage (%)</Text>
                                </TouchableOpacity>
                                
                                <TouchableOpacity onPress={() => setAdvancePaymentMethod('amount')} style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <View style={{ height: 18, width: 18, borderRadius: 9, borderWidth: 1, borderColor: advancePaymentMethod === 'amount' ? COLORS.primary : COLORS.text, alignItems: 'center', justifyContent: 'center', marginRight: 8 }}>
                                        {advancePaymentMethod === 'amount' && <View style={{ height: 10, width: 10, borderRadius: 5, backgroundColor: COLORS.primary }} />}
                                    </View>
                                    <Text style={{ ...FONTS.font, color: COLORS.text }}>Amount (₹)</Text>
                                </TouchableOpacity>
                            </View>

                            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 15 }}>
                                <View style={{ flex: 1 }}>
                                    <Text style={{ ...GlobalStyleSheet.label, fontSize: 12 }}>Advance %</Text>
                                    <TextInput 
                                        style={{ borderWidth: 1, borderColor: COLORS.borderColor, borderRadius: SIZES.radius, paddingHorizontal: 15, height: 48, ...FONTS.font, color: COLORS.title, backgroundColor: advancePaymentMethod === 'amount' ? COLORS.background : COLORS.white }}
                                        keyboardType="numeric"
                                        value={advancePercentage.toString()}
                                        onChangeText={(val) => { setAdvancePercentage(val); setAdvancePaymentMethod('percentage'); }}
                                    />
                                </View>
                                <View style={{ flex: 1 }}>
                                    <Text style={{ ...GlobalStyleSheet.label, fontSize: 12 }}>Advance Amount (₹)</Text>
                                    <TextInput 
                                        style={{ borderWidth: 1, borderColor: COLORS.borderColor, borderRadius: SIZES.radius, paddingHorizontal: 15, height: 48, ...FONTS.font, color: COLORS.title, backgroundColor: advancePaymentMethod === 'percentage' ? COLORS.background : COLORS.white }}
                                        keyboardType="numeric"
                                        value={advanceAmount.toString()}
                                        onChangeText={(val) => { setAdvanceAmount(val); setAdvancePaymentMethod('amount'); }}
                                    />
                                </View>
                            </View>`
);

fs.writeFileSync(file, content);
console.log('Replacements completed successfully.');
