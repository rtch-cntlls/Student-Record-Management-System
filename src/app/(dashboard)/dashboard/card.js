import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import '@/style/dashboard-folder-card.css';

export default function FolderStatCard({
    label,
    value,
    hint,
    href,
    icon: Icon,
    tone = 'bg-white bg-opacity-15 text-white border border-white border-opacity-25',
}) {
    return (
        <Link
            href={href}
            className="folder-card d-block text-decoration-none text-white h-100"
        >
            <div className="folder-tab" aria-hidden="true" />
            <div className="folder-body card rounded-2 border-0 text-white h-100">
                <div className="card-body p-3 p-lg-4 d-flex flex-column justify-content-between gap-1">
                    <div className="d-flex align-items-start justify-content-between gap-2">
                        <div>
                            <div className="text-white small fw-medium">
                                {label}
                            </div>
                            <div className="fs-3 fw-bold text-white">
                                {value}
                            </div>
                        </div>
                        <div
                            className={`d-flex align-items-center justify-content-center flex-shrink-0`}
                        >
                            <Icon size={20} strokeWidth={1.85} />
                        </div>
                    </div>

                    <div className="d-flex align-items-center justify-content-between text-white small">
                        <span>{hint}</span>
                        <ArrowUpRight size={14} />
                    </div>
                </div>
            </div>
        </Link>
    );
}
