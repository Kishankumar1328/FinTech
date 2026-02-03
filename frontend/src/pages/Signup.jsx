import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, Sparkles, Loader2, ArrowRight } from 'lucide-react';

const Signup = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { signup } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await signup(email, password);
            navigate('/dashboard');
        } catch (err) {
            setError('Registration failed. Please use a valid enterprise email.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 page-fade-in relative overflow-hidden">
            {/* Ambient Background */}
            <div className="bg-ambient">
                <div className="ambient-glow-1" />
                <div className="ambient-glow-3" />
            </div>

            <div className="card w-full max-w-md p-10 bg-slate-900/60 border-brand-purple/20">
                <div className="flex flex-col items-center mb-10 text-center">
                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-purple to-brand-teal flex items-center justify-center shadow-xl shadow-brand-purple/20 mb-6">
                        <Sparkles className="text-white" size={32} />
                    </div>
                    <h1 className="text-3xl font-black text-white tracking-tight">Create Identity</h1>
                    <p className="text-sm font-medium text-slate-500 mt-2 italic">Join the Elite SME Financial Network</p>
                </div>

                {error && (
                    <div className="mb-6 p-4 rounded-xl bg-brand-red/10 border border-brand-red/20 text-brand-red text-xs font-bold text-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2 text-left">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Corporate Email</label>
                        <div className="relative group">
                            <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 group-hover:text-brand-purple transition-colors" size={18} />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="input-field pl-14"
                                placeholder="name@company.com"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2 text-left">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-4">Define Access Key</label>
                        <div className="relative group">
                            <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-600 group-hover:text-brand-teal transition-colors" size={18} />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="input-field pl-14"
                                placeholder="••••••••"
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn-primary bg-gradient-to-r from-brand-purple to-brand-teal w-full h-14 mt-4 shadow-2xl shadow-brand-purple/30 group border-none"
                    >
                        {loading ? (
                            <Loader2 className="animate-spin" />
                        ) : (
                            <>Initialize Workspace <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" /></>
                        )}
                    </button>
                </form>

                <div className="mt-10 text-center">
                    <p className="text-xs font-medium text-slate-500">
                        Already registered? <Link to="/login" className="text-brand-purple font-black hover:underline">Access Terminal</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Signup;
