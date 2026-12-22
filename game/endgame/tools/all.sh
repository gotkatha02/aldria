#!/bin/sh
# สร้างตัวเลขและรายงานทั้งหมดใหม่ตามลำดับ ราว 20 นาทีบน 2 คอร์   ใช้เมื่อแก้ src/data.js หรือกติกาการสู้   ไม่แตะค่าปรับใน design/ เดิม
set -e; cd "$(dirname "$0")"
node sim_power.js --write; node sim_farm.js --fit; node sim_farm.js --write; node sim_mods.js --write; node sim_guard.js --fit --write; node export.js
