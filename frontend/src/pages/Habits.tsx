import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Check, Flame, Pencil, Plus, Trash2 } from 'lucide-react';
import { api, todayLocal } from '../lib/api';
import type { Habit, TaskItem } from '../lib/api';
import { useApp } from '../context/AppContext';
import { Button, Card, EmptyState, ErrorState, GhostButton, Input, Label, Modal, Skeleton } from '../components/ui';

const HABIT_ICONS = ['target', 'book', 'dumbbell', 'droplet', 'moon', 'sun', 'heart', 'zap'];
const HABIT_COLORS = ['#2DD4BF', '#FACC15', '#F472B6', '#A78BFA', '#F97316', '#38BDF8', '#4ADE80', '#F87171'];
const WEEKDAYS = [0, 1, 2, 3, 4, 5, 6]; // 0 = Sunday

export default function Habits() {
  const { t, lang } = useApp();
  const [habits, setHabits] = useState<Habit[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [doneToday, setDoneToday] = useState<Record<number, boolean>>({});
  const [habitForm, setHabitForm] = useState(false);
  const [taskForm, setTaskForm] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [frequency, setFrequency] = useState('daily');
  const [weekdays, setWeekdays] = useState<number[]>([]);
  const [icon, setIcon] = useState(HABIT_ICONS[0]);
  const [color, setColor] = useState(HABIT_COLORS[0]);
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [linkedHabit, setLinkedHabit] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<{ kind: 'habit' | 'task'; id: number } | null>(null);
  const [calendarMonth, setCalendarMonth] = useState(() => todayLocal().slice(0, 7));
  const [calendar, setCalendar] = useState<{ habit_id: number; date: string; completed: boolean }[]>([]);

  function load() {
    setLoading(true); setError(false);
    Promise.all([api.getHabits(), api.getTasks(), api.habitCalendar(calendarMonth)])
      .then(([h, tk, cal]) => { setHabits(h); setTasks(tk); setCalendar(cal); })
      .catch(() => setError(true)).finally(() => setLoading(false));
  }
  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { api.habitCalendar(calendarMonth).then(setCalendar).catch(() => undefined); }, [calendarMonth]);

  // Streaks: prefer the backend's streak (computed from full history).
  // Fall back to the loaded month calendar when the backend omits it.
  const streaks = useMemo(() => {
    const map: Record<number, number> = {};
    const today = todayLocal();
    for (const h of habits) {
      if (typeof h.streak === 'number') { map[h.id] = h.streak; continue; }
      let streak = 0;
      const doneDates = new Set(calendar.filter((c) => c.habit_id === h.id && c.completed).map((c) => c.date));
      const d = new Date(`${today}T12:00:00`);
      for (let i = 0; i < 370; i++) {
        const key = d.toLocaleDateString('en-CA', { timeZone: 'Africa/Casablanca' });
        if (doneDates.has(key) || (key === today && doneToday[h.id])) streak++;
        else if (key === today) { /* today not done yet — streak counts from yesterday */ }
        else break;
        d.setDate(d.getDate() - 1);
      }
      map[h.id] = streak;
    }
    return map;
  }, [habits, calendar, doneToday]);

  async function toggleHabitToday(h: Habit) {
    const date = todayLocal();
    try {
      const res = await api.toggleHabit(h.id, date);
      setDoneToday((prev) => ({ ...prev, [h.id]: res.completed }));
    } catch { /* keep local state; retry on next load */ }
  }

  function openHabitForm(h?: Habit) {
    setEditingHabit(h ?? null);
    setTitle(h?.title ?? ''); setDescription(h?.description ?? '');
    setFrequency(h?.frequency ?? 'daily'); setWeekdays(h?.weekdays ?? []);
    setIcon(h?.icon ?? HABIT_ICONS[0]); setColor(h?.color ?? HABIT_COLORS[0]);
    setHabitForm(true);
  }
  async function saveHabit() {
    if (!title.trim()) return;
    const body = { title: title.trim(), description: description.trim() || undefined, frequency, weekdays: frequency === 'weekly' ? weekdays : [], icon, color };
    try {
      if (editingHabit) await api.updateHabit(editingHabit.id, body);
      else await api.createHabit(body);
      setHabitForm(false); load();
    } catch { /* error shown by reload */ }
  }
  function openTaskForm(task?: TaskItem) {
    setEditingTask(task ?? null);
    setTitle(task?.title ?? ''); setPriority(task?.priority ?? 'medium');
    setDueDate(task?.due_date ?? ''); setLinkedHabit(task?.habit_id ? String(task.habit_id) : '');
    setTaskForm(true);
  }
  async function saveTask() {
    if (!title.trim()) return;
    const body = { title: title.trim(), priority, due_date: dueDate || undefined, habit_id: linkedHabit ? Number(linkedHabit) : undefined };
    try {
      if (editingTask) await api.updateTask(editingTask.id, body);
      else await api.createTask(body);
      setTaskForm(false); load();
    } catch { /* see above */ }
  }

  const daysInMonth = useMemo(() => {
    const [y, m] = calendarMonth.split('-').map(Number);
    return new Date(y, m, 0).getDate();
  }, [calendarMonth]);
  const weekdayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;

  if (loading) return <div className="space-y-3"><Skeleton className="h-10 w-48" /><Skeleton className="h-40" /><Skeleton className="h-40" /></div>;
  if (error) return <ErrorState message={t('errorLoading')} onRetry={load} />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">{t('navHabits')}</h1>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">{t('todayChecklist')}</h2>
          <Button onClick={() => openHabitForm()}><Plus size={18} />{t('addHabit')}</Button>
        </div>
        {habits.length === 0 ? <EmptyState title={t('noHabits')} /> : (
          <div className="grid gap-3 md:grid-cols-2">
            {habits.map((h) => {
              const done = doneToday[h.id] ?? calendar.some((c) => c.habit_id === h.id && c.date === todayLocal() && c.completed);
              return (
                <Card key={h.id} className="flex items-center gap-3">
                  <button onClick={() => toggleHabitToday(h)} aria-label={`${h.title} — ${t('completed')}`} aria-pressed={done}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition ${done ? 'border-transparent text-white' : 'border-zinc-600 text-transparent'}`}
                    style={done ? { background: h.color } : undefined}>
                    <Check size={18} />
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={`font-bold ${done ? 'text-zinc-500 line-through' : ''}`}>{h.title}</p>
                    <p className="flex items-center gap-1 text-xs text-zinc-500"><Flame size={12} className="text-orange-400" />{streaks[h.id] ?? 0} {t('days')} · {h.frequency === 'daily' ? t('daily') : t('weekly')}</p>
                  </div>
                  <button onClick={() => openHabitForm(h)} aria-label={t('edit')} className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800"><Pencil size={16} /></button>
                  <button onClick={() => setConfirmDelete({ kind: 'habit', id: h.id })} aria-label={t('delete')} className="rounded-lg p-2 text-red-400 hover:bg-red-950/40"><Trash2 size={16} /></button>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold">{t('tasks')}</h2>
          <Button onClick={() => openTaskForm()}><Plus size={18} />{t('addTask')}</Button>
        </div>
        {tasks.length === 0 ? <EmptyState title={t('noTasks')} /> : (
          <div className="space-y-2">
            {tasks.map((task) => (
              <Card key={task.id} className="flex items-center gap-3 !py-3">
                <button onClick={() => api.toggleTask(task.id).then(load).catch(() => undefined)} aria-label={`${task.title} — ${t('completed')}`} aria-pressed={task.completed}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${task.completed ? 'border-transparent bg-teal-500 text-white' : 'border-zinc-600 text-transparent'}`}>
                  <Check size={16} />
                </button>
                <div className="min-w-0 flex-1">
                  <p className={`font-semibold ${task.completed ? 'text-zinc-500 line-through' : ''}`}>{task.title}</p>
                  <p className="text-xs text-zinc-500">{t('priority')}: {t(task.priority === 'high' ? 'high' : task.priority === 'low' ? 'low' : 'medium')}{task.due_date ? ` · ${task.due_date}` : ''}</p>
                </div>
                <button onClick={() => openTaskForm(task)} aria-label={t('edit')} className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800"><Pencil size={16} /></button>
                <button onClick={() => setConfirmDelete({ kind: 'task', id: task.id })} aria-label={t('delete')} className="rounded-lg p-2 text-red-400 hover:bg-red-950/40"><Trash2 size={16} /></button>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold"><CalendarDays size={20} className="text-teal-400" />{t('calendar')}</h2>
        <Card>
          <input type="month" value={calendarMonth} onChange={(e) => setCalendarMonth(e.target.value)} aria-label={t('calendar')}
            className="mb-3 rounded-xl border border-[#2A2A2A] bg-[#121212] px-3 py-2 text-sm light:border-zinc-300 light:bg-white" />
          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {weekdayNames.map((d) => <span key={d} className="py-1 font-bold text-zinc-500">{t(d).slice(0, 2)}</span>)}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const date = `${calendarMonth}-${String(day).padStart(2, '0')}`;
              const doneCount = calendar.filter((c) => c.date === date && c.completed).length;
              return (
                <div key={day} className={`flex h-9 flex-col items-center justify-center rounded-lg ${date === todayLocal() ? 'bg-teal-500/20 font-bold' : 'bg-zinc-800/50 light:bg-zinc-100'}`}>
                  <span>{day}</span>
                  {doneCount > 0 && <span className="h-1.5 w-1.5 rounded-full bg-teal-400" aria-label={`${doneCount} ${t('completed')}`} />}
                </div>
              );
            })}
          </div>
        </Card>
      </section>

      <Modal open={habitForm} onClose={() => setHabitForm(false)} title={editingHabit ? t('edit') : t('addHabit')}>
        <div className="space-y-3">
          <div><Label>{t('title')}</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <div><Label>{t('description')}</Label><Input value={description} onChange={(e) => setDescription(e.target.value)} /></div>
          <div><Label>{t('frequency')}</Label>
            <select value={frequency} onChange={(e) => setFrequency(e.target.value)} className="w-full rounded-xl border border-[#2A2A2A] bg-[#121212] px-3 py-2.5 text-sm light:border-zinc-300 light:bg-white">
              <option value="daily">{t('daily')}</option><option value="weekly">{t('weekly')}</option>
            </select>
          </div>
          {frequency === 'weekly' && (
            <div><Label>{t('weekdays')}</Label>
              <div className="flex flex-wrap gap-1">
                {WEEKDAYS.map((d) => (
                  <button key={d} onClick={() => setWeekdays((prev) => prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d])}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${weekdays.includes(d) ? 'bg-teal-500 text-white' : 'bg-zinc-800 text-zinc-300 light:bg-zinc-100 light:text-zinc-700'}`}>
                    {t(weekdayNames[d]).slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div><Label>{t('icon')}</Label>
            <div className="flex flex-wrap gap-1">
              {HABIT_ICONS.map((ic) => (
                <button key={ic} onClick={() => setIcon(ic)} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${icon === ic ? 'bg-teal-500 text-white' : 'bg-zinc-800 text-zinc-300 light:bg-zinc-100 light:text-zinc-700'}`}>{ic}</button>
              ))}
            </div>
          </div>
          <div><Label>{t('color')}</Label>
            <div className="flex gap-2">
              {HABIT_COLORS.map((c) => (
                <button key={c} onClick={() => setColor(c)} aria-label={c} className={`h-8 w-8 rounded-full border-2 ${color === c ? 'border-white' : 'border-transparent'}`} style={{ background: c }} />
              ))}
            </div>
          </div>
          <Button className="w-full" onClick={saveHabit}>{t('save')}</Button>
        </div>
      </Modal>

      <Modal open={taskForm} onClose={() => setTaskForm(false)} title={editingTask ? t('edit') : t('addTask')}>
        <div className="space-y-3">
          <div><Label>{t('title')}</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
          <div><Label>{t('priority')}</Label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full rounded-xl border border-[#2A2A2A] bg-[#121212] px-3 py-2.5 text-sm light:border-zinc-300 light:bg-white">
              <option value="low">{t('low')}</option><option value="medium">{t('medium')}</option><option value="high">{t('high')}</option>
            </select>
          </div>
          <div><Label>{t('dueDate')}</Label><Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></div>
          <div><Label>{t('linkedHabit')}</Label>
            <select value={linkedHabit} onChange={(e) => setLinkedHabit(e.target.value)} className="w-full rounded-xl border border-[#2A2A2A] bg-[#121212] px-3 py-2.5 text-sm light:border-zinc-300 light:bg-white">
              <option value="">{t('noTask')}</option>
              {habits.map((h) => <option key={h.id} value={h.id}>{h.title}</option>)}
            </select>
          </div>
          <Button className="w-full" onClick={saveTask}>{t('save')}</Button>
        </div>
      </Modal>

      <Modal open={confirmDelete !== null} onClose={() => setConfirmDelete(null)} title={t('deleteConfirm')}>
        <div className="flex gap-2">
          <GhostButton className="flex-1" onClick={() => setConfirmDelete(null)}>{t('cancel')}</GhostButton>
          <Button className="flex-1 bg-red-600 hover:bg-red-500" onClick={async () => {
            if (!confirmDelete) return;
            try {
              if (confirmDelete.kind === 'habit') await api.deleteHabit(confirmDelete.id);
              else await api.deleteTask(confirmDelete.id);
            } catch { /* ignore */ }
            setConfirmDelete(null); load();
          }}>{t('delete')}</Button>
        </div>
      </Modal>
      <span className="hidden">{lang}</span>
    </div>
  );
}
