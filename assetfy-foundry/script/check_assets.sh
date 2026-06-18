#!/bin/bash

########################################
# Script de ayuda en el desarrollo para verificar el estado de un activo en la blockchain
########################################

# Cargar variables de entorno desde .env
if [ -f .env ]; then
    export $(grep -v '^#' .env | xargs)
fi

CONTRACT=$1
TOKEN=$2
RPC=${RPC_URL}

if [ -z "$CONTRACT" ] || [ -z "$TOKEN" ]; then
    echo "Uso: ./script/check_assets.sh <CONTRACT_ADDRESS> <TOKEN_ADDRESS>"
    exit 1
fi

echo "--- Consultando Assets en Sepolia ---"

# Ejecutar cast call para obtener el struct Asset completo
RESULT=$(cast call "$CONTRACT" "assets(address)(uint256,uint256,uint256,uint256,uint8,uint256,uint256,bool)" "$TOKEN" --rpc-url "$RPC")

# Limpiar el resultado: quitar paréntesis, corchetes y separar por comas
CLEAN_RESULT=$(echo "$RESULT" | tr -d '()[]' | tr ',' '\n' | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')

# Leer los valores línea a línea en un array
mapfile -t ATTRS <<< "$CLEAN_RESULT"

format_wei() {
    local val=$1
    if [ -z "$val" ] || [ "$val" == "0" ]; then
        echo "0"
    else
        # Usamos Number() para soportar notación científica (ej: 2.5e21)
        node -e "console.log(Number('$val') / 1e18)"
    fi
}

echo "Price uint256:      ${ATTRS[0]}"
echo "Supply uint256:     ${ATTRS[1]}"
echo "Available uint256:  ${ATTRS[2]}"
echo "Funds uint256:      ${ATTRS[3]}"
echo "Status enum:        ${ATTRS[4]}"
echo "Min Inv uint256:    ${ATTRS[5]}"
echo "Max Inv uint256:    ${ATTRS[6]}"
echo "Rejects bool:       ${ATTRS[7]}"

