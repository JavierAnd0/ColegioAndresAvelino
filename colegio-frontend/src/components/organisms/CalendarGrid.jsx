'use client';
import { useState, useMemo } from 'react';
import CalendarDayCell from '@/components/molecules/CalendarDayCell';
import EventDetailPanel from '@/components/molecules/EventDetailPanel';

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

function getCalendarDays(year, month) {
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    // Lunes = 0, domingo = 6
    const startWeekday = (new Date(year, month, 1).getDay() + 6) % 7;

    const days = [];
    for (let i = startWeekday - 1; i >= 0; i--) {
        days.push({ key: `prev-${i}`, day: prevMonthLastDay - i, isCurrentMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
        days.push({ key: `day-${d}`, day: d, isCurrentMonth: true });
    }
    // Completa solo la última semana, sin filas vacías de más
    for (let d = 1; days.length % 7 !== 0; d++) {
        days.push({ key: `next-${d}`, day: d, isCurrentMonth: false });
    }
    return days;
}

/** Usar con `key` por mes: el día elegido no pasa de un mes a otro. */
export default function CalendarGrid({ events = [], currentMonth, currentYear }) {
    const [selectedDay, setSelectedDay] = useState(null);
    const today = new Date();
    const isThisMonth = currentMonth === today.getMonth() && currentYear === today.getFullYear();

    const calendarDays = useMemo(
        () => getCalendarDays(currentYear, currentMonth),
        [currentYear, currentMonth]
    );

    const eventsByDay = useMemo(() => {
        const map = {};
        for (const event of events) {
            const d = new Date(event.startDate);
            if (d.getMonth() !== currentMonth || d.getFullYear() !== currentYear) continue;
            const day = d.getDate();
            if (!map[day]) map[day] = [];
            map[day].push(event);
        }
        return map;
    }, [events, currentMonth, currentYear]);

    return (
        <div className="flex flex-col gap-4">
            <div>
                <div aria-hidden="true" className="grid grid-cols-7">
                    {WEEKDAYS.map((day) => (
                        <div key={day} className="py-2 px-1.5 sm:px-2 text-xs sm:text-sm font-medium text-neutral-600">
                            {day}
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-7 border-t border-l border-neutral-200 rounded-xl overflow-hidden">
                    {calendarDays.map((cell) => (
                        <CalendarDayCell
                            key={cell.key}
                            day={cell.day}
                            date={new Date(currentYear, currentMonth, cell.day)}
                            isCurrentMonth={cell.isCurrentMonth}
                            isToday={cell.isCurrentMonth && isThisMonth && cell.day === today.getDate()}
                            isSelected={cell.isCurrentMonth && cell.day === selectedDay}
                            events={cell.isCurrentMonth ? eventsByDay[cell.day] : undefined}
                            onClick={(day) => setSelectedDay((prev) => (prev === day ? null : day))}
                        />
                    ))}
                </div>
            </div>

            {selectedDay && (
                <EventDetailPanel
                    date={new Date(currentYear, currentMonth, selectedDay)}
                    events={eventsByDay[selectedDay]}
                    onClose={() => setSelectedDay(null)}
                />
            )}
        </div>
    );
}
