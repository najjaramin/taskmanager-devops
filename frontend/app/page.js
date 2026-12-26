'use client';

import { useState, useEffect } from 'react';

const statuses = [
  { value: 'TODO', label: 'A faire' },
  { value: 'IN_PROGRESS', label: 'En cours' },
  { value: 'DONE', label: 'Termine' }
];

async function api(path, method = 'GET', body, token) {
  const headers = { 'Content-Type': 'application/json' };

  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    ...(body ? { body: JSON.stringify(body) } : {})
  });

  if (res.status === 204) return null;

  const data = await res.json();

  if (!res.ok) {
    const error = new Error(data.message || 'Erreur API');
    error.status = res.status;
    throw error;
  }

  return data;
}

export default function Home() {
  const [token, setToken] = useState('');
  const [user, setUser] = useState(null);
  const [register, setRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [tasks, setTasks] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [editing, setEditing] = useState(null);
  const [showNotifications, setShowNotifications] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [restoring, setRestoring] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = JSON.parse(
          sessionStorage.getItem('taskmanager.session') || 'null'
        );

        if (saved?.token && saved?.user) {
          setToken(saved.token);
          setUser(saved.user);
        }
      } catch {
        sessionStorage.removeItem('taskmanager.session');
      } finally {
        setRestoring(false);
      }
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!token || busy) return;

    let cancelled = false;

    async function refresh() {
      try {
        const [list, alerts] = await Promise.all([
          api('/tasks', 'GET', null, token),
          api('/notifications', 'GET', null, token)
        ]);

        if (!cancelled) {
          setTasks(list);
          setNotifications(alerts);
        }
      } catch (err) {
        if (cancelled) return;

        if (err.status === 401) {
          sessionStorage.removeItem('taskmanager.session');
          setToken('');
          setUser(null);
          setTasks([]);
          setNotifications([]);
          setError('Session expiree. Reconnectez-vous.');
        }
      }
    }

    refresh();
    const interval = setInterval(refresh, 10000);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [token, busy]);

  async function load(t) {
    const [list, alerts] = await Promise.all([
      api('/tasks', 'GET', null, t),
      api('/notifications', 'GET', null, t)
    ]);
    setTasks(list);
    setNotifications(alerts);
  }

  async function run(action) {
    setError('');
    setMessage('');
    setBusy(true);

    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function authenticate(e) {
    e.preventDefault();

    run(async () => {
      if (register) {
        await api('/auth/register', 'POST', { name, email, password });
        setRegister(false);
        setPassword('');
        setMessage('Compte cree. Connectez-vous.');
      } else {
        const data = await api('/auth/login', 'POST', { email, password });
        sessionStorage.setItem(
          'taskmanager.session',
          JSON.stringify({ token: data.token, user: data.user })
        );
        setToken(data.token);
        setUser(data.user);
        setPassword('');
        await load(data.token);
      }
    });
  }

  function saveTask(e) {
    e.preventDefault();

    run(async () => {
      if (editing) {
        await api(`/tasks/${editing.id}`, 'PUT', {
          title,
          description,
          status: editing.status
        }, token);
      } else {
        await api('/tasks', 'POST', { title, description }, token);
      }

      setEditing(null);
      setTitle('');
      setDescription('');
      await load(token);
    });
  }

  function changeStatus(task, status) {
    run(async () => {
      await api(`/tasks/${task.id}`, 'PUT', {
        title: task.title,
        description: task.description,
        status
      }, token);

      await load(token);
    });
  }

  function removeTask(id) {
    run(async () => {
      await api(`/tasks/${id}`, 'DELETE', null, token);

      if (editing?.id === id) {
        setEditing(null);
        setTitle('');
        setDescription('');
      }
      await load(token);
    });
  }

  function markRead(id) {
    run(async () => {
      await api(`/notifications/${id}/read`, 'PATCH', null, token);
      await load(token);
    });
  }

  function logout() {
    sessionStorage.removeItem('taskmanager.session');
    setToken('');
    setUser(null);
    setTasks([]);
    setNotifications([]);
    setEditing(null);
    setTitle('');
    setDescription('');
    setError('');
    setMessage('');
  }

  const unread = notifications.filter(n => !n.is_read).length;

  if (restoring) {
    return <main className="login">Chargement...</main>;
  }

  if (!token) {
    return (
      <main className="login">
        <form className="panel auth" onSubmit={authenticate}>
          <h1>TaskManager</h1>
          <h2>{register ? 'Inscription' : 'Connexion'}</h2>

          {error && <p className="error">{error}</p>}
          {message && <p className="success">{message}</p>}

          {register && (
            <input placeholder="Nom" value={name}
              onChange={e => setName(e.target.value)} required />
          )}

          <input type="email" placeholder="Email" value={email}
            onChange={e => setEmail(e.target.value)} required />

          <input type="password"
            placeholder={register ? "Mot de passe (8 caracteres minimum)" : "Mot de passe"}
            minLength={register ? 8 : undefined}
            autoComplete={register ? "new-password" : "current-password"}
            value={password}
            onChange={e => setPassword(e.target.value)} required />

          <button disabled={busy}>
            {register ? "S'inscrire" : 'Se connecter'}
          </button>

          <button type="button" className="secondary"
            onClick={() => {
              setRegister(v => !v);
              setPassword('');
              setError('');
              setMessage('');
            }}>
            {register ? 'Retour connexion' : 'Creer un compte'}
          </button>
        </form>
      </main>
    );
  }

  return (
    <main className="dashboard">
      <header>
        <div>
          <h1>TaskManager</h1>
          <p>Bienvenue, {user?.name}</p>
        </div>

        <div className="actions">
          <button className="secondary" disabled={busy}
            onClick={() => run(() => load(token))}>
            Actualiser
          </button>

          <button onClick={() => setShowNotifications(!showNotifications)}>
            Notifications ({unread})
          </button>

          <button className="secondary" onClick={logout}>
            Deconnexion
          </button>
        </div>
      </header>

      {error && <p className="error">{error}</p>}

      <form className="panel task-form" onSubmit={saveTask}>
        <input placeholder="Titre de la tache" value={title}
          onChange={e => setTitle(e.target.value)} required />

        <input placeholder="Description" value={description}
          onChange={e => setDescription(e.target.value)} />

        <div className="actions">
          <button disabled={busy}>
            {editing ? 'Enregistrer' : '+ Ajouter'}
          </button>

          {editing && (
            <button type="button" className="secondary"
              onClick={() => {
                setEditing(null);
                setTitle('');
                setDescription('');
              }}>
              Annuler
            </button>
          )}
        </div>
      </form>

      <div className="board">
        {statuses.map(status => (
          <section className="column" key={status.value}>
            <h2>{status.label}
              <span>{tasks.filter(t => t.status === status.value).length}</span>
            </h2>

            {tasks.filter(t => t.status === status.value).map(task => (
              <article className="task" key={task.id}>
                <h3>{task.title}</h3>
                <p>{task.description}</p>

                <select value={task.status} disabled={busy}
                  onChange={e => changeStatus(task, e.target.value)}>
                  {statuses.map(s => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>

                <div className="actions">
                  <button className="secondary" disabled={busy}
                    onClick={() => {
                      setEditing(task);
                      setTitle(task.title);
                      setDescription(task.description || '');
                    }}>
                    Modifier
                  </button>

                  <button className="danger" disabled={busy}
                    onClick={() => removeTask(task.id)}>
                    Supprimer
                  </button>
                </div>
              </article>
            ))}
          </section>
        ))}
      </div>

      {showNotifications && (
        <section className="panel notifications">
          <h2>Notifications ({unread} non lues)</h2>

          {notifications.length === 0 && <p>Aucune notification</p>}

          {notifications.map(n => (
            <article key={n.id} className={n.is_read ? 'alert read' : 'alert'}>
              <p>{n.message}</p>
              {n.is_read ? <small>Lue</small> : (
                <button disabled={busy} onClick={() => markRead(n.id)}>
                  Marquer comme lue
                </button>
              )}
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
