import { useNavigate } from 'react-router-dom';
import { prettyDate, useTasks } from '../context/TaskContext';

export default function Conflicts() {
  const { conflicts, focusDate } = useTasks();
  const navigate = useNavigate();

  return (
    <section className="page">
      <h2>Conflicts</h2>
      {conflicts.length ? (
        conflicts.map((conflict) => (
          <div className="card conflict-card" key={conflict.date}>
            <h3 className="section-heading">
              <strong aria-hidden="true">!</strong>
              Conflict detected
            </h3>
            <b>{prettyDate(conflict.date)}</b>
            <ul>
              {conflict.tasks.map((task) => (
                <li key={task.id}>{task.title}</li>
              ))}
            </ul>
            <p>
              {conflict.tasks.length} tasks share the same deadline.
            </p>
            <button
              className="btn"
              type="button"
              onClick={() => {
                focusDate(conflict.date);
                navigate('/calendar');
              }}
            >
              Show in calendar
            </button>
          </div>
        ))
      ) : (
        <div className="card">
          No conflicts. No two incomplete tasks share a deadline.
        </div>
      )}
    </section>
  );
}
