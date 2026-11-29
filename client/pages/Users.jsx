import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { roles } from "../../shared/account.js";
import { api, errorMessage } from "../api.js";
import { Notice } from "../components/Notice.jsx";
import { setSession } from "../store/session.js";

export function Users() {
  const current = useSelector((state) => state.session.user);
  const dispatch = useDispatch();
  const [users, setUsers] = useState([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    api.get("/users", { signal: controller.signal })
      .then(({ data }) => setUsers(data.users))
      .catch((failure) => { if (!controller.signal.aborted) setError(errorMessage(failure)); })
      .finally(() => { if (!controller.signal.aborted) setBusy(false); });
    return () => controller.abort();
  }, []);

  async function changeRole(user, role) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const { data } = await api.put(`/users/${user.id}/role`, { role });
      setUsers((list) => list.map((entry) => entry.id === user.id ? data.user : entry));
      if (current.id === user.id) dispatch(setSession(data.user));
      setNotice("Роль изменена.");
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  async function remove(user) {
    if (!window.confirm(`Удалить аккаунт ${user.email}?`)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await api.delete(`/users/${user.id}`);
      setUsers((list) => list.filter((entry) => entry.id !== user.id));
      if (current.id === user.id) dispatch(setSession(null));
      setNotice("Аккаунт удалён.");
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <div className="page-heading"><h1>Пользователи</h1></div>
      <Notice>{notice}</Notice>
      <Notice error>{error}</Notice>
      <div className="panel table-panel" aria-busy={busy}>
        <div className="table-scroll">
          <table>
            <thead><tr><th scope="col">Почта</th><th scope="col">Роль</th><th scope="col">Действия</th></tr></thead>
            <tbody>{users.map((user) => (
              <tr key={user.id}>
                <td>{user.email}{current.id === user.id && " (вы)"}</td>
                <td><select aria-label={`Роль ${user.email}`} value={user.role} disabled={busy} onChange={(event) => changeRole(user, event.target.value)}>
                  {Object.entries(roles).map(([role, label]) => <option key={role} value={role}>{label}</option>)}
                </select></td>
                <td><button type="button" className="text-button danger" disabled={busy} onClick={() => remove(user)}>Удалить</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
