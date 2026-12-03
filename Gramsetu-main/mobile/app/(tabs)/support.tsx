import { View, Text, StyleSheet, ScrollView, Platform, TouchableOpacity, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../../context/LanguageContext';

export default function SupportScreen() {
    const { isKannada, isHindi } = useLanguage();

    const title = isKannada ? 'ಸಹಾಯ ಮತ್ತು ಸಂಪರ್ಕ' : isHindi ? 'सहायता और संपर्क' : 'Support';

    const contactOptions = [
        { 
            icon: 'call-outline', 
            title: isKannada ? 'ಕಿಸಾನ್ ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ' : isHindi ? 'किसान हेल्पलाइन पर कॉल करें' : 'Call Kisan Helpline', 
            sub: '1800-180-1551 (Toll-Free)', 
            color: '#16A34A',
            action: () => Linking.openURL('tel:18001801551')
        },
        { 
            icon: 'chatbubble-outline', 
            title: isKannada ? 'ಸಹಾಯಕರೊಂದಿಗೆ ಚಾಟ್ ಮಾಡಿ' : isHindi ? 'सहायक के साथ चैट करें' : 'Chat with Sahayak', 
            sub: isKannada ? 'ಬೆಳಿಗ್ಗೆ 9 ರಿಂದ ಸಂಜೆ 6 ರವರೆಗೆ ಲಭ್ಯ' : isHindi ? 'सुबह 9 से शाम 6 बजे तक उपलब्ध' : 'Available 9AM - 6PM', 
            color: '#0EA5E9',
            action: () => {}
        },
        { 
            icon: 'mail-outline', 
            title: isKannada ? 'ಇಮೇಲ್ ಬೆಂಬಲ' : isHindi ? 'ईमेल सहायता' : 'Email Support', 
            sub: 'help@gramsetu.in', 
            color: '#6366F1',
            action: () => Linking.openURL('mailto:help@gramsetu.in')
        },
    ];

    const faqTitle = isKannada ? 'ಪದೇ ಪದೇ ಕೇಳಲಾಗುವ ಪ್ರಶ್ನೆಗಳು' : isHindi ? 'अक्सर पूछे जाने वाले प्रश्न' : 'Frequently Asked Questions';
    
    const faqs = isKannada ? [
        '• ಧ್ವನಿ ಒಪ್ಪಂದವನ್ನು ಹೇಗೆ ರೆಕಾರ್ಡ್ ಮಾಡುವುದು?',
        '• ಬೆಲೆ ಮುನ್ಸೂಚನೆ ಯಾವಾಗ ಲಭ್ಯವಾಗುತ್ತದೆ?',
        '• ನನ್ನ ಹೊಲದ ಸ್ಥಳವನ್ನು ಹೇಗೆ ಬದಲಾಯಿಸುವುದು?'
    ] : isHindi ? [
        '• वॉयस एग्रीमेंट कैसे रिकॉर्ड करें?',
        '• मंडी भाव का पूर्वानुमान कब मिलेगा?',
        '• अपने खेत का स्थान कैसे बदलें?'
    ] : [
        '• How to record a voice contract?',
        '• When will I get the price prediction?',
        '• How to update my farm location?'
    ];

    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>{title}</Text>
            </View>
            
            {contactOptions.map((item, index) => (
                <TouchableOpacity key={index} style={styles.card} onPress={item.action} activeOpacity={0.7}>
                    <View style={[styles.iconBox, { backgroundColor: item.color + '15' }]}>
                        <Ionicons name={item.icon as any} size={28} color={item.color} />
                    </View>
                    <View style={styles.textBox}>
                        <Text style={styles.cardTitle}>{item.title}</Text>
                        <Text style={styles.cardSub}>{item.sub}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={20} color="#CBD5E1" />
                </TouchableOpacity>
            ))}

            <View style={styles.faqBox}>
                <Text style={styles.faqTitle}>{faqTitle}</Text>
                {faqs.map((q, idx) => (
                    <Text key={idx} style={styles.faqItem}>{q}</Text>
                ))}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8FAFC' },
    content: { 
        padding: 20, 
        paddingTop: Platform.OS === 'ios' ? 60 : 40,
        width: '100%',
        maxWidth: 960,
        alignSelf: 'center',
    },
    header: { marginBottom: 30, alignItems: 'center' },
    headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#0F172A' },
    card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 20, borderRadius: 24, marginBottom: 15, elevation: 2, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 10 },
    iconBox: { width: 56, height: 56, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
    textBox: { flex: 1, marginLeft: 15 },
    cardTitle: { fontSize: 16, fontWeight: 'bold', color: '#1E293B' },
    cardSub: { fontSize: 14, color: '#64748B', marginTop: 2 },
    faqBox: { marginTop: 30, padding: 20 },
    faqTitle: { fontSize: 18, fontWeight: 'bold', color: '#0F172A', marginBottom: 15 },
    faqItem: { fontSize: 15, color: '#475569', marginBottom: 12 }
});
