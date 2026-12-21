// Hypothetical sample data for the kae.do prototype. Swap for real API data later.
window.DATA = {
  latest: { analytics: '2026-12-21T06:00:00', recording: '2026-12-20T16:12:00', analysis: '2026-12-21T10:04:00' },
  user: { name: 'Daniel', initial: 'D', role: 'Admin' },
  goals: ['Raise checkout completion', 'Cut size-related returns', 'Grow repeat purchases'],
  sources: [
    { id: 'ga', name: 'Google Analytics', sub: 'Recommended' },
    { id: 'shopify', name: 'Shopify', sub: 'Sales and visits' },
    { id: 'amp', name: 'Amplitude', sub: 'Events' },
    { id: 'rec', name: 'Upload recordings', sub: 'Optional' },
  ],
  commitment: [
    ['Reads', 'Analytics you connect and your public pages. Read-only.'],
    ['Stores', 'Findings, your decisions and measured results.'],
    ['Sends to the AI', 'Only items you select, shown to you first.'],
    ['Deletes', 'On request, with a confirmation.'],
  ],
  more: [
    { tag: 'Fix', tone: 'brand', text: 'Shipping cost appears only on the last page', conf: 'High confidence', ct: 'ok' },
    { tag: 'Opportunity', tone: 'ok', text: 'Mobile shoppers convert at half the rate', conf: 'Medium confidence', ct: 'warn' },
    { tag: 'Fix', tone: 'brand', text: 'Size chart wrong on 30% of product pages', conf: 'High confidence', ct: 'ok' },
  ],
  problems: [
    { t: "State field can't be reached by Tab", type: 'Fix', impact: '+0.5% to +1.5%', effort: 'Low · 1 day', conf: 'Medium', ct: 'warn', isNew: true },
    { t: 'Shipping cost appears only on the last page', type: 'Fix', impact: '+1% to +3%', effort: 'Medium · 1 week', conf: 'High', ct: 'ok', isNew: true },
    { t: 'Mobile shoppers convert at half the rate', type: 'Opportunity', impact: '+1% to +3%', effort: 'Needs a test', conf: 'Medium', ct: 'warn' },
    { t: 'Size chart wrong on 30% of product pages', type: 'Fix', impact: '−10% size tickets', effort: 'Low · 2 days', conf: 'High', ct: 'ok' },
    { t: 'Promo code field is hidden on small screens', type: 'Fix', impact: '+0.3% to +0.8%', effort: 'Low · 1 day', conf: 'Medium', ct: 'warn' },
    { t: 'Product images load slowly on category pages', type: 'Fix', impact: 'Faster page load', effort: 'Medium · 3 days', conf: 'High', ct: 'ok' },
    { t: 'No guest checkout option', type: 'Opportunity', impact: '+1% to +2%', effort: 'High · 3 weeks', conf: 'Low', ct: '' },
    { t: 'Return policy is only linked from the footer', type: 'Fix', impact: 'Fewer pre-sale questions', effort: 'Low · hours', conf: 'Medium', ct: 'warn' },
    { t: 'Search returns no results for common typos', type: 'Fix', impact: 'Not estimated', effort: 'Medium · 1 week', conf: 'Low', ct: '' },
    { t: 'No reminder email for abandoned carts', type: 'Opportunity', impact: '+0.5% to +2%', effort: 'Medium · 1 week', conf: 'Low', ct: '' },
  ],
  clips: [
    { t: 'Tab three times, then click the field with the mouse', m: '21 sessions · 3 clips' },
    { t: 'Give up at the shipping step after the field is skipped', m: '14 sessions · 2 clips' },
  ],
  causes: [
    { t: 'Custom dropdown is skipped in the tab order', e: 'Evidence: Clip 00:42, page code review', b: 'Most likely', tone: 'ok' },
    { t: 'Field hidden behind the sticky banner on small screens', e: 'Evidence: 14 mobile sessions', b: 'Possible', tone: 'warn' },
    { t: 'Autofill moves focus unexpectedly', e: 'Evidence: 2 sessions', b: 'Unlikely', tone: '' },
  ],
  quotes: [
    ['“Could not pick my state with the keyboard.”', 'Support ticket #4471'],
    ['“I did not know the shipping cost until the last page.”', 'Review · 3 stars'],
  ],
  fixes: [
    { name: 'Fix tab order', rec: true, impact: '+0.5% to +1.5%', effort: 'Low · 1 day', cost: 'Engineering only', conf: 'Medium' },
    { name: 'Replace the custom select', impact: '+0.8% to +2%', effort: 'Medium · 1 week', cost: 'Engineering and design', conf: 'Low' },
    { name: 'Add a coach mark tip', impact: 'Not estimated', effort: 'Low · hours', cost: 'Product only', conf: 'Low' },
  ],
  guardrails: [
    { n: 'Page load time (p75)', v: '2.1 s · limit 2.5 s', s: 'Within limit', t: 'ok' },
    { n: 'Return rate', v: '8.2% · limit 9%', s: 'Within limit', t: 'ok' },
    { n: 'Checkout error rate', v: '1.4% · limit 1.5%', s: 'Close to limit', t: 'warn' },
  ],
  prompt: 'Fix the tab order for the State select on the shipping step. Keep checkout logic unchanged. Add a tracking event on step view.',
  prompt2: 'Fix the tab order for the State select on the shipping step. Make it focusable and openable with the keyboard. Keep checkout logic unchanged. Add a tracking event on step view.',
  digest: [
    { n: 1, t: 'Fix tab order on the State field', d: 'Blocks keyboard shoppers at checkout, one day of work.', i: '+0.5% to +1.5%', c: 'Medium confidence', ct: 'warn' },
    { n: 2, t: 'Show shipping cost before the address step', d: 'Largest audience, medium effort.', i: '+1% to +3%', c: 'High confidence', ct: 'ok' },
    { n: 3, t: 'Mobile shoppers convert at half the rate', d: 'Opportunity. Needs a test.', i: '+1% to +3%', c: 'Low confidence', ct: '' },
  ],
  alsoThisWeek: [
    { t: '#2 Show shipping cost before the address step', m: 'Larger audience, medium effort', more: 'About 38% of shoppers reach the shipping step. Estimated +1% to +3% completion. Needs design and engineering.' },
    { t: '#3 Mobile shoppers convert at half the rate', m: 'Opportunity · needs a test', more: 'Mobile converts at 1.4% vs 3.1% on desktop. Run a one-week test before committing build time.' },
  ],
  attention: [['Shipping step drop-off', 'Now 18% → Goal 12%'], ['Checkout conversion', 'Now 2.8% → Goal 3.4%']],
  weeks: [['Wk 1', 36], ['Wk 2', 54], ['Wk 3', 75], ['Wk 4', 48]],
  decisions: [
    { t: 'Fix tab order on the State field', m: 'Predicted +0.5% to +1.5%', b: 'Result due Jan 5', tone: 'warn' },
    { t: 'Add a size chart to product pages', m: 'Predicted −10% size tickets', b: 'Measured', tone: 'ok' },
    { t: 'Show shipping cost before address', m: 'Predicted +1% to +3%', b: 'Not started', tone: '' },
  ],
  connections: [
    { id: 'ga', n: 'Google Analytics', m: 'Last 30 days', on: true },
    { id: 'shop', n: 'Shopify', m: 'Sales and visits. Recommended for stores.', on: false },
    { id: 'amp', n: 'Amplitude', m: 'Events', on: false },
    { id: 'rec', n: 'Session recordings', m: '212 uploaded', on: true, up: true },
  ],
  files: [
    { name: 'ecommerce_funnel.csv', inc: true, size: 1288490, at: '2026-12-08T09:14:00' },
    { name: 'devices.csv', inc: true, size: 215040, at: '2026-12-08T09:15:00' },
    { name: 'customer_list.csv', inc: false, size: 3355443, at: '2026-12-12T16:40:00' },
    { name: 'finance_2026.xlsx', inc: false, size: 912384, at: '2026-12-14T11:05:00' },
  ],
  team: [['Daniel', 'Product', 'Admin', 'brand'], ['Priya', 'Design', 'Editor', ''], ['Marcus', 'Engineering', 'Viewer', '']],
};
