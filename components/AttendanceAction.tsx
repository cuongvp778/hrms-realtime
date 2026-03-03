'use client';

import React, { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/store/useAuthStore';
import { LogIn, LogOut, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function AttendanceAction() {
    const { user } = useAuthStore();
    const [loading, setLoading] = useState(false);

    const handleClockIn = async () => {
        if (!user) return toast.error('Please login first');
        setLoading(true);

        try {
            const { error } = await supabase
                .from('timesheets')
                .insert([{ profile_id: user.id, clock_in: new Date().toISOString() }]);

            if (error) throw error;
            toast.success('Shift started! Good luck with your work.');
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleClockOut = async () => {
        if (!user) return;
        setLoading(true);

        try {
            // Find the last open timesheet
            const { data, error: findError } = await supabase
                .from('timesheets')
                .select('id')
                .eq('profile_id', user.id)
                .is('clock_out', null)
                .order('clock_in', { ascending: false })
                .limit(1)
                .single();

            if (findError || !data) throw new Error('No active shift found');

            const { error } = await supabase
                .from('timesheets')
                .update({ clock_out: new Date().toISOString() })
                .eq('id', data.id);

            if (error) throw error;
            toast.success('Shift ended. Rest well!');
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col gap-4">
            <button
                onClick={handleClockIn}
                disabled={loading}
                className="flex items-center justify-center gap-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 p-6 rounded-2xl font-bold transition-all shadow-lg shadow-blue-900/40"
            >
                {loading ? <Loader2 className="animate-spin" /> : <LogIn />} Check In
            </button>
            <button
                onClick={handleClockOut}
                disabled={loading}
                className="flex items-center justify-center gap-3 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 p-6 rounded-2xl font-bold transition-all"
            >
                {loading ? <Loader2 className="animate-spin" /> : <LogOut />} Check Out
            </button>
        </div>
    );
}
