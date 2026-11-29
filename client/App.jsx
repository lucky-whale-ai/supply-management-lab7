import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { api, errorMessage } from "./api.js";
import { entities } from "./entities.js";
import { EntityList } from "./pages/EntityList.jsx";
import { EntityForm } from "./pages/EntityForm.jsx";
import { EntityDetails } from "./pages/EntityDetails.jsx";
import { NotFound } from "./pages/NotFound.jsx";
import { AuthPage } from "./pages/AuthPage.jsx";
import { Account } from "./pages/Account.jsx";
import { Users } from "./pages/Users.jsx";
import { Analytics } from "./pages/Analytics.jsx";
import { OrderForm } from "./pages/OrderForm.jsx";
import { ShipmentForm } from "./pages/ShipmentForm.jsx";
import { Notice } from "./components/Notice.jsx";
import { setSession } from "./store/session.js";

function RequireUser() {
  const user = useSelector((state) => state.session.user);
  const { pathname, search } = useLocation();
  return user ? <Outlet /> : <Navigate to="/login" replace state={{ returnTo: pathname + search }} />;
}

function RequireAdmin() {
  const user = useSelector((state) => state.session.user);
  return user.role === "admin" ? <Outlet /> : <Notice error>Этот раздел доступен только администратору.</Notice>;
}

export function App() {
  const { user, checking } = useSelector((state) => state.session);
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const interceptor = api.interceptors.response.use(undefined, (error) => {
      if (error.response?.status === 401 && !["/auth/login", "/auth/reset-password", "/auth/me"].includes(error.config?.url)) {
        dispatch(setSession(null));
      }
      return Promise.reject(error);
    });
    api.get("/auth/me", { signal: controller.signal })
      .then(({ data }) => dispatch(setSession(data.user)))
      .catch((error) => {
        if (controller.signal.aborted) return;
        if (error.response?.status !== 401) setSessionError(errorMessage(error));
        dispatch(setSession(null));
      });
    return () => {
      controller.abort();
      api.interceptors.response.eject(interceptor);
    };
  }, [dispatch]);

  async function logout() {
    setSessionError("");
    try {
      await api.post("/auth/logout", {});
      dispatch(setSession(null));
      navigate("/login", { replace: true });
    } catch (error) {
      setSessionError(errorMessage(error));
    }
  }

  return (
    <>
      <header className="site-header">
        <div className="container header-content">
          <NavLink to="/products" className="brand">ПРОГРЕСС<span>Завод · поставка товаров</span></NavLink>
          {user && <nav className="main-nav" aria-label="Разделы приложения">
            {Object.entries(entities).map(([resource, config]) => (
              <NavLink key={resource} to={`/${resource}`}>{config.title}</NavLink>
            ))}
            <NavLink to="/analytics">Аналитика</NavLink>
          </nav>}
          {user && <div className="session-actions">
            {user.role === "admin" && <NavLink to="/users">Пользователи</NavLink>}
            <NavLink to="/account">Кабинет</NavLink>
            <button className="text-button" type="button" onClick={logout}>Выйти</button>
          </div>}
        </div>
      </header>
      <main className="container main-content">
        <Notice error>{sessionError}</Notice>
        {checking ? <p role="status">Проверка входа…</p> : <Routes>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route path="/login" element={user ? <Navigate to={location.state?.returnTo || "/products"} replace /> : <AuthPage key="login" kind="login" />} />
          <Route path="/register" element={user ? <Navigate to="/products" replace /> : <AuthPage key="register" kind="register" />} />
          <Route path="/forgot-password" element={user ? <Navigate to="/account" replace /> : <AuthPage key="reset" kind="reset" />} />
          <Route element={<RequireUser />}>
            <Route path="/account" element={<Account />} />
            <Route path="/analytics" element={<Analytics />} />
            {Object.keys(entities).map((resource) => (
              <Route key={resource}>
                <Route path={`/${resource}`} element={<EntityList key={resource} resource={resource} />} />
                <Route path={`/${resource}/:id`} element={<EntityDetails key={resource} resource={resource} />} />
              </Route>
            ))}
            <Route element={<RequireAdmin />}>
              <Route path="/users" element={<Users />} />
              <Route path="/orders/new" element={<OrderForm key="order-new" />} />
              <Route path="/orders/:id/edit" element={<OrderForm key="order-edit" />} />
              <Route path="/shipments/new" element={<ShipmentForm />} />
              {Object.keys(entities).map((resource) => (
                <Route key={resource}>
                  {!["orders", "shipments"].includes(resource) && (
                    <Route path={`/${resource}/new`} element={<EntityForm key={`${resource}-new`} resource={resource} />} />
                  )}
                  {resource !== "orders" && (
                    <Route path={`/${resource}/:id/edit`} element={<EntityForm key={`${resource}-edit`} resource={resource} />} />
                  )}
                </Route>
              ))}
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>}
      </main>
      <footer className="site-footer"><div className="container">Завод «Прогресс» · Учёт заказов и отгрузок</div></footer>
    </>
  );
}
