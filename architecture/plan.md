# Proposed design
FastAPI and Pandas will normalize monthly Zillow rent and weekly FRED observations, then calculate scenarios separately from market data. Next.js, TypeScript, Tailwind, shadcn/ui and Recharts will render a 70% chart stage and 30% detail sidebar on desktop. Include source dates, a visible synthetic fallback label, filters, tooltips, metadata and sample download.

Monthly scheduled rent × occupancy = effective rent. Effective rent minus operating expenses = net operating income. Subtract debt service once to get cash before reserves and distributions. Show deficits explicitly. Example with simulated values: $2,000 × 90% − $500 = $1,300 NOI. After $900 debt service, $400 remains before reserves. Changing the benchmark must not silently reprice an existing fixed loan.
