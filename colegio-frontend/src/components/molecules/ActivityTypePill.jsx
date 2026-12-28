import { activityTypeLabels, activityTypePillStyle } from '@/lib/activityLabels';

export default function ActivityTypePill({ type, className = '' }) {
    const style = activityTypePillStyle[type] || activityTypePillStyle.otro;
    return (
        <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold ${style} ${className}`}>
            {activityTypeLabels[type] || activityTypeLabels.otro}
        </span>
    );
}
