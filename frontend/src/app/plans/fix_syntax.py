import os

file_path = "d:/Antigravity/Truth/frontend/src/app/plans/page.tsx"
temp_file_path = "d:/Antigravity/Truth/frontend/src/app/plans/temp_plans.txt"

with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

with open(temp_file_path, "r", encoding="utf-8") as f:
    new_grid = f.read()

start_marker = '<div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch">'
end_marker = '{/* Secure Stripe Notice */}'

start_idx = content.find(start_marker)
end_idx = content.find(end_marker)

if start_idx != -1 and end_idx != -1:
    new_content = content[:start_idx] + new_grid + "\n\n          " + content[end_idx:]
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(new_content)
    print("Fixed plans page syntax error")
else:
    print("Markers not found!")
