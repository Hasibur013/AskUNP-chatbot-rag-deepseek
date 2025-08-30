import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner() {
    return (
        <div className="flex items-center justify-center p-2">
            <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
        </div>
    );
}