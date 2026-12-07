'use client';

import { format } from 'date-fns';
import { useState } from 'react';
import Calendar, {
  toDateKey,
  type CalendarView,
} from 'react-lightweight-calendar';
import { COLORS, createEvents, type Event } from './data';

/** One call of a callback: its signature and the values it received. */
interface Call {
  id: string;
  signature: string;
  args: Record<string, unknown>;
}

/** A value as JavaScript-like text, with dates in local time. */
function show(value: unknown, indent = ''): string {
  const inner = `${indent}  `;
  if (value instanceof Date)
    return `Date(${format(value, 'yyyy-MM-dd HH:mm')})`;
  if (Array.isArray(value)) {
    if (!value.length) return '[]';
    const entries = value.map((entry) => inner + show(entry, inner));
    return `[\n${entries.join(',\n')}\n${indent}]`;
  }
  if (value && typeof value === 'object') {
    const fields = Object.entries(value).map(
      ([key, field]) => `${inner}${key}: ${show(field, inner)}`,
    );
    return fields.length ? `{\n${fields.join(',\n')}\n${indent}}` : '{}';
  }
  return JSON.stringify(value) ?? String(value);
}

export default function Callbacks() {
  const [events] = useState(createEvents);
  const [view, setView] = useState<CalendarView>('WEEK_TIME');
  const [date, setDate] = useState<string | Date>(new Date());
  const [calls, setCalls] = useState<Call[]>([]);

  // `event`, the React mouse event, is left out of the log.
  const record = (signature: string, args: Record<string, unknown>) =>
    setCalls((list) =>
      [{ id: crypto.randomUUID(), signature, args }, ...list].slice(0, 5),
    );

  return (
    <>
      <div style={{ height: 520 }}>
        <Calendar<Event>
          data={events}
          activeTimeDateField="start-end"
          currentView={view}
          onViewChange={(next) => {
            record('onViewChange(view)', { view: next });
            setView(next);
          }}
          views={['MONTH', 'WEEK_TIME', 'DAY', 'WEEK_IN_PLACE']}
          currentDate={date}
          setCurrentDate={(next) => {
            record('setCurrentDate(date)', { date: next });
            setDate(next);
          }}
          dayMaxItems={2}
          colorDots={[
            {
              color: COLORS.red,
              text: 'Deadline',
              date: toDateKey(new Date()),
            },
          ]}
          onItemClick={(item, event, info) =>
            record('onItemClick(item, event, info)', { item, info })
          }
          onCellClick={(cell) => record('onCellClick(cell, event)', { cell })}
          onCellHeaderClick={(cell) =>
            record('onCellHeaderClick(cell, event)', { cell })
          }
          onDayNumberClick={(day, event, cell) =>
            record('onDayNumberClick(day, event, cell)', { day, cell })
          }
          onDayStringClick={(day, event, cell) =>
            record('onDayStringClick(day, event, cell)', { day, cell })
          }
          onHourClick={(value) =>
            record('onHourClick(value, event)', { value })
          }
          onColorDotClick={(dot) =>
            record('onColorDotClick(dot, event)', { dot })
          }
          onMoreClick={(day, items) =>
            record('onMoreClick(date, items, event)', { date: day, items })
          }
        />
      </div>

      <div style={{ marginTop: 12, fontFamily: 'monospace', fontSize: 13 }}>
        {calls.length === 0 && (
          <p>
            Click items, slots, day names, day numbers, hours, "+N more" or the
            red dot.
          </p>
        )}
        {calls.map((call, i) => (
          <details key={call.id} open={i === 0} style={{ marginBottom: 8 }}>
            <summary style={{ cursor: 'pointer' }}>{call.signature}</summary>
            <pre
              style={{
                maxHeight: 320,
                overflow: 'auto',
                margin: '6px 0 0',
                padding: 12,
                borderRadius: 8,
                background: 'rgb(127 127 127 / 0.1)',
              }}
            >
              {Object.entries(call.args)
                .map(([name, value]) => `${name}: ${show(value)}`)
                .join('\n')}
            </pre>
          </details>
        ))}
      </div>
    </>
  );
}
