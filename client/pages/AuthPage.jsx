import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { CredentialForm, RecoveryCode } from "../components/CredentialForm.jsx";
import { Notice } from "../components/Notice.jsx";
import { setSession } from "../store/session.js";

const pages = {
  login: { title: "Вход", submit: "Войти", endpoint: "login" },
  register: { title: "Регистрация", submit: "Создать аккаунт", endpoint: "register", done: "Аккаунт создан." },
  reset: { title: "Восстановление пароля", submit: "Сохранить новый пароль", endpoint: "reset-password", done: "Пароль изменён." },
};

export function AuthPage({ kind }) {
  const page = pages[kind];
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [code, setCode] = useState("");

  async function save(values) {
    const { data } = await api.post(`/auth/${page.endpoint}`, values);
    if (kind === "login") {
      dispatch(setSession(data.user));
      navigate(location.state?.returnTo || "/products", { replace: true });
    } else setCode(data.recoveryCode);
  }

  return (
    <section className="panel account-panel">
      <h1>{page.title}</h1>
      <Notice>{location.state?.notice}</Notice>
      {code ? (
        <>
          <Notice>{page.done}</Notice>
          <RecoveryCode code={code} />
          <Link className="button" to="/login">Перейти ко входу</Link>
        </>
      ) : (
        <>
          <CredentialForm kind={kind} submitLabel={page.submit} onSave={save} />
          <div className="account-links">
            {kind === "login" ? (
              <><Link to="/register">Регистрация</Link><Link to="/forgot-password">Забыли пароль?</Link></>
            ) : <Link to="/login">Вернуться ко входу</Link>}
          </div>
        </>
      )}
    </section>
  );
}
