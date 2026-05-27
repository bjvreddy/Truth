import os

file_path = "d:/Antigravity/Truth/frontend/src/app/admin/subscriptions/page.tsx"
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

target = '''            <div className="space-y-4">
              {/* Slug */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Slug (URL identifier)</label>
                <input
                  type="text"
                  placeholder="e.g. premium-tier"
                  value={editingPlan.slug}'''

replacement = '''            <div className="space-y-4">
              {/* Tier Level */}
              <div className="mb-2 border-b pb-4">
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Tier Level</label>
                <select
                  value={editingPlan.tier_level}
                  onChange={(e) => {
                    const tier = parseInt(e.target.value)
                    let updates = { tier_level: tier, duration_days: 30, price_monthly: editingPlan.price_monthly, price_yearly: editingPlan.price_yearly, price_lifetime: editingPlan.price_lifetime }
                    if (tier === 1) { updates.duration_days = 30; updates.price_monthly = undefined; updates.price_yearly = undefined; updates.price_lifetime = undefined; }
                    else if (tier === 2) { updates.duration_days = 30; updates.price_yearly = undefined; updates.price_lifetime = undefined; }
                    else if (tier === 3) { updates.duration_days = 365; updates.price_monthly = undefined; updates.price_lifetime = undefined; }
                    else if (tier === 4) { updates.duration_days = 5475; updates.price_monthly = undefined; updates.price_yearly = undefined; }
                    setEditingPlan({ ...editingPlan, ...updates })
                  }}
                  className="w-full px-3 py-2 border rounded-lg text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                >
                  <option value={1}>Basic (1)</option>
                  <option value={2}>Monthly (2)</option>
                  <option value={3}>Yearly (3)</option>
                  <option value={4}>Lifetime (4)</option>
                </select>
              </div>

              {/* Slug */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Slug (URL identifier)</label>
                <input
                  type="text"
                  placeholder="e.g. premium-tier"
                  value={editingPlan.slug}'''

if target in content:
    content = content.replace(target, replacement, 1)
else:
    print("Could not find editingPlan slug section")

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)
print("Done fixing editingPlan slug")
