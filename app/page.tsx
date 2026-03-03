'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import {
    Users,
    Clock,
    TrendingUp,
    AlertCircle
} from 'lucide-react';
import { format } from 'date-fns';
import AttendanceAction from '@/components/AttendanceAction';
import RealtimeStatus from '@/components/RealtimeStatus';

export default function Dashboard() {
    const [currentTime, setCurrentTime] = useState(new Date());
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <main className="min-h-screen p-8 bg-[#020617] text-slate-100">
            {/* Header */}
            <header className="flex justify-between items-center mb-12">
                <div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
                        HRMS Dashboard
                    </h1>
                    <p className="text-slate-400 mt-2">
                        Real-time Employee Status & Analytics
                    </p>
                </div>
                <div className="text-right glass p-4 rounded-2xl">
                    <p className="text-2xl font-mono">{mounted ? format(currentTime, 'HH:mm:ss') : '--:--:--'}</p>
                    <p className="text-sm text-slate-400">{mounted ? format(currentTime, 'EEEE, do MMMM') : 'Loading date...'}</p>
                </div>
            </header>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                <StatCard
                    title="Active Employees"
                    value="42"
                    icon={<Users className="text-blue-400" />}
                    trend="+5 today"
                />
                <StatCard
                    title="Total Hours"
                    value="328.5"
                    icon={<Clock className="text-emerald-400" />}
                    trend="Average 7.8h"
                />
                <StatCard
                    title="OT Hours"
                    value="12.2"
                    icon={<TrendingUp className="text-accent" />}
                    trend="3.2% increase"
                />
                <StatCard
                    title="Alerts"
                    value="2"
                    icon={<AlertCircle className="text-red-400" />}
                    trend="View issues"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Real-time Status List */}
                <section className="lg:col-span-2 glass rounded-3xl p-8">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-semibold">Live Attendance</h2>
                        <button className="text-sm text-blue-400 hover:underline">View All</button>
                    </div>
                    <RealtimeStatus />
                </section>

                {/* Action Panel */}
                <section className="glass rounded-3xl p-8 bg-blue-500/5">
                    <h2 className="text-xl font-semibold mb-6 text-center">Your Status</h2>
                    <AttendanceAction />
                    <div className="mt-8 border-t border-slate-800 pt-6">
                        <p className="text-sm text-slate-400 mb-2">Shift Progress</p>
                        <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                            <div className="bg-emerald-500 h-full w-[65%]" />
                        </div>
                        <p className="text-right text-xs mt-2 text-slate-500">5h 12m / 8h</p>
                    </div>
                </section>
            </div>
        </main>
    );
}

function StatCard({ title, value, icon, trend }: { title: string, value: string, icon: React.ReactNode, trend: string }) {
    return (
        <div className="glass p-6 rounded-3xl hover:bg-white/5 transition-colors group cursor-pointer">
            <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-white/5 rounded-2xl">{icon}</div>
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider transition-all group-hover:text-blue-400">{trend}</span>
            </div>
            <h3 className="text-slate-400 text-sm font-medium">{title}</h3>
            <p className="text-3xl font-bold mt-1">{value}</p>
        </div>
    );
}
