import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getDeadlineAlerts, prettyDate, useTasks } from '../context/TaskContext';

export default function AddTask() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tasks, addTask, updateTask, focusDate, today } = useTasks();
  const existing = tasks.find((task) => String(task.id) === id);
  const [values, setValues] = useState(
    existing || {
      title: '',
      description: '',
      category: '',
      priority: 'Medium',
      startDate: today,
      deadline: '',
      status: 'Pending',
    },
  );
  const [errors, setErrors] = useState({});

  if (id && !existing) {
    return <div className="card">That task no longer exists.</div>;
  }

  const change = (key) => (event) =>
    setValues((current) => ({ ...current, [key]: event.target.value }));

  const conflictingTasks =
    values.deadline && values.status !== 'Completed'
      ? tasks.filter(
          (task) =>
            String(task.id) !== id &&
            task.status !== 'Completed' &&
            task.deadline === values.deadline,
        )
      : [];

  const alert = values.deadline
    ? getDeadlineAlerts([{ ...values, id: 'preview' }], today)[0]
    : null;

  const submit = (event) => {
    event.preventDefault();
    const nextErrors = {};

    ['title', 'description', 'category', 'startDate', 'deadline'].forEach((key) => {
      if (!String(values[key]).trim()) nextErrors[key] = 'Required';
    });

    if (
      values.startDate &&
      values.deadline &&
      values.deadline < values.startDate
    ) {
      nextErrors.deadline = 'Deadline cannot be before the start date';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    const task = { ...values, title: values.title.trim() };
    if (id) updateTask(id, task);
    else addTask(task);
    focusDate(task.deadline);
    navigate('/calendar');
  };

  const renderField = (key, label, type = 'text') => (
    <div className="field">
      <label htmlFor={key}>{label}</label>
      <input
        id={key}
        type={type}
        value={values[key]}
        onChange={change(key)}
      />
      {errors[key] && <div className="error">{errors[key]}</div>}
    </div>
  );

  const renderSelect = (key, label, options) => (
    <div className="field">
      <label htmlFor={key}>{label}</label>
      <select id={key} value={values[key]} onChange={change(key)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <section className="page">
      <form className="card form" onSubmit={submit}>
        <h2>{id ? 'Edit task' : 'Add task'}</h2>
        {renderField('title', 'Task title')}

        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            rows={3}
            value={values.description}
            onChange={change('description')}
          />
          {errors.description && (
            <div className="error">{errors.description}</div>
          )}
        </div>

        <div className="form-grid">
          {renderField('category', 'Category')}
          {renderSelect('priority', 'Priority', ['High', 'Medium', 'Low'])}
          {renderField('startDate', 'Start date', 'date')}
          {renderField('deadline', 'Deadline', 'date')}
          {renderSelect('status', 'Status', [
            'Pending',
            'In Progress',
            'Completed',
          ])}
        </div>

        {conflictingTasks.length > 0 && (
          <div className="note conflict">
            <strong aria-hidden="true">!</strong>
            Conflict: shares {prettyDate(values.deadline)} with{' '}
            {conflictingTasks.map((task) => task.title).join(', ')}.
          </div>
        )}
        {alert && (
          <div className={`note ${alert.type}`}>
            <strong aria-hidden="true">!</strong>
            {alert.text}
          </div>
        )}

        <div className="form-actions">
          <button className="btn" type="submit">
            Save task
          </button>
          <button
            type="button"
            className="btn alt"
            onClick={() => navigate('/calendar')}
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
