import os

file_path = "d:/Antigravity/Truth/frontend/src/app/plans/page.tsx"
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# Replace the title block to add the price
title_target = '''                  <div>
                    <h3 className={	ext-xl font-bold tracking-tight mb-4 }>
                      {trObj(plan.name)}
                    </h3>
                    
                    <p className="text-gray-600 text-sm leading-relaxed mb-6">
                      {trObj(plan.description)}
                    </p>'''

title_replacement = '''                  <div>
                    <h3 className={	ext-xl font-bold tracking-tight mb-2 }>
                      {trObj(plan.name)}
                    </h3>
                    
                    <div className="flex items-baseline gap-2 mb-4">
                      <span className="text-4xl font-extrabold text-gray-900">
                        {plan.price_monthly !== null && plan.price_monthly !== undefined 
                          ? formatPrice(plan.price_monthly, plan.currency) 
                          : plan.price_yearly !== null && plan.price_yearly !== undefined
                            ? formatPrice(plan.price_yearly, plan.currency)
                            : plan.price_lifetime !== null && plan.price_lifetime !== undefined
                              ? formatPrice(plan.price_lifetime, plan.currency)
                              : 'Free'}
                      </span>
                      <span className="text-gray-500 font-medium text-sm">
                        {plan.price_monthly !== null && plan.price_monthly !== undefined 
                          ? /  
                          : plan.price_yearly !== null && plan.price_yearly !== undefined
                            ? / 
                            : plan.price_lifetime !== null && plan.price_lifetime !== undefined
                              ? / 
                              : ''}
                      </span>
                    </div>

                    <p className="text-gray-600 text-sm leading-relaxed mb-6">
                      {trObj(plan.description)}
                    </p>'''

if title_target in content:
    content = content.replace(title_target, title_replacement)
else:
    print("Could not find title target!")


# Replace the buttons block
buttons_start = '''                <div className="mt-8 space-y-3">'''
buttons_end = '''                  )}
                </div>
              </div>
            ))}'''

start_idx = content.find(buttons_start)
end_idx = content.find(buttons_end)

if start_idx != -1 and end_idx != -1:
    end_idx += len(buttons_end)
    buttons_replacement = '''                <div className="mt-8">
                  <button
                    onClick={() => handleSubscribe(plan, plan.price_monthly !== null && plan.price_monthly !== undefined ? 'monthly' : plan.price_yearly !== null && plan.price_yearly !== undefined ? 'yearly' : 'lifetime')}
                    disabled={submittingPlanId !== null}
                    className={w-full py-3 px-4 rounded-xl font-bold transition-all shadow-sm flex items-center justify-center border-2 }
                  >
                    Subscribe Now
                  </button>
                </div>
              </div>
            ))}'''
    content = content[:start_idx] + buttons_replacement + content[end_idx:]
else:
    print("Could not find buttons target!")

with open(file_path, "w", encoding="utf-8") as f:
    f.write(content)
print("Updated plans page UI layout!")
