"use client";

import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

/* ===============================
   Палитра Яндекса
   =============================== */
const Y = {
  yellow: "#FFD633",
  yellowHover: "#FFCC00",
  blue: "#0054B9",
  bg: "#F8F8F8",
};

/* ===============================
   Вспомогательные функции
   =============================== */
function clsx(...c: Array<string | false | undefined>) {
  return c.filter(Boolean).join(" ");
}
function fmt(n: number) {
  return n.toLocaleString("ru-RU");
}
function rnd(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/* ===============================
   Типы и исходные данные
   =============================== */
type Tab = "models" | "finance" | "analytics" | "warehouse" | "protection";

type Partner = {
  id: string;
  name: string;
  badge: string;
  baseRates: { basic: number; pro: number; max: number };
};

const PARTNERS: Partner[] = [
  {
    id: "alfa",
    name: "АльфаСтрахование",
    badge: "надёжный партнёр",
    baseRates: { basic: 0.2, pro: 0.35, max: 0.5 },
  },
  {
    id: "ren",
    name: "Ренессанс",
    badge: "быстрые выплаты",
    baseRates: { basic: 0.25, pro: 0.4, max: 0.6 },
  },
  {
    id: "otk",
    name: "Открытие Страхование",
    badge: "гибкие условия",
    baseRates: { basic: 0.22, pro: 0.38, max: 0.55 },
  },
];

const CATEGORIES = [
  { id: "electronics", label: "Техника", risk: "high" as const },
  { id: "furniture", label: "Мебель", risk: "high" as const },
  { id: "home", label: "Дом и ремонт", risk: "medium" as const },
  { id: "apparel", label: "Одежда", risk: "medium" as const },
  { id: "cosmetics", label: "Косметика", risk: "low" as const },
  { id: "groceries", label: "Продукты", risk: "excluded" as const },
];

/* ===============================
   Мини-компоненты UI
   =============================== */
const Card: React.FC<
  React.PropsWithChildren<{ className?: string }>
> = ({ className, children }) => (
  <div
    className={clsx(
      "rounded-xl border border-gray-200 bg-white shadow-sm p-4 transition hover:shadow-md",
      className
    )}
  >
    {children}
  </div>
);

const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({ className, children, ...rest }) => (
  <button
    {...rest}
    className={clsx(
      "px-4 py-2 rounded-md font-medium transition focus:outline-none text-black",
      "bg-[var(--y)] hover:bg-[var(--yh)]",
      className
    )}
    style={{ ["--y" as any]: Y.yellow, ["--yh" as any]: Y.yellowHover }}
  >
    {children}
  </button>
);

const OutlineButton: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement>
> = ({ className, children, ...rest }) => (
  <button
    {...rest}
    className={clsx(
      "px-4 py-2 rounded-md font-medium transition focus:outline-none",
      "bg-white border border-gray-300 hover:bg-gray-50 text-black",
      className
    )}
  >
    {children}
  </button>
);

/* ===============================
   Главный компонент
   =============================== */
export default function Page() {
  const [tab, setTab] = useState<Tab>("models");
  const [protectionEnabled, setProtectionEnabled] = useState(false);
  const [selectedPartner, setSelectedPartner] = useState<Partner | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<
    "basic" | "pro" | "max" | null
  >(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [calcRevenue, setCalcRevenue] = useState<number>(500000);
  const [calcCategory, setCalcCategory] = useState<string>("electronics");
  const [calcPartner, setCalcPartner] = useState<Partner>(PARTNERS[0]);
  const [calcPlan, setCalcPlan] = useState<"basic" | "pro" | "max">("pro");

  const months = useMemo(() => {
    const labels = ["Апр", "Май", "Июн", "Июл", "Авг", "Сен"];
    return labels.map((m) => ({ month: m, value: rnd(800, 4000) }));
  }, []);
  const fines = useMemo(() => ({ count: rnd(1, 5), amount: rnd(1500, 12000) }), []);
  const shipmentsPerDay = useMemo(() => rnd(3, 50), []);

  const risk = CATEGORIES.find((c) => c.id === calcCategory)?.risk ?? "medium";
  const riskMultiplier =
    risk === "high" ? 1.2 : risk === "low" ? 0.8 : risk === "excluded" ? 0 : 1;
  const baseRate = calcPartner.baseRates[calcPlan] / 100;
  const monthPrice =
    risk === "excluded" ? 0 : Math.round(calcRevenue * baseRate * riskMultiplier);

  /* ===============================
     Хедер
     =============================== */
  const Header = () => (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="text-lg font-semibold text-black">Яндекс Маркет</span>
          <nav className="hidden md:flex gap-1">
            {(
              [
                { id: "models", label: "Модели" },
                { id: "finance", label: "Финансы" },
                { id: "analytics", label: "Аналитика" },
                { id: "warehouse", label: "Склад" },
                { id: "protection", label: "Защита" },
              ] as { id: Tab; label: string }[]
            ).map((i) => (
              <button
                key={i.id}
                onClick={() => setTab(i.id)}
                className={clsx(
                  "px-3 py-2 rounded-md text-sm font-medium",
                  tab === i.id
                    ? "bg-yellow-100 text-black"
                    : "hover:bg-yellow-50 text-black"
                )}
              >
                {i.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-3 text-sm text-black">
          {protectionEnabled ? (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-800 border border-green-200">
              🟢 Защита активна
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-gray-100 text-gray-800 border border-gray-300">
              ⚪ Защита не подключена
            </span>
          )}
          <span className="font-medium">Александр</span>
          <div className="w-8 h-8 rounded-full bg-gray-300" />
        </div>
      </div>
    </header>
  );

  /* ===============================
     Модалка выбора партнёра
     =============================== */
  const Modal = () =>
    modalOpen ? (
      <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl w-full max-w-lg p-6 shadow-lg text-black">
          <h3 className="font-semibold text-lg mb-4">
            Выбор страхового партнёра
          </h3>
          <div className="grid gap-3 mb-5">
            {PARTNERS.map((p) => (
              <label
                key={p.id}
                className="border rounded-lg p-3 flex justify-between items-center hover:bg-gray-50 cursor-pointer transition"
              >
                <div className="flex flex-col">
                  <p className="font-medium text-black">{p.name}</p>
                  <p className="text-xs text-gray-600">{p.badge}</p>
                </div>
                <input
                  type="radio"
                  name="partner"
                  checked={calcPartner.id === p.id}
                  onChange={() => setCalcPartner(p)}
                />
              </label>
            ))}
          </div>

          <label className="block text-sm mb-2">
            Месячный оборот (₽):
            <input
              type="number"
              value={calcRevenue}
              onChange={(e) => setCalcRevenue(Number(e.target.value))}
              className="mt-1 border rounded w-full p-2 text-gray-900"
            />
          </label>

          <label className="block text-sm mb-2">
            Категория:
            <select
              value={calcCategory}
              onChange={(e) => setCalcCategory(e.target.value)}
              className="mt-1 border rounded w-full p-2 text-gray-900"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm mb-2">
            Тариф:
            <select
              value={calcPlan}
              onChange={(e) =>
                setCalcPlan(e.target.value as "basic" | "pro" | "max")
              }
              className="mt-1 border rounded w-full p-2 text-gray-900"
            >
              <option value="basic">Базовый</option>
              <option value="pro">Профи</option>
              <option value="max">Максимум</option>
            </select>
          </label>

          <p className="text-sm mt-3 mb-4">
            💰 Стоимость защиты:{" "}
            <b>{monthPrice ? fmt(monthPrice) + " ₽ / мес" : "недоступно"}</b>
          </p>

          <div className="flex justify-end gap-2 mt-4">
            <OutlineButton onClick={() => setModalOpen(false)}>
              Отмена
            </OutlineButton>
            <Button
              onClick={() => {
                setSelectedPartner(calcPartner);
                setSelectedPlan(calcPlan);
                setProtectionEnabled(true);
                setModalOpen(false);
              }}
            >
              Подключить
            </Button>
          </div>
        </div>
      </div>
    ) : null;

  /* ===============================
     Основной контент
     =============================== */
  const renderContent = () => {
    switch (tab) {
      case "models":
        return (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {["DBS", "Экспресс", "FBI", "FBS"].map((m) => (
              <Card key={m}>
                <h3 className="font-semibold text-lg mb-2 text-black">{m}</h3>
                <p className="text-sm mb-1 text-gray-900">
                  Комиссия: {rnd(3, 8)}%
                </p>
                <p className="text-sm mb-3 text-gray-900">
                  Доставка: {rnd(1, 5)} дня
                </p>
                <Button onClick={() => setModalOpen(true)}>Выбрать</Button>
              </Card>
            ))}
          </div>
        );

      case "finance":
        return (
          <div className="space-y-4">
            <Card>
              <h3 className="font-semibold mb-2 text-black">Штрафы</h3>
              <p className="text-sm text-gray-900">
                {fines.count} штраф(ов) на сумму {fmt(fines.amount)} ₽
              </p>
            </Card>
            <Card>
              <h3 className="font-semibold mb-2 text-black">
                Отзывы продавцов
              </h3>
              <ul className="text-sm text-gray-900 space-y-2">
                <li>💬 “Подключил защиту — компенсировали 2 возврата!” — ИП Сидоров</li>
                <li>💬 “Сэкономил 12 000 ₽ за месяц.” — ООО «ТехМаркет»</li>
              </ul>
            </Card>
          </div>
        );

      case "analytics":
        return (
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <h3 className="font-semibold mb-4 text-black">Возвраты за 6 месяцев</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={months}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill={Y.blue} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
            <Card>
              <h3 className="font-semibold mb-2 text-black">Риски по категориям</h3>
              <table className="w-full text-sm text-gray-900">
                <tbody>
                  {CATEGORIES.slice(0, 5).map((c) => (
                    <tr key={c.id} className="border-b">
                      <td className="py-1">{c.label}</td>
                      <td>
                        {c.risk === "high"
                          ? "🔴 Высокий"
                          : c.risk === "medium"
                            ? "🟡 Средний"
                            : "⚪ Низкий"}
                      </td>
                      <td>
                        {c.risk === "high" ? (
                          <Button className="px-2 py-1 text-xs">Подключить</Button>
                        ) : (
                          <OutlineButton className="px-2 py-1 text-xs">
                            Не требуется
                          </OutlineButton>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        );

      case "warehouse":
        return (
          <Card>
            <h3 className="font-semibold mb-2 text-black">Настройки склада</h3>
            <p className="text-sm mb-2 text-gray-900">
              Среднее количество отгрузок в день: {shipmentsPerDay}
            </p>
            <p className="text-sm mb-4 text-gray-900">
              Автоматическое уведомление о рисках:{" "}
              {shipmentsPerDay > 30 ? "включено" : "отключено"}
            </p>
            <Button onClick={() => setModalOpen(true)}>Оформить защиту</Button>
          </Card>
        );

      case "protection":
        return (
          <Card>
            <h3 className="font-semibold mb-2 text-black">Настройки защиты</h3>
            <label className="flex items-center gap-2 mb-3 text-gray-900">
              <input
                type="checkbox"
                checked={protectionEnabled}
                onChange={() => setProtectionEnabled(!protectionEnabled)}
              />
              Автоматически подключать для новых товаров
            </label>
            <p className="text-sm mb-3 text-gray-900">
              Категории с защитой: техника, мебель, одежда.
            </p>
            <Button onClick={() => alert("Просмотр полиса")}>
              Посмотреть полис
            </Button>
          </Card>
        );
    }
  };

  /* ===============================
     Футер
     =============================== */
  const Footer = () => (
    <footer className="text-center text-sm text-black py-6 border-t border-gray-200">
      © 2025 Яндекс.Маркет — Прототип для внутреннего тестирования
    </footer>
  );

  /* ===============================
     Возврат JSX
     =============================== */
  return (
    <div className="min-h-screen" style={{ background: Y.bg }}>
      <Header />
      <main className="max-w-7xl mx-auto px-4 py-6 text-black space-y-6">
        <div className="bg-yellow-50 border border-yellow-200 text-sm rounded-md p-3">
          🛡️ Новая функция — «Защита селлера». Подключите, чтобы уменьшить риски
          возвратов и штрафов.
        </div>
        {renderContent()}
      </main>
      <Modal />
      <Footer />
    </div>
  );
}
