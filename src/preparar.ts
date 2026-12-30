/* Achica la foto que escogen y le saca su versión en blanco y negro. Todo en el navegador: no se sube a ningún lado. */
export type Foto = { color: string; gris: string };

const LADO = 1600;
const aUrl = (c: HTMLCanvasElement) => new Promise<string>((si, no) =>
  c.toBlob((b) => (b ? si(URL.createObjectURL(b)) : no(new Error("No se pudo leer la foto"))), "image/jpeg", 0.88));

export async function preparar(origen: string): Promise<Foto> {
  const img = new Image();
  img.src = origen;
  await img.decode();
  const k = Math.min(1, LADO / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(img.naturalWidth * k));
  c.height = Math.max(1, Math.round(img.naturalHeight * k));
  const x = c.getContext("2d", { willReadFrequently: true })!;
  x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); // por si es un PNG transparente
  x.drawImage(img, 0, 0, c.width, c.height);
  const color = await aUrl(c);
  const d = x.getImageData(0, 0, c.width, c.height), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    const g = (0.2126 * p[i] + 0.7152 * p[i + 1] + 0.0722 * p[i + 2] - 128) * 1.15 + 128;
    p[i] = p[i + 1] = p[i + 2] = g;
  }
  x.putImageData(d, 0, 0);
  return { color, gris: await aUrl(c) };
}
