import React, { useState, useEffect } from 'react';
import {
  Settings,
  Building2,
  BedDouble,
  CreditCard,
  Monitor,
  Plus,
  Trash2,
  Edit3,
  Save,
  Sun,
  Moon,
  Check,
  Clock,
  FileText,
  ScrollText,
  SlidersHorizontal,
  Percent,
  Layers,
  X,
  CheckCircle2
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useHotel } from '../context/HotelContext';
import API_URL from '../config/api';
import {
  INPUT,
  Field,
  MoneyInput,
  Notice,
  SecondaryBtn,
  PrimaryBtn,
  Modal,
  EmptyText,
  ModuleHeader
} from '../components/ModuleUI';

/* =========================================================================
   TIPOS
========================================================================= */

interface TaxItem {
  id: number;
  name: string;
  code: string;
  percentage: number;
  is_inclusive: number;
  applies_to: string;
  active: number;
}

interface PaymentMethodItem {
  id: number;
  name: string;
  code: string;
  type: string;
  active: number;
}

interface DepartmentItem {
  id: number;
  name: string;
  code: string;
  active: number;
}

interface RoomTypeItem {
  id: number;
  name: string;
  code: string;
  base_price: number;
  capacity: number;
  bed_config: string;
  amenities: string;
}

type Tab = 'HOTEL' | 'HABITACIONES' | 'COBROS' | 'MAS';

const EMPTY_HOTEL = {
  name: '',
  legal_name: '',
  tax_id: '',
  tax_regime: '',
  logo_url: '/logo.png',
  address: '',
  city: '',
  country: 'Colombia',
  phone: '',
  email: '',
  website: '',
  currency: 'COP',
  timezone: 'America/Bogota',
  check_in_time: '15:00',
  check_out_time: '13:00',
  accommodation_policy: '',
  cancellation_policy: '',
  reservation_policy: '',
  sire_code: '',
  tra_code: ''
};

const CHECKIN_TIMES = ['12:00', '14:00', '15:00'];
const CHECKOUT_TIMES = ['11:00', '12:00', '13:00'];
const BEDS = ['1 Cama Sencilla', '1 Cama Doble', '2 Camas Sencillas', '1 Doble + 1 Sencilla', 'Camarote'];

const formatCOP = (v: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(Number(v || 0));

/** Código interno a partir del nombre: "IVA Hotel" → "IVA_HOTEL". */
const toCode = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
    .slice(0, 20);

/* =========================================================================
   PÁGINA
========================================================================= */

export default function Configuracion() {
  const { theme, setTheme } = useTheme();
  const { hotels, activeHotelId, setActiveHotelId, refreshHotels, hasPermission } = useHotel();
  const canEdit = hasPermission('config.manage') || hasPermission('config.view');

  const [activeTab, setActiveTab] = useState<Tab>('HOTEL');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [hotelForm, setHotelForm] = useState(EMPTY_HOTEL);
  const [savedHotel, setSavedHotel] = useState(EMPTY_HOTEL);
  const [taxes, setTaxes] = useState<TaxItem[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodItem[]>([]);
  const [departments, setDepartments] = useState<DepartmentItem[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomTypeItem[]>([]);

  // Secciones opcionales plegadas
  const [openInvoice, setOpenInvoice] = useState(false);
  const [openRules, setOpenRules] = useState(false);
  const [openAdvanced, setOpenAdvanced] = useState(false);

  // Ventanas
  const [roomModal, setRoomModal] = useState<{ item: RoomTypeItem | null } | null>(null);
  const [roomForm, setRoomForm] = useState({ name: '', base_price: '', capacity: 2, bed_config: '1 Cama Doble' });
  const [pmOpen, setPmOpen] = useState(false);
  const [pmName, setPmName] = useState('');
  const [taxOpen, setTaxOpen] = useState(false);
  const [taxForm, setTaxForm] = useState({ name: '', percentage: '19', is_inclusive: true });
  const [deptName, setDeptName] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<{ label: string; run: () => Promise<void> } | null>(null);
  const [newHotelOpen, setNewHotelOpen] = useState(false);
  const [newHotel, setNewHotel] = useState({ name: '', city: '', phone: '' });

  const token = localStorage.getItem('token');
  const hotelBase = `${API_URL}/api/hotels/${activeHotelId}`;

  const api = async (method: string, url: string, body?: unknown) => {
    const res = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(activeHotelId ? { 'X-Hotel-Id': String(activeHotelId) } : {}),
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {})
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {})
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Ocurrió un error');
    return data;
  };

  const show = (type: 'success' | 'error', text: string) => {
    setMsg({ type, text });
    if (type === 'success') setTimeout(() => setMsg(null), 5000);
  };

  const run = async (fn: () => Promise<void>, fallback: string) => {
    if (busy) return;
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      show('error', err instanceof Error ? err.message : fallback);
    } finally {
      setBusy(false);
    }
  };

  /* -------------------- Carga -------------------- */

  const loadConfig = async () => {
    if (!activeHotelId) return;
    try {
      const data = await api('GET', `${hotelBase}/config`);
      if (data.hotel) {
        const h = { ...EMPTY_HOTEL };
        (Object.keys(EMPTY_HOTEL) as Array<keyof typeof EMPTY_HOTEL>).forEach((k) => {
          if (data.hotel[k] !== null && data.hotel[k] !== undefined) h[k] = String(data.hotel[k]);
        });
        setHotelForm(h);
        setSavedHotel(h);
      }
      setTaxes(data.taxes || []);
      setPaymentMethods(data.paymentMethods || []);
      setDepartments(data.departments || []);
      setRoomTypes(data.roomTypes || []);
    } catch (err) {
      show('error', err instanceof Error ? err.message : 'No se pudo cargar la configuración.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    loadConfig();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeHotelId]);

  const hotelChanged = JSON.stringify(hotelForm) !== JSON.stringify(savedHotel);
  const rulesCount = [hotelForm.accommodation_policy, hotelForm.cancellation_policy, hotelForm.reservation_policy].filter(
    (v) => v.trim() !== ''
  ).length;

  // Primeros pasos: se muestran mientras al hotel le falte lo básico para operar.
  const setupSteps = [
    {
      label: 'Escribe el celular y la dirección',
      done: Boolean(savedHotel.phone.trim() && savedHotel.address.trim()),
      go: () => document.querySelector<HTMLInputElement>('input[inputmode="tel"]')?.focus()
    },
    {
      label: 'Crea tus tipos de habitación y precios',
      done: roomTypes.length > 0,
      go: () => setActiveTab('HABITACIONES')
    },
    {
      label: 'Revisa tus formas de pago',
      done: paymentMethods.length > 0,
      go: () => setActiveTab('COBROS')
    }
  ];
  const setupPending = canEdit && setupSteps.some((st) => !st.done);
  const setH = (k: keyof typeof EMPTY_HOTEL, v: string) => setHotelForm((f) => ({ ...f, [k]: v }));

  /* -------------------- Mi hotel -------------------- */

  const saveHotel = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!hotelForm.name.trim()) {
      show('error', 'El nombre del hotel no puede quedar vacío.');
      return;
    }
    run(async () => {
      await api('PUT', `${hotelBase}/config`, hotelForm);
      setSavedHotel(hotelForm);
      show('success', '✓ Cambios guardados.');
      await refreshHotels();
    }, 'No se pudieron guardar los cambios.');
  };

  /* -------------------- Habitaciones -------------------- */

  const openRoom = (item: RoomTypeItem | null) => {
    setRoomForm(
      item
        ? {
            name: item.name,
            base_price: String(item.base_price || ''),
            capacity: Number(item.capacity || 2),
            bed_config: item.bed_config || '1 Cama Doble'
          }
        : { name: '', base_price: '', capacity: 2, bed_config: '1 Cama Doble' }
    );
    setRoomModal({ item });
  };

  const saveRoom = (e: React.FormEvent) => {
    e.preventDefault();
    const item = roomModal?.item || null;
    const price = Number(String(roomForm.base_price).replace(/\D/g, '')) || 0;
    if (!roomForm.name.trim() || price <= 0) {
      show('error', 'Escribe el nombre y el precio por noche.');
      return;
    }
    const body = {
      name: roomForm.name.trim(),
      code: item?.code || toCode(roomForm.name),
      base_price: price,
      capacity: roomForm.capacity,
      bed_config: roomForm.bed_config,
      amenities: item?.amenities || 'Baño privado, TV, Wi-Fi'
    };
    run(async () => {
      if (item) await api('PUT', `${hotelBase}/room-types/${item.id}`, body);
      else await api('POST', `${hotelBase}/room-types`, body);
      show('success', item ? 'Tipo de habitación actualizado.' : `"${body.name}" agregado.`);
      setRoomModal(null);
      await loadConfig();
    }, 'No se pudo guardar.');
  };

  /* -------------------- Cobros -------------------- */

  const addPm = (e: React.FormEvent) => {
    e.preventDefault();
    const name = pmName.trim();
    if (!name) return;
    run(async () => {
      await api('POST', `${hotelBase}/payment-methods`, { name, code: toCode(name), type: 'DIGITAL_WALLET', requires_reference: false });
      show('success', `"${name}" agregado.`);
      setPmOpen(false);
      setPmName('');
      await loadConfig();
    }, 'No se pudo agregar.');
  };

  const addTax = (e: React.FormEvent) => {
    e.preventDefault();
    const name = taxForm.name.trim();
    if (!name) {
      show('error', 'Escribe el nombre del impuesto.');
      return;
    }
    run(async () => {
      await api('POST', `${hotelBase}/taxes`, {
        name,
        code: toCode(name),
        percentage: Number(taxForm.percentage.replace(',', '.')) || 0,
        is_inclusive: taxForm.is_inclusive,
        applies_to: 'ALL'
      });
      show('success', `"${name}" agregado.`);
      setTaxOpen(false);
      await loadConfig();
    }, 'No se pudo agregar el impuesto.');
  };

  const toggleTax = (t: TaxItem) =>
    run(async () => {
      await api('PUT', `${hotelBase}/taxes/${t.id}`, { active: t.active ? 0 : 1 });
      await loadConfig();
    }, 'No se pudo cambiar.');

  const addDept = () => {
    const name = deptName.trim();
    if (!name) return;
    run(async () => {
      await api('POST', `${hotelBase}/departments`, { name, code: toCode(name), description: '' });
      setDeptName('');
      await loadConfig();
    }, 'No se pudo agregar el área.');
  };

  const askDelete = (label: string, url: string) =>
    setConfirmDelete({
      label,
      run: async () => {
        await api('DELETE', url);
        show('success', `"${label}" eliminado.`);
        await loadConfig();
      }
    });

  /* -------------------- Otro hotel -------------------- */

  const createHotel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHotel.name.trim()) {
      show('error', 'Escribe el nombre del hotel.');
      return;
    }
    run(async () => {
      const data = await api('POST', `${API_URL}/api/hotels`, {
        name: newHotel.name.trim(),
        legal_name: newHotel.name.trim(),
        city: newHotel.city.trim(),
        phone: newHotel.phone.trim(),
        currency: 'COP'
      });
      setNewHotelOpen(false);
      setNewHotel({ name: '', city: '', phone: '' });
      await refreshHotels();
      if (data.hotel?.id) setActiveHotelId(data.hotel.id);
      show('success', `✓ Hotel "${data.hotel?.name || ''}" creado.`);
    }, 'No se pudo crear el hotel.');
  };

  /* =======================================================================
     RENDER
  ======================================================================= */

  return (
    <div className="space-y-5">
      <ModuleHeader
        icon={<Settings className="w-5 h-5" />}
        iconColor="bg-slate-800"
        title={
          <>
            Configuración
            <span className="font-semibold text-slate-500 dark:text-slate-400"> · {hotelForm.name || 'Hotel'}</span>
          </>
        }
        subtitle="Los datos de tu hotel, precios y cobros"
        tabs={[
          { id: 'HOTEL', label: 'Mi hotel', short: 'Hotel', icon: <Building2 className="w-5 h-5 shrink-0" /> },
          { id: 'HABITACIONES', label: 'Habitaciones', short: 'Habitac.', icon: <BedDouble className="w-5 h-5 shrink-0" /> },
          { id: 'COBROS', label: 'Cobros', short: 'Cobros', icon: <CreditCard className="w-5 h-5 shrink-0" /> },
          { id: 'MAS', label: 'Más opciones', short: 'Más', icon: <SlidersHorizontal className="w-5 h-5 shrink-0" /> }
        ]}
        active={activeTab}
        onChange={setActiveTab}
      />

      {msg && (
        <Notice tone={msg.type} onClose={() => setMsg(null)}>
          {msg.text}
        </Notice>
      )}

      {/* Selector de hotel solo si administra más de uno */}
      {hotels.length > 1 && (
        <div className={`${CARD} p-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3`}>
          <span className="text-sm font-bold text-slate-700 dark:text-slate-200 shrink-0 inline-flex items-center gap-2">
            <Building2 className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0" />
            Estás configurando:
          </span>
          <select
            value={activeHotelId ?? ''}
            onChange={(e) => setActiveHotelId(Number(e.target.value))}
            className={`${INPUT} flex-1`}
          >
            {hotels.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {loading ? (
        <p className={`${CARD} p-10 text-center text-sm font-semibold text-slate-500`}>Cargando…</p>
      ) : (
        <>
          {/* =================================================================
              PESTAÑA 1: MI HOTEL
          ================================================================= */}
          {activeTab === 'HOTEL' && (
            <form onSubmit={saveHotel} className="space-y-6">
              {/* Primeros pasos: guía para un hotel recién creado (vacío) */}
              {setupPending && (
                <section className="rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-500/10 p-4 sm:p-5 space-y-3">
                  <div>
                    <h2 className="text-base font-black text-slate-900 dark:text-white">Primeros pasos</h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Tu hotel empieza vacío. Completa esto y quedará listo para operar.
                    </p>
                  </div>
                  <ol className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    {setupSteps.map((st, i) => (
                      <li key={st.label}>
                        <button
                          type="button"
                          onClick={st.go}
                          className="w-full h-full min-h-14 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex items-center gap-3 text-left cursor-pointer"
                        >
                          {st.done ? (
                            <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          ) : (
                            <span className="w-6 h-6 rounded-full border-2 border-slate-300 dark:border-slate-600 text-xs font-black text-slate-500 dark:text-slate-400 flex items-center justify-center shrink-0">
                              {i + 1}
                            </span>
                          )}
                          <span className={`text-sm font-bold leading-snug ${st.done ? 'text-slate-500 dark:text-slate-400 line-through' : 'text-slate-800 dark:text-slate-100'}`}>
                            {st.label}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              <SettingsSection
                icon={<Building2 className="w-4 h-4" />}
                title="Datos del hotel"
                description="Así aparece en recibos, reportes y mensajes a los huéspedes."
              >
                <Field label="Nombre del hotel">
                  <input required value={hotelForm.name} onChange={(e) => setH('name', e.target.value)} className={INPUT} />
                </Field>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Celular / WhatsApp">
                    <input inputMode="tel" value={hotelForm.phone} onChange={(e) => setH('phone', e.target.value)} className={INPUT} />
                  </Field>
                  <Field label="Correo">
                    <input type="email" value={hotelForm.email} onChange={(e) => setH('email', e.target.value)} className={INPUT} />
                  </Field>
                  <Field label="Dirección">
                    <input value={hotelForm.address} onChange={(e) => setH('address', e.target.value)} className={INPUT} />
                  </Field>
                  <Field label="Ciudad">
                    <input value={hotelForm.city} onChange={(e) => setH('city', e.target.value)} className={INPUT} />
                  </Field>
                </div>
              </SettingsSection>

              <SettingsSection
                icon={<Clock className="w-4 h-4" />}
                title="Horarios"
                description="A qué hora pueden entrar y hasta qué hora deben salir los huéspedes."
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <TimePicker
                    label="Hora de entrada"
                    value={hotelForm.check_in_time}
                    options={CHECKIN_TIMES}
                    onChange={(v) => setH('check_in_time', v)}
                  />
                  <TimePicker
                    label="Hora de salida"
                    value={hotelForm.check_out_time}
                    options={CHECKOUT_TIMES}
                    onChange={(v) => setH('check_out_time', v)}
                  />
                </div>
              </SettingsSection>

              <SettingsSection
                icon={<FileText className="w-4 h-4" />}
                title="Datos para facturas"
                badge="Opcional"
                description="NIT, razón social, régimen y registros de turismo."
              >
                {openInvoice ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Field label="Razón social">
                      <input value={hotelForm.legal_name} onChange={(e) => setH('legal_name', e.target.value)} className={INPUT} />
                    </Field>
                    <Field label="NIT">
                      <input value={hotelForm.tax_id} onChange={(e) => setH('tax_id', e.target.value)} className={INPUT} />
                    </Field>
                    <Field label="Régimen">
                      <select value={hotelForm.tax_regime} onChange={(e) => setH('tax_regime', e.target.value)} className={INPUT}>
                        <option value="">No sé / No aplica</option>
                        {hotelForm.tax_regime &&
                          !['Responsable de IVA', 'No responsable de IVA', 'Régimen Simple'].includes(hotelForm.tax_regime) && (
                            <option value={hotelForm.tax_regime}>{hotelForm.tax_regime}</option>
                          )}
                        <option value="Responsable de IVA">Responsable de IVA</option>
                        <option value="No responsable de IVA">No responsable de IVA</option>
                        <option value="Régimen Simple">Régimen Simple</option>
                      </select>
                    </Field>
                    <Field label="Página web">
                      <input value={hotelForm.website} onChange={(e) => setH('website', e.target.value)} className={INPUT} />
                    </Field>
                    <Field label="RNT (Registro Nacional de Turismo)">
                      <input value={hotelForm.tra_code} onChange={(e) => setH('tra_code', e.target.value)} className={INPUT} />
                    </Field>
                    <Field label="Código SIRE (Migración)">
                      <input value={hotelForm.sire_code} onChange={(e) => setH('sire_code', e.target.value)} className={INPUT} />
                    </Field>
                  </div>
                ) : (
                  <FoldedSummary
                    text={hotelForm.tax_id ? `NIT ${hotelForm.tax_id}${hotelForm.legal_name ? ` · ${hotelForm.legal_name}` : ''}` : 'Sin completar'}
                    action={hotelForm.tax_id ? 'Ver y cambiar' : 'Completar'}
                    onOpen={() => setOpenInvoice(true)}
                  />
                )}
              </SettingsSection>

              <SettingsSection
                icon={<ScrollText className="w-4 h-4" />}
                title="Reglas del hotel"
                badge="Opcional"
                description="Normas de la estadía, cancelaciones y cómo se reserva."
              >
                {openRules ? (
                  <>
                    <Field label="Normas de la estadía">
                      <textarea
                        rows={3}
                        value={hotelForm.accommodation_policy}
                        onChange={(e) => setH('accommodation_policy', e.target.value)}
                        placeholder="Ej: No se permiten mascotas. Silencio después de las 10 p. m."
                        className={`${INPUT} h-auto py-3`}
                      />
                    </Field>
                    <Field label="Si cancelan">
                      <textarea
                        rows={2}
                        value={hotelForm.cancellation_policy}
                        onChange={(e) => setH('cancellation_policy', e.target.value)}
                        placeholder="Ej: Cancelando con 24 horas no se cobra."
                        className={`${INPUT} h-auto py-3`}
                      />
                    </Field>
                    <Field label="Para reservar">
                      <textarea
                        rows={2}
                        value={hotelForm.reservation_policy}
                        onChange={(e) => setH('reservation_policy', e.target.value)}
                        placeholder="Ej: Se aparta con el 50% del valor."
                        className={`${INPUT} h-auto py-3`}
                      />
                    </Field>
                  </>
                ) : (
                  <FoldedSummary
                    text={rulesCount > 0 ? `${rulesCount} de 3 reglas escritas` : 'Sin reglas escritas'}
                    action={rulesCount > 0 ? 'Ver y cambiar' : 'Escribir reglas'}
                    onOpen={() => setOpenRules(true)}
                  />
                )}
              </SettingsSection>

              {/* Barra de guardar: pegada abajo mientras haya cambios, por encima del menú del celular */}
              {canEdit && hotelChanged && (
                <div className="sticky z-30 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] lg:bottom-4 flex gap-2 p-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur shadow-lg">
                  <button
                    type="button"
                    onClick={() => setHotelForm(savedHotel)}
                    className="h-12 px-4 sm:px-5 rounded-xl border border-slate-300 dark:border-slate-600 bg-transparent text-slate-700 dark:text-slate-200 text-sm font-bold cursor-pointer"
                  >
                    Deshacer
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="flex-1 h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-base font-black inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-5 h-5" />
                    {busy ? 'Guardando…' : 'Guardar cambios'}
                  </button>
                </div>
              )}
            </form>
          )}

          {/* =================================================================
              PESTAÑA 2: HABITACIONES Y PRECIOS
          ================================================================= */}
          {activeTab === 'HABITACIONES' && (
            <SettingsSection
              icon={<BedDouble className="w-4 h-4" />}
              title="Tipos de habitación y precios"
              description="Ej: “Sencilla”, “Doble”, “Familiar”. El precio se sugiere al registrar la llegada."
              action={
                canEdit &&
                roomTypes.length > 0 && (
                  <AddBtn onClick={() => openRoom(null)}>Agregar tipo</AddBtn>
                )
              }
            >
              {roomTypes.length === 0 ? (
                <EmptyCta
                  icon={<BedDouble className="w-8 h-8" />}
                  title="Aún no tienes tipos de habitación"
                  text="Crea al menos uno con su precio por noche para empezar a registrar huéspedes."
                  action={canEdit ? 'Agregar el primero' : undefined}
                  onAction={() => openRoom(null)}
                />
              ) : (
                <ul className="-my-1 divide-y divide-slate-200 dark:divide-slate-700/70">
                  {roomTypes.map((rt) => (
                    <li key={rt.id} className="py-3 flex flex-wrap sm:flex-nowrap items-center gap-3">
                      <span className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                        <BedDouble className="w-5 h-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm sm:text-base font-black text-slate-900 dark:text-white truncate">{rt.name}</p>
                        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
                          {rt.bed_config} · hasta {rt.capacity} persona{Number(rt.capacity) === 1 ? '' : 's'}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-base font-black text-slate-900 dark:text-white tabular-nums">{formatCOP(rt.base_price)}</p>
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">por noche</p>
                      </div>
                      {canEdit && (
                        <div className="flex gap-1.5 w-full sm:w-auto justify-end shrink-0">
                          <ActionBtn onClick={() => openRoom(rt)}>
                            <Edit3 className="w-4 h-4" />
                            Cambiar
                          </ActionBtn>
                          <ActionBtn danger onClick={() => askDelete(rt.name, `${hotelBase}/room-types/${rt.id}`)}>
                            <Trash2 className="w-4 h-4" />
                            <span className="sr-only sm:not-sr-only">Eliminar</span>
                          </ActionBtn>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </SettingsSection>
          )}

          {/* =================================================================
              PESTAÑA 3: COBROS (formas de pago + impuestos)
          ================================================================= */}
          {activeTab === 'COBROS' && (
            <div className="space-y-6">
              <SettingsSection
                icon={<CreditCard className="w-4 h-4" />}
                title="Formas de pago"
                description="Las que aparecen al cobrar en Recepción, Caja y Servicios."
                action={
                  canEdit && (
                    <AddBtn
                      onClick={() => {
                        setPmName('');
                        setPmOpen(true);
                      }}
                    >
                      Agregar
                    </AddBtn>
                  )
                }
              >
                {paymentMethods.length === 0 ? (
                  <EmptyCta
                    icon={<CreditCard className="w-8 h-8" />}
                    title="No hay formas de pago"
                    text="Agrega al menos “Efectivo” para poder cobrar."
                  />
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {paymentMethods.map((pm) => (
                      <span
                        key={pm.id}
                        className="inline-flex items-center gap-1 h-10 pl-3.5 pr-1 rounded-xl border border-slate-300 dark:border-slate-600 text-sm font-bold text-slate-800 dark:text-slate-100"
                      >
                        {pm.name}
                        {canEdit ? (
                          <button
                            type="button"
                            aria-label={`Quitar ${pm.name}`}
                            title={`Quitar ${pm.name}`}
                            onClick={() => askDelete(pm.name, `${hotelBase}/payment-methods/${pm.id}`)}
                            className="w-8 h-8 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/10 flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        ) : (
                          <span className="w-2" />
                        )}
                      </span>
                    ))}
                  </div>
                )}
              </SettingsSection>

              <SettingsSection
                icon={<Percent className="w-4 h-4" />}
                title="Impuestos"
                description="Si no cobras impuestos, déjalos apagados."
                action={
                  canEdit && (
                    <AddBtn
                      onClick={() => {
                        setTaxForm({ name: '', percentage: '19', is_inclusive: true });
                        setTaxOpen(true);
                      }}
                    >
                      Agregar
                    </AddBtn>
                  )
                }
              >
                {taxes.length === 0 ? (
                  <EmptyCta icon={<Percent className="w-8 h-8" />} title="No hay impuestos" text="Agrégalos solo si los cobras." />
                ) : (
                  <ul className="-my-1 divide-y divide-slate-200 dark:divide-slate-700/70">
                    {taxes.map((t) => (
                      <li key={t.id} className="py-3 flex flex-wrap sm:flex-nowrap items-center gap-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm sm:text-base font-bold leading-snug text-slate-900 dark:text-white break-words">
                            {t.name} · {Number(t.percentage)}%
                          </p>
                          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                            {t.is_inclusive ? 'Ya va incluido en el precio' : 'Se suma al precio'}
                          </p>
                        </div>
                        <span className="flex items-center gap-2 shrink-0">
                          <span className={`text-sm font-bold ${t.active ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400'}`}>
                            {t.active ? 'Se cobra' : 'Apagado'}
                          </span>
                          <Switch on={Boolean(t.active)} disabled={!canEdit || busy} onChange={() => toggleTax(t)} />
                        </span>
                        {canEdit && (
                          <ActionBtn danger onClick={() => askDelete(t.name, `${hotelBase}/taxes/${t.id}`)}>
                            <Trash2 className="w-4 h-4" />
                            <span className="sr-only">Eliminar {t.name}</span>
                          </ActionBtn>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </SettingsSection>
            </div>
          )}

          {/* =================================================================
              PESTAÑA 4: MÁS OPCIONES (apariencia, áreas y sedes)
          ================================================================= */}
          {activeTab === 'MAS' && (
            <div className="space-y-6">
              <SettingsSection
                icon={<Monitor className="w-4 h-4" />}
                title="Apariencia"
                description="Solo cambia en este computador o celular."
              >
                <div className="grid grid-cols-2 gap-3">
                  <ThemeCard
                    on={theme === 'light'}
                    onClick={() => setTheme('light')}
                    icon={<Sun className="w-7 h-7" />}
                    title="Clara"
                    hint="Mejor de día"
                    preview="bg-white border-slate-200"
                  />
                  <ThemeCard
                    on={theme === 'dark'}
                    onClick={() => setTheme('dark')}
                    icon={<Moon className="w-7 h-7" />}
                    title="Oscura"
                    hint="Cansa menos de noche"
                    preview="bg-slate-900 border-slate-700"
                  />
                </div>
              </SettingsSection>

              <SettingsSection
                icon={<Layers className="w-4 h-4" />}
                title="Áreas del hotel"
                description="Se usan para organizar inventario, mantenimiento y reportes."
              >
                {departments.length === 0 ? (
                  <EmptyText>No hay áreas.</EmptyText>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {departments.map((d) => (
                      <span
                        key={d.id}
                        className="inline-flex items-center gap-1 h-10 pl-3.5 pr-1 rounded-xl border border-slate-300 dark:border-slate-600 text-sm font-bold text-slate-800 dark:text-slate-100"
                      >
                        {d.name}
                        {canEdit ? (
                          <button
                            type="button"
                            aria-label={`Quitar ${d.name}`}
                            title={`Quitar ${d.name}`}
                            onClick={() => askDelete(d.name, `${hotelBase}/departments/${d.id}`)}
                            className="w-8 h-8 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/10 flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        ) : (
                          <span className="w-2" />
                        )}
                      </span>
                    ))}
                  </div>
                )}
                {canEdit && (
                  <div className="flex gap-2">
                    <input
                      value={deptName}
                      onChange={(e) => setDeptName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addDept();
                        }
                      }}
                      placeholder="Nueva área, ej: Piscina"
                      aria-label="Nombre de la nueva área"
                      className={`${INPUT} flex-1`}
                    />
                    <button
                      type="button"
                      onClick={() => addDept()}
                      className="h-12 px-4 rounded-xl bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      Agregar
                    </button>
                  </div>
                )}
              </SettingsSection>

              {canEdit && (
                <SettingsSection
                  icon={<Building2 className="w-4 h-4" />}
                  title="Otros hoteles o sedes"
                  description="Cada sede tiene sus propias habitaciones, caja e inventario."
                >
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {hotels.length === 1 ? 'Administras 1 hotel.' : `Administras ${hotels.length} hoteles.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => setNewHotelOpen(true)}
                    className="w-full h-12 rounded-xl border border-dashed border-slate-400 dark:border-slate-600 bg-transparent text-sm font-bold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-2 cursor-pointer hover:border-slate-600 dark:hover:border-slate-400"
                  >
                    <Plus className="w-4 h-4" />
                    Agregar otro hotel / sede
                  </button>
                </SettingsSection>
              )}
            </div>
          )}
        </>
      )}

      {/* =====================================================================
          VENTANAS
      ===================================================================== */}
      {roomModal && (
        <Modal
          color="bg-slate-800"
          icon={<BedDouble className="w-6 h-6" />}
          title={roomModal.item ? 'Cambiar tipo de habitación' : 'Nuevo tipo de habitación'}
          onClose={() => setRoomModal(null)}
          onSubmit={saveRoom}
          footer={
            <>
              <SecondaryBtn onClick={() => setRoomModal(null)}>Cancelar</SecondaryBtn>
              <PrimaryBtn color="bg-slate-800 hover:bg-slate-900">Guardar</PrimaryBtn>
            </>
          }
        >
          <Field label="Nombre">
            <input
              required
              autoFocus
              value={roomForm.name}
              onChange={(e) => setRoomForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Ej: Doble, Familiar, Suite…"
              className={INPUT}
            />
          </Field>
          <Field label="Precio por noche">
            <MoneyInput value={roomForm.base_price} onChange={(v) => setRoomForm((f) => ({ ...f, base_price: v }))} required big />
          </Field>
          <Field label="¿Cuántas personas caben?">
            <div className="grid grid-cols-6 gap-2">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRoomForm((f) => ({ ...f, capacity: n }))}
                  className={`h-12 rounded-xl border-2 text-base font-black cursor-pointer ${
                    roomForm.capacity === n
                      ? 'bg-slate-800 border-slate-800 text-white'
                      : 'bg-white/95 dark:bg-slate-900 border-slate-400 dark:border-slate-500 text-slate-800 dark:text-slate-100 hover:border-slate-600'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Camas">
            <div className="flex flex-wrap gap-2">
              {BEDS.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setRoomForm((f) => ({ ...f, bed_config: b }))}
                  className={`h-10 px-3 rounded-xl border-2 text-sm font-bold cursor-pointer ${
                    roomForm.bed_config === b
                      ? 'bg-slate-800 border-slate-800 text-white'
                      : 'bg-white/95 dark:bg-slate-900 border-slate-400 dark:border-slate-500 text-slate-800 dark:text-slate-100 hover:border-slate-600'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </Field>
        </Modal>
      )}

      {pmOpen && (
        <Modal
          color="bg-slate-800"
          icon={<CreditCard className="w-6 h-6" />}
          title="Nueva forma de pago"
          onClose={() => setPmOpen(false)}
          onSubmit={addPm}
          footer={
            <>
              <SecondaryBtn onClick={() => setPmOpen(false)}>Cancelar</SecondaryBtn>
              <PrimaryBtn color="bg-slate-800 hover:bg-slate-900">Agregar</PrimaryBtn>
            </>
          }
        >
          <Field label="Nombre">
            <input
              required
              autoFocus
              value={pmName}
              onChange={(e) => setPmName(e.target.value)}
              placeholder="Ej: Daviplata, Bancolombia…"
              className={INPUT}
            />
          </Field>
          <div className="flex flex-wrap gap-2">
            {['Nequi', 'Daviplata', 'Bancolombia', 'Transferencia', 'Tarjeta']
              .filter((s) => !paymentMethods.some((p) => p.name.toLowerCase() === s.toLowerCase()))
              .map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setPmName(s)}
                  className="h-10 px-4 rounded-full bg-white/95 dark:bg-slate-900 border-2 border-slate-400 dark:border-slate-500 text-sm font-bold text-slate-800 dark:text-slate-100 cursor-pointer hover:border-slate-600"
                >
                  {s}
                </button>
              ))}
          </div>
        </Modal>
      )}

      {taxOpen && (
        <Modal
          color="bg-slate-800"
          icon={<CreditCard className="w-6 h-6" />}
          title="Nuevo impuesto"
          onClose={() => setTaxOpen(false)}
          onSubmit={addTax}
          footer={
            <>
              <SecondaryBtn onClick={() => setTaxOpen(false)}>Cancelar</SecondaryBtn>
              <PrimaryBtn color="bg-slate-800 hover:bg-slate-900">Agregar</PrimaryBtn>
            </>
          }
        >
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <Field label="Nombre">
                <input
                  required
                  autoFocus
                  value={taxForm.name}
                  onChange={(e) => setTaxForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Ej: IVA"
                  className={INPUT}
                />
              </Field>
            </div>
            <Field label="Porcentaje">
              <input
                inputMode="decimal"
                value={taxForm.percentage}
                onChange={(e) => setTaxForm((f) => ({ ...f, percentage: e.target.value }))}
                className={INPUT}
              />
            </Field>
          </div>
          <Field label="¿El precio ya lo incluye?">
            <div className="grid grid-cols-2 gap-2">
              {[
                { v: true, label: 'Sí, ya está incluido' },
                { v: false, label: 'No, se suma aparte' }
              ].map((o) => (
                <button
                  key={String(o.v)}
                  type="button"
                  onClick={() => setTaxForm((f) => ({ ...f, is_inclusive: o.v }))}
                  className={`min-h-12 px-2 rounded-xl border-2 text-sm font-bold cursor-pointer ${
                    taxForm.is_inclusive === o.v
                      ? 'bg-slate-800 border-slate-800 text-white'
                      : 'bg-white/95 dark:bg-slate-900 border-slate-400 dark:border-slate-500 text-slate-800 dark:text-slate-100 hover:border-slate-600'
                  }`}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </Field>
        </Modal>
      )}

      {newHotelOpen && (
        <Modal
          color="bg-slate-800"
          icon={<Building2 className="w-6 h-6" />}
          title="Agregar otro hotel"
          subtitle="Tendrá sus propias habitaciones, caja e inventario"
          onClose={() => setNewHotelOpen(false)}
          onSubmit={createHotel}
          footer={
            <>
              <SecondaryBtn onClick={() => setNewHotelOpen(false)}>Cancelar</SecondaryBtn>
              <PrimaryBtn color="bg-slate-800 hover:bg-slate-900">Crear hotel</PrimaryBtn>
            </>
          }
        >
          <Field label="Nombre del hotel">
            <input
              required
              autoFocus
              value={newHotel.name}
              onChange={(e) => setNewHotel((f) => ({ ...f, name: e.target.value }))}
              className={INPUT}
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Ciudad">
              <input value={newHotel.city} onChange={(e) => setNewHotel((f) => ({ ...f, city: e.target.value }))} className={INPUT} />
            </Field>
            <Field label="Celular">
              <input
                inputMode="tel"
                value={newHotel.phone}
                onChange={(e) => setNewHotel((f) => ({ ...f, phone: e.target.value }))}
                className={INPUT}
              />
            </Field>
          </div>
        </Modal>
      )}

      {confirmDelete && (
        <Modal
          color="bg-rose-700"
          icon={<Trash2 className="w-6 h-6" />}
          title="¿Eliminar?"
          subtitle={confirmDelete.label}
          onClose={() => setConfirmDelete(null)}
          onSubmit={(e) => {
            e.preventDefault();
            const c = confirmDelete;
            run(async () => {
              await c.run();
              setConfirmDelete(null);
            }, 'No se pudo eliminar.');
          }}
          footer={
            <>
              <SecondaryBtn onClick={() => setConfirmDelete(null)}>Cancelar</SecondaryBtn>
              <PrimaryBtn color="bg-rose-600 hover:bg-rose-700">Sí, eliminar</PrimaryBtn>
            </>
          }
        >
          <p className="text-sm text-slate-700 dark:text-slate-200">
            Vas a eliminar <b>{confirmDelete.label}</b>. Esto no se puede deshacer.
          </p>
        </Modal>
      )}
    </div>
  );
}

/* =========================================================================
   COMPONENTES PEQUEÑOS
========================================================================= */

/** Superficie neutra de las tarjetas de ajustes. */
const CARD = 'surface-neutral rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900';

/**
 * Sección de ajustes: en pantalla grande el título y la explicación van a la
 * izquierda y los campos a la derecha; en celular, uno debajo del otro.
 */
function SettingsSection({
  icon,
  title,
  description,
  badge,
  action,
  children
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
  badge?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[17rem_minmax(0,1fr)] gap-3 lg:gap-8">
      <div className="flex lg:flex-col items-start justify-between gap-3 lg:pt-1">
        <div className="space-y-1 min-w-0">
          <h2 className="flex flex-wrap items-center gap-2 text-base font-black text-slate-900 dark:text-white">
            <span className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
              {icon}
            </span>
            {title}
            {badge && (
              <span className="text-[11px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                {badge}
              </span>
            )}
          </h2>
          {description && <p className="text-sm text-slate-600 dark:text-slate-400 leading-snug">{description}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className={`${CARD} p-4 sm:p-5 space-y-4 min-w-0`}>{children}</div>
    </section>
  );
}

/** Resumen de una sección opcional plegada, con botón para abrirla. */
function FoldedSummary({ text, action, onOpen }: { text: string; action: string; onOpen: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 min-w-0 break-words">{text}</p>
      <button
        type="button"
        onClick={onOpen}
        className="h-10 px-4 rounded-xl border border-slate-300 dark:border-slate-600 bg-transparent text-sm font-bold text-slate-800 dark:text-slate-100 inline-flex items-center gap-1.5 cursor-pointer hover:border-slate-400 dark:hover:border-slate-500"
      >
        <Edit3 className="w-4 h-4" />
        {action}
      </button>
    </div>
  );
}

/** Estado vacío con llamado a la acción (hotel recién creado). */
function EmptyCta({
  icon,
  title,
  text,
  action,
  onAction
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="py-6 text-center space-y-3">
      <span className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 flex items-center justify-center">
        {icon}
      </span>
      <div className="space-y-1">
        <p className="text-base font-black text-slate-900 dark:text-white">{title}</p>
        <p className="text-sm text-slate-600 dark:text-slate-400 max-w-sm mx-auto">{text}</p>
      </div>
      {action && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="h-11 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-black inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {action}
        </button>
      )}
    </div>
  );
}

function TimePicker({
  label,
  value,
  options,
  onChange
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  const fmt = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    const suffix = h < 12 ? 'a. m.' : 'p. m.';
    const h12 = h % 12 === 0 ? 12 : h % 12;
    return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
  };
  return (
    <div className="space-y-2">
      <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{label}</p>
      <div className="grid grid-cols-3 gap-2">
        {options.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={value === t}
            onClick={() => onChange(t)}
            className={`h-11 rounded-xl border text-sm font-bold cursor-pointer ${
              value === t
                ? 'bg-indigo-600 border-indigo-600 text-white'
                : 'bg-transparent border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500'
            }`}
          >
            {fmt(t)}
          </button>
        ))}
      </div>
      <input type="time" value={value} onChange={(e) => onChange(e.target.value)} className={INPUT} aria-label={`${label} (otra hora)`} />
    </div>
  );
}

function Switch({ on, onChange, disabled }: { on: boolean; onChange: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      disabled={disabled}
      onClick={onChange}
      className={`relative w-14 h-8 rounded-full shrink-0 cursor-pointer disabled:opacity-50 transition-colors ${
        on ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-600'
      }`}
    >
      <span
        className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-6' : ''}`}
      />
      <span className="sr-only">{on ? 'Encendido' : 'Apagado'}</span>
    </button>
  );
}

/** Botón de acción de una fila (Cambiar / Eliminar). */
function ActionBtn({
  onClick,
  danger = false,
  children
}: {
  onClick: () => void;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-9 px-3 rounded-lg border text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer bg-transparent ${
        danger
          ? 'border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/10'
          : 'border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
      }`}
    >
      {children}
    </button>
  );
}

/** Botón "Agregar" junto al título de una sección. */
function AddBtn({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-10 px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-black inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
    >
      <Plus className="w-4 h-4 shrink-0" />
      {children}
    </button>
  );
}

function ThemeCard({
  on,
  onClick,
  icon,
  title,
  hint,
  preview
}: {
  on: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  title: string;
  hint: string;
  preview: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`relative p-3 sm:p-4 rounded-2xl border text-left space-y-3 cursor-pointer bg-transparent ${
        on
          ? 'border-indigo-500 ring-2 ring-indigo-500/40'
          : 'border-slate-300 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500'
      }`}
    >
      {on && (
        <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center">
          <Check className="w-4 h-4" />
        </span>
      )}
      <div className={`h-16 sm:h-20 rounded-xl border flex items-center justify-center ${preview}`}>
        <span className={title === 'Oscura' ? 'text-slate-200' : 'text-amber-500'}>{icon}</span>
      </div>
      <div>
        <p className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
          {title}
          {on && <span className="ml-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300">· En uso</span>}
        </p>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">{hint}</p>
      </div>
    </button>
  );
}
