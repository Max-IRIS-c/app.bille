# API Documentation

This file documents the backend API. It is split by controllers/services/models to mirror the code structure.

---

## Controllers

### AuthController

| Action | HTTP Method | Endpoint | Parameters | Description | HTTP Status |
| ------ | ----------- | -------- | ---------- | ----------- | ----------- |
| Login | POST | `/auth/login` | Body: `login` (string), `password` (string) | Authenticate a user | 200 OK / 400 Bad Request |
| Confirm first login | POST | `/auth/login-confirm` | Body: `login` (string), `firstPassword` (string), `secondPassword` (string) | Confirm first login and set password | 200 OK / 400 Bad Request |

### UserController

| Action | HTTP Method | Endpoint | Parameters | Description | HTTP Status |
| ------ | ----------- | -------- | ---------- | ----------- | ----------- |
| List users | GET | `/api/users` | Query: `fields` (string, optional: `minimal`) | Get all active users | 200 OK / 500 Server Error |
| Get user | GET | `/api/users/:id` | Path: `id` (int) | Get user by id | 200 OK / 404 Not Found |
| Create user | POST | `/api/users` | Body: `login` (string), `firstname` (string), `adminLevel` (int) | Create a user | 201 Created / 400 Bad Request |
| Update user | PUT | `/api/users/:id` | Path: `id` (int), Body: `login` (string, opt), `firstname` (string, opt), `adminLevel` (int, opt) | Update a user | 200 OK / 404 Not Found |
| Deactivate user | DELETE | `/api/users/:id` | Path: `id` (int) | Soft delete a user | 200 OK / 404 Not Found |
| Reset user | PUT | `/api/users/:id/reset` | Path: `id` (int) | Reset user password (soft reset) | 200 OK / 404 Not Found |
| User upcoming shifts | GET | `/api/users/:id/upcomingShifts` | Path: `id` (int) | Get upcoming shifts for user | 200 OK / 400 Bad Request |

### ShowController

| Action | HTTP Method | Endpoint | Parameters | Description | HTTP Status |
| ------ | ----------- | -------- | ---------- | ----------- | ----------- |
| Create/replace show | POST | `/api/shows` | Body: `date` (YYYY-MM-DD), `status` (string), `notes` (string, opt), `soundEngineer` (int, opt), `showResponsable` (int, opt), `shifts` (array, opt) | Create or replace show by date | 200 OK / 400 Bad Request |
| Update show info | PUT | `/api/shows/:id` | Path: `id` (int), Body: `showResponsable` (int, opt), `status` (string, opt), `notes` (string, opt) | Update show info | 200 OK / 404 Not Found |
| Update show shifts | POST | `/api/shows/:id/updateShifts` | Path: `id` (int), Body: `bar`/`entree`/`parking`/`reunion` arrays | Sync shifts for show | 200 OK / 400 Bad Request |
| Show status | GET | `/api/shows/status` | Query: `startDate` (ISO), `endDate` (ISO) | Get status of shows between dates | 200 OK / 400 Bad Request |

### ShiftController

| Action | HTTP Method | Endpoint | Parameters | Description | HTTP Status |
| ------ | ----------- | -------- | ---------- | ----------- | ----------- |
| List shifts | GET | `/api/shifts` | Query: `fkShow` (int, optional) | Get shifts | 200 OK |
| Get shift | GET | `/api/shifts/:id` | Path: `id` (int) | Get shift by id | 200 OK / 404 Not Found |
| Create shift | POST | `/api/shifts` | Body: `fkShow` (int), `type` (string), `maxUsers` (int), `startTime` (HH:mm), `endTime` (HH:mm), `indexForType` (int) | Create shift | 201 Created / 400 Bad Request |
| Update shift | PUT | `/api/shifts/:id` | Path: `id` (int), Body: `type` (string, opt), `maxUsers` (int, opt), `startTime` (HH:mm, opt), `endTime` (HH:mm, opt), `indexForType` (int, opt) | Update shift | 200 OK / 404 Not Found |
| Delete shift | DELETE | `/api/shifts/:id` | Path: `id` (int) | Delete shift | 200 OK |
| Assign user to shift | POST | `/api/shifts/:id/assign` | Path: `id` (int), Body: `idUser` (int), `type` (string, opt) | Assign user to shift | 201 Created / 400/404 |
| Remove user from shift | DELETE | `/api/shifts/:id/remove/:userId` | Path: `id` (int), `userId` (int) | Remove user from shift | 200 OK / 404 Not Found |

### ExtraTimeController

| Action | HTTP Method | Endpoint | Parameters | Description | HTTP Status |
| ------ | ----------- | -------- | ---------- | ----------- | ----------- |
| Subscribe extra time | POST | `/api/subscribeUserToExtraTime` | Body: `idUser` (int), `type` (string), `fkShow` (int) | Subscribe user to extra time | 201 Created / 400 Bad Request |
| Unsubscribe extra time | DELETE | `/api/deleteUserToExtraTime/:id` | Path: `id` (int) | Unsubscribe user from extra time | 200 OK / 404 Not Found |

### RecapController

No implemented endpoints.

---

## Services

### AuthService

- `login({ login, password })`: validates credentials and returns auth payload or first login status.
- `confirmFirstLogin({ login, firstPassword, secondPassword })`: sets real password and returns auth payload.

### UserService

- `createUser(data)`: validates data, creates user, generates temporary password.
- `getAllUsers(fields)`: returns user list (minimal or full).
- `getUserById(id)`: returns one user or throws not found.
- `updateUser(id, data)`: updates user fields.
- `deleteUser(id)`: soft-deletes a user.
- `resetUser(id)`: resets login state and password.
- `getUpcomingShifts(idUser)`: returns upcoming shows with shifts for a user.

### ShowService

- `createOrReplaceShowByDate(payload)`: deletes existing show by date and recreates it with shifts.
- `updateShowInformations(showId, data)`: updates responsable/status/notes.
- `syncShifts(showId, receivedShifts)`: delegates to `ShiftService.syncShifts`.
- `getShowStatusBetweenDates(startDate, endDate)`: returns status list between dates.

### ShiftService

- `createShift(payload)`: creates a shift.
- `getAllShifts(fkShow?)`: lists shifts (optional show filter).
- `getShiftById(idShift)`: returns one shift or throws.
- `updateShift(idShift, data)`: updates shift fields.
- `deleteShift(idShift)`: deletes shift.
- `assignUserToShift(idShift, idUser, type?)`: assigns user to shift.
- `removeUserFromShift(idShift, idUser)`: removes assignment.
- `syncShifts(showId, receivedShifts)`: deletes/updates/creates shifts based on payload.

### ExtraTimeService

- `subscribeUser({ idUser, type, fkShow })`: subscribes user to extra time.
- `unsubscribeUser(extraTimeId)`: deletes subscription by id.

### RecapService

No implemented methods.

---

## Models

### User

Fields: `idUser`, `firstname`, `login`, `password`, `status`, `adminLevel`, `passwordConnexion`, `isAlreadyConnected`.

### LaBilleShow

Fields: `laBilleShowId`, `soundEngineer`, `showResponsable`, `notes`, `status`, `date`.

### Shift

Fields: `idShift`, `fkLaBilleShow`, `type`, `maxUsers`, `startTime`, `endTime`, `indexForType`.

### ShiftAsUser

Fields: `idShiftAsUser`, `idUser`, `idShift`, `type`.

### ExtraTime

Fields: `idExtraTime`, `fkUser`, `fkLaBilleShow`, `type`.

---

## How to use them ?

All `/api/*` routes require:

```
Authorization: Bearer <token>
```

### cURL Examples

| Action | cURL Example |
| ------ | ------------ |
| Login | `curl -X POST "http://localhost:3000/auth/login" -H "Content-Type: application/json" -d '{"login":"jdoe","password":"secret"}'` |
| Confirm first login | `curl -X POST "http://localhost:3000/auth/login-confirm" -H "Content-Type: application/json" -d '{"login":"jdoe","firstPassword":"secret","secondPassword":"secret"}'` |
| List users | `curl -X GET "http://localhost:3000/api/users" -H "Authorization: Bearer <token>"` |
| Get user | `curl -X GET "http://localhost:3000/api/users/1" -H "Authorization: Bearer <token>"` |
| Create user | `curl -X POST "http://localhost:3000/api/users" -H "Authorization: Bearer <token>" -H "Content-Type: application/json" -d '{"login":"jdoe","firstname":"Jane","adminLevel":1}'` |
| Create show | `curl -X POST "http://localhost:3000/api/shows" -H "Authorization: Bearer <token>" -H "Content-Type: application/json" -d '{"date":"2024-10-31","status":"soirée"}'` |
| Create shift | `curl -X POST "http://localhost:3000/api/shifts" -H "Authorization: Bearer <token>" -H "Content-Type: application/json" -d '{"fkShow":10,"type":"bar","maxUsers":2,"startTime":"20:00","endTime":"22:00","indexForType":0}'` |
| Subscribe extra time | `curl -X POST "http://localhost:3000/api/subscribeUserToExtraTime" -H "Authorization: Bearer <token>" -H "Content-Type: application/json" -d '{"idUser":1,"type":"opening","fkShow":10}'` |

---

## Tips

> You can add `-v` (verbose) to curl commands to see request/response details.

> You can add `| jq` to format JSON output.

Example with `| jq`:

```bash
curl -X GET "http://localhost:3000/api/users" -H "Authorization: Bearer <token>" | jq
```

Example without `| jq`:

```bash
curl -X GET "http://localhost:3000/api/users" -H "Authorization: Bearer <token>"
```
