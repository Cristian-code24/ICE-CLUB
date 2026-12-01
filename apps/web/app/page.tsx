"use client";

import Image from "next/image";
import { Browser } from "@capacitor/browser";
import { Capacitor } from "@capacitor/core";
import {
  ArrowDown,
  ArrowRight,
  Check,
  MessageCircle,
  Minus,
  Plus,
  Snowflake,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  type CSSProperties,
  type FormEvent,
  type MouseEvent,
  useMemo,
  useState,
} from "react";
import {
  flavors,
  type Flavor,
  type FlavorCategory,
} from "@/data/mock";

const defaultWhatsAppNumber = "927977141";
const filters: Array<{ label: string; value: FlavorCategory | "todos" }> = [
  { label: "Todos los sabores", value: "todos" },
  { label: "Cremosos", value: "cremoso" },
  { label: "Frutales", value: "frutal" },
];
const teamMembers = [
  {
    name: "Cristian Lucas",
    role: "Desarrollo Web y Experiencia Digital",
    description:
      "Creador y diseñador de la página web, catálogo interactivo y experiencia digital de Ice Club.",
  },
  {
    name: "Marvin Prudencio",
    role: "Identidad Visual, Fotografía y Precios",
    description:
      "Encargado del diseño del logo, fotografía de producto y gestión de precios y presentaciones.",
  },
  {
    name: "Roldan Castillo",
    role: "Gestión de Producto y Operaciones",
    description:
      "Responsable de la planificación, control de calidad artesanal y gestión operativa del producto.",
  },
  {
    name: "Silva Lezameta",
    role: "Administración Financiera y Documentación",
    description:
      "Encargado del control financiero, administración de recursos y elaboración de la monografía del proyecto.",
  },
];

function normalizeWhatsAppNumber(value: string) {
  const digits = value.replace(/\D/g, "");
  if (!digits) return `51${defaultWhatsAppNumber}`;
  return digits.startsWith("51") ? digits : `51${digits}`;
}

function makeWhatsAppUrl(number: string, message: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function openWhatsApp(number: string, message: string) {
  const url = makeWhatsAppUrl(number, message);
  if (Capacitor.isNativePlatform()) {
    void Browser.open({ url }).catch((error: unknown) => {
      console.error("No se pudo abrir WhatsApp:", error);
      window.location.assign(url);
    });
    return;
  }
  window.open(url, "_blank", "noopener,noreferrer");
}

function buildFlavorInquiry(flavor: Flavor, quantity: number) {
  return [
    `¡Hola, ICE CLUB! Vi el catálogo y me interesa ${flavor.name}.`,
    `Me gustaría consultar por ${quantity} ${quantity === 1 ? "unidad" : "unidades"}.`,
    "¿Tienen disponibilidad? ¿Podemos coordinar por aquí?",
  ].join("\n");
}

function buildOrderMessage(
  selection: Array<{ flavor: Flavor; quantity: number }>,
  name: string,
  coordination: string,
  notes: string,
) {
  const lines = selection.map(
    ({ flavor, quantity }) =>
      `• ${quantity} × ${flavor.name} — S/ ${flavor.price.toFixed(2)} c/u`,
  );
  const total = selection.reduce(
    (sum, { flavor, quantity }) => sum + flavor.price * quantity,
    0,
  );
  const details = [
    name.trim() ? `Nombre: ${name.trim()}` : "",
    coordination.trim()
      ? `Zona o punto para coordinar: ${coordination.trim()}`
      : "",
    notes.trim() ? `Nota: ${notes.trim()}` : "",
  ].filter((line) => line.length > 0);

  return [
    "¡Hola, ICE CLUB! Vi el catálogo y quisiera coordinar mi pedido:",
    ...(lines.length ? ["", ...lines, "", `Total referencial: S/ ${total.toFixed(2)}`] : []),
    ...(details.length ? ["", ...details] : []),
    "",
    "¿Me confirman disponibilidad y cuándo podemos coordinar la entrega? ¡Gracias!",
  ]
    .join("\n");
}

export default function Home() {
  const prefersReducedMotion = useReducedMotion();
  const whatsappNumber = normalizeWhatsAppNumber(
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? defaultWhatsAppNumber,
  );
  const [activeFilter, setActiveFilter] = useState<FlavorCategory | "todos">("todos");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [selection, setSelection] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState("");
  const [coordination, setCoordination] = useState("");
  const [notes, setNotes] = useState("");
  const [notice, setNotice] = useState("");

  const visibleFlavors = useMemo(
    () =>
      flavors.filter(
        (flavor) =>
          activeFilter === "todos" || flavor.categories.includes(activeFilter),
      ),
    [activeFilter],
  );
  const selectedFlavors = useMemo(
    () =>
      flavors.flatMap((flavor) =>
        selection[flavor.id]
          ? [{ flavor, quantity: selection[flavor.id] }]
          : [],
      ),
    [selection],
  );
  const selectedCount = selectedFlavors.reduce(
    (count, item) => count + item.quantity,
    0,
  );
  const selectedTotal = selectedFlavors.reduce(
    (total, item) => total + item.flavor.price * item.quantity,
    0,
  );
  const setFlavorQuantity = (flavorId: string, quantity: number) => {
    setQuantities((current) => ({
      ...current,
      [flavorId]: Math.max(1, quantity),
    }));
  };

  const addToSelection = (flavor: Flavor) => {
    const quantity = quantities[flavor.id] ?? 1;
    setSelection((current) => ({
      ...current,
      [flavor.id]: (current[flavor.id] ?? 0) + quantity,
    }));
    setNotice(`${flavor.name} se añadió a tu selección`);
    window.setTimeout(() => setNotice(""), 2400);
  };

  const changeSelection = (flavorId: string, delta: number) => {
    setSelection((current) => {
      const quantity = (current[flavorId] ?? 0) + delta;
      if (quantity <= 0) {
        const next = { ...current };
        delete next[flavorId];
        return next;
      }
      return { ...current, [flavorId]: quantity };
    });
  };

  const sendOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const message = buildOrderMessage(
      selectedFlavors,
      String(formData.get("name") ?? ""),
      String(formData.get("coordination") ?? ""),
      String(formData.get("notes") ?? ""),
    );
    openWhatsApp(whatsappNumber, message);
  };

  const handleWhatsAppLink = (
    event: MouseEvent<HTMLAnchorElement>,
    message: string,
  ) => {
    if (!Capacitor.isNativePlatform()) return;
    event.preventDefault();
    openWhatsApp(whatsappNumber, message);
  };

  return (
    <main>
      <div className="snowfall" aria-hidden="true">
        <Snowflake className="snowflake snowflake-one" />
        <Snowflake className="snowflake snowflake-two" />
        <Snowflake className="snowflake snowflake-three" />
        <Snowflake className="snowflake snowflake-four" />
        <Snowflake className="snowflake snowflake-five" />
        <Snowflake className="snowflake snowflake-six" />
      </div>
      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="ICE CLUB, ir al inicio">
          <Image
            src="/assets/logo-ice-club.jpeg"
            alt=""
            width={54}
            height={54}
            priority
            className="brand-logo"
          />
          <span>
            <strong>ICE CLUB</strong>
            <small>Marcianos artesanales</small>
          </span>
        </a>
        <nav className="main-nav" aria-label="Navegación principal">
          <a href="#catalogo">Sabores</a>
          <a href="#pedido">Cómo pedir</a>
          <a href="#equipo">Nuestro equipo</a>
        </nav>
        <a
          className="header-whatsapp"
          href={makeWhatsAppUrl(
            whatsappNumber,
            "¡Hola, ICE CLUB! Vi el catálogo y quisiera consultar por sus sabores.",
          )}
          onClick={(event) =>
            handleWhatsAppLink(
              event,
              "¡Hola, ICE CLUB! Vi el catálogo y quisiera consultar por sus sabores.",
            )
          }
          target="_blank"
          rel="noreferrer"
        >
          <MessageCircle size={17} />
          <span>WhatsApp</span>
        </a>
      </header>

      <section className="hero page-width" id="inicio">
        <motion.div
          className="hero-copy"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.65, ease: "easeOut" }}
        >
          <span className="eyebrow"><Sparkles size={14} /> HECHOS CON CARIÑO EN HUACHO</span>
          <h1>EL ANTOJO<br /><em>MÁS CÓSMICO</em><br />DEL CAMPUS.</h1>
          <p>
            Marcianos artesanales, sabores que alegran el día y coordinación
            directa por WhatsApp. Tú eliges; conversamos disponibilidad y entrega.
          </p>
          <div className="hero-actions">
            <a className="button-primary" href="#catalogo">
              Explorar sabores <ArrowDown size={17} />
            </a>
            <span className="hero-note"><span /> Pequeños lotes, hechos en Huacho</span>
          </div>
          <div className="hero-proof">
            <span className="proof-mark"><Check size={16} /></span>
            <span><strong>Trato directo</strong><small>Coordinamos contigo antes de preparar</small></span>
          </div>
        </motion.div>
        <motion.div
          className="hero-visual"
          initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={prefersReducedMotion ? undefined : { y: -5 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.75,
            delay: prefersReducedMotion ? 0 : 0.1,
            ease: "easeOut",
          }}
        >
          <div className="hero-orbit hero-orbit-one" />
          <div className="hero-orbit hero-orbit-two" />
          <div className="hero-image">
            <Image
              src="/assets/ice-pop-pair.png"
              alt="Marcianos artesanales de ICE CLUB"
              fill
              priority
              sizes="(max-width: 760px) 90vw, 48vw"
            />
          </div>
          <span className="hero-sticker"><Snowflake size={15} /> Frescura artesanal</span>
          <div className="hero-caption glass">
            <span className="caption-dot" />
            <span><small>ELIGE TU FAVORITO</small><strong>Hay un sabor para cada antojo</strong></span>
          </div>
        </motion.div>
        <a className="hero-scroll" href="#catalogo">DESCUBRE EL CATÁLOGO <ArrowDown size={14} /></a>
      </section>

      <section className="catalog-section page-width" id="catalogo">
        <motion.div
          className="section-heading"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.5 }}
        >
          <div>
            <span className="eyebrow"><span className="section-index">01</span> LA VITRINA</span>
            <h2>¿Cuál se te <em>antoja?</em></h2>
            <p>Elige tu sabor y arma una selección para coordinar por WhatsApp.</p>
          </div>
          <span className="catalog-count">{flavors.length} sabores artesanales</span>
        </motion.div>

        <motion.div
          className="filter-row"
          role="group"
          aria-label="Filtrar sabores"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.4 }}
        >
          {filters.map((filter) => (
            <button
              className={`filter-button ${activeFilter === filter.value ? "filter-active" : ""}`}
              key={filter.value}
              type="button"
              onClick={() => setActiveFilter(filter.value)}
              aria-pressed={activeFilter === filter.value}
            >
              {filter.label}
            </button>
          ))}
        </motion.div>

        <motion.div className="product-grid" layout>
          <AnimatePresence mode="popLayout">
            {visibleFlavors.map((flavor, index) => {
              const quantity = quantities[flavor.id] ?? 1;
              return (
                <motion.article
                  className="product-card"
                  key={flavor.id}
                  layout
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.24,
                    delay: prefersReducedMotion ? 0 : index * 0.025,
                  }}
                >
                  <div className="product-image" style={{ "--flavor-color": flavor.color } as CSSProperties}>
                    <Image
                      src={flavor.image}
                      alt={`Marciano artesanal sabor ${flavor.name}`}
                      fill
                      sizes="(max-width: 680px) 90vw, (max-width: 1000px) 45vw, 30vw"
                    />
                    <span className="product-tag">{flavor.categories[0] === "cremoso" ? "CREMOSITO" : "FRUTAL"}</span>
                    <span className="product-image-glow" />
                  </div>
                  <div className="product-content">
                    <div className="product-title-row">
                      <div><span className="product-kicker">MARCIANO ARTESANAL</span><h3>{flavor.name}</h3></div>
                      <strong className="product-price">S/ {flavor.price.toFixed(2)}</strong>
                    </div>
                    <p className="product-description">{flavor.description}</p>
                    <div className="characteristics">
                      {flavor.characteristics.map((characteristic) => (
                        <span key={characteristic}>{characteristic}</span>
                      ))}
                    </div>
                    <div className="card-actions">
                      <div className="quantity-picker" aria-label={`Cantidad de ${flavor.name}`}>
                        <button
                          type="button"
                          aria-label={`Quitar una unidad de ${flavor.name}`}
                          onClick={() => setFlavorQuantity(flavor.id, quantity - 1)}
                        ><Minus size={14} /></button>
                        <span aria-live="polite">{quantity}</span>
                        <button
                          type="button"
                          aria-label={`Añadir una unidad de ${flavor.name}`}
                          onClick={() => setFlavorQuantity(flavor.id, quantity + 1)}
                        ><Plus size={14} /></button>
                      </div>
                      <button className="add-button" type="button" onClick={() => addToSelection(flavor)}>
                        Agregar <Plus size={16} />
                      </button>
                    </div>
                    <a
                      className="flavor-inquiry"
                      href={makeWhatsAppUrl(whatsappNumber, buildFlavorInquiry(flavor, quantity))}
                      onClick={(event) =>
                        handleWhatsAppLink(event, buildFlavorInquiry(flavor, quantity))
                      }
                      target="_blank"
                      rel="noreferrer"
                    >
                      Consultar este sabor <ArrowRight size={14} />
                    </a>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </section>

      <section className="order-section page-width" id="pedido">
        <motion.div
          className="order-intro"
          initial={prefersReducedMotion ? false : { opacity: 0, x: -18 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.5 }}
        >
          <span className="eyebrow"><span className="section-index">02</span> COORDINACIÓN DIRECTA</span>
          <h2>Tu selección,<br /><em>sin complicaciones.</em></h2>
          <p>
            Cuéntanos dónde te queda bien y cualquier detalle. Confirmamos
            disponibilidad y coordinamos el momento por WhatsApp.
          </p>
          <div className="order-promise">
            <MessageCircle size={18} />
            <span><strong>Primero conversamos</strong><small>Tu mensaje no confirma automáticamente el pedido.</small></span>
          </div>
        </motion.div>
        <motion.div
          className="order-panel glass"
          initial={prefersReducedMotion ? false : { opacity: 0, x: 18 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{
            duration: prefersReducedMotion ? 0 : 0.5,
            delay: prefersReducedMotion ? 0 : 0.08,
          }}
        >
          <div className="order-panel-heading">
            <div><span className="panel-kicker">TU PEDIDO</span><h3>Sabores elegidos</h3></div>
            <span className="selection-count"><ShoppingBag size={15} /> {selectedCount}</span>
          </div>
          {selectedFlavors.length ? (
            <div className="selection-list">
              {selectedFlavors.map(({ flavor, quantity }) => (
                <div className="selection-item" key={flavor.id}>
                  <span className="selection-color" style={{ background: flavor.color }} />
                  <span className="selection-name"><strong>{flavor.name}</strong><small>S/ {flavor.price.toFixed(2)} c/u</small></span>
                  <div className="selection-quantity">
                    <button type="button" onClick={() => changeSelection(flavor.id, -1)} aria-label={`Quitar una unidad de ${flavor.name}`}><Minus size={13} /></button>
                    <span>{quantity}</span>
                    <button type="button" onClick={() => changeSelection(flavor.id, 1)} aria-label={`Añadir una unidad de ${flavor.name}`}><Plus size={13} /></button>
                  </div>
                  <strong className="selection-line-price">S/ {(flavor.price * quantity).toFixed(2)}</strong>
                  <button className="remove-selection" type="button" onClick={() => changeSelection(flavor.id, -quantity)} aria-label={`Quitar ${flavor.name} de la selección`}><Trash2 size={15} /></button>
                </div>
              ))}
              <div className="selection-total"><span>Total referencial</span><strong>S/ {selectedTotal.toFixed(2)}</strong></div>
            </div>
          ) : (
            <div className="selection-empty">
              <ShoppingBag size={22} />
              <p>Aún no agregas sabores. Explora el catálogo y arma tu selección.</p>
              <a href="#catalogo">Ver sabores <ArrowRight size={14} /></a>
            </div>
          )}

          <form className="coordination-form" onSubmit={sendOrder}>
            <label>Tu nombre
              <input name="name" value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="¿Cómo te llamas?" maxLength={80} />
            </label>
            <label>¿Dónde coordinamos?
              <input name="coordination" value={coordination} onChange={(event) => setCoordination(event.target.value)} placeholder="Zona o punto de encuentro" maxLength={140} />
            </label>
            <label>Nota (opcional)
              <textarea name="notes" value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Cuéntanos cualquier detalle" rows={2} maxLength={300} />
            </label>
            <button className="button-primary order-submit" type="submit">
              <MessageCircle size={17} /> Coordinar por WhatsApp <ArrowRight size={16} />
            </button>
            <p className="form-note">Se abrirá WhatsApp con el resumen para revisar y enviar.</p>
          </form>
        </motion.div>
      </section>

      <section className="team-section page-width" id="equipo" aria-labelledby="team-title">
        <motion.div
          className="team-heading"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: prefersReducedMotion ? 0 : 0.45 }}
        >
          <div>
            <span className="eyebrow"><span className="section-index">03</span> CRÉDITOS DEL PROYECTO</span>
            <h2 id="team-title">Nuestro <em>equipo.</em></h2>
          </div>
          <p>Ice Club es un proyecto de emprendimiento estudiantil desarrollado en el curso de Economía.</p>
        </motion.div>
        <motion.div className="team-grid">
          {teamMembers.map((member, index) => (
            <motion.article
              className="team-card"
              key={member.name}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: prefersReducedMotion ? 0 : 0.36,
                delay: prefersReducedMotion ? 0 : index * 0.06,
              }}
            >
              <span className="team-card-index">0{index + 1}</span>
              <span className="team-role">{member.role}</span>
              <h3>{member.name}</h3>
              <p>{member.description}</p>
            </motion.article>
          ))}
        </motion.div>
      </section>

      <motion.footer
        className="site-footer page-width"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: prefersReducedMotion ? 0 : 0.4 }}
      >
        <a className="brand footer-brand" href="#inicio">
          <Image src="/assets/logo-ice-club.jpeg" alt="" width={45} height={45} className="brand-logo" />
          <span><strong>ICE CLUB</strong><small>Marcianos artesanales</small></span>
        </a>
        <p>Frío, rico y hecho con cariño en Huacho.<br />© {new Date().getFullYear()} ICE CLUB.</p>
        <a
          className="footer-whatsapp"
          href={makeWhatsAppUrl(whatsappNumber, "¡Hola, ICE CLUB! Quisiera consultar por sus sabores.")}
          onClick={(event) =>
            handleWhatsAppLink(
              event,
              "¡Hola, ICE CLUB! Quisiera consultar por sus sabores.",
            )
          }
          target="_blank"
          rel="noreferrer"
        ><MessageCircle size={16} /> Escríbenos</a>
      </motion.footer>

      <AnimatePresence>
        {notice && (
          <motion.div
            className="toast"
            role="status"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            <Check size={16} /> {notice}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
