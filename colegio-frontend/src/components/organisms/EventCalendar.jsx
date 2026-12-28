'use client';
import { useState, useEffect } from 'react';
import CategoryFilter from '@/components/molecules/CategoryFilter';
import LoadError from '@/components/molecules/LoadError';
import CalendarGrid from '@/components/organisms/CalendarGrid';
import EventTimeline from '@/components/organisms/EventTimeline';
import { eventCategories, eventCategory, MONTHS } from '@/lib/events';
import { LuCalendarDays, LuChevronLeft, LuChevronRight, LuList } from 'react-icons/lu';

const VIEW_KEY = 'eventCalendarView';
const VIEWS = [
    { key: 'grid', label: 'Mes', Icon: LuCalendarDays },
    { key: 'list', label: 'Lista', Icon: LuList },
];

const navButton = `h-10 w-10 rounded-lg flex items-center justify-center text-neutral-700
    hover:bg-neutral-100 hover:text-neutral-900 transition-colors cursor-pointer`;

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
        <section className="max-w-6xl mx-auto px-4 pt-8 pb-20">
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 mb-5">
                <div className="flex items-center gap-1 -ml-2">
                    <button type="button" onClick={() => goTo(-1)} aria-label="Mes anterior" className={navButton}>
                        <LuChevronLeft aria-hidden="true" className="w-5 h-5" />
                    </button>
                    <button type="button" onClick={() => goTo(1)} aria-label="Mes siguiente" className={navButton}>
                        <LuChevronRight aria-hidden="true" className="w-5 h-5" />
                    </button>
                    <h2 aria-live="polite" className="font-display text-2xl md:text-3xl font-bold text-neutral-900 ml-1">
                        {MONTHS[month]} {year}
                    </h2>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        disabled={isThisMonth}
                        onClick={() => onMonthChange(now.getFullYear(), now.getMonth())}
                        className="h-11 px-4 rounded-xl border border-neutral-300 text-sm font-semibold text-neutral-800 hover:bg-neutral-100
                            transition-colors cursor-pointer disabled:cursor-default disabled:text-neutral-400 disabled:border-neutral-200 disabled:hover:bg-transparent"
                    >
                        Mes actual
                    </button>
                    <div className="flex items-center bg-neutral-100 rounded-xl p-1">
                        {VIEWS.map(({ key, label, Icon }) => (
                            <button
                                key={key}
                                type="button"
                                aria-pressed={viewMode === key}
                                onClick={() => handleViewChange(key)}
                                className={`h-9 flex items-center gap-1.5 px-3 rounded-lg text-sm font-semibold transition-colors cursor-pointer
                                    ${viewMode === key ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-600 hover:text-neutral-900'}`}
                            >
                                <Icon aria-hidden="true" className="w-4 h-4" />
                                {label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <CategoryFilter categories={eventCategories} activeCategory={category} onCategoryChange={setCategory} />

            {loadError ? (
                <LoadError title="No pudimos cargar los eventos" onRetry={onRetry} />
            ) : (
                <>
                    <p role="status" className="mt-5 mb-3 text-sm text-neutral-600">
                        {summary}
                        {!loading && events.length > 0 && category !== 'all' && (
                            <>
                                {' '}
                                <button type="button" onClick={() => setCategory('all')}
                                    className="font-semibold text-brand-700 underline underline-offset-2 cursor-pointer">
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
