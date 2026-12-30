# Foto en tiras

Una foto partida en tiras que se acomodan mientras bajas. La hice para la sección «Sobre mí» de mi portafolio, y la saqué aparte para que la uses con la tuya.

![La joven de la perla partida en tiras desacomodadas, que se juntan hasta formar el cuadro. Luego cada tira se pinta de color al pasar el mouse](img/tiras.gif)

<p><a href="https://foto-en-tiras.vercel.app"><picture><source media="(prefers-color-scheme: dark)" srcset="img/botones/demo-dark.svg"><img src="img/botones/demo-light.svg" alt="Pruébala con tu foto: Muévele a todo y copia el código" width="50%"></picture></a><a href="src/FotoTiras.tsx"><picture><source media="(prefers-color-scheme: dark)" srcset="img/botones/archivo-dark.svg"><img src="img/botones/archivo-light.svg" alt="FotoTiras.tsx: El único archivo que necesitas" width="50%"></picture></a></p>

**Hecha con** React y TypeScript. No usa otras librerías.

## Cómo funciona

![Tres pasos: empieza desacomodada, se arma mientras bajas y la tira que tocas se pinta](img/pasos.png)

La foto no está cortada. Cada tira trae la foto completa, recorrida para que solo se vea su pedazo, así que la puedes cambiar sin tener que preparar nada.

## Ponla en tu página

Necesitas un proyecto con React.

**1.** Copia el archivo `src/FotoTiras.tsx` a tu proyecto. Es el único que necesitas y no hay que instalar nada.

**2.** Dile qué foto usar y qué tan alta va:

```tsx
import FotoTiras from "./FotoTiras";

<FotoTiras
  foto="/tu-foto.jpg"
  alt="Qué se ve en la foto"
  style={{ height: "76vh" }}
/>
```

Con eso ya se acomoda sola al bajar. La altura es obligatoria, porque la foto llena el espacio que le des.

## Cámbiala a tu gusto

![Cuatro versiones: 4 tiras a color, 24 tiras delgadas, tiras acostadas y poco desorden](img/opciones.png)

| Opción | Qué cambia | Si no la pones |
|---|---|---|
| `foto` | La foto | es obligatoria |
| `alt` | Qué se ve, para quien no la puede ver | es obligatoria |
| `tiras` | En cuántas se parte | `9` |
| `separacion` | El espacio entre tiras, en pixeles | `5` |
| `desorden` | Qué tan lejos empiezan: `0` nada, `2` el doble | `1` |
| `sentido` | `paradas` o `acostadas` | `paradas` |
| `gris` | En blanco y negro, y a color la que tocas | `true` |
| `encuadre` | Qué parte de la foto se ve | `50% 40%` |
| `fotoGris` | La misma foto, ya en blanco y negro | se la quita al momento |
| `avance` | Moverla tú, de `0` a `1` | sigue el scroll |

En la demo pones tu foto, le mueves a todo y con **Copiar código** te llevas las opciones ya puestas. Tu foto no se sube a ningún lado.

## Que se arme cuando tú quieras

Con `avance` ya no depende del scroll. Aquí la controla una barra:

```tsx
const [avance, setAvance] = useState(0);

return (
  <>
    <FotoTiras foto="/tu-foto.jpg" alt="Qué se ve en la foto" avance={avance} style={{ height: "76vh" }} />
    <input type="range" min="0" max="1" step="0.01" value={avance} onChange={(e) => setAvance(+e.target.value)} />
  </>
);
```

## Lo que ya trae resuelto

| Situación | Qué hace |
|---|---|
| La foto está hasta arriba o hasta abajo de la página | Ajusta el recorrido para que sí se termine de armar |
| Se abre en un celular | La tira se pinta con el dedo |
| Alguien pidió menos movimiento en su sistema | Sale ya acomodada |

Si en celular la sientes lenta, pásale `fotoGris`: así no tiene que quitarle el color a cada tira.

## Prueba la demo en tu compu

```bash
git clone https://github.com/ZeroFuann-FS/foto-en-tiras
cd foto-en-tiras
npm install
npm run dev
```

## Licencia

MIT: úsala, cámbiala y publícala. Si la pones en tu página, me encantaría verla.

El cuadro es *La joven de la perla*, de Johannes Vermeer. Es de dominio público y la imagen viene de Wikimedia Commons.

Dirigida por mí, programada con herramientas de IA.

<p><a href="https://zerofuann.vercel.app"><picture><source media="(prefers-color-scheme: dark)" srcset="img/botones/portafolio-dark.svg"><img src="img/botones/portafolio-light.svg" alt="Mi portafolio: Aquí la uso yo" width="50%"></picture></a><a href="https://www.instagram.com/zerofuann.dev"><picture><source media="(prefers-color-scheme: dark)" srcset="img/botones/instagram-dark.svg"><img src="img/botones/instagram-light.svg" alt="Instagram: @zerofuann.dev" width="50%"></picture></a></p>
