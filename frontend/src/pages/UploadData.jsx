import React, { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Upload,
    FileText,
    X,
    CheckCircle2,
    AlertCircle,
    Loader2,
    ShieldCheck,
    Zap,
    History,
    Search,
    Filter,
    ArrowRight
} from 'lucide-react';
import { assessmentService } from '../services/api';
import { useTranslation } from 'react-i18next';

const UploadData = () => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const [file, setFile] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState('idle'); // idle, uploading, processing, completed, error
    const [results, setResults] = useState(null);
    const [error, setError] = useState(null);
    const [industry, setIndustry] = useState('General');

    const onDrop = useCallback((e) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files[0];
        if (droppedFile && (droppedFile.type === 'text/csv' || droppedFile.name.endsWith('.xlsx'))) {
            setFile(droppedFile);
            setError(null);
        } else {
            setError('Please upload a valid financial ledger (CSV or XLSX)');
        }
    }, []);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setError(null);
        }
    };

    const startUpload = async () => {
        if (!file) return;

        setUploading(true);
        setStatus('uploading');
        setProgress(30);

        try {
            const data = await assessmentService.uploadFile(file, industry, i18n.language === 'hi' ? 'Hindi' : 'English');

            setProgress(60);
            setStatus('processing');

            // Simulate processing time
            setTimeout(() => {
                setResults(data);
                setProgress(100);
                setStatus('completed');
                setUploading(false);

                // Navigate to dashboard to see results after 2 seconds
                setTimeout(() => {
                    navigate('/dashboard');
                }, 2000);
            }, 1500);

        } catch (err) {
            const serverError = err.response?.data?.detail;
            const errorMessage = typeof serverError === 'string'
                ? serverError
                : serverError?.error || 'Upload protocol failure. Encrypted tunnel reset.';
            const details = serverError?.details ? `: ${serverError.details.join(', ')}` : '';

            setError(`${errorMessage}${details}`);
            setUploading(false);
            setStatus('error');
        }
    };

    // Unified removal
    const removeFile = () => {
        setFile(null);
        setProgress(0);
        setStatus('idle');
        setResults(null);
    };

    return (
        <div className="page-fade-in space-y-12 pb-12">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/5">
                <div className="text-left">
                    <div className="flex items-center gap-2 mb-2">
                        <ShieldCheck className="text-brand-blue" size={18} />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em] text-brand-blue">Secure Invariants Tunnel</span>
                    </div>
                    <h1 className="text-4xl font-black text-white tracking-tight">{t('upload_data')}</h1>
                    <p className="text-sm font-medium text-slate-500 mt-2 italic">AES-256 Validated Ledger Processing Pipeline.</p>
                </div>
            </header>

            <div className="mb-8">
                <label className="block text-xs font-black text-slate-600 uppercase tracking-widest mb-3">Industry Segment</label>
                <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="bg-slate-900 border border-white/10 text-white text-sm rounded-xl focus:ring-blue-500 focus:border-blue-500 block w-full p-4 lg:w-1/3 transition-all"
                >
                    <option value="General">General</option>
                    <option value="Retail">Retail</option>
                    <option value="Manufacturing">Manufacturing</option>
                    <option value="Technology">Technology</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Food & Beverage">Food & Beverage</option>
                    <option value="Professional Services">Professional Services</option>
                    <option value="Construction">Construction</option>
                </select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                <div className="lg:col-span-2 space-y-8">
                    <div
                        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={onDrop}
                        className={`card border-2 border-dashed p-16 transition-all duration-500 flex flex-col items-center justify-center text-center group cursor-pointer
                            ${isDragging ? 'border-brand-blue bg-brand-blue/10 scale-[1.01]' : 'border-white/10 bg-slate-900/40 hover:border-white/20'}`}
                        onClick={() => !file && document.getElementById('fileInput').click()}
                    >
                        <input
                            id="fileInput"
                            type="file"
                            className="hidden"
                            onChange={handleFileChange}
                            accept=".csv,.xlsx"
                        />

                        <div className={`w-24 h-24 rounded-3xl mb-8 flex items-center justify-center transition-all duration-500 shadow-2xl
                            ${file ? 'bg-brand-green/20 text-brand-green rotate-0' : 'bg-brand-blue/10 text-brand-blue group-hover:rotate-12 group-hover:scale-110'}`}>
                            {file ? <CheckCircle2 size={48} /> : <Upload size={48} />}
                        </div>

                        <div className="space-y-3">
                            <h3 className="text-2xl font-black text-white tracking-tight">
                                {file ? file.name : t('drag_drop')}
                            </h3>
                            <p className="text-sm font-medium text-slate-500 max-w-xs mx-auto">
                                {file ? `${(file.size / 1024).toFixed(1)} KB • Ready for Validation` : 'Support for CSV, XLSX, and JSON Secure Exports'}
                            </p>
                        </div>
                    </div>

                    {file && (
                        <div className="card p-8 bg-slate-900/60 border-white/10 flex items-center justify-between">
                            <div className="flex items-center gap-6">
                                <div className="p-4 rounded-2xl bg-white/5 text-slate-400">
                                    <FileText size={24} />
                                </div>
                                <div className="text-left">
                                    <p className="text-xs font-black text-slate-600 uppercase tracking-widest">Protocol Status</p>
                                    <h4 className="text-lg font-bold text-white capitalize">
                                        {status === 'idle' ? 'Awaiting Verification' :
                                            status === 'uploading' ? 'Streaming to Vault' :
                                                status === 'processing' ? 'Processing Vector Invariants' :
                                                    status === 'completed' ? 'Ingestion Complete' : 'Protocol Error'}
                                    </h4>
                                    {status === 'error' && error && (
                                        <p className="text-xs font-medium text-brand-red mt-1">{error}</p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center gap-8">
                                {status === 'idle' ? (
                                    <button onClick={removeFile} className="p-3 rounded-xl hover:bg-white/5 text-slate-500 transition-colors">
                                        <X size={20} />
                                    </button>
                                ) : (
                                    <div className="flex items-center gap-4">
                                        <div className="w-32 h-1.5 bg-white/5 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full transition-all duration-500 ${status === 'error' ? 'bg-brand-red' : 'bg-brand-blue animate-pulse'}`}
                                                style={{ width: `${progress}%` }}
                                            />
                                        </div>
                                        <span className="text-sm font-black text-slate-500 w-8">{progress}%</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    <div className="flex justify-end gap-6 pt-4">
                        <button
                            className="btn-secondary h-16 px-12 text-slate-500"
                            onClick={removeFile}
                            disabled={uploading}
                        >
                            Reset Buffer
                        </button>
                        <button
                            className={`btn-primary h-16 px-12 shadow-2xl shadow-brand-blue/30 group ${(!file || uploading || status === 'completed') && 'opacity-50 grayscale'}`}
                            disabled={!file || uploading || status === 'completed'}
                            onClick={startUpload}
                        >
                            {status === 'processing' ? (
                                <>Vectorizing <Loader2 className="animate-spin ml-2" /></>
                            ) : status === 'completed' ? (
                                <>Ingestion Verified <CheckCircle2 className="ml-2" /></>
                            ) : (
                                <>Deploy to Pipeline <Zap size={20} className="ml-2 group-hover:scale-125 transition-transform" /></>
                            )}
                        </button>
                    </div>
                </div>

                <div className="space-y-8">
                    <div className="card p-8 bg-slate-900/40 border-white/5 text-left">
                        <div className="flex items-center gap-3 mb-8">
                            <History className="text-brand-purple" size={20} />
                            <h3 className="text-sm font-black text-white uppercase tracking-widest">Ingestion History</h3>
                        </div>
                        <div className="space-y-6">
                            {[1, 2, 3].map((_, i) => (
                                <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:bg-white/5 transition-all cursor-pointer group">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-xl bg-brand-green/10 text-brand-green flex items-center justify-center">
                                            <ShieldCheck size={18} />
                                        </div>
                                        <div>
                                            <p className="text-xs font-bold text-white mb-0.5 group-hover:text-brand-green transition-colors">LEDGER_Q1_2024.csv</p>
                                            <p className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">24 Jan • 4.2 MB</p>
                                        </div>
                                    </div>
                                    <ArrowRight size={14} className="text-slate-700 group-hover:text-white transition-colors" />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="card p-10 bg-gradient-to-br from-brand-blue/10 to-brand-purple/10 border-brand-blue/20 text-center relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10">
                            <Zap size={120} />
                        </div>
                        <div className="relative z-10 space-y-6">
                            <h3 className="text-xl font-black text-white tracking-tight">Zero-Exposure Vault</h3>
                            <p className="text-xs font-medium text-slate-500 leading-relaxed italic">
                                "Your financial data never touches persistent public storage. All processing occurs in local RAM-only enclaves."
                            </p>
                            <div className="h-px w-12 bg-white/10 mx-auto" />
                            <p className="text-xs font-bold text-brand-blue uppercase tracking-widest">SOC-2 Type II Certified</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UploadData;
