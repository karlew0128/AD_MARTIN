import { useNavigate } from 'react-router-dom';
import { prettyDate, toKey, useTasks } from '../context/TaskContext';

export default function Calendar() {
  const {
    tasks,
    conflicts,
    deadlineAlerts,
    today,
    deleteTask,
    selectedDate,
    setSelectedDate,
    viewMonth,
    setViewMonth,
  } = useTasks();
  const navigate = useNavigate();
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const cells = [
    ...Array(new Date(year, month, 1).getDay()).fill(null),
    ...Array.from(
      { length: new Date(year, month + 1, 0).getDate() },
      (_, index) => toKey(new Date(year, month, index + 1)),
    ),
  ];
  const conflictDates = new Set(conflicts.map((conflict) => conflict.date));
  const upcoming = new Set(
    deadlineAlerts
      .filter((alert) => alert.type !== 'overdue')
      .map((alert) => alert.task.deadline),
  );
  const tasksOn = (date) =>
    tasks.filter((task) => task.deadline === date);
  const changeMonth = (amount) =>
    setViewMonth(new Date(year, month + amount, 1));
  const dayTasks = tasksOn(selectedDate);
  const selectedConflict = conflicts.find(
    (conflict) => conflict.date === selectedDate,
  );

  const removeTask = (task) => {
    if (window.confirm(`Delete "${task.title}"?`)) {
      deleteTask(task.id);
    }
  };

  return (
    <section className="page">
      <div className="page-heading">
        <h2>Calendar</h2>
        <span className="today-label">Today: {prettyDate(today)}</span>
      </div>

      <div className="card calendar-card">
        <div className="calendar-toolbar">
          <button
            className="btn alt"
            type="button"
            aria-label="Previous month"
            onClick={() => changeMonth(-1)}
          >
            <span aria-hidden="true">‹</span>
          </button>
          <b>
            {viewMonth.toLocaleString('en-US', {
              month: 'long',
              year: 'numeric',
            })}
          </b>
          <button
            className="btn alt"
            type="button"
            aria-label="Next month"
            onClick={() => changeMonth(1)}
          >
            <span aria-hidden="true">›</span>
          </button>
        </div>

        <div className="calendar">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(
            (dayName) => (
              <b key={dayName} className="weekday">
                {dayName}
              </b>
            ),
          )}
          {cells.map((date, index) =>
            date ? (
              <button
                key={date}
                type="button"
                onClick={() => setSelectedDate(date)}
                className={[
                  'calendar-cell',
                  conflictDates.has(date) ? 'conflict' : '',
                  !conflictDates.has(date) && upcoming.has(date)
                    ? 'upcoming'
                    : '',
                  date === today ? 'is-today' : '',
                  date === selectedDate ? 'selected' : '',
                ].join(' ')}
              >
                <span className="day-number">{Number(date.slice(8))}</span>
                {tasksOn(date).slice(0, 2).map((task) => (
                  <span
                    key={task.id}
                    className={`task-chip ${task.priority}`}
                  >
                    {task.title}
                  </span>
                ))}
                {tasksOn(date).length > 2 && (
                  <small>+{tasksOn(date).length - 2} more</small>
                )}
              </button>
            ) : (
              <div key={`blank-${index}`} className="calendar-cell blank" />
            ),
          )}
        </div>

        <div className="legend">
          {[
            ['High', 'High priority'],
            ['Medium', 'Medium priority'],
            ['Low', 'Low priority'],
            ['conflict', 'Deadline conflict'],
            ['upcoming', 'Upcoming deadline'],
          ].map(([className, label]) => (
            <span key={className}>
              <i className={`swatch ${className}`} />
              {label}
            </span>
          ))}
        </div>
      </div>

      <div className="card selected-day">
        <h3>{prettyDate(selectedDate)}</h3>
        {selectedConflict && (
          <div className="note conflict">
            <strong aria-hidden="true">!</strong>
            Conflict detected: {selectedConflict.tasks.length} tasks share the
            same deadline.
          </div>
        )}
        {dayTasks.length ? (
          dayTasks.map((task) => (
            <div className="task-row" key={task.id}>
              <span>
                <span className={`task-chip ${task.priority}`}>
                  {task.priority}
                </span>{' '}
                {task.title}{' '}
                <small>
                  · {task.category} · {task.status}
                </small>
              </span>
              <span className="task-actions">
                <button
                  className="btn alt"
                  type="button"
                  aria-label={`Edit ${task.title}`}
                  onClick={() => navigate(`/add/${task.id}`)}
                >
                  <span aria-hidden="true">Edit</span>
                </button>
                <button
                  className="btn red"
                  type="button"
                  aria-label={`Delete ${task.title}`}
                  onClick={() => removeTask(task)}
                >
                  <span aria-hidden="true">Delete</span>
                </button>
              </span>
            </div>
          ))
        ) : (
          <small>No deadlines on this date.</small>
        )}
      </div>
    </section>
  );
}
