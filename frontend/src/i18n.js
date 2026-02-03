import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        fallbackLng: 'en',
        interpolation: {
            escapeValue: false,
        },
        resources: {
            en: {
                translation: {
                    dashboard: "Dashboard",
                    assessment: "Assessment",
                    upload: "Upload",
                    settings: "Settings",
                    score: "Financial Health Score",
                    risk: "Risk Level",
                    metrics: "Key Metrics",
                    insights: "AI Insights",
                    actions: "Recommended Actions",
                    recommendation: "Strategic Product",
                    working_capital: "Working Capital",
                    forecasting: "6-Month Forecast",
                    tax: "Tax Estimates",
                    banking: "Connected Accounts",
                    gst: "GST Compliance",
                    download_report: "Download Report",
                    upload_data: "Upload Financial Records",
                    drag_drop: "Drag and drop your CSV or Excel files here",
                    or_browse: "or browse files",
                    Monthly: "Monthly",
                    Quarterly: "Quarterly",
                    Yearly: "Yearly",
                    total_revenue: "Total Revenue",
                    net_profit: "Net Profit",
                    cash_balance: "Cash Balance",
                    performance_index: "Performance Index"
                }
            },
            hi: {
                translation: {
                    dashboard: "डैशबोर्ड",
                    assessment: "मूल्यांकन",
                    upload: "अपलोड",
                    settings: "सेटिंग्स",
                    score: "वित्तीय स्वास्थ्य स्कोर",
                    risk: "जोखिम स्तर",
                    metrics: "प्रमुख मेट्रिक्स",
                    insights: "एआई अंतर्दृष्टि",
                    actions: "अनुशंसित कार्य",
                    recommendation: "रणनीतिक उत्पाद",
                    working_capital: "कार्यशील पूंजी",
                    forecasting: "6-महीने का पूर्वानुमान",
                    tax: "कर अनुमान",
                    banking: "जुड़े हुए खाते",
                    gst: "जीएसटी अनुपालन",
                    download_report: "रिपोर्ट डाउनलोड करें",
                    upload_data: "वित्तीय रिकॉर्ड अपलोड करें",
                    drag_drop: "अपनी CSV या Excel फाइलें यहां खींचें और छोड़ें",
                    or_browse: "या फाइलें चुनें",
                    Monthly: "मासिक",
                    Quarterly: "त्रैमासिक",
                    Yearly: "वार्षिक",
                    total_revenue: "कुल राजस्व",
                    net_profit: "शुद्ध लाभ",
                    cash_balance: "नकद शेष",
                    performance_index: "प्रदर्शन सूचकांक"
                }
            }
        }
    });

export default i18n;
