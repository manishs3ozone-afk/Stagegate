#!/usr/bin/env bash
# Rebuild the QC inspection workbooks (qc/xlsx) and the layouts the app turns into Excel downloads (qc/*.json).
set -euo pipefail
cd "$(dirname "$0")/.."
python3 tools/make_qc_workbooks.py
declare -A MAP=(
 [tech]="01 Technical spec sheet" [design]="02 Design review" [bop]="03 BOP tools and imports" [mat]="04 Material issue PPC"
 [laser]="05 Laser cutting QC-1" [bend]="06 Bending QC-2" [fab]="07 Fabrication QC-3" [lock]="08 Locking mechanism QC-4"
 [grind]="09 Grinding buffing QC-5" [fixture]="10 Fixture for infill QC-6" [infill]="11 Infill QC-7" [cure]="12 Curing QC-8"
 [rebuff]="13 Buffing door fitting QC-9" [paint]="14A Powder coating QC-10 (standard)" [paint-fire]="14B Fire-rated paint QC-10 (fire)"
 [pcure]="15 Paint curing (fire)" [assy]="16 Final assembly PDI QC-11" [pack]="17 Initial packing QC-12" [wood]="18 Wooden packing dispatch QC-13"
 [launch]="19 Market pre-launch" [close]="20 Design release closure" [cert]="21 Regulatory certification")
for k in "${!MAP[@]}"; do python3 tools/qc_to_json.py "qc/xlsx/${MAP[$k]}.xlsx" "qc/$k.json"; done
echo "Rebuilt ${#MAP[@]} QC sheets."
