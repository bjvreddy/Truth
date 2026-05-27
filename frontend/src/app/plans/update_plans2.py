import os

file_path = "d:/Antigravity/Truth/frontend/src/app/plans/page.tsx"
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# remove const [billingCycle, setBillingCycle]
content = content.replace("  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly' | 'lifetime'>('monthly')\n", "")

# remove basicPlan, premiumPlan, lifetimePlan
content = content.replace("  const basicPlan = plans.find((p) => p.tier_level === 1)\n", "")
content = content.replace("  const premiumPlan = plans.find((p) => p.tier_level === 2)\n", "")
content = content.replace("  const lifetimePlan = plans.find((p) => p.tier_level === 3)\n", "")

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)
print("Removed unused states")
