import SegmentedControl from '@/components/molecules/SegmentedControl';

const JORNADAS = [
    { key: 'manana', label: 'Mañana' },
    { key: 'tarde', label: 'Tarde' },
];

export default function JornadaToggle({ value, onChange }) {
    return (
        <div className="flex items-center gap-3">
            <span aria-hidden="true" className="text-neutral-700">Jornada</span>
            <SegmentedControl label="Jornada" options={JORNADAS} value={value} onChange={onChange} />
        </div>
    );
}
