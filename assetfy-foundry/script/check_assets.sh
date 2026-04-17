#!/bin/bash
CONTRACT=$1
TOKEN=$2
SLOT_BASE=$(cast index address $TOKEN 6)

get_val() {
    local offset=$1
    local format_wei=$2
    local slot=$(node -e "console.log('0x' + (BigInt('$SLOT_BASE') + ${offset}n).toString(16))")
    local val=$(cast storage "$CONTRACT" "$slot")
    if [ "$val" == "0x" ] || [ -z "$val" ]; then
        echo "0"
    else
        local dec=$(cast --to-dec "$val")
        if [ "$format_wei" == "true" ]; then
            node -e "console.log(Number(BigInt('$dec')) / 1e18)"
        else
            echo "$dec"
        fi
    fi
}

echo "--- Evolución del Mapping Assets ---"
echo "Price uint256:      $(get_val 0 true)"
echo "Supply uint256:     $(get_val 1 true)"
echo "Available uint256:  $(get_val 2 true)"
echo "Funds uint256:      $(get_val 3 true)"
echo "Status enum:        $(get_val 4)"
echo "Min Inv uint256:    $(get_val 5 true)"
echo "Max Inv uint256:    $(get_val 6 true)"
echo "Rejects bool:       $(get_val 7)"