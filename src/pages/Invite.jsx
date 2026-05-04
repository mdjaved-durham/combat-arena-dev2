import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Loader2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { createPageUrl } from '../utils';
import { Link } from 'react-router-dom';

export default function Invite() {
    const [status, setStatus] = useState('verifying'); // verifying, success, error

    useEffect(() => {
        const track = async () => {
            const params = new URLSearchParams(window.location.search);
            const token = params.get('token');

            if (!token) {
                setStatus('error');
                return;
            }

            try {
                await base44.functions.invoke('trackInvite', { token });
                setStatus('success');
                // Optional: Auto redirect after a few seconds
                setTimeout(() => {
                    base44.auth.redirectToLogin();
                }, 3000);
            } catch (error) {
                console.error("Tracking failed", error);
                // Even if tracking fails (e.g. already clicked), we might want to let them proceed
                setStatus('success'); 
                setTimeout(() => {
                    base44.auth.redirectToLogin();
                }, 3000);
            }
        };

        track();
    }, []);

    return (
        <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 text-center">
            {status === 'verifying' && (
                <>
                    <Loader2 className="w-12 h-12 text-gold animate-spin mb-4" />
                    <h1 className="text-2xl font-bold text-white mb-2">Verifying Invitation...</h1>
                </>
            )}

            {status === 'success' && (
                <>
                    <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mb-6 border border-green-500/20">
                        <svg className="w-8 h-8 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-bold text-white mb-4">Welcome to Fight Club</h1>
                    <p className="text-zinc-400 mb-8">Redirecting you to login...</p>
                    <Button 
                        onClick={() => base44.auth.redirectToLogin()}
                        className="btn-gold"
                    >
                        Go to Login
                    </Button>
                </>
            )}

            {status === 'error' && (
                <>
                    <h1 className="text-2xl font-bold text-red-500 mb-4">Invalid Invitation</h1>
                    <p className="text-zinc-400 mb-8">This invitation link appears to be invalid or expired.</p>
                    <Link to={createPageUrl('Home')}>
                        <Button variant="outline" className="border-zinc-700 text-zinc-300">
                            Return Home
                        </Button>
                    </Link>
                </>
            )}
        </div>
    );
}