## Etmam task status history feature

This repo now includes a task status history workflow for dashboard tasks, centered on [`todayTasksPage`](/c:/Users/AHR275/programming%20folders/gitHub%20Repository/Etmam/client/src/pages/dashboardPages/todayTasksPage.jsx).

### Backend

- Run the API from [`backend`](/c:/Users/AHR275/programming%20folders/gitHub%20Repository/Etmam/backend).
- On startup, the server bootstraps the `task_status` enum and `task_status_history` table automatically.
- A manual SQL migration is also available at [`20260412_task_status_history.sql`](/c:/Users/AHR275/programming%20folders/gitHub%20Repository/Etmam/backend/server/migrations/20260412_task_status_history.sql).

New task status endpoints:

- `GET /tasks`
- `GET /tasks/:id`
- `POST /tasks/:id/status-history`
- `GET /tasks/:id/status-history`
- `GET /tasks/:id/latest-status`

### Frontend

- The today page now includes:
- status filtering
- local pagination
- task detail panel
- latest status badge
- status history table
- status update form
- delete confirmation modal

### Testing

- Backend task status service tests: `npm run test:task-status` from [`backend`](/c:/Users/AHR275/programming%20folders/gitHub%20Repository/Etmam/backend)
