'use client';

import { useState } from 'react';
import { api } from '../lib/api';
import { useAlert } from '../lib/alert-context';

export default function LoginPage() {
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<'user' | 'admin'>('user');
    const [loading, setLoading] = useState(false);
    const { showAlert } = useAlert();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (isLogin) {
                const result = await api.login(email, password);
                if (result.success) {
                    showAlert('success', 'Login successful! Welcome back.');
                    window.location.reload();
                } else {
                    showAlert('error', result.message || 'Login failed. Please try again.');
                }
            } else {
                const result = await api.register(email, password, role);
                if (result.success) {
                    showAlert('success', 'Registration successful! Please login.');
                    setIsLogin(true);
                    setPassword('');
                } else {
                    showAlert('error', result.message || 'Registration failed. Please try again.');
                }
            }
        } catch (err) {
            showAlert('error', 'An unexpected error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#06402B] via-emerald-500 to-[#06402B] px-4">
            <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md animate-fade-in">
                <div className="text-center mb-8">
                    <div className="w-16 h-16 bg-[#06402B] rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-800">
                        {isLogin ? 'Welcome Back' : 'Create Account'}
                    </h1>
                    <p className="text-gray-600 mt-2">
                        {isLogin ? 'Login to manage your tasks' : 'Sign up to get started'}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Email Address
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#06402B] focus:border-transparent transition-all outline-none"
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#06402B] focus:border-transparent transition-all outline-none"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    {!isLogin && (
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Account Type
                            </label>
                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value as 'user' | 'admin')}
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#06402B] focus:border-transparent transition-all outline-none"
                            >
                                <option value="user">User</option>
                                <option value="admin">Admin</option>
                            </select>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-[#06402B] text-white py-3 rounded-lg hover:bg-[#075033] transition-colors disabled:opacity-50 font-semibold text-lg flex items-center justify-center gap-2"
                    >
                        {loading ? (
                            <>
                                <div className="spinner border-white"></div>
                                <span>Please wait...</span>
                            </>
                        ) : (
                            <span>{isLogin ? 'Login' : 'Register'}</span>
                        )}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    <button
                        onClick={() => {
                            setIsLogin(!isLogin);
                            setPassword('');
                        }}
                        className="text-[#06402B] cursor-pointer hover:text-[#075033] font-semibold transition-colors"
                    >
                        {isLogin ? (
                            <>
                                Don't have an account? <span className='text-blue-500'>Register</span>
                            </>
                        ) : (
                            <>
                                Already have an account? <span className='text-blue-500'>Sign in</span>
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}