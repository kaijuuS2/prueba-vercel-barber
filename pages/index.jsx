import { useState, useEffect, useCallback } from "react";

// ─── CONSTANTS ───────────────────────────────────────────────────────────────
const USERS = [
  { id: 1, name: "El Dueño", role: "admin", pin: "1234", avatar: "👑", color: "#C9A84C" },
  { id: 2, name: "Barbero", role: "user",  pin: "5678", avatar: "✂️", color: "#6B9EFF" },
];

const SERVICES = [
  { id: "corte",  name: "Corte",       price: 5000, icon: "💈", commission: 0.5 },
  { id: "barba",  name: "Barba",       price: 3000, icon: "🪒", commission: 0.5 },
  { id: "combo",  name: "Combo",       price: 7500, icon: "⚡", commission: 0.5 },
  { id: "lavado", name: "Lavado",      price: 2000, icon: "🚿", commission: 0.4 },
  { id: "tinte",  name: "Tinte",       price: 8000, icon: "🎨", commission: 0.45 },
];

const PAYMENT_METHODS = [
  { id: "efectivo",      name: "Efectivo",      icon: "💵" },
  { id: "transferencia", name: "Transferencia", icon: "📲" },
];

const EXPENSE_CATEGORIES = [
  { id: "insumos",  name: "Insumos",  icon: "🧴" },
  { id: "limpieza", name: "Limpieza", icon: "🧹" },
  { id: "otros",    name: "Otros",    icon: "📦" },
];

const fmt = (n) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(n);
const today = () => new Date().toLocaleDateString("es-AR", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
const timeStr = () => new Date().toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit" });

// ─── LOCAL STORAGE HELPERS ───────────────────────────────────────────────────
function useLocalState(key, def) {
  const [val, setVal] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : def; }
    catch { return def; }
  });
  const set = useCallback((v) => {
    setVal(v);
    try { localStorage.setItem(key, JSON.stringify(v)); } catch {}
  }, [key]);
  return [val, set];
}

// ─── COMPONENTS ──────────────────────────────────────────────────────────────

function PinDot({ filled }) {
  return (
    <div style={{
      width: 16, height: 16, borderRadius: "50%",
      background: filled ? "#C9A84C" : "transparent",
      border: "2px solid " + (filled ? "#C9A84C" : "#444"),
      transition: "all 0.15s ease",
      boxShadow: filled ? "0 0 8px #C9A84C88" : "none",
    }} />
  );
}

function LoginScreen({ onLogin }) {
  const [selected, setSelected] = useState(null);
  const [pin, setPin]           = useState("");
  const [error, setError]       = useState(false);
  const [shake, setShake]       = useState(false);

  const handleDigit = (d) => {
    if (pin.length >= 4) return;
    const next = pin + d;
    setPin(next);
    if (next.length === 4) {
      setTimeout(() => {
        const user = USERS.find(u => u.id === selected && u.pin === next);
        if (user) { onLogin(user); }
        else {
          setShake(true);
          setError(true);
          setTimeout(() => { setPin(""); setError(false); setShake(false); }, 700);
        }
      }, 200);
    }
  };

  const handleBack = () => setPin(p => p.slice(0, -1));

  return (
    <div style={{
      minHeight: "100vh", background: "#0A0A0A",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      fontFamily: "'Georgia', serif", padding: "24px",
    }}>
      {/* Logo */}
      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>💈</div>
        <div style={{ fontSize: 28, fontWeight: 700, color: "#C9A84C", letterSpacing: 4, textTransform: "uppercase" }}>BarberFlow</div>
        <div style={{ fontSize: 12, color: "#555", letterSpacing: 3, marginTop: 4 }}>GESTIÓN PREMIUM</div>
      </div>

      {/* User Select */}
      {!selected ? (
        <div style={{ width: "100%", maxWidth: 340 }}>
          <p style={{ color: "#888", textAlign: "center", marginBottom: 20, fontSize: 14 }}>Seleccioná tu perfil</p>
          {USERS.map(u => (
            <button key={u.id} onClick={() => setSelected(u.id)} style={{
              width: "100%", padding: "20px 24px", marginBottom: 12,
              background: "#141414", border: "1px solid #2a2a2a",
              borderRadius: 16, cursor: "pointer",
              display: "flex", alignItems: "center", gap: 16,
              transition: "all 0.2s",
            }}
              onMouseEnter={e => e.currentTarget.style.borderColor = u.color}
              onMouseLeave={e => e.currentTarget.style.borderColor = "#2a2a2a"}
            >
              <div style={{
                width: 48, height: 48, borderRadius: 14,
                background: u.color + "22", border: "1px solid " + u.color + "44",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22,
              }}>{u.avatar}</div>
              <div style={{ textAlign: "left" }}>
                <div style={{ color: "#eee", fontWeight: 600, fontSize: 16 }}>{u.name}</div>
                <div style={{ color: "#555", fontSize: 12, marginTop: 2 }}>{u.role === "admin" ? "Administrador" : "Barbero"}</div>
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div style={{
          width: "100%", maxWidth: 300, textAlign: "center",
          animation: shake ? "shake 0.4s ease" : "none",
        }}>
          <style>{`
            @keyframes shake { 0%,100%{transform:translateX(0)} 20%{transform:translateX(-8px)} 40%{transform:translateX(8px)} 60%{transform:translateX(-5px)} 80%{transform:translateX(5px)} }
          `}</style>

          <div style={{ marginBottom: 8, color: "#888", fontSize: 14 }}>
            {USERS.find(u => u.id === selected)?.name}
          </div>
          <p style={{ color: "#555", marginBottom: 28, fontSize: 13 }}>Ingresá tu PIN de 4 dígitos</p>

          {/* Dots */}
          <div style={{ display: "flex", justifyContent: "center", gap: 12, marginBottom: 36 }}>
            {[0,1,2,3].map(i => <PinDot key={i} filled={i < pin.length} />)}
          </div>

          {error && <div style={{ color: "#ff5555", fontSize: 13, marginBottom: 16 }}>PIN incorrecto</div>}

          {/* Keypad */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
            {[1,2,3,4,5,6,7,8,9,"",0,"⌫"].map((d, i) => (
              <button key={i} onClick={() => d === "⌫" ? handleBack() : d !== "" && handleDigit(String(d))}
                disabled={d === ""}
                style={{
                  padding: "18px 0", borderRadius: 14,
                  background: d === "" ? "transparent" : "#1a1a1a",
                  border: "1px solid " + (d === "" ? "transparent" : "#2a2a2a"),
                  color: d === "⌫" ? "#C9A84C" : "#ddd",
                  fontSize: d === "⌫" ? 20 : 22, fontWeight: 500,
                  cursor: d === "" ? "default" : "pointer",
                  transition: "all 0.1s",
                }}
                onMouseEnter={e => d !== "" && (e.currentTarget.style.background = "#252525")}
                onMouseLeave={e => d !== "" && (e.currentTarget.style.background = "#1a1a1a")}
              >{d}</button>
            ))}
          </div>

          <button onClick={() => { setSelected(null); setPin(""); }} style={{
            marginTop: 24, background: "none", border: "none",
            color: "#444", fontSize: 13, cursor: "pointer",
          }}>← Cambiar usuario</button>
        </div>
      )}
    </div>
  );
}

// ─── SALE SCREEN ─────────────────────────────────────────────────────────────
function SaleScreen({ user, sales, onAddSale }) {
  const [selectedService, setSelectedService] = useState(null);
  const [selectedPayment, setSelectedPayment]  = useState(null);
  const [toast, setToast] = useState(null);

  const confirmSale = () => {
    if (!selectedService || !selectedPayment) return;
    const svc = SERVICES.find(s => s.id === selectedService);
    const sale = {
      id: Date.now(),
      serviceId: svc.id,
      serviceName: svc.name,
      price: svc.price,
      commission: Math.round(svc.price * svc.commission),
      payment: selectedPayment,
      barberId: user.id,
      barberName: user.name,
      time: timeStr(),
    };
    onAddSale(sale);
    setToast(`✅ ${svc.name} registrado – ${fmt(svc.price)}`);
    setTimeout(() => setToast(null), 2500);
    setSelectedService(null);
    setSelectedPayment(null);
  };

  const myToday = sales.filter(s => s.barberId === user.id);
  const myTotal = myToday.reduce((a, s) => a + s.price, 0);
  const myComm  = myToday.reduce((a, s) => a + s.commission, 0);

  return (
    <div style={{ padding: "20px 16px 100px" }}>
      {/* Header stat */}
      <div style={{
        background: "linear-gradient(135deg, #1a1a1a, #141414)",
        border: "1px solid #2a2a2a", borderRadius: 20,
        padding: "20px 24px", marginBottom: 24,
        display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        <div>
          <div style={{ color: "#555", fontSize: 12, marginBottom: 4 }}>TUS INGRESOS HOY</div>
          <div style={{ color: "#C9A84C", fontSize: 32, fontWeight: 700 }}>{fmt(myTotal)}</div>
          <div style={{ color: "#555", fontSize: 12, marginTop: 4 }}>Tu comisión: {fmt(myComm)}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ color: "#555", fontSize: 12 }}>SERVICIOS</div>
          <div style={{ color: "#eee", fontSize: 28, fontWeight: 700 }}>{myToday.length}</div>
        </div>
      </div>

      <p style={{ color: "#888", fontSize: 13, marginBottom: 12, letterSpacing: 2 }}>SERVICIO</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
        {SERVICES.map(svc => (
          <button key={svc.id} onClick={() => setSelectedService(svc.id)} style={{
            padding: "18px 12px", borderRadius: 16,
            background: selectedService === svc.id ? "#C9A84C22" : "#141414",
            border: "2px solid " + (selectedService === svc.id ? "#C9A84C" : "#222"),
            cursor: "pointer", transition: "all 0.15s", textAlign: "left",
          }}>
            <div style={{ fontSize: 24, marginBottom: 6 }}>{svc.icon}</div>
            <div style={{ color: "#eee", fontSize: 15, fontWeight: 600 }}>{svc.name}</div>
            <div style={{ color: "#C9A84C", fontSize: 13, marginTop: 2 }}>{fmt(svc.price)}</div>
          </button>
        ))}
      </div>

      <p style={{ color: "#888", fontSize: 13, marginBottom: 12, letterSpacing: 2 }}>MÉTODO DE PAGO</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 24 }}>
        {PAYMENT_METHODS.map(pm => (
          <button key={pm.id} onClick={() => setSelectedPayment(pm.id)} style={{
            padding: "16px", borderRadius: 16,
            background: selectedPayment === pm.id ? "#6B9EFF22" : "#141414",
            border: "2px solid " + (selectedPayment === pm.id ? "#6B9EFF" : "#222"),
            cursor: "pointer", transition: "all 0.15s",
            display: "flex", alignItems: "center", gap: 10,
          }}>
            <span style={{ fontSize: 22 }}>{pm.icon}</span>
            <span style={{ color: "#ddd", fontSize: 14, fontWeight: 500 }}>{pm.name}</span>
          </button>
        ))}
      </div>

      <button onClick={confirmSale}
        disabled={!selectedService || !selectedPayment}
        style={{
          width: "100%", padding: "18px",
          background: selectedService && selectedPayment
            ? "linear-gradient(135deg, #C9A84C, #A8822A)"
            : "#1a1a1a",
          border: "none", borderRadius: 16,
          color: selectedService && selectedPayment ? "#0A0A0A" : "#333",
          fontSize: 16, fontWeight: 700, cursor: selectedService && selectedPayment ? "pointer" : "not-allowed",
          letterSpacing: 1, transition: "all 0.2s",
          boxShadow: selectedService && selectedPayment ? "0 4px 20px #C9A84C44" : "none",
        }}>
        REGISTRAR VENTA
      </button>

      {/* Recent */}
      {myToday.length > 0 && (
        <div style={{ marginTop: 28 }}>
          <p style={{ color: "#555", fontSize: 12, letterSpacing: 2, marginBottom: 12 }}>ÚLTIMOS REGISTROS</p>
          {myToday.slice().reverse().slice(0, 5).map(s => (
            <div key={s.id} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "12px 16px", marginBottom: 6, borderRadius: 12,
              background: "#141414", border: "1px solid #1e1e1e",
            }}>
              <div>
                <div style={{ color: "#ddd", fontSize: 14 }}>{SERVICES.find(sv => sv.id === s.serviceId)?.icon} {s.serviceName}</div>
                <div style={{ color: "#444", fontSize: 11, marginTop: 2 }}>{s.time} · {PAYMENT_METHODS.find(p => p.id === s.payment)?.name}</div>
              </div>
              <div style={{ color: "#C9A84C", fontWeight: 600 }}>{fmt(s.price)}</div>
            </div>
          ))}
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div style={{
          position: "fixed", bottom: 90, left: "50%", transform: "translateX(-50%)",
          background: "#1a2a1a", border: "1px solid #2a4a2a",
          color: "#5aff5a", padding: "12px 24px", borderRadius: 12,
          fontSize: 14, whiteSpace: "nowrap", zIndex: 999,
          animation: "fadeUp 0.3s ease",
        }}>{toast}</div>
      )}
    </div>
  );
}

// ─── BALANCE SCREEN ───────────────────────────────────────────────────────────
function BalanceScreen({ user, sales, expenses }) {
  const isAdmin = user.role === "admin";

  const totalIncome   = sales.reduce((a, s) => a + s.price, 0);
  const totalExpenses = expenses.reduce((a, e) => a + e.amount, 0);
  const netIncome     = totalIncome - totalExpenses;

  const byBarber = USERS.map(u => {
    const uSales = sales.filter(s => s.barberId === u.id);
    const uTotal = uSales.reduce((a, s) => a + s.price, 0);
    const uComm  = uSales.reduce((a, s) => a + s.commission, 0);
    return { ...u, total: uTotal, commission: uComm, services: uSales.length };
  });

  const byPayment = PAYMENT_METHODS.map(pm => ({
    ...pm,
    total: sales.filter(s => s.payment === pm.id).reduce((a, s) => a + s.price, 0),
  }));

  return (
    <div style={{ padding: "20px 16px 100px" }}>
      {/* Big number */}
      <div style={{
        background: "linear-gradient(135deg, #1a160a, #141414)",
        border: "1px solid #3a2a0a", borderRadius: 20,
        padding: "28px 24px", marginBottom: 16, textAlign: "center",
      }}>
        <div style={{ color: "#C9A84C88", fontSize: 11, letterSpacing: 3, marginBottom: 8 }}>INGRESO NETO HOY</div>
        <div style={{ color: "#C9A84C", fontSize: 44, fontWeight: 700, lineHeight: 1 }}>{fmt(netIncome)}</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 24, marginTop: 16 }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ color: "#3aff3a", fontSize: 16, fontWeight: 600 }}>+{fmt(totalIncome)}</div>
            <div style={{ color: "#555", fontSize: 11 }}>Ingresos</div>
          </div>
          <div style={{ width: 1, background: "#2a2a2a" }} />
          <div style={{ textAlign: "center" }}>
            <div style={{ color: "#ff5555", fontSize: 16, fontWeight: 600 }}>-{fmt(totalExpenses)}</div>
            <div style={{ color: "#555", fontSize: 11 }}>Gastos</div>
          </div>
          <div style={{ width: 1, background: "#2a2a2a" }} />
          <div style={{ textAlign: "center" }}>
            <div style={{ color: "#eee", fontSize: 16, fontWeight: 600 }}>{sales.length}</div>
            <div style={{ color: "#555", fontSize: 11 }}>Servicios</div>
          </div>
        </div>
      </div>

      {/* Payment breakdown */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 20 }}>
        {byPayment.map(pm => (
          <div key={pm.id} style={{
            background: "#141414", border: "1px solid #2a2a2a",
            borderRadius: 16, padding: "16px",
          }}>
            <div style={{ fontSize: 22, marginBottom: 6 }}>{pm.icon}</div>
            <div style={{ color: "#888", fontSize: 11, marginBottom: 4 }}>{pm.name.toUpperCase()}</div>
            <div style={{ color: "#eee", fontSize: 20, fontWeight: 600 }}>{fmt(pm.total)}</div>
          </div>
        ))}
      </div>

      {/* By barber — admin only sees all, user sees own */}
      <p style={{ color: "#555", fontSize: 12, letterSpacing: 2, marginBottom: 12 }}>
        {isAdmin ? "POR BARBERO" : "TU BALANCE"}
      </p>
      {(isAdmin ? byBarber : byBarber.filter(b => b.id === user.id)).map(b => (
        <div key={b.id} style={{
          background: "#141414", border: "1px solid #2a2a2a",
          borderRadius: 16, padding: "20px", marginBottom: 10,
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 42, height: 42, borderRadius: 12,
              background: b.color + "22", border: "1px solid " + b.color + "44",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
            }}>{b.avatar}</div>
            <div>
              <div style={{ color: "#ddd", fontWeight: 600 }}>{b.name}</div>
              <div style={{ color: "#555", fontSize: 12, marginTop: 2 }}>{b.services} servicios</div>
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ color: "#eee", fontWeight: 600, fontSize: 16 }}>{fmt(b.total)}</div>
            <div style={{ color: b.color, fontSize: 12, marginTop: 2 }}>Comisión: {fmt(b.commission)}</div>
          </div>
        </div>
      ))}

      {/* Services breakdown */}
      {isAdmin && (
        <>
          <p style={{ color: "#555", fontSize: 12, letterSpacing: 2, marginTop: 20, marginBottom: 12 }}>POR SERVICIO</p>
          {SERVICES.map(svc => {
            const count = sales.filter(s => s.serviceId === svc.id).length;
            const total = count * svc.price;
            if (count === 0) return null;
            return (
              <div key={svc.id} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "12px 16px", marginBottom: 6, borderRadius: 12,
                background: "#141414", border: "1px solid #1e1e1e",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 18 }}>{svc.icon}</span>
                  <span style={{ color: "#ddd", fontSize: 14 }}>{svc.name}</span>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ color: "#C9A84C", fontWeight: 600 }}>{fmt(total)}</div>
                  <div style={{ color: "#444", fontSize: 11 }}>{count}x · {fmt(svc.price)} c/u</div>
                </div>
              </div>
            );
          })}
        </>
      )}
    </div>
  );
}

// ─── EXPENSES SCREEN ─────────────────────────────────────────────────────────
function ExpensesScreen({ user, expenses, onAddExpense }) {
  const isAdmin = user.role === "admin";
  const [amount, setAmount]     = useState("");
  const [desc, setDesc]         = useState("");
  const [category, setCategory] = useState("insumos");
  const [toast, setToast]       = useState(null);

  const handleAdd = () => {
    const n = parseFloat(amount);
    if (!n || !desc.trim()) return;
    onAddExpense({ id: Date.now(), amount: n, description: desc.trim(), category, time: timeStr() });
    setAmount(""); setDesc("");
    setToast("✅ Gasto registrado");
    setTimeout(() => setToast(null), 2000);
  };

  const total = expenses.reduce((a, e) => a + e.amount, 0);

  if (!isAdmin) return (
    <div style={{ padding: "60px 24px", textAlign: "center" }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>🔒</div>
      <div style={{ color: "#555", fontSize: 16 }}>Solo el administrador puede gestionar gastos</div>
    </div>
  );

  return (
    <div style={{ padding: "20px 16px 100px" }}>
      {/* Total */}
      <div style={{
        background: "#1a0a0a", border: "1px solid #3a1a1a",
        borderRadius: 20, padding: "20px 24px", marginBottom: 24,
        display: "flex", justifyContent: "space-between", alignItems: "center",
      }}>
        <div>
          <div style={{ color: "#ff5555aa", fontSize: 11, letterSpacing: 2 }}>GASTOS HOY</div>
          <div style={{ color: "#ff5555", fontSize: 32, fontWeight: 700 }}>{fmt(total)}</div>
        </div>
        <div style={{ fontSize: 36 }}>🧾</div>
      </div>

      {/* Form */}
      <div style={{
        background: "#141414", border: "1px solid #2a2a2a",
        borderRadius: 20, padding: "20px", marginBottom: 20,
      }}>
        <p style={{ color: "#888", fontSize: 12, letterSpacing: 2, marginBottom: 16 }}>NUEVO GASTO</p>

        {/* Category */}
        <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
          {EXPENSE_CATEGORIES.map(c => (
            <button key={c.id} onClick={() => setCategory(c.id)} style={{
              flex: 1, padding: "10px 6px", borderRadius: 12,
              background: category === c.id ? "#ff555522" : "#1a1a1a",
              border: "1px solid " + (category === c.id ? "#ff5555" : "#2a2a2a"),
              color: category === c.id ? "#ff5555" : "#666",
              cursor: "pointer", fontSize: 12, transition: "all 0.15s",
            }}>
              <div style={{ fontSize: 18, marginBottom: 2 }}>{c.icon}</div>
              {c.name}
            </button>
          ))}
        </div>

        <input value={desc} onChange={e => setDesc(e.target.value)}
          placeholder="Descripción del gasto..." style={{
            width: "100%", padding: "14px", borderRadius: 12,
            background: "#1a1a1a", border: "1px solid #2a2a2a",
            color: "#ddd", fontSize: 14, marginBottom: 10,
            outline: "none", boxSizing: "border-box",
          }} />

        <div style={{ display: "flex", gap: 10 }}>
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
            placeholder="Monto $" style={{
              flex: 1, padding: "14px", borderRadius: 12,
              background: "#1a1a1a", border: "1px solid #2a2a2a",
              color: "#ddd", fontSize: 14, outline: "none",
            }} />
          <button onClick={handleAdd} style={{
            padding: "14px 20px", borderRadius: 12,
            background: "linear-gradient(135deg, #ff5555, #cc3333)",
            border: "none", color: "#fff",
            fontSize: 15, fontWeight: 700, cursor: "pointer",
          }}>+ Agregar</button>
        </div>
      </div>

      {/* List */}
      {expenses.length > 0 && (
        <>
          <p style={{ color: "#555", fontSize: 12, letterSpacing: 2, marginBottom: 12 }}>REGISTROS</p>
          {expenses.slice().reverse().map(e => {
            const cat = EXPENSE_CATEGORIES.find(c => c.id === e.category);
            return (
              <div key={e.id} style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                padding: "14px 16px", marginBottom: 8, borderRadius: 12,
                background: "#141414", border: "1px solid #1e1e1e",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 18 }}>{cat?.icon}</span>
                  <div>
                    <div style={{ color: "#ddd", fontSize: 14 }}>{e.description}</div>
                    <div style={{ color: "#444", fontSize: 11 }}>{e.time} · {cat?.name}</div>
                  </div>
                </div>
                <div style={{ color: "#ff5555", fontWeight: 600 }}>-{fmt(e.amount)}</div>
              </div>
            );
          })}
        </>
      )}

      {toast && (
        <div style={{
          position: "fixed", bottom: 90, left: "50%", transform: "translateX(-50%)",
          background: "#1a2a1a", border: "1px solid #2a4a2a",
          color: "#5aff5a", padding: "12px 24px", borderRadius: 12,
          fontSize: 14, zIndex: 999, whiteSpace: "nowrap",
        }}>{toast}</div>
      )}
    </div>
  );
}

// ─── WHATSAPP REPORT ─────────────────────────────────────────────────────────
function generateReport(sales, expenses, users) {
  const totalIncome   = sales.reduce((a, s) => a + s.price, 0);
  const totalExpenses = expenses.reduce((a, e) => a + e.amount, 0);
  const net           = totalIncome - totalExpenses;

  const byBarber = users.map(u => {
    const uSales = sales.filter(s => s.barberId === u.id);
    return {
      name: u.name,
      total: uSales.reduce((a, s) => a + s.price, 0),
      comm: uSales.reduce((a, s) => a + s.commission, 0),
      count: uSales.length,
    };
  });

  const cash = sales.filter(s => s.payment === "efectivo").reduce((a, s) => a + s.price, 0);
  const transfer = sales.filter(s => s.payment === "transferencia").reduce((a, s) => a + s.price, 0);

  const d = new Date();
  const dateStr = d.toLocaleDateString("es-AR", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  let msg = `💈 *CIERRE DE CAJA - BARBERFLOW*\n`;
  msg += `📅 ${dateStr}\n\n`;
  msg += `━━━━━━━━━━━━━━━━━━━\n`;
  msg += `💰 *INGRESOS TOTALES:* $${totalIncome.toLocaleString("es-AR")}\n`;
  msg += `   💵 Efectivo: $${cash.toLocaleString("es-AR")}\n`;
  msg += `   📲 Transferencia: $${transfer.toLocaleString("es-AR")}\n`;
  msg += `🧾 *GASTOS:* $${totalExpenses.toLocaleString("es-AR")}\n`;
  msg += `✅ *NETO FINAL:* $${net.toLocaleString("es-AR")}\n\n`;
  msg += `━━━━━━━━━━━━━━━━━━━\n`;
  msg += `👥 *POR BARBERO:*\n`;
  byBarber.forEach(b => {
    msg += `  ${b.name}: $${b.total.toLocaleString("es-AR")} (${b.count} servicios)\n`;
    msg += `  Comisión: $${b.comm.toLocaleString("es-AR")}\n`;
  });
  msg += `\n━━━━━━━━━━━━━━━━━━━\n`;
  msg += `✂️ Total servicios: ${sales.length}\n`;
  msg += `_Generado con BarberFlow_ 💈`;

  return msg;
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser]         = useState(null);
  const [tab, setTab]           = useState("venta");
  const [sales, setSales]       = useLocalState("bf_sales_v1", []);
  const [expenses, setExpenses] = useLocalState("bf_expenses_v1", []);
  const [showReport, setShowReport] = useState(false);

  const isAdmin = user?.role === "admin";

  const handleLogout = () => { setUser(null); setTab("venta"); };

  const handleSendWA = () => {
    const msg = generateReport(sales, expenses, USERS);
    window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank");
  };

  const handleReset = () => {
    if (window.confirm("¿Cerrar el día? Esto limpiará todos los registros de hoy.")) {
      setSales([]); setExpenses([]);
      setShowReport(false);
    }
  };

  if (!user) return <LoginScreen onLogin={setUser} />;

  const tabs = [
    { id: "venta",   label: "Venta",   icon: "✂️" },
    { id: "balance", label: "Balance", icon: "📊" },
    ...(isAdmin ? [{ id: "gastos", label: "Gastos", icon: "🧾" }] : []),
  ];

  return (
    <div style={{
      minHeight: "100vh", background: "#0A0A0A",
      fontFamily: "'Georgia', serif", maxWidth: 480, margin: "0 auto",
      position: "relative",
    }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input::placeholder { color: #444; }
        input { font-family: inherit; }
        button { font-family: inherit; }
        @keyframes fadeUp { from { opacity: 0; transform: translateX(-50%) translateY(8px); } to { opacity: 1; transform: translateX(-50%) translateY(0); } }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: #0A0A0A; }
        ::-webkit-scrollbar-thumb { background: #2a2a2a; border-radius: 2px; }
      `}</style>

      {/* Top bar */}
      <div style={{
        position: "sticky", top: 0, zIndex: 100,
        background: "#0A0A0Aee", backdropFilter: "blur(12px)",
        borderBottom: "1px solid #1a1a1a",
        padding: "14px 20px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 20 }}>💈</span>
          <div>
            <div style={{ color: "#C9A84C", fontSize: 15, fontWeight: 700, letterSpacing: 2 }}>BARBERFLOW</div>
            <div style={{ color: "#444", fontSize: 10 }}>{today().split(",")[0].toUpperCase()}</div>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {isAdmin && (
            <>
              <button onClick={() => setShowReport(!showReport)} style={{
                background: "#1a1a1a", border: "1px solid #2a2a2a",
                borderRadius: 10, padding: "8px 12px", color: "#888",
                fontSize: 13, cursor: "pointer",
              }}>📋</button>
              <button onClick={handleReset} style={{
                background: "#1a0a0a", border: "1px solid #3a1a1a",
                borderRadius: 10, padding: "8px 12px", color: "#ff5555",
                fontSize: 13, cursor: "pointer",
              }}>🔄</button>
            </>
          )}
          <button onClick={handleLogout} style={{
            background: "#1a1a1a", border: "1px solid #2a2a2a",
            borderRadius: 10, padding: "8px 12px",
            display: "flex", alignItems: "center", gap: 6,
            cursor: "pointer",
          }}>
            <span style={{ fontSize: 16 }}>{user.avatar}</span>
            <span style={{ color: "#555", fontSize: 11 }}>Salir</span>
          </button>
        </div>
      </div>

      {/* Report modal */}
      {showReport && isAdmin && (
        <div style={{
          position: "fixed", inset: 0, background: "#000000cc",
          zIndex: 200, display: "flex", alignItems: "flex-end",
        }} onClick={() => setShowReport(false)}>
          <div style={{
            background: "#111", borderRadius: "24px 24px 0 0",
            padding: "28px 20px 40px", width: "100%", maxWidth: 480,
            margin: "0 auto",
          }} onClick={e => e.stopPropagation()}>
            <div style={{ width: 40, height: 4, background: "#333", borderRadius: 2, margin: "0 auto 24px" }} />
            <p style={{ color: "#888", fontSize: 12, letterSpacing: 2, marginBottom: 16 }}>CIERRE DEL DÍA</p>
            <pre style={{
              color: "#ccc", fontSize: 12, lineHeight: 1.8,
              background: "#0a0a0a", padding: 16, borderRadius: 12,
              whiteSpace: "pre-wrap", border: "1px solid #2a2a2a",
              marginBottom: 20, maxHeight: "40vh", overflowY: "auto",
            }}>{generateReport(sales, expenses, USERS)}</pre>
            <button onClick={handleSendWA} style={{
              width: "100%", padding: 16,
              background: "linear-gradient(135deg, #25D366, #128C7E)",
              border: "none", borderRadius: 14,
              color: "#fff", fontSize: 15, fontWeight: 700,
              cursor: "pointer", letterSpacing: 1,
            }}>
              📲 ENVIAR POR WHATSAPP
            </button>
          </div>
        </div>
      )}

      {/* Content */}
      {tab === "venta"   && <SaleScreen user={user} sales={sales} onAddSale={s => setSales([...sales, s])} />}
      {tab === "balance" && <BalanceScreen user={user} sales={sales} expenses={expenses} />}
      {tab === "gastos"  && <ExpensesScreen user={user} expenses={expenses} onAddExpense={e => setExpenses([...expenses, e])} />}

      {/* Bottom nav */}
      <div style={{
        position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
        width: "100%", maxWidth: 480,
        background: "#0e0e0eee", backdropFilter: "blur(16px)",
        borderTop: "1px solid #1a1a1a",
        display: "flex", padding: "10px 20px 16px",
        gap: 8,
      }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, padding: "10px 8px", borderRadius: 14,
            background: tab === t.id ? "#C9A84C22" : "transparent",
            border: tab === t.id ? "1px solid #C9A84C44" : "1px solid transparent",
            cursor: "pointer", transition: "all 0.2s",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
          }}>
            <span style={{ fontSize: 20 }}>{t.icon}</span>
            <span style={{
              fontSize: 11, fontWeight: 600, letterSpacing: 1,
              color: tab === t.id ? "#C9A84C" : "#444",
            }}>{t.label.toUpperCase()}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
