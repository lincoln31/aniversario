# Esteban & Conejita · Nuestro Wrapped

Página tipo "Wrapped" con el análisis del chat de WhatsApp.

- `index.html`: la página ya construida (se despliega con GitHub Pages).
- `app/`: código fuente (React + framer-motion + Vite). `cd app && npm i && npx vite build`, luego copiar `app/dist/index.html` a la raíz.
- `src/analyze2.js`: script que analiza el chat (`node src/analyze2.js chat.txt app/src/data.json`). El chat original **no** está en el repositorio.
