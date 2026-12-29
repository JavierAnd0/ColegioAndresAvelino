'use client';
import { useState, useEffect } from 'react';
import CategoryFilter from '@/components/molecules/CategoryFilter';
import LoadError from '@/components/molecules/LoadError';
import CalendarGrid from '@/components/organisms/CalendarGrid';
import EventTimeline from '@/components/organisms/EventTimeline';
import { eventCategories, eventCategory, MONTHS } from '@/lib/events';
import { linkClass } from '@/lib/publicStyles';
import SegmentedControl from '@/components/molecules/SegmentedControl';
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';

const VIEW_KEY = 'eventCalendarView';
const VIEWS = [
    { key: 'grid', label: 'Mes' },
    { key: 'list', label: 'Lista' },
];

const navButton = `h-11 w-11 flex items-center justify-center text-brand-800 hover:bg-neutral-100 cursor-pointer
    focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-800`;

/** `month` va de 0 a 11, como en Date. */
export default function EventCalendar({
    events = [],
    month,
    year,
    loading = false,
    loadError = false,
    onRetry,
    onMonthChange,
}) {
    const [viewMode, setViewMode] = useState('grid');
    const [category, setCategory] = useState('all');

    useEffect(() => {
        const saved = localStorage.getItem(VIEW_KEY);
        if (VIEWS.some((v) => v.key === saved)) setViewMode(saved);
    }, []);

    const handleViewChange = (mode) => {
        setViewMode(mode);
        localStorage.setItem(VIEW_KEY, mode);
    };

    const goTo = (offset) => {
        const d = new Date(year, month + offset, 1);
        onMonthChange(d.getFullYear(), d.getMonth());
    };

    const now = new Date();
    const isThisMonth = month === now.getMonth() && year === now.getFullYear();
    const monthName = MONTHS[month].toLowerCase();
    const visible = category === 'all' ? events : events.filter((e) => eventCategory(e.category).value === category);

    let summary = `${visible.length} ${visible.length === 1 ? 'evento' : 'eventos'} en ${monthName}`;
    if (loading) summary = 'Cargando eventos…';
    else if (events.length === 0) summary = `No hay eventos programados en ${monthName}.`;
    else if (visible.length === 0) summary = `Ningún evento de esta categoría en ${monthName}.`;

    return (
        <section className="max-w-6xl mx-auto px-4 py-10 md:py-16">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 mb-5">
                <div className="flex items-center gap-1 -ml-3">
                    <button type="button" onClick={() => goTo(-1)} aria-label="Mes anterior" className={navButton}>
                        <LuChevronLeft aria-hidden="true" className="w-5 h-5" />
                    </button>
                    <button type="button" onClick={() => goTo(1)} aria-label="Mes siguiente" className={navButton}>
                        <LuChevronRight aria-hidden="true" className="w-5 h-5" />
                    </button>
                    <h2 aria-live="polite" className="text-3xl md:text-4xl font-bold tracking-[-0.025em] leading-[1.05] text-neutral-900 ml-1">
                        {MONTHS[month]} {year}
                    </h2>
                </div>

                <div className="flex flex-row-reverse sm:flex-row items-center gap-6">
                    <button
                        type="button"
                        disabled={isThisMonth}
                        onClick={() => onMonthChange(now.getFullYear(), now.getMonth())}
                        className={`min-h-11 disabled:invisible ${linkClass}`}
                    >
                        Mes actual
                    </button>
                    <SegmentedControl label="Vista" options={VIEWS} value={viewMode} onChange={handleViewChange} />
                </div>
            </div>

            <CategoryFilter categories={eventCategories} activeCategory={category} onCategoryChange={setCategory} />

            {loadError ? (
                <LoadError title="No pudimos cargar los eventos" onRetry={onRetry} />
            ) : (
                <>
                    <p role="status" className="mt-6 mb-3 text-neutral-700">
                        {summary}
                        {!loading && events.length > 0 && category !== 'all' && (
                            <>
                                {' '}
                                <button type="button" onClick={() => setCategory('all')} className={linkClass}>
                                    Ver todos
                                </button>
                            </>
                        )}
                    </p>
                    {/* El calendario no se quita al cargar: la página no salta al cambiar de mes */}
                    <div aria-busy={loading} className={`transition-opacity ${loading ? 'opacity-60' : ''}`}>
                        {viewMode === 'grid' ? (
                            <CalendarGrid key={`${year}-${month}`} events={visible} currentMonth={month} currentYear={year} />
                        ) : (
                            visible.length > 0 && <EventTimeline events={visible} />
                        )}
                    </div>
                </>
            )}
        </section>
    );
}
