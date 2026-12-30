import { useCallback, useEffect, useRef, useState, type CSSProperties, type DragEvent } from "react";
import FotoTiras from "./FotoTiras";
import { preparar, type Foto } from "./preparar";

const DURA = 1500;
const suave = (t: number) => 1 - (1 - t) ** 4;

export default function Demo() {
  const [foto, setFoto] = useState<Foto | null>(null);
  const [mia, setMia] = useState(true);
  const [error, setError] = useState("");
  const [encima, setEncima] = useState(false);
  const [tiras, setTiras] = useState(9);
  const [separacion, setSeparacion] = useState(5);
  const [desorden, setDesorden] = useState(1);
  const [alto, setAlto] = useState(40);
  const [sentido, setSentido] = useState<"paradas" | "acostadas">("paradas");
  const [gris, setGris] = useState(true);
  const [fondo, setFondo] = useState("#0a0a0b");
  const [avance, setAvance] = useState(0);
  const [copiado, setCopiado] = useState(false);
  const id = useRef(0);

  const acomodar = useCallback(() => {
    cancelAnimationFrame(id.current);
    let desde = 0;
    const paso = (t: number) => {
      desde ||= t;
      const v = Math.min(1, (t - desde) / DURA);
      setAvance(suave(v));
      if (v < 1) id.current = requestAnimationFrame(paso);
    };
    id.current = requestAnimationFrame(paso);
  }, []);

  const poner = useCallback(async (origen: string, propia: boolean) => {
    try {
      const nueva = await preparar(origen);
      setFoto((antes) => { if (antes) { URL.revokeObjectURL(antes.color); URL.revokeObjectURL(antes.gris); } return nueva; });
      setMia(propia); setError(""); acomodar();
    } catch { setError("Esa foto no se pudo abrir. Prueba con JPG, PNG o WebP."); }
  }, [acomodar]);

  useEffect(() => { poner("/foto.webp", true); return () => cancelAnimationFrame(id.current); }, [poner]);

  const escoger = async (f?: File) => {
    if (!f) return;
    const url = URL.createObjectURL(f);
    await poner(url, false);
    URL.revokeObjectURL(url);
  };
  const soltar = (e: DragEvent) => { e.preventDefault(); setEncima(false); escoger(e.dataTransfer.files[0]); };

  const copiar = async () => {
    await navigator.clipboard.writeText(`<FotoTiras
  foto="/tu-foto.jpg"
  alt="Qué se ve en la foto"
  tiras={${tiras}}
  separacion={${separacion}}
  desorden={${desorden}}
  sentido="${sentido}"
  gris={${gris}}
  encuadre="50% ${alto}%"
  style={{ height: "76vh" }}
/>`);
    setCopiado(true); setTimeout(() => setCopiado(false), 1800);
  };

  const pieza = foto && {
    foto: foto.color, fotoGris: foto.gris, alt: mia ? "La joven de la perla, de Johannes Vermeer" : "Tu foto",
    tiras, separacion, desorden, sentido, gris, encuadre: `50% ${alto}%`,
  };

  return (
    <div className="pagina" style={{ "--fondo": fondo } as CSSProperties}>
      <main>
        <div className={`marco${encima ? " encima" : ""}`} onDragOver={(e) => { e.preventDefault(); setEncima(true); }} onDragLeave={() => setEncima(false)} onDrop={soltar}>
          {pieza && <FotoTiras {...pieza} avance={avance} className="foto" />}
        </div>
        <section>
          <h1>Pon tu foto</h1>
          <p>Escógela o arrástrala aquí. No se sube a ningún lado, se queda en tu navegador.</p>
          <div className="botones">
            <label className="boton lleno">Escoger foto
              <input type="file" accept="image/*" onChange={(e) => { escoger(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            <button type="button" className="boton" onClick={acomodar}>Repetir</button>
          </div>
          {error && <p role="alert">{error}</p>}
          <div className="controles">
            <label>Tiras <output>{tiras}</output><input type="range" min="3" max="24" value={tiras} onChange={(e) => setTiras(+e.target.value)} /></label>
            <label>Separación <output>{separacion}</output><input type="range" min="0" max="24" value={separacion} onChange={(e) => setSeparacion(+e.target.value)} /></label>
            <label>Desorden <output>{desorden}</output><input type="range" min="0" max="2" step="0.1" value={desorden} onChange={(e) => { setDesorden(+e.target.value); acomodar(); }} /></label>
            <label>Encuadre <output>{alto}</output><input type="range" min="0" max="100" value={alto} onChange={(e) => setAlto(+e.target.value)} /></label>
          </div>
          <div className="opciones">
            <div role="group" aria-label="Sentido de las tiras">
              {(["paradas", "acostadas"] as const).map((s) => (
                <button key={s} type="button" aria-pressed={s === sentido} onClick={() => { setSentido(s); acomodar(); }}>{s[0].toUpperCase() + s.slice(1)}</button>
              ))}
            </div>
            <div role="group" aria-label="Color de la foto">
              <button type="button" aria-pressed={gris} onClick={() => setGris(true)}>Blanco y negro</button>
              <button type="button" aria-pressed={!gris} onClick={() => setGris(false)}>A color</button>
            </div>
            <label className="color">Fondo<input type="color" value={fondo} onChange={(e) => setFondo(e.target.value)} /></label>
          </div>
          <button type="button" className="boton lleno" onClick={copiar}>{copiado ? "Copiado" : "Copiar código"}</button>
        </section>
      </main>
      <div className="abajo">
        <h2>Así se acomoda al bajar</h2>
        {pieza && <FotoTiras {...pieza} className="grande" />}
      </div>
      <footer><span>Hecho por ZeroFuann</span><a href="https://zerofuann.vercel.app">Portafolio</a></footer>
    </div>
  );
}
