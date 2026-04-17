#!/bin/bash

# 1. Ejecutar Servidor
cd assetfy-backend/
echo "Iniciando Server.js ..."
node server.js > /dev/null 2>&1 &
SERVER_PID=$!

# 2. Lanzar App
cd ../assetfy-frontend/
echo "Iniciando App de Vite ..."
npm run dev &
VITE_PID=$!

# 3. Iniciar Anvil
#cd ../assetfy-foundry/
#echo "Iniciando Anvil ..."
#anvil --load-state --state state.json > /dev/null 2>&1 &
#ANVIL_PID=$!
sleep 3

# 4. Comprobar assets
#echo "Comprobando proyecto ejemplo:"
#./script/check_assets.sh **stoAddress **tokenAddress

echo "*** Entorno listo ***"

trap "kill $ANVIL_PID $SERVER_PID $VITE_PID; exit" INT
wait