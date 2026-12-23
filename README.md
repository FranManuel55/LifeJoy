# LifeJoy

**Un RPG de la vida real.** LifeJoy convierte tus hábitos en misiones: al cumplirlas ganas experiencia y recuperas vida; si las descuidas, pierdes ambas. El objetivo no es hacer más cosas, sino mantener en equilibrio seis áreas: Educación, Salud, Hogar, Finanzas, Hobbies y Social.

**[Jugar a LifeJoy](https://lifejoy.vercel.app/login)** (entras con tu cuenta de Google)

<p align="center">
  <img src="docs/capturas/introduccion.png" width="19%" alt="Introducción: un corazón rodeado por las seis áreas de vida">
  <img src="docs/capturas/inicio.png" width="19%" alt="Inicio: vida, experiencia y nivel de cada área">
  <img src="docs/capturas/misiones.png" width="19%" alt="Misiones agrupadas en diarias, semanales y mensuales">
  <img src="docs/capturas/historial.png" width="19%" alt="Historial: calendario con los días perfectos y los días con daño">
  <img src="docs/capturas/personaje.png" width="19%" alt="Personaje en 3D y tienda de ropa">
</p>

## Qué puedes hacer

- **Crear misiones** diarias, semanales o mensuales, incluso con objetivos como "ir al gimnasio 3 veces por semana".
- **Subir de nivel** en cada área, del 1 (Novato) al 10 (Deidad).
- **Crear un personaje en 3D:** eliges modelo, piel, cabello y colores, y lo vistes con ropa, accesorios y mascotas.
- **Ganar monedas** con tus misiones para comprar en la tienda, y objetos exclusivos al llegar a los niveles 2, 5 y 10 de cada área.
- **Mantener una racha** de días perfectos para recuperar vida.
- **Revisar tu historial** en un calendario.
- **Personalizar los colores:** seis temas listos, o tu propia combinación de fondo y color principal.
- **Elegir tus áreas:** las que desactivas se ocultan sin perder el progreso.
- **Seguir jugando en otro dispositivo:** la partida se guarda en tu cuenta de Google.

## Cómo se juega

Empiezas con 100 de vida. Si llega a 0, vuelves al nivel 1 en todas las áreas, pero conservas tu personaje, su ropa y tus monedas.

| Misión  | Al cumplirla                 | Al fallarla u olvidarla |
| ------- | ---------------------------- | ----------------------- |
| Diaria  | +10 XP, +1 vida, 5 monedas   | −10 XP, −2 vida         |
| Semanal | +40 XP, +3 vida, 20 monedas  | −40 XP, −8 vida         |
| Mensual | +150 XP, +8 vida, 60 monedas | −150 XP, −25 vida       |

- **El daño de la tabla es el base.** Aumenta hasta un 50 % en áreas de nivel bajo y se reduce hasta un 25 % en las de nivel alto.
- **La Salud sostiene todo.** Hasta el nivel 5, cualquier daño aumenta otro 25 %. Desde el nivel 6, cada misión da 1 de vida extra.
- **Hay un límite:** ningún día quita más de 25 de vida.
- **La constancia cura:** cada 7 días perfectos seguidos recuperas 5 de vida y ganas 50 monedas.
- **Las monedas no se pierden:** fallar no las quita. Cada misión paga una sola vez por período.

La guía completa está dentro de la app, en **Configuración → Cómo se juega**.

## Instalación

Necesitas [Node.js](https://nodejs.org) 22 o posterior.

```bash
git clone https://github.com/FranManuel55/LifeJoy.git
cd LifeJoy/gamificacion-app
npm install
npm run dev
```

Abre la dirección que aparece en la terminal, normalmente <http://localhost:5173>.

> [!WARNING]
> El repositorio apunta al proyecto de Firebase original. Lo que hagas en desarrollo se guarda en una partida real. Para experimentar, usa tu propio proyecto.

### Usar tu propio Firebase

1. Crea un proyecto en la [consola de Firebase](https://console.firebase.google.com) y registra una app web.
2. En **Authentication**, activa el acceso con Google.
3. En **Firestore Database**, crea una base de datos.
4. Reemplaza los valores de [`firebaseConfig.js`](gamificacion-app/src/firebase/firebaseConfig.js) por los de tu app.
5. Desde la raíz del repositorio, publica las reglas de seguridad en tu proyecto:

   ```bash
   npx firebase-tools login
   npx firebase-tools deploy --only firestore:rules --project TU_PROYECTO
   ```

### Comandos

Se ejecutan dentro de `gamificacion-app`.

| Comando           | Qué hace                                  |
| ----------------- | ----------------------------------------- |
| `npm run dev`     | Inicia la app en modo desarrollo          |
| `npm test`        | Prueba las reglas del juego               |
| `npm run build`   | Genera la versión de producción en `dist` |
| `npm run preview` | Sirve esa versión en tu computadora       |

## Cómo está hecho

React 18, Vite, Tailwind CSS y React Router en la interfaz; Three.js para el personaje; Firebase para el inicio de sesión y los datos.

```text
LifeJoy/
├── gamificacion-app/          La aplicación web
│   ├── public/tutorial/       Videos e imágenes de la introducción
│   └── src/
│       ├── avatar/            Catálogo de ropa, modelos 3D y escenario
│       ├── pages/             Una por cada sección de la app
│       ├── components/        Tarjetas, ventanas y pantallas
│       │   ├── avatar/        Visor, armario y tienda
│       │   ├── tutorial/      Introducción y guía del juego
│       │   └── ui/            Piezas reutilizables
│       ├── context/           Sesión y estado de la partida
│       ├── services/          Misiones, monedas, cambio de día y guardado en Firestore
│       └── utils/             Reglas, niveles, fechas y colores
├── functions/                 Cloud Functions (experimental)
└── firestore.rules            Reglas de seguridad de la base de datos
```

Si quieres cambiar algo, estos son buenos puntos de partida:

- **El equilibrio del juego:** [`gameRules.js`](gamificacion-app/src/utils/gameRules.js) reúne XP, vida, monedas, daño, límite diario y racha. El tutorial toma los números de ahí.
- **La ropa y los premios:** [`catalog.js`](gamificacion-app/src/avatar/catalog.js) lista cada objeto con su precio o el nivel que lo desbloquea. Los modelos se construyen por código en [`avatar/models`](gamificacion-app/src/avatar/models); si agregas un objeto sin su modelo, `npm test` avisa.
- **Los colores:** [`appTheme.js`](gamificacion-app/src/utils/appTheme.js) define los temas que se pueden elegir; [`theme.js`](gamificacion-app/src/utils/theme.js), los colores fijos de cada área y de la vida.
- **El paso del tiempo:** [`dailyResetService.js`](gamificacion-app/src/services/dailyResetService.js) cierra los días, semanas y meses. No hay un servidor que lo haga: se calcula al abrir la app.

> [!CAUTION]
> No despliegues la función `scheduledDailyReset` de `functions/`. Usa reglas anteriores y cobraría el daño antes que la app.

## Publicación

El proyecto está preparado para [Vercel](https://vercel.com). Al importar el repositorio, elige `gamificacion-app` como **Root Directory**. Después agrega tu dominio en Firebase, en **Authentication → Settings → Authorized domains**; sin eso, el inicio de sesión con Google no funciona.

## Próximos pasos

- Ventajas en la tienda, como un día libre o una poción de vida.
- Misiones especiales para recuperarse cuando queda poca vida.
- Áreas ocultas que se desbloquean al llegar al nivel 10.

## Más información

- [Guía conceptual](gamificacion-app/Guia.md): las ideas psicológicas detrás del juego.
- [Documento de diseño](gamificacion-app/Project_Context.md): mecánicas y decisiones en detalle.
