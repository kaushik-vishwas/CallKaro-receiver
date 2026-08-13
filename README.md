# Callkaro Receiver App

Expo (React Native) app for **receivers**, mirroring `../caller-app`.

## Run

```bash
cd App/receiver-app
npm install
npm start
```

Backend must be running on `:5000`. Metro proxies `/ck-api` → backend `/api`.

## Auth flow

1. Splash  
2. Select Language  
3. Login (email + temporary password from agent panel)  
4. Update Password (first login)  
5. Account transition → Home placeholder  

## APIs used

- `POST /api/receiver/login`
- `POST /api/receiver/update-password`
- `GET /api/receiver/me`
