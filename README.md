<p align="center">
  <img src="app/icon.svg" alt="Logo de EducaSist" width="86">
</p>

<h1 align="center">EducaSist</h1>

<p align="center">
  Un espacio para convertir cuestionarios en rondas de práctica y seguir tu progreso.
</p>

<p align="center">
  <a href="https://educasist.vercel.app"><strong>Abrir EducaSist</strong></a>
</p>

EducaSist permite importar bancos de preguntas en formato TXT, crear simuladores aleatorios y revisar cada respuesta con su justificación. Las rondas quedan guardadas para retomarlas o consultarlas más adelante.

## Recorrido por la aplicación

### Acceso

La aplicación requiere iniciar sesión antes de acceder a los bancos y al historial.

![Pantalla de acceso a EducaSist en escritorio](docs/capturas/acceso.png)

### Panel de estudio

Desde el panel puedes retomar una ronda pendiente o configurar una nueva: eliges el banco y el número de preguntas. La selección prioriza las preguntas que menos veces han aparecido en tus rondas y elige aleatoriamente entre ellas. No se repiten preguntas dentro de una misma ronda; las incluidas en rondas incompletas también cuentan como vistas.

En las rondas nuevas, las opciones de cada pregunta se mezclan y mantienen su orden al retomar o revisar la ronda. Las rondas anteriores conservan su orden original.

También puedes elegir **Repaso para dominar** para practicar las preguntas que has fallado y aún no has acertado dos veces consecutivas desde el último error. Se priorizan las que no tienen aciertos consecutivos y, después, las que acumulan más fallos; los empates se mezclan. Una pregunta vuelve al repaso si se falla otra vez. Los intentos anteriores a esta función se ordenan aproximadamente por la fecha de inicio de su ronda, porque no se registraba cuándo se respondió cada pregunta.

![Panel de estudio en escritorio](docs/capturas/panel.png)

### Simulador

Al responder, la plataforma indica si acertaste y muestra la justificación disponible. Al terminar, el resumen muestra la cantidad de aciertos y permite revisar las respuestas correctas e incorrectas por separado. Puedes elegir entre dos modos:

- **Manual:** seleccionas la respuesta, la compruebas y avanzas cuando quieras.
- **Rápido:** la respuesta se comprueba al seleccionarla y, tras una cuenta regresiva de tres segundos, continúa la siguiente pregunta. Puedes desactivar este modo y controlar el sonido.

![Ronda de preguntas en escritorio](docs/capturas/simulador.png)

### Resultados de la ronda

Al finalizar, consulta tus aciertos y cambia entre las pestañas **Incorrectas** y **Correctas**. Cada pregunta muestra la respuesta correcta y su justificación; en los errores también aparece la opción que elegiste.

| Respuestas incorrectas | Respuestas correctas |
|:---:|:---:|
| ![Revisión de respuestas incorrectas en escritorio](docs/capturas/resultados-incorrectas.png) | ![Revisión de respuestas correctas en escritorio](docs/capturas/resultados-correctas.png) |

### Avances

El registro muestra aciertos, errores, rondas en curso y completadas. También permite filtrar por banco y revisar los resultados de las últimas rondas.

![Registro de avances en escritorio](docs/capturas/avances.png)

### En el teléfono

La navegación se adapta a pantallas pequeñas para consultar el panel, seguir una ronda y revisar los avances.

| Panel | Simulador | Avances |
|:---:|:---:|:---:|
| ![Panel en móvil](docs/capturas/panel-movil.png) | ![Simulador en móvil](docs/capturas/simulador-movil.png) | ![Avances en móvil](docs/capturas/avances-movil.png) |

<p align="center"><img src="docs/capturas/resultados-movil.png" alt="Revisión de resultados en móvil" width="300"></p>

Las capturas muestran datos de ejemplo de una cuenta real; los resultados pueden cambiar con nuevas prácticas.

## Importar un cuestionario

En **Bancos**, un administrador puede subir un archivo `.txt` de hasta 2 MB. Cada pregunta necesita un enunciado, cuatro opciones en orden y su respuesta:

```text
¿Cuánto es 2 + 2?
A. 2
B. 3
C. 4
D. 5
ANSWER: C
JUSTIFICACIÓN: Dos pares suman cuatro.
```

La justificación es opcional. También se aceptan opciones como `a)` y claves como `ANSWER c)`. Si el TXT no incluye una explicación, el administrador puede añadirla al revisar la respuesta. Un mismo archivo vuelve a estar disponible para futuras rondas una vez importado.

## Perfil

En **Perfil** puedes cambiar tu nombre visible y elegir un avatar. Esto no modifica el nombre de usuario utilizado para iniciar sesión.

## Tecnologías

- **Next.js, React y TypeScript** para la aplicación.
- **PrimeReact y PrimeIcons** para componentes e iconos.
- **Three.js** para la ilustración de la pantalla de acceso.
- **TiDB Cloud** para almacenar usuarios, bancos, preguntas y rondas.
- **Vercel y GitHub Actions** para el despliegue.

## Desarrollo local

Se recomienda **Node.js 22** y una base de datos TiDB compatible con MySQL.

1. Instala las dependencias:

   ```bash
   npm install
   ```

2. Configura un archivo `.env.local` con los datos de conexión. `DB_CA` contiene el certificado CA codificado en Base64:

   ```text
   DB_HOST=
   DB_PORT=4000
   DB_USER=
   DB_PASSWORD=
   DB_NAME=
   DB_CA=
   ```

3. Inicia el servidor:

   ```bash
   npm run dev
   ```

4. Abre [http://localhost:3000](http://localhost:3000).

El comando `npm run setup` aplica los archivos de esquema y crea el administrador inicial si no existe. Para usarlo se requieren credenciales con permisos de administración de la base de datos, además de `ADMIN_USER` y `ADMIN_PASSWORD` en `.env.local`. Las migraciones están en [`scripts/`](scripts/).

Para ejecutar las pruebas del proyecto:

```bash
npm test
```

> No subas archivos `.env`, contraseñas ni certificados privados al repositorio. El banco original y los archivos locales de configuración están excluidos de Git.
