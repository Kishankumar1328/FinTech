import React from 'react';
import { useTranslation } from 'react-i18next';

export default function LanguageSelector() {
    const { i18n } = useTranslation();

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
    };

    return (
        <div className="flex items-center space-x-2 bg-slate-800/50 p-1 rounded-lg border border-slate-700">
            <button
                onClick={() => changeLanguage('en')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${i18n.language === 'en'
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
                        : 'text-slate-400 hover:text-white hover:bg-slate-700'
                    }`}
            >
                EN
            </button>
            <button
                onClick={() => changeLanguage('hi')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${i18n.language === 'hi'
                        ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/20'
                        : 'text-slate-400 hover:text-white hover:bg-slate-700'
                    }`}
            >
                हिन्दी
            </button>
        </div>
    );
}
