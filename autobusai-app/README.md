# Autobusai · LT — Vairuotojų grafikų ir užsakymų valdymo sistema

Pilnas full-stack aplikacijos šaltinio kodas.

## Stack
- **Backend:** FastAPI + Motor (async MongoDB driver) + JWT auth + bcrypt + openpyxl (Excel importas)
- **Frontend:** React 19 + React Router + Tailwind CSS + Phosphor Icons + Axios
- **DB:** MongoDB
- **PWA:** įdiegiama telefone (Android/iOS) ir kompiuteryje per naršyklę

## Funkcionalumas
- 3 vartotojų vaidmenys: Administratorius, Dispečeris, Vairuotojas
- Autobusų valdymas (bus/minibus/lengvasis automobilis)
- Maršrutų planavimas su stotelėmis
- Pamainų grafikai
- Užsakymų modulis su rekvizitais ir kaina (matoma tik admin)
- Atskiras oro uostų pervežimų puslapis
- Dienos žurnalas (Excel-style rodinys)
- Excel importas (.xlsx → užsakymai, automatinis antraščių atpažinimas)
- Realaus laiko atnaujinimai (polling kas 5s)

---

## Lokalus paleidimas savo kompiuteryje

### Reikalavimai
- Python 3.11+
- Node.js 18+ ir Yarn
- MongoDB (lokaliai arba MongoDB Atlas)

### 1. Backend
```bash
cd backend
python3 -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Sukurkite .env failą:
cat > .env <<EOF
MONGO_URL=mongodb://localhost:27017
DB_NAME=autobusai
JWT_SECRET=$(python -c "import secrets;print(secrets.token_hex(32))")
ADMIN_EMAIL=admin@autobusai.lt
ADMIN_PASSWORD=admin123
CORS_ORIGINS=*
EOF

uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

### 2. Frontend
```bash
cd frontend
yarn install

# Sukurkite .env failą:
echo "REACT_APP_BACKEND_URL=http://localhost:8001" > .env

yarn start
```

Atidarykite http://localhost:3000

### Numatyti vartotojai (sukuriami automatiškai)
- Admin: `admin@autobusai.lt` / `admin123`
- Dispečeris: `dispeceris@autobusai.lt` / `dispatch123`
- Vairuotojas: `vairuotojas@autobusai.lt` / `driver123`

---

## PWA įdiegimas (telefonas / kompiuteris)

### Android (Chrome)
1. Atidarykite programos URL telefone
2. Spauskite ⋮ menu → **„Add to Home screen"** / **„Pridėti į pradžios ekraną"**
3. Programa atsiras kaip įprasta aplikacija

### iOS (Safari)
1. Atidarykite programos URL Safari naršyklėje
2. Spauskite Share (□↑) → **„Add to Home Screen"** / **„Pridėti į pagrindinį ekraną"**
3. Programa veiks kaip nativi aplikacija

### Windows / Mac (Chrome / Edge)
1. Atidarykite programos URL
2. Adreso juostoje matysite ⊕ įdiegimo ikonėlę → spauskite **„Install"**
3. Programa atsiras kaip atskira aplikacija ant darbastalio

---

## Diegimas į produkciją (cloud)

Šis kodas paruoštas diegti į:
- **Emergent platformą** — spauskite Deploy mygtuką
- **Vercel / Netlify** (frontend) + **Railway / Render** (backend) + **MongoDB Atlas** (DB)
- **Bet kokį Docker / Kubernetes klasterį**

---

## Struktūra
```
autobusai-app/
├── backend/
│   ├── server.py              # FastAPI app su visais endpoint'ais
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── public/
│   │   ├── index.html
│   │   ├── manifest.json      # PWA manifest
│   │   └── service-worker.js  # PWA offline caching
│   ├── src/
│   │   ├── App.js
│   │   ├── pages/             # Login, Admin, Dispatcher, Driver, Orders, etc.
│   │   ├── components/
│   │   ├── context/
│   │   └── lib/
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

---

© 2026 Autobusai LT
