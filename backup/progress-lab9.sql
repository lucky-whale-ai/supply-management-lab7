--
-- PostgreSQL database dump
--

\restrict CsfFqsiSBY9BYm4QMH0Ig5FOcfqIIL5gNBGJxZSMh3dFC8IUqm7Rp2y41OQyxNb

-- Dumped from database version 17.11
-- Dumped by pg_dump version 17.11

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: enum_users_role; Type: TYPE; Schema: public; Owner: -
--

CREATE TYPE public.enum_users_role AS ENUM (
    'reader',
    'admin'
);


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.orders (
    id integer NOT NULL,
    "customerName" character varying(150) NOT NULL,
    "customerAddress" character varying(250) NOT NULL,
    "customerPhone" character varying(25) NOT NULL,
    "contractNumber" character varying(40) NOT NULL,
    "contractDate" date NOT NULL,
    "productId" integer NOT NULL,
    "plannedQuantity" integer NOT NULL
);


--
-- Name: orders_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.orders_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: orders_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.orders_id_seq OWNED BY public.orders.id;


--
-- Name: products; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.products (
    id integer NOT NULL,
    name character varying(120) NOT NULL,
    price numeric(12,2) NOT NULL,
    photo character varying(500) NOT NULL,
    description character varying(1000) DEFAULT ''::character varying NOT NULL
);


--
-- Name: products_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.products_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: products_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.products_id_seq OWNED BY public.products.id;


--
-- Name: shipment_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.shipment_items (
    id integer NOT NULL,
    "shipmentId" integer NOT NULL,
    "orderId" integer NOT NULL,
    quantity integer NOT NULL
);


--
-- Name: shipment_items_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.shipment_items_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: shipment_items_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.shipment_items_id_seq OWNED BY public.shipment_items.id;


--
-- Name: shipments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.shipments (
    id integer NOT NULL,
    number character varying(40) NOT NULL,
    "shippedAt" date NOT NULL,
    notes character varying(1000) DEFAULT ''::character varying NOT NULL
);


--
-- Name: shipments_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.shipments_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: shipments_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.shipments_id_seq OWNED BY public.shipments.id;


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id integer NOT NULL,
    email character varying(254) NOT NULL,
    "passwordHash" character varying(161) NOT NULL,
    "recoveryCodeHash" character varying(64) NOT NULL,
    role public.enum_users_role DEFAULT 'reader'::public.enum_users_role NOT NULL,
    "tokenVersion" integer DEFAULT 0 NOT NULL
);


--
-- Name: users_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: users_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;


--
-- Name: orders id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders ALTER COLUMN id SET DEFAULT nextval('public.orders_id_seq'::regclass);


--
-- Name: products id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products ALTER COLUMN id SET DEFAULT nextval('public.products_id_seq'::regclass);


--
-- Name: shipment_items id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipment_items ALTER COLUMN id SET DEFAULT nextval('public.shipment_items_id_seq'::regclass);


--
-- Name: shipments id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipments ALTER COLUMN id SET DEFAULT nextval('public.shipments_id_seq'::regclass);


--
-- Name: users id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);


--
-- Data for Name: orders; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.orders (id, "customerName", "customerAddress", "customerPhone", "contractNumber", "contractDate", "productId", "plannedQuantity") FROM stdin;
1	ООО «Строймонтаж»	Минск, ул. Промышленная, 12	+375 29 111-22-33	ПР-2026-001	2026-01-10	1	100
2	ОАО «Механический завод»	Могилёв, ул. Заводская, 8	+375 29 222-33-44	ПР-2026-002	2026-02-10	2	120
3	ООО «Техсервис»	Гомель, ул. Техническая, 5	+375 29 333-44-55	ПР-2026-003	2026-03-10	3	140
4	ОАО «Энергострой»	Витебск, ул. Энергетиков, 16	+375 29 444-55-66	ПР-2026-004	2026-04-10	4	160
5	ООО «Промснаб»	Брест, ул. Индустриальная, 3	+375 29 555-66-77	ПР-2026-005	2026-05-10	5	180
6	ООО «Строймонтаж»	Минск, ул. Промышленная, 12	+375 29 111-22-33	ПР-2026-006	2026-06-10	6	200
7	ОАО «Механический завод»	Могилёв, ул. Заводская, 8	+375 29 222-33-44	ПР-2026-007	2026-01-10	7	220
8	ООО «Техсервис»	Гомель, ул. Техническая, 5	+375 29 333-44-55	ПР-2026-008	2026-02-10	8	240
9	ОАО «Энергострой»	Витебск, ул. Энергетиков, 16	+375 29 444-55-66	ПР-2026-009	2026-03-10	9	260
10	ООО «Промснаб»	Брест, ул. Индустриальная, 3	+375 29 555-66-77	ПР-2026-010	2026-04-10	10	280
11	ООО «Строймонтаж»	Минск, ул. Промышленная, 12	+375 29 111-22-33	ПР-2026-011	2026-05-10	1	300
12	ОАО «Механический завод»	Могилёв, ул. Заводская, 8	+375 29 222-33-44	ПР-2026-012	2026-06-10	2	320
13	ООО «Техсервис»	Гомель, ул. Техническая, 5	+375 29 333-44-55	ПР-2026-013	2026-01-10	3	340
14	ОАО «Энергострой»	Витебск, ул. Энергетиков, 16	+375 29 444-55-66	ПР-2026-014	2026-02-10	4	360
15	ООО «Промснаб»	Брест, ул. Индустриальная, 3	+375 29 555-66-77	ПР-2026-015	2026-03-10	5	380
\.


--
-- Data for Name: products; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.products (id, name, price, photo, description) FROM stdin;
1	Болт М10	0.12	/images/fasteners.jpg	Крепёжный болт с метрической резьбой М10.
2	Болт М12	0.16	/images/fasteners.jpg	Крепёжный болт с метрической резьбой М12.
3	Гайка М10	0.08	/images/fasteners.jpg	Шестигранная гайка для соединений М10.
4	Гайка М12	0.10	/images/fasteners.jpg	Шестигранная гайка для соединений М12.
5	Шайба М10	0.04	/images/fasteners.jpg	Стальная плоская шайба для крепежа М10.
6	Шайба М12	0.05	/images/fasteners.jpg	Стальная плоская шайба для крепежа М12.
7	Труба стальная 20 мм	1.25	/images/pipes.jpg	Стальная труба диаметром 20 мм.
8	Труба стальная 25 мм	1.60	/images/pipes.jpg	Стальная труба диаметром 25 мм.
9	Труба стальная 32 мм	2.10	/images/pipes.jpg	Стальная труба диаметром 32 мм.
10	Труба стальная 40 мм	2.85	/images/pipes.jpg	Стальная труба диаметром 40 мм.
\.


--
-- Data for Name: shipment_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.shipment_items (id, "shipmentId", "orderId", quantity) FROM stdin;
1	1	1	20
2	2	2	23
3	3	3	26
4	4	4	29
5	5	5	32
6	6	6	35
7	7	7	38
8	8	8	41
9	9	9	44
10	10	10	47
11	1	11	50
12	2	12	53
13	3	13	56
14	4	14	59
15	5	15	62
16	6	1	65
17	7	2	68
18	8	3	71
19	9	4	74
20	10	5	77
21	1	6	80
22	2	7	83
23	3	8	86
24	4	9	89
25	5	10	92
\.


--
-- Data for Name: shipments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.shipments (id, number, "shippedAt", notes) FROM stdin;
1	ОТГ-2026-001	2026-07-12	Поставка со склада завода.
2	ОТГ-2026-002	2026-07-13	Частичная поставка по договору.
3	ОТГ-2026-003	2026-07-14	Поставка со склада завода.
4	ОТГ-2026-004	2026-07-15	Частичная поставка по договору.
5	ОТГ-2026-005	2026-07-16	Поставка со склада завода.
6	ОТГ-2026-006	2026-08-12	Частичная поставка по договору.
7	ОТГ-2026-007	2026-08-13	Поставка со склада завода.
8	ОТГ-2026-008	2026-08-14	Частичная поставка по договору.
9	ОТГ-2026-009	2026-08-15	Поставка со склада завода.
10	ОТГ-2026-010	2026-08-16	Частичная поставка по договору.
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, email, "passwordHash", "recoveryCodeHash", role, "tokenVersion") FROM stdin;
\.


--
-- Name: orders_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.orders_id_seq', 15, true);


--
-- Name: products_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.products_id_seq', 10, true);


--
-- Name: shipment_items_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.shipment_items_id_seq', 25, true);


--
-- Name: shipments_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.shipments_id_seq', 10, true);


--
-- Name: users_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.users_id_seq', 1, false);


--
-- Name: orders orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT orders_pkey PRIMARY KEY (id);


--
-- Name: products products_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.products
    ADD CONSTRAINT products_pkey PRIMARY KEY (id);


--
-- Name: shipment_items shipment_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipment_items
    ADD CONSTRAINT shipment_items_pkey PRIMARY KEY (id);


--
-- Name: shipments shipments_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipments
    ADD CONSTRAINT shipments_number_key UNIQUE (number);


--
-- Name: shipments shipments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipments
    ADD CONSTRAINT shipments_pkey PRIMARY KEY (id);


--
-- Name: users users_email_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_email_key UNIQUE (email);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: orders_contract_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX orders_contract_date ON public.orders USING btree ("contractDate");


--
-- Name: orders_product_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX orders_product_id ON public.orders USING btree ("productId");


--
-- Name: shipment_items_order_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX shipment_items_order_id ON public.shipment_items USING btree ("orderId");


--
-- Name: shipment_items_shipment_id_order_id; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX shipment_items_shipment_id_order_id ON public.shipment_items USING btree ("shipmentId", "orderId");


--
-- Name: shipments_shipped_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX shipments_shipped_at ON public.shipments USING btree ("shippedAt");


--
-- Name: orders orders_productId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.orders
    ADD CONSTRAINT "orders_productId_fkey" FOREIGN KEY ("productId") REFERENCES public.products(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: shipment_items shipment_items_orderId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipment_items
    ADD CONSTRAINT "shipment_items_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES public.orders(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: shipment_items shipment_items_shipmentId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.shipment_items
    ADD CONSTRAINT "shipment_items_shipmentId_fkey" FOREIGN KEY ("shipmentId") REFERENCES public.shipments(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- PostgreSQL database dump complete
--

\unrestrict CsfFqsiSBY9BYm4QMH0Ig5FOcfqIIL5gNBGJxZSMh3dFC8IUqm7Rp2y41OQyxNb
