'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { ChevronRight } from 'lucide-react';

interface Profile {
    id: string;
    full_name: string;
    role: string;
    is_online: boolean;
    avatar_url?: string;
}

export default function RealtimeStatus() {
    const [employees, setEmployees] = useState<Profile[]>([]);

    useEffect(() => {
        // Initial fetch
        const fetchEmployees = async () => {
            const { data } = await supabase
                .from('profiles')
                .select('*')
                .order('full_name');
            if (data) setEmployees(data);
        };

        fetchEmployees();

        // Subscribe to changes
        const channel = supabase
            .channel('online_status')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'profiles' },
                (payload) => {
                    setEmployees((current) => {
                        if (payload.eventType === 'INSERT') {
                            return [...current, payload.new as Profile];
                        }
                        if (payload.eventType === 'UPDATE') {
                            return current.map(emp => emp.id === payload.new.id ? payload.new as Profile : emp);
                        }
                        return current;
                    });
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    return (
        <div className="space-y-4">
            {employees.map((emp) => (
                <div key={emp.id} className="flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 transition-all group">
                    <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${emp.is_online ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}>
                            {emp.full_name.charAt(0)}
                        </div>
                        <div>
                            <p className="font-semibold">{emp.full_name}</p>
                            <p className="text-xs text-slate-500 capitalize">{emp.role} • {emp.is_online ? 'Active Now' : 'Away'}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className={`w-2 h-2 rounded-full ${emp.is_online ? 'bg-emerald-500 animate-pulse' : 'bg-slate-600'}`} />
                        <ChevronRight className="w-4 h-4 text-slate-600 opacity-0 group-hover:opacity-100 transition-all" />
                    </div>
                </div>
            ))}
        </div>
    );
}
