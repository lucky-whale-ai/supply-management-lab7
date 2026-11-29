import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { maxShipmentItems } from "../../shared/shipments.js";
import { ManagedFormField } from "../components/ManagedFormField.jsx";
import { Notice } from "../components/Notice.jsx";
import { shipmentSchema } from "../deliveryFormSchemas.js";
import { entities, initialDraft } from "../entities.js";
import { useLookups } from "../hooks/useLookups.js";
import { entitySlices } from "../store/store.js";

const config = entities.shipments;
const slice = entitySlices.shipments;
const headerNames = config.fields.map(({ name }) => name);
const lookupResources = ["products", "orders"];
const productField = { name: "productId", label: "Товар", type: "select", resource: "products", required: true };
const [, orderField, quantityField] = entities["shipment-items"].fields;
const blankItem = { productId: "", orderId: "", quantity: "" };

function ShipmentPosition({ index, control, lookups, changeProduct, onRemove }) {
  const path = `items.${index}`;
  const productId = useWatch({ control, name: `${path}.productId` });
  const orders = (lookups.orders ?? []).filter((order) => String(order.productId) === productId);
  const prefix = `position-${index + 1}`;
  return (
    <fieldset className="panel shipment-content">
      <legend className="visually-hidden">Позиция {index + 1}</legend>
      <div className="section-heading">
        <h3>Позиция {index + 1}</h3>
        {onRemove && <button className="text-button danger" type="button" onClick={onRemove}>Удалить позицию</button>}
      </div>
      <div className="form-grid">
        <ManagedFormField field={productField} name={`${path}.productId`} prefix={prefix} control={control} lookups={lookups} onValueChange={changeProduct} />
        <ManagedFormField
          field={orderField}
          name={`${path}.orderId`}
          prefix={prefix}
          control={control}
          lookups={{ orders }}
          disabled={!orders.length}
        />
        <ManagedFormField field={quantityField} name={`${path}.quantity`} prefix={prefix} control={control} />
      </div>
      {productId && orders.length === 0 && <p className="field-hint">Для этого товара ещё нет заказов.</p>}
    </fieldset>
  );
}

export function ShipmentForm() {
  const { state: locationState } = useLocation();
  const returnTo = locationState?.returnTo || "/shipments";
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const error = useSelector((rootState) => rootState.shipments.error);
  const { lookups, lookupError, lookupLoading } = useLookups(lookupResources);
  const [step, setStep] = useState(1);
  const {
    control, clearErrors, handleSubmit, setValue, trigger, formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { ...initialDraft(config), items: [blankItem] },
    resolver: zodResolver(shipmentSchema),
  });
  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  useEffect(() => {
    dispatch(slice.actions.clearError());
  }, [dispatch]);

  async function next(event) {
    event.preventDefault();
    if (await trigger(headerNames, { shouldFocus: true })) setStep(2);
  }

  function changeProduct(index) {
    const orderPath = `items.${index}.orderId`;
    setValue(orderPath, "", { shouldDirty: true });
    clearErrors(orderPath);
  }

  async function save({ items, ...header }) {
    try {
      const positions = items.map(({ orderId, quantity }) => ({ orderId, quantity }));
      await dispatch(slice.save({ values: { ...header, items: positions } })).unwrap();
      navigate(returnTo, { state: { notice: "Отгрузка добавлена." } });
    } catch { /* Сообщение об ошибке приходит из хранилища. */ }
  }

  const noOrders = !lookupLoading && !lookupError && !lookups.orders?.length;
  return (
    <section>
      <Link className="back-link" to={returnTo}>← Отгрузки</Link>
      <div className="page-heading"><div><p className="eyebrow">Отгрузки</p><h1>Добавить отгрузку</h1><p className="page-description">Обязательные поля отмечены звёздочкой.</p></div></div>
      <Notice error>{error || lookupError}</Notice>
      <form className="panel edit-form" onSubmit={step === 1 ? next : handleSubmit(save)} noValidate>
        <fieldset disabled={isSubmitting}>
          <legend className="visually-hidden">Данные отгрузки</legend>
          <h2 aria-live="polite">{step === 1 ? "Шаг 1 из 2. Реквизиты" : "Шаг 2 из 2. Состав"}</h2>
          {step === 1 ? (
            <div className="form-grid">
              {config.fields.map((field) => <ManagedFormField key={field.name} field={field} control={control} />)}
            </div>
          ) : (
            <>
              {lookupLoading && <p role="status">Загрузка товаров и заказов…</p>}
              {noOrders && <Notice error>Для отгрузки нужен хотя бы один заказ.</Notice>}
              <Notice error>{errors.items?.root?.message || errors.items?.message}</Notice>
              {fields.map((field, index) => (
                <ShipmentPosition
                  key={field.id}
                  index={index}
                  control={control}
                  lookups={lookups}
                  changeProduct={() => changeProduct(index)}
                  onRemove={fields.length === 1 ? undefined : () => remove(index)}
                />
              ))}
              <div className="form-actions"><button type="button" className="button button-secondary" disabled={fields.length >= maxShipmentItems} onClick={() => append(blankItem)}>Добавить позицию</button></div>
            </>
          )}
          <div className="form-actions">
            {step === 2 && <button className="button button-secondary" type="button" onClick={() => setStep(1)}>Назад</button>}
            <button className="button" type="submit" disabled={step === 2 && (lookupLoading || noOrders || Boolean(lookupError))}>
              {step === 1 ? "Далее" : isSubmitting ? "Сохранение…" : "Сохранить отгрузку"}
            </button>
            <Link className="button button-secondary" to={returnTo}>Отмена</Link>
          </div>
        </fieldset>
      </form>
    </section>
  );
}
