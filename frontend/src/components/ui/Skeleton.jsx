import React from 'react';

const Skeleton = ({ className, ...props }) => {
    return (
        <div
            className={`animate-pulse rounded-2xl bg-white/5 ${className}`}
            {...props}
        />
    );
};

export const KPICardSkeleton = () => (
    <div className="card p-8 space-y-6">
        <div className="flex justify-between items-start">
            <Skeleton className="w-12 h-12 rounded-2xl" />
            <Skeleton className="w-16 h-4" />
        </div>
        <div className="space-y-3">
            <Skeleton className="w-24 h-4" />
            <Skeleton className="w-32 h-8" />
        </div>
    </div>
);

export const ChartSkeleton = () => (
    <div className="card p-8 h-[400px] flex flex-col">
        <div className="flex justify-between mb-12">
            <div className="space-y-2">
                <Skeleton className="w-48 h-6" />
                <Skeleton className="w-64 h-4" />
            </div>
            <div className="flex gap-4">
                <Skeleton className="w-20 h-4" />
                <Skeleton className="w-20 h-4" />
            </div>
        </div>
        <div className="flex-1 flex items-end gap-4 px-4">
            {[...Array(12)].map((_, i) => (
                <Skeleton
                    key={i}
                    className="flex-1"
                    style={{ height: `${Math.random() * 60 + 20}%` }}
                />
            ))}
        </div>
    </div>
);

export const ListSkeleton = ({ count = 3 }) => (
    <div className="space-y-6">
        {[...Array(count)].map((_, i) => (
            <div key={i} className="flex gap-6 p-6 rounded-3xl bg-white/5 border border-white/5">
                <Skeleton className="w-14 h-14 rounded-2xl shrink-0" />
                <div className="flex-1 space-y-3">
                    <Skeleton className="w-1/3 h-5" />
                    <Skeleton className="w-full h-4" />
                </div>
            </div>
        ))}
    </div>
);

export default Skeleton;
