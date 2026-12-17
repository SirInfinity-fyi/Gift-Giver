import { useEffect, useState } from 'react';
import { Redirect } from 'expo-router';
import { supabase } from '../lib/supabase';

// Signed-in users go straight to their Saved page; everyone else logs in.
export default function Index() {
    const [target, setTarget] = useState<'/login' | '/wishlist' | null>(null);

    useEffect(() => {
        supabase.auth.getSession().then(({ data }) => {
            setTarget(data.session ? '/wishlist' : '/login');
        });
    }, []);

    if (!target) return null;
    return <Redirect href={target} />;
}