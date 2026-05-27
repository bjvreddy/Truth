import re

file_path = "d:/Antigravity/Truth/frontend/src/app/admin/subscriptions/page.tsx"
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# 1. Update the table tier array
content = content.replace(
    "['Free', 'Basic', 'Premium', 'Lifetime'][plan.tier_level]",
    "['', 'Basic', 'Monthly', 'Yearly', 'Lifetime'][plan.tier_level]"
)

# Replace addingPlan modal tier logic
# Find "Slug & Name"
content = content.replace(
    "{/* Slug & Name */}",
    '''{/* Tier Level */}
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

              {/* Slug & Name */}'''
, 1)

content = content.replace(
    "{/* Slug & Name */}",
    '''{/* Tier Level */}
              <div className="mb-6">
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
                  className="w-full px-3 py-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value={1}>Basic (1)</option>
                  <option value={2}>Monthly (2)</option>
                  <option value={3}>Yearly (3)</option>
                  <option value={4}>Lifetime (4)</option>
                </select>
              </div>

              {/* Slug & Name */}'''
, 1)


# Replace pricing row for addingPlan
adding_pricing_old = '''              {/* Pricing Row */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Monthly Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Optional"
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

content = content.replace(adding_pricing_old, adding_pricing_new)

editing_pricing_old = '''              {/* Pricing Row */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Monthly Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingPlan.price_monthly ?? ''}
                    onChange={(e) => setEditingPlan({
                      ...editingPlan,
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
                    value={editingPlan.price_yearly ?? ''}
                    onChange={(e) => setEditingPlan({
                      ...editingPlan,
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
                    value={editingPlan.price_lifetime ?? ''}
                    onChange={(e) => setEditingPlan({
                      ...editingPlan,
                      price_lifetime: e.target.value !== '' ? parseFloat(e.target.value) : undefined
                    })}
                    className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>'''

editing_pricing_new = '''              {/* Pricing Row */}
              <div className="grid gap-4">
                {editingPlan.tier_level === 1 && (
                  <p className="text-sm text-gray-500 italic">Basic tier plans are free and do not require pricing.</p>
                )}
                {editingPlan.tier_level === 2 && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Monthly Price ($)</label>
                    <input type="number" step="0.01" value={editingPlan.price_monthly ?? ''} onChange={(e) => setEditingPlan({...editingPlan, price_monthly: e.target.value !== '' ? parseFloat(e.target.value) : undefined})} className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                )}
                {editingPlan.tier_level === 3 && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Yearly Price ($)</label>
                    <input type="number" step="0.01" value={editingPlan.price_yearly ?? ''} onChange={(e) => setEditingPlan({...editingPlan, price_yearly: e.target.value !== '' ? parseFloat(e.target.value) : undefined})} className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                )}
                {editingPlan.tier_level === 4 && (
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Lifetime Price ($)</label>
                    <input type="number" step="0.01" value={editingPlan.price_lifetime ?? ''} onChange={(e) => setEditingPlan({...editingPlan, price_lifetime: e.target.value !== '' ? parseFloat(e.target.value) : undefined})} className="w-full px-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" />
                  </div>
                )}
              </div>'''

content = content.replace(editing_pricing_old, editing_pricing_new)

# Remove the old tier level dropdowns from Limits and Tiers Row
adding_tier_old = '''                  <div>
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
content = content.replace(adding_tier_old, "")

editing_tier_old = '''                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">Tier Level</label>
                    <select
                      value={editingPlan.tier_level}
                      onChange={(e) => setEditingPlan({ ...editingPlan, tier_level: parseInt(e.target.value) })}
                      className="w-full px-3 py-2 border rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value={0}>Free (0)</option>
                      <option value={1}>Basic (1)</option>
                      <option value={2}>Premium (2)</option>
                      <option value={3}>Lifetime (3)</option>
                    </select>
                  </div>'''
content = content.replace(editing_tier_old, "")

# fix the empty grid item and adjust grid cols for limits and tiers
content = content.replace('''              {/* Limits and Tiers Row */}
              <div className="grid grid-cols-3 gap-4">
                
                <div>''', '''              {/* Limits Row */}
              <div className="grid grid-cols-2 gap-4">
                <div>''')

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)
print("Updated admin subscriptions page")
