import { useNavigate } from 'react-router-dom';
import { prettyDate, useTasks } from '../context/TaskContext';

function AlertList({ title, alerts, marker }) {
  const navigate = useNavigate();
  const { focusDate } = useTasks();

  return (
    <div className="card">
      <h3 className="section-heading">
        <span className="alert-marker" aria-hidden="true">{marker}</span>
        {title} ({alerts.length})
      </h3>
      {alerts.length ? (
        alerts.map((alert) => (
          <button
            key={alert.task.id}
            type="button"
            className={`alert-row note ${alert.type}`}
            onClick={() => {
              focusDate(alert.task.deadline);
              navigate('/calendar');
            }}
          >
            <b>{alert.task.title}</b>
            <span>
              {prettyDate(alert.task.deadline)} · {alert.text}
            </span>
          </button>
        ))
      ) : (
        <small>Nothing here.</small>
      )}
    </div>
  );
}

export default function DeadlineAlert() {
  const { deadlineAlerts } = useTasks();
  const overdue = deadlineAlerts.filter((alert) => alert.type === 'overdue');
  const upcoming = deadlineAlerts.filter((alert) => alert.type !== 'overdue');

  return (
    <section className="page">
      <h2>Deadline alerts</h2>
      <AlertList title="Overdue" alerts={overdue} marker="!" />
      <AlertList title="Due within 3 days" alerts={upcoming} marker="!" />
    </section>
  );
}
