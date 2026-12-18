import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, CalendarDays, MapPin, Clock } from 'lucide-react';
import { EVENTS } from '../../utils/events';

/**
 * Auto-sliding event widget.
 * Props:
 *  - events: array (defaults to EVENTS)
 *  - compact: smaller height (used inside dashboards)
 *  - showTabs: show Upcoming / Past switch
 */
const EventSlider = ({ events = EVENTS, compact = false, showTabs = true, className = '' }) => {
  const [tab, setTab] = useState('upcoming');
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);

  const list = useMemo(() => {
    const filtered = showTabs ? events.filter((e) => e.status === tab) : events;
    return filtered.length ? filtered : events;
  }, [events, tab, showTabs]);

  const go = useCallback(
    (step) => {
      setDirection(step);
      setIndex((current) => (current + step + list.length) % list.length);
    },
    [list.length]
  );

  useEffect(() => {
    setIndex(0);
  }, [tab]);

  useEffect(() => {
    if (paused || list.length < 2) return undefined;
    const timer = setInterval(() => go(1), 4500);
    return () => clearInterval(timer);
  }, [paused, list.length, go]);

  const event = list[index] || list[0];
  if (!event) return null;

  const variants = {
    enter: (dir) => ({ opacity: 0, x: dir > 0 ? 60 : -60 }),
    center: { opacity: 1, x: 0 },
    exit: (dir) => ({ opacity: 0, x: dir > 0 ? -60 : 60 }),
  };

  return (
    <div
      className={`w-full ${className}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {showTabs && (
        <div className="mb-3 inline-flex rounded-full bg-white/80 p-1 shadow-sm ring-1 ring-black/5 backdrop-blur">
          {['upcoming', 'past'].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold capitalize transition ${
                tab === key ? 'bg-[#B0122B] text-white shadow' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {key} events
            </button>
          ))}
        </div>
      )}

      <div
        className={`relative overflow-hidden rounded-3xl bg-slate-900 shadow-2xl shadow-black/20 ${
          compact ? 'h-56 sm:h-64' : 'h-[22rem] sm:h-[26rem]'
        }`}
      >
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={event.id}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.45, ease: 'easeOut' }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60) go(1);
              else if (info.offset.x > 60) go(-1);
            }}
            className="absolute inset-0 cursor-grab active:cursor-grabbing"
          >
            <img
              src={event.image}
              alt={event.title}
              draggable={false}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

            <span className="absolute left-4 top-4 rounded-full bg-[#B0122B] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow">
              {event.tag}
            </span>
            <span
              className={`absolute right-4 top-4 rounded-full px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider shadow ${
                event.status === 'upcoming' ? 'bg-emerald-400 text-emerald-950' : 'bg-white/85 text-slate-700'
              }`}
            >
              {event.status === 'upcoming' ? 'Upcoming' : 'Past event'}
            </span>

            <div className="absolute inset-x-0 bottom-0 p-5 text-white">
              <h3 className={`font-black leading-tight tracking-tight ${compact ? 'text-xl' : 'text-2xl sm:text-3xl'}`}>
                {event.title}
              </h3>
              <p className="mt-1 line-clamp-2 text-xs text-white/80 sm:text-sm">{event.tagline}</p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-semibold text-white/90">
                <span className="inline-flex items-center gap-1.5"><CalendarDays size={13} />{event.date}</span>
                <span className="inline-flex items-center gap-1.5"><Clock size={13} />{event.time}</span>
                <span className="inline-flex items-center gap-1.5"><MapPin size={13} />{event.venue}</span>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {list.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous event"
              onClick={() => go(-1)}
              className="absolute left-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white/40"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              aria-label="Next event"
              onClick={() => go(1)}
              className="absolute right-2 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white/40"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>

      <div className="mt-3 flex justify-center gap-2">
        {list.map((item, i) => (
          <button
            key={item.id}
            type="button"
            aria-label={`Go to ${item.title}`}
            onClick={() => {
              setDirection(i > index ? 1 : -1);
              setIndex(i);
            }}
            className={`h-2 rounded-full transition-all ${
              i === index ? 'w-7 bg-[#B0122B]' : 'w-2 bg-slate-400/60 hover:bg-slate-500'
            }`}
          />
        ))}
      </div>
    </div>
  );
};

export default EventSlider;
