# Agenda para estéticas: frontend

![Studio Élégance, landing de la agenda](https://raw.githubusercontent.com/ItzelOrtix/Portfolio/main/Estetica.png)

Interfaz web del sistema de citas para estéticas y salones de belleza. Incluye el panel del salón, con la agenda en tiempo real, y la página donde cada clienta agenda su cita.

Backend y API: [EsteticaAgendaBack](https://github.com/ItzelOrtix/EsteticaAgendaBack)

## Qué hace

- **Panel del salón** (`/panel`): agenda del día con tarjetas de cita, cambio de estado, bloqueo de horarios y estadísticas.
- **Notificaciones en vivo:** avisos instantáneos cuando entra una cita nueva o una clienta cancela desde WhatsApp (Socket.IO).
- **Catálogo de servicios** (`/panel/servicios`): alta, edición y baja de servicios.
- **Agendado para la clienta** (`/agenda/[clientId]`): desde el link que le llega por WhatsApp, la clienta elige servicio, día en un calendario y horario disponible.
- Inicio de sesión del panel con JWT.

## Stack

- Next.js (App Router) y React
- Tailwind CSS
- Socket.IO client

## Cómo correrlo

```bash
git clone https://github.com/ItzelOrtix/EsteticaAgendaFront.git
cd EsteticaAgendaFront/frontend
npm install
cp .env.local.example .env.local   # URL del backend
npm run dev
```

## Autora

Itzel Ortiz ([@ItzelOrtix](https://github.com/ItzelOrtix)) · [LinkedIn](https://www.linkedin.com/in/itzel-ortiz-dev)

## Derechos de autor

© 2026 Itzel Ortiz. Todos los derechos reservados. El código está publicado para que puedas revisarlo como parte de mi portafolio. No está permitido copiarlo, redistribuirlo ni usarlo, total o parcialmente, sin mi autorización por escrito.
