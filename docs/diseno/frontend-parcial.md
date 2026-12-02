# Documentación del Frontend — AgroValle Connect

**Fecha:** 2 de diciembre de 2026
**Equipo:** Julian Mina (Scrum Master), Josué Mindineros (Backend/DevOps), Lesly Quintero (Product Owner), Yenni Obando (QA/Documentador)
**Ubicación:** `docs/diseno/frontend-parcial.md`


## 1. Propósito y alcance

El frontend es la interfaz web con la que los tres roles de la plataforma (comprador, agricultor y transportista) usan la API REST ya construida en los Sprints 1 a 4: catálogo, contacto, pedidos, pagos, despacho, seguimiento, recepción e inconformidades. Permite hacer la demostración end-to-end de la sustentación desde el navegador, sin depender de Postman.


## 2. Arquitectura del código (`js/app.js`)

El archivo se organiza por secciones, sin dependencias externas:

| Sección | Responsabilidad | Funciones principales |
|---|---|---|
| Utilidades | Llamadas a la API, formato de moneda, escape de HTML, almacenamiento local | `api()`, `esc()`, `cop()`, `store`, `aviso()`, `ok()` |
| Sesión y navegación | Barra superior, cambio entre inicio y panel, decodificación de roles | `pintarSesion()`, `mostrar()`, `ir()`, `roles()`, `tiene()` |
| Modales | Inicio de sesión y registro por rol | `modalAuth()`, `entrar()`, `registrar()`, `registrarComo()` |
| Catálogo | Filtro, tarjetas de producto, consulta al agricultor, precio promedio | `cargarCatalogo()`, `pintarCatalogo()`, `consultar()`, `enviarConsulta()`, `calcularPromedio()` |
| Panel comprador | Pedido en curso, pago, seguimiento, cancelación, recepción, inconformidad | `panelComprador()`, `crearPedido()`, `cargarPedido()`, `pagar()`, `cancelar()`, `recibir()`, `inconformidad()` |
| Panel agricultor | Publicar productos, responder mensajes, asignar vehículos | `panelAgricultor()`, `publicar()`, `responder()`, `asignar()` |
| Panel transportista | Registrar vehículos y ver la ruta del día | `panelTransportista()`, `nuevoVehiculo()` |

### Flujo general

```mermaid
flowchart LR
    U["Usuario (navegador)"] -->|"HTML, CSS, JS"| S["Spring Boot (static/)"]
    U -->|"fetch /api/v1/... + Bearer JWT"| A["Controladores REST"]
    A --> SV["Servicios (reglas de negocio y permisos)"]
    SV --> DB[("PostgreSQL")]
    A -->|"JSON o error 4xx"| U
```

## 3. Endpoints que consume el frontend

| Acción en la interfaz | Método y ruta | Rol |
|---|---|---|
| Registrarse | `POST /api/v1/auth/register` (agricultor), `/register/comprador`, `/register/transportista` | Público |
| Iniciar sesión | `POST /api/v1/auth/login` | Público |
| Ver y filtrar el catálogo | `GET /api/v1/productos?categoria=&municipio=` | Público |
| Publicar producto | `POST /api/v1/productos` | Agricultor |
| Consultar al agricultor | `POST /api/v1/productos/{id}/contacto` | Comprador |
| Ver y responder mensajes | `GET /api/v1/contactos`, `POST /api/v1/contactos/{id}/respuesta` | Agricultor |
| Crear pedido | `POST /api/v1/pedidos` | Comprador |
| Ver seguimiento del pedido | `GET /api/v1/pedidos/{id}/seguimiento` | Comprador |
| Pagar | `POST /api/v1/pedidos/{id}/pago` (PSE, tarjeta o contraentrega) | Comprador |
| Cancelar pedido | `POST /api/v1/pedidos/{id}/cancelacion` | Comprador |
| Ver transporte asignado | `GET /api/v1/pedidos/{id}/transporte` | Comprador |
| Confirmar recepción | `POST /api/v1/pedidos/{id}/recepcion` | Comprador |
| Reportar un problema | `POST /api/v1/pedidos/{id}/inconformidad` | Comprador |
| Ver pedidos recibidos | `GET /api/v1/pedidos` | Agricultor |
| Buscar y asignar vehículo | `GET /api/v1/vehiculos?tipoTransporte=`, `POST /api/v1/pedidos/{id}/asignacion` | Agricultor |
| Registrar vehículo | `POST /api/v1/vehiculos` | Transportista |
| Ver la ruta del día | `GET /api/v1/rutas` | Transportista |

## 4. Interfaz por rol

La opción de la barra superior y el encabezado del panel cambian según el rol:

| Rol | Botón de la barra | Título del panel | Contenido |
|---|---|---|---|
| Comprador | Mi compra | Mi compra directa del campo | Pedido en curso, mis pedidos y sus acciones según el estado |
| Agricultor | Mi finca | Mi finca en Agrovalle | Publicar producto, mensajes de compradores y pedidos recibidos |
| Transportista | Mi ruta | Mi ruta de entregas | Registrar vehículo y ruta del día |

**Acciones del comprador según el estado del pedido**

| Estado | Acciones disponibles |
|---|---|
| Pendiente de pago | Pagar, Cancelar |
| Confirmado | Ver transporte, Cancelar |
| En camino | Ver transporte, Confirmar recepción |
| Entregado | Reportar un problema |
| Cancelado | Ninguna |

## 5. Diseño visual

El diseño se tomó del mockup de la portada el cual incluye una tarjeta blanca redondeada sobre fondo morado, banner de productos, filtro, catálogo en dos columnas, secciones de ayuda y de compra protegida.

**Cambios respecto al mockup, por no estar implementado en el backend**

| En el mockup | En la interfaz | Motivo |
|---|---|---|
| Pago retenido hasta confirmar la recepción | Pago seguro (PSE, tarjeta o contraentrega) | HU-11 está en el Backlog |
| Reseñas de compradores | Reporte de problemas | HU-14 está en el Backlog |
| Pago con billetera digital | Contraentrega | Es el medio de pago que existe |
| Foto de verduras en el banner | Tira con fotos de tomate, aguacate, papa y banano | Se usaron las imágenes disponibles del proyecto |

## 6. Trazabilidad con las historias de usuario

| Historia | Dónde se ve en la interfaz |
|---|---|
| HU-01 Registro de agricultores (y registro de comprador y transportista) | Modal "Registrarse" con selector de rol |
| HU-02 Publicación de productos | Panel del agricultor, tarjeta "Publicar producto" |
| HU-04 Filtro de categorías | Filtro de la portada (categoría y municipio) |
| HU-05 Contacto directo | Sección "Consulta al agricultor" y mensajes del agricultor |
| HU-10 Pagos en línea | Botón "Pagar" del pedido |
| HU-13 Cancelación del pedido | Botón "Cancelar" del pedido |
| HU-06 Asignación de vehículo | Botón "Asignar vehículo" del agricultor y "Ver transporte" del comprador |
| HU-07 Programación de rutas | "Ruta del día" del transportista |
| HU-08 Seguimiento del envío | Estado, mensaje y fecha estimada en "Mis pedidos" |
| HU-09 Confirmación de recepción | Botón "Confirmar recepción" |
| HU-15 Reporte de inconformidad | Botón "Reportar un problema" |

(faltan historias HU-03, HU-11, HU-12 y HU-14, que están en el Backlog, por lo que este front es parcial y no completo)
