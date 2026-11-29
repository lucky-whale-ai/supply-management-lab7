import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { api, errorMessage } from "../api.js";
import { ManagedFormField } from "../components/ManagedFormField.jsx";
import { Notice } from "../components/Notice.jsx";
import { orderSchema } from "../deliveryFormSchemas.js";
import { entities, initialDraft } from "../entities.js";
import { useLookups } from "../hooks/useLookups.js";
import { entitySlices } from "../store/store.js";

const config = entities.orders;
const slice = entitySlices.orders;

export function OrderForm() {
  const { id } = useParams();
  const { state: locationState } = useLocation();
  const returnTo = locationState?.returnTo || "/orders";
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const state = useSelector((rootState) => rootState.orders);
  const record = id && state.current?.id === Number(id) ? state.current : null;
  const { lookups, lookupError, lookupLoading } = useLookups(config.lookupResources);
  const { control, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm({
    defaultValues: initialDraft(config),
    resolver: zodResolver(orderSchema),
  });

  useEffect(() => {
    dispatch(slice.actions.clearError());
    if (!id) return;
    const request = dispatch(slice.loadOne(id));
    return () => request.abort();
  }, [dispatch, id]);

  useEffect(() => {
    if (record) {
      const draft = initialDraft(config, record);
      reset({ ...draft, productId: String(draft.productId), plannedQuantity: String(draft.plannedQuantity) });
    }
  }, [record, reset]);

  async function save(values) {
    dispatch(slice.actions.clearError());
    try {
      const { data } = await api.get(`/products/${values.productId}/exists`);
      if (!data.exists) {
        setError("productId", { type: "server", message: "Выбранный товар больше не существует." });
        return;
      }
    } catch (error) {
      setError("root.productCheck", { message: errorMessage(error) });
      return;
    }
    try {
      await dispatch(slice.save({ id, values })).unwrap();
      navigate(returnTo, { state: { notice: id ? "Изменения сохранены." : "Запись добавлена." } });
    } catch { /* Сообщение об ошибке приходит из хранилища. */ }
  }

  const waiting = Boolean(id) && (state.detailLoading || !record);
  return (
    <section>
      <Link className="back-link" to={returnTo}>← Заказы</Link>
      <div className="page-heading"><div><p className="eyebrow">Заказы</p><h1>{id ? "Изменить заказ" : "Добавить заказ"}</h1><p className="page-description">Обязательные поля отмечены звёздочкой.</p></div></div>
      <Notice error>{state.error || lookupError || errors.root?.productCheck?.message}</Notice>
      {waiting ? <p className="panel">{state.detailLoading ? "Загрузка записи…" : "Запись недоступна. Проверьте адрес или вернитесь к списку."}</p> : (
        <form className="panel edit-form" onSubmit={handleSubmit(save)} noValidate>
          <fieldset disabled={isSubmitting || lookupLoading || Boolean(lookupError)}>
            <legend className="visually-hidden">Данные заказа</legend>
            <div className="form-grid">
              {config.fields.map((field) => <ManagedFormField key={field.name} field={field} control={control} lookups={lookups} />)}
            </div>
            <div className="form-actions"><button className="button" type="submit">{isSubmitting ? "Сохранение…" : "Сохранить"}</button><Link className="button button-secondary" to={returnTo}>Отмена</Link></div>
          </fieldset>
        </form>
      )}
    </section>
  );
}
