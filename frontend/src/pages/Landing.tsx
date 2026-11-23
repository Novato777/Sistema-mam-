import React from 'react';
import { Link } from 'react-router-dom';
import {
  BedDouble,
  Wallet,
  UtensilsCrossed,
  Package,
  Sparkles,
  BarChart3,
  Users,
  Building2,
  Mail,
  MapPin
} from 'lucide-react';

/* =========================================================================
   Página del producto (/inicio).
   Idea central: el casillero de llaves de la recepción. Llave en el gancho =
   habitación libre; gancho vacío = la llave la tiene el huésped. Es lo mismo
   que el sistema muestra en Recepción, contado con el objeto que todo dueño
   de hotel conoce.

   Todos los colores van en hexadecimal (no clases de la paleta de la app)
   para que las reglas globales de modo oscuro de style.css no afecten esta
   página pública.
========================================================================= */

const C = {
  paper: '#F4F7FB',
  ink: '#0F2340',
  inkSoft: '#4A5B76',
  blue: '#1D5FD1',
  blueDark: '#164BA8',
  brass: '#B8862B',
  line: '#DCE3EE',
  board: '#13294A'
};

type RoomState = 'libre' | 'ocupada' | 'limpieza';

const ROOMS: Array<{ n: string; s: RoomState }> = [
  { n: '101', s: 'libre' },
  { n: '102', s: 'ocupada' },
  { n: '103', s: 'libre' },
  { n: '104', s: 'limpieza' },
  { n: '201', s: 'ocupada' },
  { n: '202', s: 'libre' },
  { n: '203', s: 'libre' },
  { n: '204', s: 'limpieza' },
  { n: '301', s: 'libre' },
  { n: '302', s: 'ocupada' },
  { n: '303', s: 'libre' },
  { n: '304', s: 'libre' }
];

const TILTS = [-3, 2, -1, 3, 1, -2, 2, -3, -1, 3, -2, 1];

const DAY: Array<{ time: string; text: string }> = [
  { time: '6:00 a. m.', text: 'Abres la caja con la base del día.' },
  { time: '10:40 a. m.', text: 'Sale la 204. El sistema cobra lo pendiente y la deja “Por limpiar”.' },
  { time: '11:15 a. m.', text: 'Limpieza la marca lista y vuelve a quedar libre.' },
  { time: '3:20 p. m.', text: 'Llega una familia: cédula, acompañantes y abono en un solo registro.' },
  { time: '8:00 p. m.', text: 'Piden la cena a la habitación y se carga a su cuenta.' },
  { time: '10:00 p. m.', text: 'Cierras el turno y ves al peso si la caja cuadra.' }
];

const FEATURES: Array<{ icon: React.ReactNode; title: string; text: string }> = [
  { icon: <BedDouble className="w-5 h-5" />, title: 'Recepción y reservas', text: 'Habitaciones, llegadas, salidas y lo que debe cada huésped.' },
  { icon: <Wallet className="w-5 h-5" />, title: 'Caja por turnos', text: 'Entradas, salidas, conteo y cierre con la diferencia exacta.' },
  { icon: <UtensilsCrossed className="w-5 h-5" />, title: 'Servicios', text: 'Restaurante, lavandería y minibar, al contado o a la cuenta de la habitación.' },
  { icon: <Package className="w-5 h-5" />, title: 'Inventario', text: 'Lo que hay en bodega, lo que se está acabando y lo que toca comprar.' },
  { icon: <Sparkles className="w-5 h-5" />, title: 'Limpieza y mantenimiento', text: 'Qué habitación falta por limpiar y cuál está fuera de servicio.' },
  { icon: <BarChart3 className="w-5 h-5" />, title: 'Contabilidad y reportes', text: 'Reportes en PDF con el nombre de tu hotel, listos para el contador.' },
  { icon: <Users className="w-5 h-5" />, title: 'Personal y permisos', text: 'Cada empleado entra con su usuario y ve solo lo que le corresponde.' },
  { icon: <Building2 className="w-5 h-5" />, title: 'Varias sedes', text: 'Si tienes otro hotel, lo manejas desde la misma cuenta.' }
];

const DISPLAY = { fontFamily: "'Bricolage Grotesque', 'Plus Jakarta Sans', system-ui, sans-serif" };

export default function Landing() {
  const whatsappNumber = '573222067870';
  const whatsappDisplay = '322 206 7870';
  const email = 'cardozobrayan334@gmail.com';
  const location = 'La Dorada, Caldas';
  const developer = 'Brayan Cardozo';
  const whatsappLink = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
    'Hola, vi HOVENTRA y quiero ver una demostración para mi hotel.'
  )}`;

  const counts = ROOMS.reduce(
    (acc, r) => ({ ...acc, [r.s]: acc[r.s] + 1 }),
    { libre: 0, ocupada: 0, limpieza: 0 } as Record<RoomState, number>
  );

  return (
    <div className="landing min-h-screen" style={{ backgroundColor: C.paper, color: C.ink }}>
      <style>{LANDING_CSS}</style>

      {/* ---------------- Encabezado ---------------- */}
      <header className="max-w-6xl mx-auto px-5 sm:px-8 py-5 flex items-center justify-between gap-4">
        <Link to="/inicio" className="flex items-center gap-2.5 min-w-0" aria-label="HOVENTRA, inicio">
          <img src="/favicon.png" alt="" className="w-9 h-9 rounded-lg object-contain" />
          <span className="text-xl font-extrabold tracking-tight" style={DISPLAY}>
            HOVENTRA
          </span>
        </Link>
        <nav className="flex items-center gap-2 sm:gap-3">
          <Link to="/login" className="lnd-btn lnd-btn-ghost">
            Ingresar
          </Link>
          <a href={whatsappLink} target="_blank" rel="noreferrer" className="lnd-btn lnd-btn-primary lnd-desktop-only">
            Pedir demostración
          </a>
        </nav>
      </header>

      <main>
        {/* ---------------- Hero: titular + casillero de llaves ---------------- */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-6 sm:pt-12 pb-16 sm:pb-24 grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-12 lg:gap-16 items-center">
          <div className="space-y-7">
            <h1
              className="font-extrabold tracking-[-0.03em] leading-[0.98]"
              style={{ ...DISPLAY, fontSize: 'clamp(2.6rem, 6.2vw, 4.75rem)' }}
            >
              Tu recepción, sin cuaderno.
            </h1>
            <p className="text-[17px] sm:text-lg leading-relaxed max-w-[34rem]" style={{ color: C.inkSoft }}>
              HOVENTRA lleva las habitaciones, los huéspedes, la caja de cada turno y lo que vendes, en un solo lugar. Lo
              usas desde el computador o el celular, sin instalar nada.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <a href={whatsappLink} target="_blank" rel="noreferrer" className="lnd-btn lnd-btn-primary lnd-btn-lg">
                Pedir demostración por WhatsApp
              </a>
              <Link to="/login" className="lnd-btn lnd-btn-ghost lnd-btn-lg">
                Ya tengo cuenta
              </Link>
            </div>
          </div>

          {/* Casillero de llaves */}
          <figure className="space-y-4 w-full max-w-lg mx-auto lg:max-w-none" aria-label="Ejemplo del estado de las habitaciones">
            <div className="lnd-board rounded-[28px] p-5 sm:p-7" style={{ backgroundColor: C.board }}>
              <div className="flex items-center justify-between mb-5">
                <span
                  className="px-3 py-1 rounded-md text-sm font-bold"
                  style={{ ...DISPLAY, backgroundColor: C.brass, color: '#1C1406' }}
                >
                  Recepción
                </span>
                <span className="text-sm font-semibold" style={{ color: '#AFC0DA' }}>
                  Hoy
                </span>
              </div>
              <ul className="grid grid-cols-4 gap-x-3 sm:gap-x-5 gap-y-6 sm:gap-y-8">
                {ROOMS.map((r, i) => (
                  <li key={r.n} className="flex flex-col items-center">
                    <span className="lnd-hook" aria-hidden />
                    {r.s === 'ocupada' ? (
                      <span
                        className="lnd-tag lnd-tag-empty"
                        style={{ animationDelay: `${120 + i * 55}ms` }}
                        aria-label={`Habitación ${r.n}, ocupada`}
                      >
                        <span className="lnd-tag-num" style={DISPLAY}>
                          {r.n}
                        </span>
                        <span className="lnd-tag-state">Ocupada</span>
                      </span>
                    ) : (
                      <span
                        className={`lnd-tag ${r.s === 'libre' ? 'lnd-tag-free' : 'lnd-tag-clean'}`}
                        style={{ ['--tilt' as string]: `${TILTS[i]}deg`, animationDelay: `${120 + i * 55}ms` }}
                        aria-label={`Habitación ${r.n}, ${r.s === 'libre' ? 'libre' : 'por limpiar'}`}
                      >
                        <span className="lnd-tag-hole" aria-hidden />
                        <span className="lnd-tag-num" style={DISPLAY}>
                          {r.n}
                        </span>
                        <span className="lnd-tag-state">{r.s === 'libre' ? 'Libre' : 'Por limpiar'}</span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <figcaption className="flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold" style={{ color: C.inkSoft }}>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: '#1E9467' }} />
                {counts.libre} libres: la llave está en el gancho
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm border-2 border-dashed" style={{ borderColor: '#D9485A' }} />
                {counts.ocupada} ocupadas: la llave la tiene el huésped
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-3 h-3 rounded-sm" style={{ backgroundColor: '#D99A0B' }} />
                {counts.limpieza} por limpiar
              </span>
            </figcaption>
          </figure>
        </section>

        {/* ---------------- Un día en tu hotel (secuencia real: línea de tiempo) ---------------- */}
        <section className="border-y" style={{ borderColor: C.line, backgroundColor: '#FFFFFF' }}>
          <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20 grid lg:grid-cols-[18rem_minmax(0,1fr)] gap-10 lg:gap-16">
            <div className="space-y-3">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-tight" style={DISPLAY}>
                Un día en tu hotel
              </h2>
              <p className="text-base leading-relaxed" style={{ color: C.inkSoft }}>
                Todo lo que pasa en el turno queda registrado en el momento, sin pasar nada a limpio después.
              </p>
            </div>
            <ol className="relative">
              {DAY.map((d, i) => (
                <li key={d.time} className="grid grid-cols-[6.5rem_minmax(0,1fr)] sm:grid-cols-[8rem_minmax(0,1fr)] gap-4 pb-7 last:pb-0">
                  <span className="text-sm sm:text-base font-bold tabular-nums pt-0.5" style={{ color: C.blue }}>
                    {d.time}
                  </span>
                  <span className="relative pl-6 text-base sm:text-[17px] leading-relaxed">
                    <span
                      className="absolute left-0 top-2 w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: i === DAY.length - 1 ? C.brass : C.blue }}
                      aria-hidden
                    />
                    {i < DAY.length - 1 && (
                      <span className="absolute left-[4px] top-5 -bottom-7 w-px" style={{ backgroundColor: C.line }} aria-hidden />
                    )}
                    {d.text}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------------- Qué incluye ---------------- */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16 sm:py-20 space-y-10">
          <div className="max-w-2xl space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-tight" style={DISPLAY}>
              Qué incluye
            </h2>
            <p className="text-base leading-relaxed" style={{ color: C.inkSoft }}>
              Un solo sistema para todo el hotel. Activas lo que usas y cada empleado ve su parte.
            </p>
          </div>
          <ul className="grid sm:grid-cols-2 gap-x-12 border-t" style={{ borderColor: C.line }}>
            {FEATURES.map((f) => (
              <li key={f.title} className="flex gap-4 py-5 border-b" style={{ borderColor: C.line }}>
                <span
                  className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: '#E6EEFB', color: C.blue }}
                  aria-hidden
                >
                  {f.icon}
                </span>
                <span className="min-w-0">
                  <span className="block text-base font-bold">{f.title}</span>
                  <span className="block text-[15px] leading-relaxed" style={{ color: C.inkSoft }}>
                    {f.text}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* ---------------- Cierre ---------------- */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-16 sm:pb-24">
          <div className="rounded-[28px] px-6 py-10 sm:px-12 sm:py-14 grid lg:grid-cols-[minmax(0,1fr)_auto] gap-8 items-center" style={{ backgroundColor: C.board, color: '#F4F7FB' }}>
            <div className="space-y-3 max-w-xl">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.02em] leading-tight" style={DISPLAY}>
                ¿Lo quieres ver con tus habitaciones?
              </h2>
              <p className="text-base sm:text-lg leading-relaxed" style={{ color: '#C3D0E4' }}>
                Escríbenos y te lo mostramos con los precios y las habitaciones de tu hotel.
              </p>
            </div>
            <div className="flex flex-col gap-3 lg:items-end">
              <a href={whatsappLink} target="_blank" rel="noreferrer" className="lnd-btn lnd-btn-brass lnd-btn-lg">
                Escribir por WhatsApp
              </a>
              <span className="text-sm font-semibold" style={{ color: '#AFC0DA' }}>
                {whatsappDisplay}
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* ---------------- Pie ---------------- */}
      <footer className="border-t" style={{ borderColor: C.line }}>
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 grid gap-8 md:grid-cols-[minmax(0,1fr)_auto]">
          <div className="space-y-2 max-w-md">
            <p className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: C.board }}>
                <img src="/nexo-logo.png" alt="" className="w-6 h-6 object-contain" draggable={false} />
              </span>
              <span className="text-lg font-extrabold" style={DISPLAY}>
                NeXo
              </span>
            </p>
            <p className="text-sm leading-relaxed" style={{ color: C.inkSoft }}>
              HOVENTRA es un producto de NeXo, desarrollo de software para negocios que quieren crecer.
            </p>
          </div>
          <ul className="space-y-2.5 text-sm font-semibold" style={{ color: C.inkSoft }}>
            <li>
              <a href={whatsappLink} target="_blank" rel="noreferrer" className="lnd-link inline-flex items-center gap-2">
                <WhatsIcon /> {whatsappDisplay}
              </a>
            </li>
            <li>
              <a href={`mailto:${email}`} className="lnd-link inline-flex items-center gap-2 break-all">
                <Mail className="w-4 h-4 shrink-0" /> {email}
              </a>
            </li>
            <li className="inline-flex items-center gap-2">
              <MapPin className="w-4 h-4 shrink-0" /> {location}
            </li>
          </ul>
        </div>
        <div className="border-t" style={{ borderColor: C.line }}>
          <p className="max-w-6xl mx-auto px-5 sm:px-8 py-5 text-sm" style={{ color: C.inkSoft }}>
            © 2026 NeXo. Diseñado y desarrollado por <span className="font-bold" style={{ color: C.ink }}>{developer}</span>.
          </p>
        </div>
      </footer>
    </div>
  );
}

function WhatsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 shrink-0" aria-hidden>
      <path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51-.17-.01-.37-.01-.57-.01-.2 0-.52.07-.8.37-.27.3-1.05 1.02-1.05 2.49 0 1.47 1.07 2.89 1.22 3.09.15.2 2.11 3.22 5.11 4.51.71.31 1.27.49 1.71.63.72.23 1.37.2 1.89.12.58-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z" />
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm0 18.13h-.01c-1.5 0-2.97-.4-4.25-1.16l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.36c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.19 8.19 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24z" />
    </svg>
  );
}

/* Estilos propios de la landing (botones, casillero y su única animación). */
const LANDING_CSS = `
.landing { font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
.landing .lnd-btn {
  display: inline-flex; align-items: center; justify-content: center;
  height: 2.75rem; padding: 0 1.1rem; border-radius: 0.8rem;
  font-weight: 700; font-size: 0.95rem; white-space: nowrap;
  transition: background-color .15s ease, border-color .15s ease, color .15s ease;
}
.landing .lnd-desktop-only { display: none; }
@media (min-width: 640px) { .landing .lnd-desktop-only { display: inline-flex; } }
.landing .lnd-btn-lg { height: 3.4rem; padding: 0 1.6rem; font-size: 1rem; }
.landing .lnd-btn-primary { background: ${C.blue}; color: #fff; }
.landing .lnd-btn-primary:hover { background: ${C.blueDark}; }
.landing .lnd-btn-ghost { color: ${C.ink}; border: 1.5px solid #C5D0E0; background: transparent; }
.landing .lnd-btn-ghost:hover { border-color: ${C.ink}; }
.landing .lnd-btn-brass { background: #D9A441; color: #1C1406; }
.landing .lnd-btn-brass:hover { background: #E6B456; }
.landing .lnd-btn:focus-visible, .landing .lnd-link:focus-visible, .landing a:focus-visible {
  outline: 3px solid ${C.blue}; outline-offset: 3px;
}
.landing .lnd-link:hover { color: ${C.ink}; }

/* Casillero */
.landing .lnd-board { box-shadow: inset 0 0 0 1px rgba(255,255,255,.06), 0 24px 48px -24px rgba(15,35,64,.55); }
.landing .lnd-hook {
  width: 10px; height: 10px; border-radius: 9999px; background: ${C.brass};
  box-shadow: 0 0 0 3px rgba(184,134,43,.25);
}
.landing .lnd-tag {
  --tilt: 0deg;
  position: relative; margin-top: 6px; width: 100%; max-width: 5.5rem; aspect-ratio: 3 / 4;
  border-radius: 12px 12px 16px 16px; display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 2px;
  transform-origin: 50% -6px; transform: rotate(var(--tilt));
  animation: lnd-hang .55s cubic-bezier(.2,.9,.3,1.2) both;
}
.landing .lnd-tag::before {
  content: ''; position: absolute; top: -8px; left: 50%; width: 2px; height: 10px;
  margin-left: -1px; background: ${C.brass};
}
.landing .lnd-tag-hole {
  position: absolute; top: 8px; width: 9px; height: 9px; border-radius: 9999px;
  background: ${C.board}; box-shadow: inset 0 0 0 2px rgba(0,0,0,.12);
}
.landing .lnd-tag-num { font-weight: 800; font-size: clamp(1.05rem, 2.6vw, 1.45rem); line-height: 1; margin-top: 10px; }
.landing .lnd-tag-state { font-size: 10.5px; font-weight: 700; line-height: 1.1; text-align: center; padding: 0 4px; }
.landing .lnd-tag-free { background: #E4F4EC; color: #0E4F37; box-shadow: inset 0 -5px 0 #1E9467; }
.landing .lnd-tag-clean { background: #FCF1D6; color: #5C4103; box-shadow: inset 0 -5px 0 #D99A0B; }
.landing .lnd-tag-empty {
  background: transparent; color: #F2A3AD; border: 2px dashed rgba(217,72,90,.75);
  transform: none; animation-name: lnd-fade;
}
.landing .lnd-tag-empty::before { display: none; }

@keyframes lnd-hang {
  0% { opacity: 0; transform: translateY(-12px) rotate(calc(var(--tilt) - 10deg)); }
  100% { opacity: 1; transform: translateY(0) rotate(var(--tilt)); }
}
@keyframes lnd-fade { from { opacity: 0; } to { opacity: 1; } }
@media (prefers-reduced-motion: reduce) {
  .landing .lnd-tag { animation: none; }
}
`;
