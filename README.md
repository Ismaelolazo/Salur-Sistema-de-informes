# SALUR · Gestión de Servicio Técnico

Prototipo web navegable inspirado en el prototipo Streamlit y en los siete libros Excel de referencia. Es una maqueta de presentación: trabaja con datos ficticios y guarda los cambios solo en el navegador actual.

## Requisitos

- Node.js 22.23.4 o superior compatible con Astro 7.
- npm.

## Probar localmente

```bash
npm install
npm run dev
```

Abre la URL que indique Astro (normalmente `http://localhost:4321`). Para probar desde un celular conectado a la misma red Wi-Fi:

```bash
npm run dev -- --host 0.0.0.0
```

Usa la dirección IP local del computador y el puerto que muestre Astro. El dispositivo debe estar en la misma red.

## Verificaciones

```bash
npm run check
npm run build
npm run preview
```

La compilación de producción queda en `dist/`.

## Flujo de prueba sugerido

1. Abre las ocho secciones desde el menú y revisa que sus tablas, filtros y calendario carguen.
2. En **Equipos**, busca la serie ficticia `DEMO-MN-001` y comprueba su historial de mantenimiento, informe y acta.
3. Crea un mantenimiento de prueba y confirma que aparezca en la semana correspondiente del calendario.
4. Crea un informe con dirección, contacto, tiempo de servicio, conclusiones y observaciones preventivas; guárdalo, ábrelo y usa **Imprimir / Guardar PDF**. Prueba también los estados de entrega y archivo.
5. Abre y prueba los formularios de actas, almacén y cotizaciones; los registros se mantienen solo en este navegador.
6. Revisa el formulario de informe en anchos de 390 px y 320 px. Al terminar, pulsa **Restablecer demo** para borrar las pruebas locales.

## Publicar en Netlify

1. Sube este proyecto a un repositorio Git propio.
2. En Netlify, elige **Add new site → Import an existing project** y conecta ese repositorio.
3. Netlify está configurado mediante `netlify.toml`: comando `npm run build`, directorio publicado `dist/` y Node `22.23.4`.
4. Revisa la URL de preview y comparte solo la versión que quieras presentar.

La maqueta no tiene backend, autenticación, base de datos ni sincronización entre usuarios. Los registros añadidos se guardan en `localStorage`; por tanto, solo existen en ese navegador y pueden borrarse con **Restablecer demo**. No cargar datos reales ni compartir secretos.

## Módulos modelados

- Resumen operativo y notificaciones de ejemplo.
- Equipos e historial por serie.
- Mantenimientos preventivos por fecha/ciudad y correctivos.
- Registro de informes técnicos, estados de entrega y archivo, e impresión/guardar como PDF desde el navegador.
- Actas de entrega y certificados/capacitaciones.
- Revisiones de almacén.
- Solicitudes y estados de cotización.
- Calendario semanal de actividades.

La organización inicial de módulos sigue los temas de `INFORMES TÉCNICOS 2026`, `MANTENIMIENTOS POR MES 2026`, `MANTENIMIENTOS PREVENTIVOS GENERALES`, `PRUEBA ACTA`, `REVISIÓN EN ALMACÉN 2026`, `SOLICITUD DE COTIZACIONES` y `CALENDARIO ACTIVIDADES SEMANAL PDF`. La correspondencia exacta de cada campo con cada hoja debe validarse antes de aprobar el modelo final. No se copiaron filas ni datos personales de esos libros.

## Paso posterior al prototipo

Una vez validados los flujos con la empresa, reemplazar el almacenamiento local por una API y una base de datos, añadir usuarios/permisos y definir la migración de los Excel. La maqueta no debe tratarse como sistema de producción.
