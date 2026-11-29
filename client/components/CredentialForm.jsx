import { useState } from "react";
import { FormField } from "./FormField.jsx";
import { Notice } from "./Notice.jsx";
import { errorMessage } from "../api.js";
import { normalizeEmail, normalizeRecoveryCode, passwordHint, validEmail, validPassword } from "../../shared/account.js";

const email = { name: "email", label: "Почта", type: "email", autoComplete: "email", maxLength: 254 };
const newPassword = { name: "password", label: "Новый пароль", type: "password", autoComplete: "new-password", maxLength: 128, hint: passwordHint };
const confirmPassword = { ...newPassword, name: "confirmPassword", label: "Подтвердите пароль", hint: undefined };
const currentPassword = { ...newPassword, name: "currentPassword", label: "Текущий пароль", autoComplete: "current-password", hint: undefined };
const recoveryCode = { name: "recoveryCode", label: "Резервный код", type: "password", autoComplete: "off", maxLength: 80 };

export const credentialFields = {
  login: [email, { ...currentPassword, name: "password", label: "Пароль" }],
  register: [email, { ...newPassword, label: "Пароль" }, confirmPassword],
  reset: [email, recoveryCode, newPassword, confirmPassword],
  change: [currentPassword, newPassword, confirmPassword],
  rotate: [currentPassword],
};

function fieldErrors(fields, values) {
  const errors = {};
  for (const { name, type } of fields) {
    const value = values[name];
    if (!value) errors[name] = "Заполните поле.";
    else if (name === "email" && !validEmail(normalizeEmail(value))) errors[name] = "Укажите корректную почту.";
    else if (name === "recoveryCode") {
      if (!/^[a-f0-9]{32}$/.test(normalizeRecoveryCode(value))) errors[name] = "Введите резервный код из 32 символов.";
    } else if (name === "confirmPassword") {
      if (value !== values.password) errors[name] = "Пароли не совпадают.";
    } else if (type === "password" && !validPassword(value)) errors[name] = passwordHint;
  }
  return errors;
}

export function CredentialForm({ kind, submitLabel, onSave }) {
  const fields = credentialFields[kind];
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState("");
  const [saving, setSaving] = useState(false);

  function change(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
    setFailure("");
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    const nextErrors = fieldErrors(fields, values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSaving(true);
    setFailure("");
    try {
      await onSave(values);
      setValues({});
    } catch (error) {
      setFailure(errorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate className="credential-form">
      <Notice error>{failure}</Notice>
      <fieldset disabled={saving}>
        <legend className="visually-hidden">Данные аккаунта</legend>
        <div className="credential-fields">
          {fields.map((field) => (
            <FormField key={field.name} prefix={kind} field={{ ...field, required: true }} value={values[field.name]} onChange={change} error={errors[field.name]} />
          ))}
        </div>
        <button className="button" type="submit">{saving ? "Подождите…" : submitLabel}</button>
      </fieldset>
    </form>
  );
}

export function RecoveryCode({ code }) {
  return (
    <div className="recovery-code" aria-live="polite">
      <p>Сохраните резервный код. Он понадобится, если забудете пароль.</p>
      <code>{code}</code>
    </div>
  );
}
