import { useNavigate } from 'react-router-dom';
import { prettyDate, useTasks } from '../context/TaskContext';

export default function Dashboard() {
  const { tasks, conflicts } = useTasks();
  const navigate = useNavigate();
  const completed = tasks.filter((task) => task.status === 'Completed').length;
  const inProgress = tasks.filter((task) => task.status === 'In Progress').length;
  const upcoming = [...tasks]
    .filter((task) => task.status !== 'Completed' && task.deadline)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 4);
  const highPriority = tasks.filter((task) => task.priority === 'High' && task.status !== 'Completed');

  return (
    <div className="page dashboard-page">
      <div className="page-heading"><div><p>OVERVIEW</p><h2>Dashboard</h2></div><button className="primary-button" type="button" onClick={() => navigate('/add')}>+ Add task</button></div>
      <section className="status-grid">
        {[
          ['Total tasks', tasks.length, 'purple'],
          ['In progress', inProgress, 'blue'],
          ['Completed', completed, 'green'],
          ['High priority', highPriority.length, 'orange'],
        ].map(([label, count, tone]) => (
          <article className="status-card" key={label}>
            <span className={`status-icon ${tone}`} aria-hidden="true">{count}</span>
            <div><span>{label}</span><strong>{count}</strong></div>
          </article>
        ))}
      </section>
      {conflicts.length > 0 && (
        <div className="conflict-alert">
          <span className="conflict-symbol" aria-hidden="true">!</span>
          <div>
            <strong>{conflicts.length} deadline conflict{conflicts.length === 1 ? '' : 's'}</strong>
            <p>Some incomplete tasks share the same deadline.</p>
          </div>
          <button type="button" className="text-button" onClick={() => navigate('/conflicts')}>Review</button>
        </div>
      )}
      <section className="dashboard-section">
        <div className="section-heading"><div><p>NEXT UP</p><h2>Upcoming deadlines</h2></div><button type="button" className="text-button" onClick={() => navigate('/calendar')}>View calendar →</button></div>
        <div className="deadline-list">
          {upcoming.length ? upcoming.map((task) => (
            <article className="deadline-card" key={task.id}>
              <span className={`priority-bar ${(task.priority || 'Medium').toLowerCase()}`} />
              <div className="deadline-date"><strong>{new Date(`${task.deadline}T00:00:00`).getDate()}</strong><span>{prettyDate(task.deadline)}</span></div>
              <div className="deadline-info"><small>{task.category}</small><h3>{task.title}</h3><p>{task.description}</p></div>
              <button type="button" className="text-button" onClick={() => navigate(`/add/${task.id}`)}>Edit</button>
            </article>
          )) : <div className="empty-state"><h3>No upcoming deadlines</h3><p>Add a task to start planning.</p></div>}
        </div>
      </section>
    </div>
  );
}