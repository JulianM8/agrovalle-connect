# Reporte de Métricas Ágiles de Flujo — Tercer Corte

**Proyecto:** AgroValle Connect — Plataforma Agrícola del Valle del Cauca
**Equipo:** Grupo 6 (Julian Mina, Josué Mindineros, Lesly Quintero, Yenni Obando)
**Asignatura:** Ingeniería de Software II — IUAJC, período 2-2026
**Fuente de datos:** tablero de GitHub Projects del equipo, `docs/sprints/` y `docs/requirements/product-backlog-bdd.md`
**Fecha de corte:** 1 de diciembre de 2026 (cierre del Sprint 5; el CFD llega hasta el 30/11)

---

## 1. Resumen ejecutivo

| Indicador | Resultado |
|---|---|
| Sprints cerrados con todo el compromiso en DoD 100 % | 4 (Sprint 1 al Sprint 4); el Sprint 5 cerró con 0 SP completados |
| Velocidad promedio | **11,25 SP** en los Sprints 1–4 (rango 10–13 SP); **9,0 SP** si se incluye el Sprint 5 |
| Cumplimiento del compromiso | 100 % en los Sprints 1–4; 0 % en el Sprint 5; acumulado de 45 de 58 SP comprometidos (77,6 %) |
| Avance del Product Backlog | **45 de 58 SP completados (77,6 %)** |
| Trabajo restante | 13 SP (HU-03, HU-11, HU-12 y HU-14), comprometidos en el Sprint 5 y pendientes al cierre |
| Elementos en el tablero (CFD al 30/11) | ≈ 121 en total, ≈ 98 en *Done* (≈ 81 %) |

---

## 2. Velocidad del equipo (Velocity)

Se compara lo comprometido en el Sprint Planning con lo realmente entregado con el *Definition of Done* (`docs/dod.md`) cumplido al 100 %.

![Velocity Chart por sprint](./img/velocity-chart.png)

| Sprint | Cierre | SP comprometidos | SP completados (DoD 100 %) | Cumplimiento | Observaciones técnicas |
|---|---|---|---|---|---|
| Sprint 1 | 30/09/2026 | 13 | 13 | 100,0 % | HU-01, HU-02 y HU-04. Se comprometieron 13 SP con Planning Poker por la dependencia entre las tres historias. Tiempo perdido en el entorno (variable `DB_PASSWORD`, PostgreSQL) y en JaCoCo por pruebas escritas al final. |
| Sprint 2 | 04/11/2026 | 11 | 11 | 100,0 % | HU-10 (con patrón Strategy en medios de pago), HU-13 y HU-05, más el registro de comprador y los roles. Se corrigió un hueco de seguridad del registro del Sprint 1. |
| Sprint 3 | 19/11/2026 | 10 | 10 | 100,0 % | HU-06 y HU-07 (Strategy para el orden de entregas y Observer para la notificación). Incluyó además 5 tareas técnicas de CD a Staging (T03.1–T03.5) que no suman SP. |
| Sprint 4 | 25/11/2026 | 11 | 11 | 100,0 % | HU-08, HU-09 y HU-15. Se corrigió una dependencia entre pruebas que compartían la misma base H2 (PR #218) y se validó por primera vez contra PostgreSQL real (Neon). |
| **Promedio (Sprints 1–4)** | | **11,25** | **11,25** | **100,0 %** | Desviación estándar ≈ 1,1 SP (≈ 10 % de la media): ritmo estable. |
| Sprint 5 | 01/12/2026 | 13 | 0 | 0,0 % | HU-03 (3 SP), HU-11 (5 SP), HU-12 (2 SP) y HU-14 (3 SP) quedaron pendientes: ninguna cumplió el DoD al cierre. |
| **Promedio (Sprints 1–5)** | | **11,6** | **9,0** | **77,6 %** (45 de 58 SP) | Incluye el Sprint 5. |

**Análisis**

- En los Sprints 1 a 4 el equipo mantuvo una velocidad estable entre 10 y 13 SP. La media de 11,25 SP es la referencia de planificación.
- El Sprint 3 entregó más de lo que muestra su velocidad: las 5 tareas de CD (perfil de Staging, secretos, pipeline, ADR y verificación) no tienen puntos.
- El Sprint 5 comprometió 13 SP, el máximo de todos los sprints y un 15,6 % por encima de la media, y cerró con 0 SP completados. Era exactamente lo que quedaba del backlog, por lo que no había margen para mover alcance. Con el Sprint 5 incluido, la velocidad media baja a 9,0 SP y el cumplimiento acumulado a 77,6 %.
- La velocidad cuenta solo historias que cumplen el DoD completo, sin crédito parcial. Un valor de 0 SP no implica que no se haya trabajado, sino que ninguna de las cuatro historias llegó a *Done* (el CFD de la misma fecha muestra trabajo en *In progress* y *Testing*).
- Las retrospectivas indican que las pérdidas de tiempo no vinieron de la complejidad de las historias sino del flujo de trabajo (entorno, cobertura tardía, convenciones de Git, orden de las pruebas).

---

## 3. Gráfico de trabajo pendiente (Burndown Chart)

**Sprint analizado:** Sprint 5 (13 SP), del 26/11/2026 al 01/12/2026. La gráfica registra los datos reales hasta el 30/11; el valor del 01/12 corresponde al cierre del sprint.

**Trabajo ideal:** `Ideal(d) = SP_totales × (1 − (d − 1) / N)`, con `N = 5` intervalos. La línea ideal baja 2,6 SP por día.

![Burndown Chart del Sprint 5](./img/burndown-chart.png)

| Día del sprint | Fecha | Trabajo ideal pendiente (SP) | Trabajo real pendiente (SP) | Estado y bloqueos identificados |
|---|---|---|---|---|
| Día 1 | 26/11 | 13,0 | 13 | Sprint Planning con 13 SP comprometidos (HU-03, HU-11, HU-12 y HU-14). |
| Día 2 | 27/11 | 10,4 | 13 | Sin historias cerradas con DoD 100 %. |
| Día 3 | 28/11 | 7,8 | 13 | Sin historias cerradas con DoD 100 %. |
| Día 4 | 29/11 | 5,2 | 13 | Sin historias cerradas con DoD 100 %. |
| Día 5 | 30/11 | 2,6 | 13 | Sin historias cerradas con DoD 100 %. |
| Día 6 | 01/12 | 0,0 | 13 | Cierre del sprint: HU-03, HU-11, HU-12 y HU-14 pendientes; ninguna cumplió el DoD. |

**Análisis**

- La línea real permaneció en 13 SP durante todo el sprint, sin descontar ningún punto. Al 30/11 la brecha frente al ideal era de 10,4 SP y al cierre fue de 13 SP.
- Según la metodología de este reporte (sección 7), un SP solo se descuenta cuando la historia completa cumple el DoD. Por eso la línea es plana aunque hubiera tareas avanzadas: en el CFD del 30/11 había ≈ 3 elementos en *In progress* y ≈ 5 en *Testing*, es decir, trabajo en marcha que no alcanzó a llegar a *Done*.
- Las cuatro historias pendientes (13 SP) son el trabajo que resta del producto (22,4 % de los 58 SP del backlog). Las causas deben documentarse en la retrospectiva del Sprint 5 (`docs/sprints/sprint-5/retrospective.md`).

---

## 4. Diagrama de Flujo Acumulado (CFD)

![Diagrama de Flujo Acumulado — AgroValle Connect](./img/cfd-agrovalle-connect.png)

El tablero tiene seis estados: *Product Backlog*, *Backlog*, *To Do*, *In progress*, *Testing* y *Done*. Los valores siguientes son aproximados, leídos del gráfico.

**Lectura general**

- **Alcance:** el total de elementos pasó de ≈ 29 (finales de septiembre) a ≈ 121 (30/11). Crece por escalones (≈ 31/10, ≈ 15/11 y ≈ 22/11), cuando las historias se descomponen en tareas al planificar cada sprint.
- **Throughput:** la banda *Done* crece de forma sostenida, de ≈ 3 elementos a ≈ 98, es decir, ≈ 1,5 elementos por día en promedio.
- **WIP:** *In progress* se mantiene entre ≈ 1 y ≈ 6 elementos. *Testing* se mueve entre ≈ 2 y ≈ 8.
- **Cola de *To Do* entre el 13/10 y el 27/10:** la banda verde se ensancha a ≈ 8 elementos durante cerca de dos semanas. Hubo trabajo listo que no se inició, lo que indica una pausa o falta de capacidad en ese periodo.
- **Picos de Backlog/To Do (≈ 31/10, ≈ 15/11, ≈ 22/11):** coinciden con los cierres de los Sprints 2, 3 y 4. El trabajo se carga al tablero y se vacía en pocos días, lo que sugiere que el tablero se actualiza por lotes cerca del cierre y no de forma continua.

**Límites de trabajo en progreso (WIP)**

| Columna | Límite configurado | Valor observado en el CFD (aprox.) | Evaluación |
|---|---|---|---|
| In progress | 3 | ≈ 1–6 | Se superó en momentos puntuales (pico de ≈ 6 hacia el 12/11); la mayor parte del tiempo estuvo dentro del límite. |
| Testing / Review | 2 | ≈ 2–8 | Se superó durante buena parte del periodo. La revisión es el cuello de botella del flujo. |


**Diagnóstico**

El flujo es productivo y predecible en *Done*. El límite de *In progress* se respeta en general, pero el de *Testing* (2) se excede de forma sostenida: el trabajo se acumula esperando revisión, lo que alarga el tiempo de entrega. Hay además dos oportunidades: (1) la cola en *To Do* de mediados de octubre y (2) la actualización del tablero por lotes al cierre de cada sprint, que dificulta ver el WIP real durante el sprint.

---

## 5. Tiempos de entrega (Lead Time y Cycle Time)

**Definiciones**

- **Lead Time:** desde la creación del issue hasta su cierre. Incluye la espera en el backlog antes de que el trabajo empiece.
- **Cycle Time:** desde que se inicia el trabajo (*In progress*) hasta que cumple el DoD.

**Datos y método:** exportados con GitHub CLI
| Métrica | Promedio | Mediana | Percentil 85 | Muestra |
|---|---|---|---|---|
| Lead Time (creación del issue → cierre) | 6,7 días | 3,0 días | 9,5 días | 117 issues |
| Tiempo de integración del PR (apertura → fusión) | 18 minutos | 2,8 minutos | 16,5 minutos | 104 PR |

**Análisis del Lead Time**

- La mediana (3,0 días) es mucho menor que el promedio (6,7 días) porque unos pocos issues muy antiguos inflan la media: los 25 issues creados el 24/09 tardaron en promedio 20,6 días en cerrarse y el máximo fue de 61,1 días. Eran trabajo creado por adelantado que esperó su turno en el backlog.
- Los issues creados al planificar cada sprint se cierran rápido: los 20 creados el 15/11 tardaron 1,3 días en promedio y los 17 creados el 22/11, 1,5 días.
- El 85 % de los issues se cierra en 9,5 días o menos.
- Crear los issues justo antes del sprint reduce el Lead Time, pero también explica los saltos del CFD (sección 4).

**Cycle Time (primer commit → fusión del PR)**

El tiempo entre la apertura y la fusión del PR (mediana de 2,8 minutos) no es el Cycle Time del trabajo: los PR se abren cuando el desarrollo ya terminó, así que solo mide la latencia de integración.

| Métrica | Promedio | Mediana | Percentil 85 | Máximo | Muestra |
|---|---|---|---|---|---|
| Cycle Time (primer commit → fusión del PR) | 0,47 días (≈ 11,3 h) | 12 minutos | 83 minutos (≈ 1,4 h) | 25,9 días | 104 PR |

**Análisis del Cycle Time**

- El 95 % de los PR (99 de 104) se fusiona dentro de las 24 horas siguientes a su primer commit, y 71 de 104 en menos de 30 minutos.
- El promedio (11,3 h) está inflado por unos pocos PR atípicos: #155 (25,9 días), #63 (8,2 días) y #229 (6,9 días). Sin esos tres, el promedio baja a ≈ 1,9 h.
- Los valores tan bajos sugieren que los commits de cada tarea se hacen en ráfagas cortas, justo antes de abrir el PR, y no a lo largo de los días de trabajo. Por eso esta medida describe el tiempo visible en Git y subestima el tiempo real que cada tarjeta pasa en *In progress* y *Testing* en el tablero.

---
## 6. Metodología

- **Velocity:** SP de las historias que cumplen el DoD completo; no se cuentan las tareas técnicas sin puntos ni las historias parcialmente terminadas.
- **CFD:** exportado del tablero de GitHub Projects; el eje vertical es la cantidad de elementos (historias y tareas) por estado.
- **Estimación:** escala de Fibonacci con Planning Poker (`docs/requirements/product-backlog-bdd.md`).
