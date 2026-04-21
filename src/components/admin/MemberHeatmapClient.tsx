"use client";

import { useEffect, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
    iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface Member {
    id: string;
    name: string;
    status: string;
    address?: string;
    lat?: number;
    lng?: number;
}

interface MemberHeatmapClientProps {
    members?: Member[];
}

export default function MemberHeatmapClient({ members = [] }: MemberHeatmapClientProps) {
    const [isMounted, setIsMounted] = useState(false);

    // Enugu Center Coordinates
    const ENUGU_CENTER: [number, number] = [6.4584, 7.5464];

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Filter members with valid locations - for now, simulated based on address or fallback
    // In a real app, we would use geocoding API. Here we simulate deterministic positions based on address hash or fallback
    const mappedMembers = members.filter(m => m.lat && m.lng || m.address).map(m => {
        if (m.lat && m.lng) return m;

        // Deterministic pseudo-random placement near Enugu center based on ID hash
        // This ensures the same member always appears in the same spot, "simulating" their address lookup without paid API
        const hash = m.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const latOffset = ((hash % 100) - 50) / 1000; // Small spread
        const lngOffset = ((hash % 100) - 50) / 1000;

        return {
            ...m,
            lat: ENUGU_CENTER[0] + latOffset,
            lng: ENUGU_CENTER[1] + lngOffset,
            isEstimated: true
        };
    });

    if (!isMounted) return <div className="h-full w-full bg-slate-100 rounded-2xl animate-pulse" />;

    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-foreground">Member Distribution (Enugu)</h3>
                <div className="flex gap-2 text-xs">
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-primary text-primary-foreground"></span> Member</span>
                    <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500 text-white"></span> Visitor</span>
                </div>
            </div>

            <div className="flex-1 w-full rounded-xl overflow-hidden relative z-0 min-h-[300px]">
                <MapContainer center={ENUGU_CENTER} zoom={13} style={{ height: "100%", width: "100%" }}>
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                    />
                    {mappedMembers.map((member: any) => (
                        <CircleMarker
                            key={member.id}
                            center={[member.lat, member.lng]}
                            radius={member.status === 'MEMBER' ? 4 : 6}
                            pathOptions={{
                                color: member.status === 'MEMBER' ? '#6366f1' : '#f59e0b',
                                fillColor: member.status === 'MEMBER' ? '#6366f1' : '#f59e0b',
                                fillOpacity: 0.6
                            }}
                        >
                            <Popup>
                                <div className="text-xs font-bold">{member.name}</div>
                                <div className="text-[10px] text-slate-500">{member.status}</div>
                                {member.address && <div className="text-[10px] text-slate-400 italic">{member.address}</div>}
                                {member.isEstimated && <div className="text-[9px] text-amber-500 mt-1">* Approx. Location</div>}
                            </Popup>
                        </CircleMarker>
                    ))}
                </MapContainer>
            </div>
            <p className="text-xs text-slate-400 mt-2 text-center">
                Showing {mappedMembers.length} mapped members in Enugu.
            </p>
        </div>
    );
}
