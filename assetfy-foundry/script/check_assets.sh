#!/bin/bash
CONTRACT=$1
TOKEN=$2
SLOT_BASE=$(cast index address $TOKEN 6)

echo "--- Evolución del Mapping Assets ---"
echo "Price:      $(cast --to-dec $(cast storage $CONTRACT $SLOT_BASE))"
echo "Supply:     $(cast --to-dec $(cast storage $CONTRACT $(cast --to-hex $(($(cast --to-dec $SLOT_BASE) + 1)))))"
echo "Available:  $(cast --to-dec $(cast storage $CONTRACT $(cast --to-hex $(($(cast --to-dec $SLOT_BASE) + 2)))))"
echo "Funds:      $(cast --to-dec $(cast storage $CONTRACT $(cast --to-hex $(($(cast --to-dec $SLOT_BASE) + 3)))))"
echo "Status:     $(cast --to-dec $(cast storage $CONTRACT $(cast --to-hex $(($(cast --to-dec $SLOT_BASE) + 4)))))"
echo "Min Inv:    $(cast --to-dec $(cast storage $CONTRACT $(cast --to-hex $(($(cast --to-dec $SLOT_BASE) + 5)))))"
echo "Max Inv:    $(cast --to-dec $(cast storage $CONTRACT $(cast --to-hex $(($(cast --to-dec $SLOT_BASE) + 6)))))"
echo "Rejects:    $(cast --to-dec $(cast storage $CONTRACT $(cast --to-hex $(($(cast --to-dec $SLOT_BASE) + 7)))))"