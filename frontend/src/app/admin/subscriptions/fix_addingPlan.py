import os

file_path = "d:/Antigravity/Truth/frontend/src/app/admin/subscriptions/page.tsx"
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# Replace addingPlan modal tier logic
# We need to insert the tier level dropdown at the top of the addingPlan modal.
# Let's find: <div className="space-y-6"> and the first <div> which is the slug input.
target = '''            <div className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase mb-2">Slug (URL Identifier)</label>'''

replacement = '''            <div className="space-y-6">
              {/* Tier Level */}
              <div className="mb-6">
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Tier Level</label>
                <select
                  value={addingPlan.tier_level}
                  onChange={(e) => {
                    const tier = parseInt(e.target.value)
                    let updates = { tier_level: tier, duration_days: 30, price_monthly: addingPlan.price_monthly, price_yearly: addingPlan.price_yearly, price_lifetime: addingPlan.price_lifetime }
                    if (tier === 1) { updates.duration_days = 30; updates.price_monthly = undefined; updates.price_yearly = undefined; updates.price_lifetime = undefined; }
                    else if (tier === 2) { updates.duration_days = 30; updates.price_yearly = undefined; updates.price_lifetime = undefined; }
                    else if (tier === 3) { updates.duration_days = 365; updates.price_monthly = undefined; updates.price_lifetime = undefined; }
                    else if (tier === 4) { updates.duration_days = 5475; updates.price_monthly = undefined; updates.price_yearly = undefined; }
                    setAddingPlan({ ...addingPlan, ...updates })
                  }}
                  className="w-full px-3 py-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={1}>Basic (1)</option>
                  <option value={2}>Monthly (2)</option>
                  <option value={3}>Yearly (3)</option>
                  <option value={4}>Lifetime (4)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 uppercase mb-2">Slug (URL Identifier)</label>'''

if target in content:
    content = content.replace(target, replacement, 1) # Only replace the first one (addingPlan)
else:
    print("Could not find addingPlan slug section")


# Replace addingPlan Pricing row
adding_pricing_old = '''              {/* Pricing Row */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Monthly Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Leave empty for free"
                    value={addingPlan.price_monthly ?? ''}
                    onChange={(e) => setAddingPlan({
                      ...addingPlan,
                      price_monthly: e.target.value !== '' ? parseFloat(e.target.value) : undefined
                    })}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Yearly Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Optional"
                    value={addingPlan.price_yearly ?? ''}
                    onChange={(e) => setAddingPlan({
                      ...addingPlan,
                      price_yearly: e.target.value !== '' ? parseFloat(e.target.value) : undefined
                    })}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Lifetime Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Optional"
                    value={addingPlan.price_lifetime ?? ''}
                    onChange={(e) => setAddingPlan({
                      ...addingPlan,
                      price_lifetime: e.target.value !== '' ? parseFloat(e.target.value) : undefined
                    })}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>'''

adding_pricing_new = '''              {/* Pricing Row */}
              <div className="grid gap-4">
                {addingPlan.tier_level === 1 && (
                  <p className="text-sm text-gray-500 italic">Basic tier plans are free and do not require pricing.</p>
                )}
                {addingPlan.tier_level === 2 && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Monthly Price ($)</label>
                    <input type="number" step="0.01" value={addingPlan.price_monthly ?? ''} onChange={(e) => setAddingPlan({...addingPlan, price_monthly: e.target.value !== '' ? parseFloat(e.target.value) : undefined})} className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                )}
                {addingPlan.tier_level === 3 && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Yearly Price ($)</label>
                    <input type="number" step="0.01" value={addingPlan.price_yearly ?? ''} onChange={(e) => setAddingPlan({...addingPlan, price_yearly: e.target.value !== '' ? parseFloat(e.target.value) : undefined})} className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                )}
                {addingPlan.tier_level === 4 && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Lifetime Price ($)</label>
                    <input type="number" step="0.01" value={addingPlan.price_lifetime ?? ''} onChange={(e) => setAddingPlan({...addingPlan, price_lifetime: e.target.value !== '' ? parseFloat(e.target.value) : undefined})} className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                )}
              </div>'''

if adding_pricing_old in content:
    content = content.replace(adding_pricing_old, adding_pricing_new)
else:
    print("Could not find addingPlan pricing row")

adding_tier_old = '''              {/* Limits and Tiers Row */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Tier Level</label>
                  <select
                    value={addingPlan.tier_level}
                    onChange={(e) => setAddingPlan({ ...addingPlan, tier_level: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value={0}>Free (0)</option>
                    <option value={1}>Basic (1)</option>
                    <option value={2}>Premium (2)</option>
                    <option value={3}>Lifetime (3)</option>
                  </select>
                </div>'''

adding_tier_new = '''              {/* Limits Row */}
              <div className="grid grid-cols-2 gap-4">'''

if adding_tier_old in content:
    content = content.replace(adding_tier_old, adding_tier_new)
else:
    print("Could not find addingPlan tier row")

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)
print("Fixed addingPlan modal!")
