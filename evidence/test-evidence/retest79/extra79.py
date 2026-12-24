from playwright.sync_api import sync_playwright,expect
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox'])
 p=b.new_page(viewport=dict(width=1440,height=900))
 def extend(route):
  data=route.fetch().json()
  data['series']=[dict(month=f'{2015+i//12}-{1+i%12:02}',rent=1500.25+i,mortgage_pct=6.2) for i in range(143)]
  route.fulfill(json=data)
 p.route('**/api/markets/*',extend)
 p.route('**/api/properties',lambda r:r.abort())
 p.goto('http://127.0.0.1:3000')
 expect(p.locator('.warning[role=alert]')).to_be_visible()
 p.unroute('**/api/properties')
 p.get_by_text('Retry',exact=True).click()
 expect(p.locator('.kpi-2 strong')).to_have_text('$3,400')
 print('U16 induced property request failure and retry OK. Synthetic 143-month browser fixture for U10.')
 for name,n in [('1Y',12),('3Y',36),('10Y',120),('All',143)]:
  p.get_by_role('button',name=name,exact=True).click()
  expect(p.locator('#month-picker option')).to_have_count(n)
  print(name,n,p.locator('#month-picker').input_value(),p.locator('.recharts-yAxis').last.text_content())
 p.keyboard.press('Tab')
 print('focus',p.evaluate('document.activeElement.outerHTML.slice(0,110)'))
 print(p.locator('.context').last.text_content())
