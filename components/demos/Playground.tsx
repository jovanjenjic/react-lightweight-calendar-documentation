'use client';

import { addHours, format } from 'date-fns';
import { Fragment, useState } from 'react';
import type { CalendarItem, CellInfo, ItemDropInfo } from 'react-lightweight-calendar';
import Calendar from './Calendar';
import { createSampleEvents, fromTimeDate, type CalendarEvent } from './sampleData';
import { DemoFrame, SelectField, Segmented, VIEWS, useDemoState, type View } from './ui';

/** The views that draw the length of events, the only ones where they can be resized. */
const TIMELINES: View[] = ['WEEK_TIME', 'DAY', 'DAY_REVERSE'];

interface Mode {
  label: string;
  /** The callbacks the calendar gets, and so the only things that react. */
  callbacks: string[];
  hint: string;
  /** The views it works in, when not all of them. */
  views?: View[];
}

/** What the demo lets you do: each mode passes only the callbacks it lists. */
const MODES: Record<string, Mode> = {
  both: {
    label: 'Drag and resize',
    callbacks: ['onItemDrop', 'onItemResize'],
    hint: 'Drag events to another day or time, or drag their bottom edge to resize them.',
  },
  drag: {
    label: 'Drag and drop only',
    callbacks: ['onItemDrop'],
    hint: 'Drag an event to another day or time. Escape cancels.',
  },
  resize: {
    label: 'Resize only',
    callbacks: ['onItemResize'],
    hint: 'Drag the bottom edge of an event to change when it ends.',
    views: TIMELINES,
  },
  create: {
    label: 'Create and delete',
    callbacks: ['onCellClick', 'onItemClick'],
    hint: 'Click an empty slot to add an event, click an event to delete it.',
  },
  readOnly: {
    label: 'Read only',
    callbacks: ['onItemClick'],
    hint: 'Nothing moves. Click an event to see which one it is.',
  },
};

const MODE_OPTIONS = Object.entries(MODES).map(([value, { label }]) => ({ value, label }));

const HOURS: Record<'all' | 'work', { label: string; startHour?: number; endHour?: number }> = {
  all: { label: 'Whole day' },
  work: { label: 'Working hours', startHour: 8, endHour: 18 },
};

const DEFAULTS = {
  mode: 'both',
  view: 'WEEK_TIME' as View,
  weekStartsOn: 1,
  hours: 'all' as 'all' | 'work',
  clock: '12h' as '12h' | '24h',
  field: 'startTime-endTime',
};

/** Interactive overview: try drag and drop, resizing and the main options. */
export default function Playground() {
  const { events, setEvents, currentDate, setCurrentDate } = useDemoState();
  const [options, setOptions] = useState(DEFAULTS);
  const [lastAction, setLastAction] = useState('');

  const set =
    <K extends keyof typeof DEFAULTS>(key: K) =>
    (value: (typeof DEFAULTS)[K]) =>
      setOptions((current) => ({ ...current, [key]: value }));
  // A mode that works only in some views switches to the first of them.
  const pick = (mode: string) => {
    const views = MODES[mode].views;
    setOptions((current) => ({
      ...current,
      mode,
      view: views && !views.includes(current.view) ? views[0] : current.view,
    }));
    setLastAction('');
  };
  const reset = () => {
    setOptions(DEFAULTS);
    setEvents(createSampleEvents());
    setLastAction('');
  };

  const mode = MODES[options.mode];
  const uses = (callback: string) => mode.callbacks.includes(callback);
  const hours = HOURS[options.hours];
  const time = options.clock === '24h' ? 'HH:mm' : 'h:mm a';
  const when = (date: Date, allDay = false) =>
    format(date, allDay ? 'EEE, MMM d' : `EEE ${time}`);

  // The calendar never changes the data: the changed copy goes in place of the event.
  const save = ({ item, updatedItem }: ItemDropInfo) =>
    setEvents((list) =>
      list.map((event) => (event === item ? (updatedItem as CalendarEvent) : event)),
    );
  const addEvent = ({ timeDate }: CellInfo) => {
    const start = fromTimeDate(timeDate, 9);
    setEvents((list) => [
      ...list,
      {
        id: `new-${Date.now()}`,
        title: 'New event',
        startTime: start.toISOString(),
        endTime: addHours(start, 1).toISOString(),
        bgColor: '#c7d2fe',
        textColor: '#312e81',
      },
    ]);
    setLastAction(`Added "New event" on ${when(start)}`);
  };
  const clickEvent = (item: CalendarItem) => {
    if (!uses('onCellClick')) return setLastAction(`Clicked "${item.title}"`);
    setEvents((list) => list.filter((event) => event.id !== item.id));
    setLastAction(`Deleted "${item.title}"`);
  };

  // With resizing on, the grips show without hovering, also on touch screens.
  const classes = ['rlc-demo--hero', uses('onItemResize') && 'rlc-demo--handles'];

  return (
    <DemoFrame
      className={classes.filter(Boolean).join(' ')}
      height={600}
      toolbar={
        <>
          <SelectField
            className="rlc-demo__try"
            label="Try"
            value={options.mode}
            options={MODE_OPTIONS}
            onChange={pick}
          />
          <SelectField label="View" value={options.view} options={VIEWS} onChange={set('view')} />
          <SelectField
            label="Week starts on"
            value={options.weekStartsOn}
            options={[
              { value: 1, label: 'Monday' },
              { value: 0, label: 'Sunday' },
              { value: 6, label: 'Saturday' },
            ]}
            onChange={set('weekStartsOn')}
          />
          <SelectField
            label="Hours"
            value={options.hours}
            options={[
              { value: 'all', label: HOURS.all.label },
              { value: 'work', label: HOURS.work.label },
            ]}
            onChange={set('hours')}
          />
          <Segmented
            label="Clock"
            value={options.clock}
            options={[
              { value: '12h', label: '12h' },
              { value: '24h', label: '24h' },
            ]}
            onChange={set('clock')}
          />
          <SelectField
            label="Position by"
            value={options.field}
            options={[
              { value: 'startTime-endTime', label: 'startTime-endTime' },
              { value: 'startTime', label: 'startTime' },
              { value: 'endTime', label: 'endTime' },
            ]}
            onChange={set('field')}
          />
          <button type="button" className="rlc-demo__reset" onClick={reset}>
            Reset
          </button>
        </>
      }
      footer={
        <>
          <span className="rlc-demo__muted">
            {mode.hint} With{' '}
            {mode.callbacks.map((callback, i) => (
              <Fragment key={callback}>
                {i > 0 && ' and '}
                <code>{callback}</code>
              </Fragment>
            ))}
            .
          </span>
          <strong aria-live="polite">{lastAction}</strong>
        </>
      }
    >
      <Calendar
        data={events}
        currentView={options.view}
        currentDate={currentDate}
        setCurrentDate={setCurrentDate}
        activeTimeDateField={options.field}
        weekStartsOn={options.weekStartsOn}
        startHour={hours.startHour}
        endHour={hours.endHour}
        timeDateFormat={options.clock === '24h' ? { hour: 'HH:mm', time: 'HH:mm' } : undefined}
        onItemClick={uses('onItemClick') ? clickEvent : undefined}
        onCellClick={uses('onCellClick') ? addEvent : undefined}
        onItemDrop={
          uses('onItemDrop')
            ? (info) => {
                save(info);
                setLastAction(`Moved "${info.item.title}" to ${when(info.start, info.allDay)}`);
              }
            : undefined
        }
        onItemResize={
          uses('onItemResize')
            ? (info) => {
                save(info);
                setLastAction(`"${info.item.title}" now ends ${when(info.end)}`);
              }
            : undefined
        }
      />
    </DemoFrame>
  );
}
