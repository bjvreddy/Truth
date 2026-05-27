import os

file_path = "d:/Antigravity/Truth/frontend/src/app/plans/page.tsx"
with open(file_path, "r", encoding="utf-8") as f:
    lines = f.readlines()

for i in range(450, 480):
    if i < len(lines):
        print(f"{i+1}: {lines[i].rstrip()}")
