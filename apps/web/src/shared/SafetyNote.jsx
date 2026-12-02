import React from 'react';
import { ShieldCheck } from 'lucide-react';

export default function SafetyNote() {
    return (
        <p className="safety">
            <ShieldCheck size={18} />
            <span>
                See the room in person and check the rental agreement before you pay anyone.
                RoomFlare never collects or holds deposits.
            </span>
        </p>
    );
}
