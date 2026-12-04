# Orbit Creator Studio

Panel de analítica de campañas de Instagram, TikTok y YouTube. Abre el proyecto con cualquier servidor estático, por ejemplo `python3 -m http.server 8000`, y visita `http://localhost:8000`. También puedes utilizar el servidor Flask original. La aplicación no necesita servicios externos.

## Desarrollo

- [index.html](./index.html): estructura accesible, navegación y regiones del panel.
- [js/analytics.js](./js/analytics.js): catálogo de productos, observaciones diarias, filtros y fórmulas.
- [js/dashboard.js](./js/dashboard.js): coordinación de controles, agrupaciones, navegación y exportación CSV.
- [js/ui.js](./js/ui.js) y [js/reports.js](./js/reports.js): componentes, gráficos, tablas, rankings y alertas.
- [styles/input.css](./styles/input.css): entrada de Tailwind v4, sin reglas personalizadas. La hoja compilada se incluye para poder servir el sitio directamente.

Ejecuta `npm ci` para instalar las herramientas de compilación, `npm run build` para regenerar los estilos, `npm run watch` para recompilarlos mientras editas y `npm test` para verificar los cálculos.

## Cómo interpretar las cifras

Cada observación corresponde a una campaña en un día. Los datos ficticios se generan de forma determinista con respecto a la fecha local actual. Las comparaciones utilizan los días inmediatamente anteriores al intervalo elegido, con igual duración y los mismos filtros. El alcance es acumulado, no una estimación de usuarios únicos entre redes.

Una conversión es un pedido; solo las ventas confirmadas generan comisiones. Cada venta confirmada contiene una unidad. Los precios de A, B y C son 50, 120 y 80 euros: la creadora gana el 15 %, no la facturación bruta. El ROI descuenta los costes de las comisiones. Los porcentajes agregados se calculan sobre sumas, no como medias de porcentajes.

La búsqueda de campañas y los selectores afectan a todo el informe, incluido el CSV. Las tablas se ordenan pulsando sus encabezados. En la evolución temporal, la línea continua se lee sobre el eje izquierdo (euros) y la discontinua sobre el derecho (pedidos); cada punto suma los resultados de su intervalo.
