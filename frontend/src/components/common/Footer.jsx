import React from 'react';
import { MapPin, Phone, Globe } from 'lucide-react';
import { UNIVERSITY } from '../../utils/university';

const Footer = () => {
    return (
        <footer className="pt-10 pb-6 text-center border-t border-slate-100 dark:border-white/[0.06] mt-auto">
            <div className="flex flex-col items-center gap-2 text-[11px] font-semibold text-slate-500 dark:text-white/40 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-6">
                <span className="inline-flex items-center gap-1.5"><MapPin size={12} />{UNIVERSITY.fullName} - {UNIVERSITY.address}</span>
                <span className="inline-flex items-center gap-1.5"><Phone size={12} />{UNIVERSITY.phone}</span>
                <a href={UNIVERSITY.website} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 hover:underline"><Globe size={12} />{UNIVERSITY.websiteLabel}</a>
            </div>
            <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-white/30 leading-relaxed">
                {new Date().getFullYear()} © {UNIVERSITY.name}, {UNIVERSITY.campus}
            </p>
        </footer>
    );
};

export default Footer;
