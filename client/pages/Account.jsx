import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { roles } from "../../shared/account.js";
import { api } from "../api.js";
import { CredentialForm, RecoveryCode } from "../components/CredentialForm.jsx";
import { setSession } from "../store/session.js";

export function Account() {
  const user = useSelector((state) => state.session.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [code, setCode] = useState("");

  async function changePassword(values) {
    await api.post("/auth/password", values);
    dispatch(setSession(null));
    navigate("/login", { replace: true, state: { notice: "Пароль изменён. Войдите с новым паролем." } });
  }

  async function replaceCode(values) {
    const { data } = await api.post("/auth/recovery-code", values);
    setCode(data.recoveryCode);
  }

  return (
    <section>
      <div className="page-heading">
        <div><h1>Личный кабинет</h1><p className="page-description">{user.email} · {roles[user.role]}</p></div>
      </div>
      <div className="account-grid">
        <section className="panel"><h2>Сменить пароль</h2>
          <CredentialForm kind="change" submitLabel="Сменить пароль" onSave={changePassword} />
        </section>
        <section className="panel"><h2>Резервный код</h2>
          <p>При выпуске нового кода предыдущий перестанет действовать.</p>
          <CredentialForm kind="rotate" submitLabel="Выпустить новый код" onSave={replaceCode} />
          {code && <RecoveryCode code={code} />}
        </section>
      </div>
    </section>
  );
}
