import os
import re

file_path = "d:/Antigravity/Truth/frontend/src/app/plans/page.tsx"
with open(file_path, "r", encoding="utf-8") as f:
    content = f.read()

# Remove the billing toggle and hardcoded plans
# Let's find the boundaries
start_marker = "{/* Billing Toggle Switch */}"
end_marker = "{/* Secure Stripe Notice */}"

start_idx = content.find(start_marker)
end_idx = content.find(end_marker)

if start_idx == -1 or end_idx == -1:
    print("Markers not found")
    exit(1)

new_code = '''
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto items-stretch">
            {plans.map((plan) => (
              <div key={plan.id} className="bg-white rounded-3xl border border-gray-200/80 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between p-8 relative overflow-hidden">
                {plan.is_default && (
                  <div className="absolute top-0 right-6 bg-red-600 text-white text-[10px] font-black tracking-wider uppercase px-4 py-1.5 rounded-b-xl flex items-center gap-1 shadow-sm z-10">
                    <Sparkles className="w-3 h-3 fill-white" /> {trText('recommended')}
                  </div>
                )}
                <div className={plan.is_default ? "h-1.5 bg-red-600 absolute top-0 left-0 right-0" : "h-1.5 bg-gray-200 absolute top-0 left-0 right-0"}></div>
                <div>
                  <h3 className={	ext-xl font-bold tracking-tight mb-4 }>
                    {trObj(plan.name)}
                  </h3>
                  
                  <p className="text-gray-600 text-sm leading-relaxed mb-6">
                    {trObj(plan.description)}
                  </p>
                  <hr className="my-6 border-gray-100" />
                  
                  <ul className="space-y-4">
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-600 text-sm font-medium">
                        {plan.max_articles_per_month ? ${plan.max_articles_per_month}  : trText('unlimitedArticles')}
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-600 text-sm font-medium">{trText('freeMagazinesAccess')}</span>
                    </li>
                    {plan.tier_level > 1 && (
                      <>
                        <li className="flex items-start gap-3">
                          <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-600 text-sm font-medium">{trText('premiumContent')}</span>
                        </li>
                        <li className="flex items-start gap-3">
                          <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-600 text-sm font-medium">{trText('adFreeExperience')}</span>
                        </li>
                      </>
                    )}
                  </ul>
                </div>
                
                <div className="mt-8 space-y-3">
                  {plan.price_monthly !== undefined && plan.price_monthly !== null && (
                    <button
                      onClick={() => handleSubscribe(plan, 'monthly')}
                      disabled={submittingPlanId !== null}
                      className={w-full py-3 px-4 rounded-xl font-bold transition-all shadow-sm flex items-center justify-between border-2 }
                    >
                      <span className="text-left text-sm">{trText('monthly')}</span>
                      <span className="text-right text-lg">
                        {formatPrice(plan.price_monthly, plan.currency)}
                      </span>
                    </button>
                  )}
                  {plan.price_yearly !== undefined && plan.price_yearly !== null && (
                    <button
                      onClick={() => handleSubscribe(plan, 'yearly')}
                      disabled={submittingPlanId !== null}
                      className={w-full py-3 px-4 rounded-xl font-bold transition-all shadow-sm flex items-center justify-between border-2 }
                    >
                      <span className="text-left text-sm flex flex-col items-start">
                        {trText('yearly')}
                        {plan.price_monthly ? (
                          <span className={	ext-[10px] font-medium opacity-80 uppercase tracking-wider}>
                            {trText('savePct')}
                          </span>
                        ) : null}
                      </span>
                      <span className="text-right text-lg">
                        {formatPrice(plan.price_yearly, plan.currency)}
                      </span>
                    </button>
                  )}
                  {plan.price_lifetime !== undefined && plan.price_lifetime !== null && (
                    <button
                      onClick={() => handleSubscribe(plan, 'lifetime')}
                      disabled={submittingPlanId !== null}
                      className="w-full py-3 px-4 rounded-xl font-bold transition-all shadow-sm flex items-center justify-between bg-black text-white border-2 border-black hover:bg-gray-800"
                    >
                      <span className="text-left text-sm">{trText('lifetime')}</span>
                      <span className="text-right text-lg">
                        {formatPrice(plan.price_lifetime, plan.currency)}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          
          '''

new_file_content = content[:start_idx] + new_code + content[end_idx:]

with open(file_path, "w", encoding="utf-8") as f:
    f.write(new_file_content)

print("Updated plans page successfully")
