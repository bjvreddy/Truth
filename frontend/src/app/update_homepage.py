import os

file_path = "d:/Antigravity/Truth/frontend/src/app/page.tsx"
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# Let's import the component at the top
import_statement = "import HomepagePlans from '@/components/homepage/HomepagePlans'\n"
if "HomepagePlans" not in content:
    content = content.replace("import DynamicCustomSection from '@/components/homepage/DynamicCustomSection'\n", "import DynamicCustomSection from '@/components/homepage/DynamicCustomSection'\n" + import_statement)

# Replace the fallback plans section
start_marker = "{/* Fallback Plans */}"
end_marker = "{/* Fallback Magazines */}"

start_idx = content.find(start_marker)
end_idx = content.find(end_marker)

if start_idx != -1 and end_idx != -1:
    new_code = start_marker + "\n            <HomepagePlans />\n\n            "
    content = content[:start_idx] + new_code + content[end_idx:]

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)
print("Updated page.tsx")
