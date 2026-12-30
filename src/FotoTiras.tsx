/* Una foto partida en tiras que se acomodan al bajar. Un solo archivo, sin librerías. */
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";

export type Props = {
  foto: string;
  /** Qué se ve en la foto, para quien no la puede ver. */
  alt: string;
  /** La misma foto ya en blanco y negro. Es opcional: en celulares va más fluido que quitarle el color al momento. */
  fotoGris?: string;
  tiras?: number;
  /** Espacio entre tiras, en pixeles. */
  separacion?: number;
  /** Qué tan lejos empiezan: 0 ya acomodada, 1 normal, 2 el doble. */
  desorden?: number;
  /** Tiras paradas o acostadas. */
  sentido?: "paradas" | "acostadas";
  /** En blanco y negro, y a color la tira que tocas. */
  gris?: boolean;
  /** Qué parte de la foto se ve, como object-position en CSS. */
  encuadre?: string;
  /** De 0 (desacomodada) a 1 (completa). Si no lo pones, sigue el scroll. */
  avance?: number;
  className?: string;
  style?: CSSProperties;
};

const entre = (v: number) => Math.min(1, Math.max(0, v));

/** Cuánto se corre cada tira: una para un lado y la otra para el otro, sin que dos vecinas salgan iguales. */
const corrida = (i: number) => (i % 2 ? 1 : -1) * (18 + ((i * 37) % 30));

/** Cuánto lleva acomodada según el scroll. Se ajusta si la foto está hasta arriba o hasta abajo de la página. */
function avanceDelScroll(caja: HTMLElement) {
  const alto = innerHeight;
  const arriba = caja.getBoundingClientRect().top;
  const alInicio = arriba + scrollY;
  const queda = document.documentElement.scrollHeight - alto;
  const empieza = Math.min(alto * 0.95, alInicio);
  const termina = Math.max(Math.min(alto * 0.32, empieza - alto * 0.4), alInicio - queda);
  return empieza - termina < 1 ? 1 : entre((empieza - arriba) / (empieza - termina));
}

export default function FotoTiras({
  foto, alt, fotoGris, tiras = 9, separacion = 5, desorden = 1, sentido = "paradas",
  gris = true, encuadre = "50% 40%", avance, className, style,
}: Props) {
  const caja = useRef<HTMLDivElement>(null);
  const [tocada, setTocada] = useState(-1);
  const paradas = sentido === "paradas";

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const quieta = matchMedia("(prefers-reduced-motion: reduce)");
    const mover = () => {
      const falta = quieta.matches ? 0 : 1 - entre(avance ?? avanceDelScroll(el));
      Array.from(el.children).forEach((t, i) => {
        const d = `${(corrida(i) * desorden * falta).toFixed(2)}%`;
        (t as HTMLElement).style.transform = paradas ? `translate3d(0,${d},0)` : `translate3d(${d},0,0)`;
      });
    };
    mover();
    if (avance !== undefined) return;
    let id = 0;
    const pedir = () => { cancelAnimationFrame(id); id = requestAnimationFrame(mover); };
    addEventListener("scroll", pedir, { passive: true });
    addEventListener("resize", pedir);
    return () => { cancelAnimationFrame(id); removeEventListener("scroll", pedir); removeEventListener("resize", pedir); };
  }, [avance, desorden, tiras, paradas]);

  const tocar = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const parte = paradas ? (e.clientX - r.left) / r.width : (e.clientY - r.top) / r.height;
    setTocada(Math.min(tiras - 1, Math.max(0, Math.floor(parte * tiras))));
  };
  const soltar = () => setTocada(-1);

  // La foto completa va en cada tira, recorrida para que se vea solo su pedazo
  const pedazo = (i: number): CSSProperties => ({
    position: "absolute", maxWidth: "none", objectFit: "cover", objectPosition: encuadre, pointerEvents: "none",
    ...(paradas
      ? { top: 0, height: "100%", width: `${tiras * 100}%`, left: `${-i * 100}%` }
      : { left: 0, width: "100%", height: `${tiras * 100}%`, top: `${-i * 100}%` }),
  });

  return (
    <div
      ref={caja} role="img" aria-label={alt} className={className}
      onPointerMove={gris ? tocar : undefined} onPointerDown={gris ? tocar : undefined}
      onPointerLeave={soltar} onPointerCancel={soltar}
      style={{
        display: "grid", gap: separacion, touchAction: "pan-y", overflowX: paradas ? undefined : "clip",
        [paradas ? "gridTemplateColumns" : "gridTemplateRows"]: `repeat(${tiras}, minmax(0, 1fr))`, ...style,
      }}
    >
      {Array.from({ length: tiras }, (_, i) => {
        const color = !gris || tocada === i;
        const cambio = color ? "0.2s" : "0.7s"; // se pinta rápido y se apaga despacio
        return (
          <div key={i} style={{ position: "relative", overflow: "hidden", willChange: "transform" }}>
            {gris && fotoGris && <img src={fotoGris} alt="" draggable={false} style={pedazo(i)} />}
            <img src={foto} alt="" draggable={false} style={{
              ...pedazo(i),
              ...(fotoGris
                ? { opacity: color ? 1 : 0, transition: `opacity ${cambio}` }
                : { filter: color ? "none" : "grayscale(1) contrast(1.15)", transition: `filter ${cambio}` }),
            }} />
          </div>
        );
      })}
    </div>
  );
}
