'use client';

import { format } from 'date-fns';
import { useState } from 'react';
import Calendar, { type CalendarView } from 'react-lightweight-calendar';
import { createEvents, type Event } from './data';

export default function DragAndDrop() {
  const [events, setEvents] = useState(createEvents);
  const [view, setView] = useState<CalendarView>('WEEK_TIME');
  const [date, setDate] = useState<string | Date>(new Date());
  const [moved, setMoved] = useState('');

  return (
    <>
      <p style={{ minHeight: 24, margin: '0 0 12px' }}>
        {moved || 'Drag an event to another day or time, or its bottom edge to resize it.'}
      </p>
      <div style={{ height: 560 }}>
        <Calendar<Event>
          data={events}
          activeTimeDateField="start-end"
          currentView={view}
          onViewChange={setView}
          views={['MONTH', 'WEEK_TIME', 'DAY']}
          currentDate={date}
          setCurrentDate={setDate}
          // The team offsite is fixed; every other event can move.
          isItemDraggable={(event) => event.id !== 'offsite'}
          onItemDrop={({ item, updatedItem, start, allDay }) => {
            // Put the moved copy in place of the event, or it goes back.
            setEvents((list) =>
              list.map((event) => (event === item ? updatedItem : event)),
            );
            setMoved(
              allDay
                ? `${item.title}: ${format(start, 'EEEE, MMM d')}, all day`
                : `${item.title}: ${format(start, 'EEEE, MMM d, p')}`,
            );
          }}
          // Drag the bottom edge of a timed event to change when it ends.
          onItemResize={({ item, updatedItem, start, end }) => {
            setEvents((list) =>
              list.map((event) => (event === item ? updatedItem : event)),
            );
            setMoved(`${item.title}: ${format(start, 'p')} – ${format(end, 'p')}`);
          }}
        />
      </div>
    </>
  );
}
