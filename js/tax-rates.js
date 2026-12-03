/* TaxCalc — authoritative sales-tax dataset (51 jurisdictions).
   Source: official state revenue agency links in each record; estimates only. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.TaxData = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  var STATES = [
  {"code":"AL","name":"Alabama","base":0.04,"localMin":0.02,"localMax":0.03,"exempt":["food"],"exemptText":"Groceries","deadline":"Monthly by 20th","agency":"https://www.tax.alabama.gov/"},
  {"code":"AK","name":"Alaska","base":0.0,"localMin":0.0,"localMax":0.0,"exempt":["food","clothing","medicine"],"exemptText":"None (local varies)","deadline":"N/A","agency":"https://revenue.alaska.gov/"},
  {"code":"AZ","name":"Arizona","base":0.056,"localMin":0.005,"localMax":0.005,"exempt":["food"],"exemptText":"Groceries (except prepared)","deadline":"Monthly by 25th","agency":"https://azdor.gov/"},
  {"code":"AR","name":"Arkansas","base":0.06,"localMin":0.005,"localMax":0.01,"exempt":["food"],"exemptText":"Groceries","deadline":"Monthly by 20th","agency":"https://www.dfa.arkansas.gov/excise-tax/"},
  {"code":"CA","name":"California","base":0.0725,"localMin":0.015,"localMax":0.025,"exempt":[],"exemptText":"None","deadline":"Monthly by 25th","agency":"https://www.cdtfa.ca.gov/"},
  {"code":"CO","name":"Colorado","base":0.029,"localMin":0.015,"localMax":0.045,"exempt":["food","clothing"],"exemptText":"Clothing, Groceries","deadline":"Monthly by 20th","agency":"https://tax.colorado.gov/"},
  {"code":"CT","name":"Connecticut","base":0.0635,"localMin":0.005,"localMax":0.01,"exempt":["food"],"exemptText":"Groceries (except prepared)","deadline":"Monthly by 20th","agency":"https://portal.ct.gov/DRS"},
  {"code":"DE","name":"Delaware","base":0.0,"localMin":0.0,"localMax":0.0,"exempt":["food","clothing","medicine"],"exemptText":"None","deadline":"N/A","agency":"https://revenue.delaware.gov/"},
  {"code":"DC","name":"Washington DC","base":0.06,"localMin":0.01,"localMax":0.015,"exempt":["clothing"],"exemptText":"Clothing ($100+)","deadline":"Quarterly by 25th","agency":"https://otr.cfo.dc.gov/"},
  {"code":"FL","name":"Florida","base":0.06,"localMin":0.005,"localMax":0.015,"exempt":["food"],"exemptText":"Groceries","deadline":"Monthly by 20th","agency":"https://floridarevenue.com/"},
  {"code":"GA","name":"Georgia","base":0.04,"localMin":0.005,"localMax":0.035,"exempt":["food"],"exemptText":"Groceries","deadline":"Monthly by 20th","agency":"https://dor.georgia.gov/"},
  {"code":"HI","name":"Hawaii","base":0.04,"localMin":0.005,"localMax":0.005,"exempt":[],"exemptText":"None","deadline":"Quarterly by 20th","agency":"https://tax.hawaii.gov/"},
  {"code":"ID","name":"Idaho","base":0.06,"localMin":0.0,"localMax":0.02,"exempt":[],"exemptText":"None","deadline":"Monthly by 20th","agency":"https://tax.idaho.gov/"},
  {"code":"IL","name":"Illinois","base":0.0625,"localMin":0.0,"localMax":0.025,"exempt":["food","medicine"],"exemptText":"Groceries, Prescription Drugs","deadline":"Monthly by 20th","agency":"https://www.illinois.gov/revenue.html"},
  {"code":"IN","name":"Indiana","base":0.07,"localMin":0.0,"localMax":0.01,"exempt":["food"],"exemptText":"Groceries","deadline":"Monthly by 15th","agency":"https://www.in.gov/dor/"},
  {"code":"IA","name":"Iowa","base":0.06,"localMin":0.0,"localMax":0.01,"exempt":["medicine"],"exemptText":"Prescription Drugs","deadline":"Monthly by 20th","agency":"https://revenue.iowa.gov/"},
  {"code":"KS","name":"Kansas","base":0.062,"localMin":0.0,"localMax":0.02,"exempt":["food"],"exemptText":"Groceries (except prepared)","deadline":"Monthly by 25th","agency":"https://www.ksrevenue.gov/"},
  {"code":"KY","name":"Kentucky","base":0.06,"localMin":0.0,"localMax":0.02,"exempt":["food"],"exemptText":"Groceries","deadline":"Monthly by 20th","agency":"https://revenue.ky.gov/"},
  {"code":"LA","name":"Louisiana","base":0.04,"localMin":0.005,"localMax":0.05,"exempt":["food"],"exemptText":"Groceries","deadline":"Monthly by 20th","agency":"https://www.revenue.louisiana.gov/"},
  {"code":"ME","name":"Maine","base":0.05,"localMin":0.0,"localMax":0.01,"exempt":["food"],"exemptText":"Groceries (except hot food)","deadline":"Monthly by 20th","agency":"https://www.maine.gov/revenue/"},
  {"code":"MD","name":"Maryland","base":0.06,"localMin":0.0,"localMax":0.03,"exempt":["food"],"exemptText":"Groceries","deadline":"Monthly by 25th","agency":"https://taxes.marylandtaxes.gov/"},
  {"code":"MA","name":"Massachusetts","base":0.0625,"localMin":0.0,"localMax":0.0,"exempt":["food"],"exemptText":"Groceries","deadline":"Monthly by 20th","agency":"https://www.mass.gov/orgs/massachusetts-department-of-revenue"},
  {"code":"MI","name":"Michigan","base":0.06,"localMin":0.0,"localMax":0.01,"exempt":["food"],"exemptText":"Prepared Food","deadline":"Monthly by 20th","agency":"https://www.michigan.gov/taxes"},
  {"code":"MN","name":"Minnesota","base":0.0685,"localMin":0.0,"localMax":0.01,"exempt":["medicine"],"exemptText":"Prescription Drugs","deadline":"Monthly by 20th","agency":"https://www.revenue.state.mn.us/"},
  {"code":"MS","name":"Mississippi","base":0.07,"localMin":0.0,"localMax":0.01,"exempt":["food","medicine"],"exemptText":"Prescription Drugs, Groceries","deadline":"Monthly by 20th","agency":"https://www.dor.ms.gov/"},
  {"code":"MO","name":"Missouri","base":0.0425,"localMin":0.0,"localMax":0.02,"exempt":["food","medicine"],"exemptText":"Prescription Drugs, Groceries","deadline":"Monthly by 20th","agency":"https://dor.mo.gov/"},
  {"code":"MT","name":"Montana","base":0.0,"localMin":0.0,"localMax":0.0,"exempt":["food","clothing","medicine"],"exemptText":"None","deadline":"N/A","agency":"https://revenue.mt.gov/"},
  {"code":"NE","name":"Nebraska","base":0.055,"localMin":0.0,"localMax":0.01,"exempt":["food","medicine"],"exemptText":"Prescription Drugs, Groceries","deadline":"Monthly by 20th","agency":"https://revenue.nebraska.gov/"},
  {"code":"NV","name":"Nevada","base":0.068,"localMin":0.0,"localMax":0.015,"exempt":["food"],"exemptText":"Prepared Food, Lodging","deadline":"Monthly by 20th","agency":"https://tax.nv.gov/"},
  {"code":"NH","name":"New Hampshire","base":0.0,"localMin":0.0,"localMax":0.0,"exempt":["food","clothing","medicine"],"exemptText":"None","deadline":"N/A","agency":"https://www.revenue.nh.gov/"},
  {"code":"NJ","name":"New Jersey","base":0.0663,"localMin":0.0,"localMax":0.02,"exempt":["food","medicine"],"exemptText":"Prescription Drugs, Groceries","deadline":"Monthly by 15th","agency":"https://www.nj.gov/treasury/taxation/"},
  {"code":"NM","name":"New Mexico","base":0.0513,"localMin":0.0,"localMax":0.01,"exempt":["medicine"],"exemptText":"Prescription Drugs","deadline":"Monthly by 25th","agency":"https://tax.newmexico.gov/"},
  {"code":"NY","name":"New York","base":0.04,"localMin":0.0,"localMax":0.04,"exempt":["food"],"exemptText":"Groceries (except prepared)","deadline":"Monthly by 20th","agency":"https://www.tax.ny.gov/"},
  {"code":"NC","name":"North Carolina","base":0.0475,"localMin":0.0,"localMax":0.02,"exempt":["food"],"exemptText":"Groceries","deadline":"Monthly by 20th","agency":"https://www.ncdor.gov/"},
  {"code":"ND","name":"North Dakota","base":0.05,"localMin":0.0,"localMax":0.01,"exempt":["medicine"],"exemptText":"Prescription Drugs","deadline":"Monthly by 20th","agency":"https://www.nd.gov/tax/"},
  {"code":"OH","name":"Ohio","base":0.057,"localMin":0.0,"localMax":0.025,"exempt":["food","medicine"],"exemptText":"Prescription Drugs, Groceries","deadline":"Monthly by 20th","agency":"https://tax.ohio.gov/"},
  {"code":"OK","name":"Oklahoma","base":0.045,"localMin":0.0,"localMax":0.02,"exempt":["food"],"exemptText":"Groceries","deadline":"Monthly by 20th","agency":"https://www.ok.gov/tax/"},
  {"code":"OR","name":"Oregon","base":0.0,"localMin":0.0,"localMax":0.0,"exempt":["food","clothing","medicine"],"exemptText":"None","deadline":"N/A","agency":"https://www.oregon.gov/dor"},
  {"code":"PA","name":"Pennsylvania","base":0.06,"localMin":0.01,"localMax":0.01,"exempt":["food"],"exemptText":"Groceries (except prepared)","deadline":"Monthly by 20th","agency":"https://www.pa.gov/agencies/revenue.html"},
  {"code":"RI","name":"Rhode Island","base":0.07,"localMin":0.0,"localMax":0.0,"exempt":["food","clothing"],"exemptText":"Food, Clothing ($100+)","deadline":"Monthly by 20th","agency":"https://tax.ri.gov/"},
  {"code":"SC","name":"South Carolina","base":0.06,"localMin":0.01,"localMax":0.03,"exempt":["food"],"exemptText":"Groceries","deadline":"Monthly by 20th","agency":"https://dor.sc.gov/"},
  {"code":"SD","name":"South Dakota","base":0.045,"localMin":0.0,"localMax":0.0,"exempt":["food"],"exemptText":"Groceries","deadline":"Monthly by 20th","agency":"https://dor.sd.gov/"},
  {"code":"TN","name":"Tennessee","base":0.07,"localMin":0.0,"localMax":0.025,"exempt":["food","medicine"],"exemptText":"Prescription Drugs, Groceries (except prepared)","deadline":"Monthly by 20th","agency":"https://www.tn.gov/revenue.html"},
  {"code":"TX","name":"Texas","base":0.0625,"localMin":0.0,"localMax":0.02,"exempt":[],"exemptText":"None","deadline":"Monthly by 26th","agency":"https://www.comptroller.texas.gov/taxes/"},
  {"code":"UT","name":"Utah","base":0.0611,"localMin":0.0,"localMax":0.015,"exempt":["medicine"],"exemptText":"Prescription Drugs","deadline":"Monthly by 20th","agency":"https://tax.utah.gov/"},
  {"code":"VT","name":"Vermont","base":0.06,"localMin":0.0,"localMax":0.0,"exempt":["food"],"exemptText":"Groceries","deadline":"Monthly by 20th","agency":"https://tax.vermont.gov/"},
  {"code":"VA","name":"Virginia","base":0.053,"localMin":0.0,"localMax":0.01,"exempt":["food"],"exemptText":"Groceries, Prepared Food (partial)","deadline":"Monthly by 20th","agency":"https://www.tax.virginia.gov/"},
  {"code":"WA","name":"Washington","base":0.065,"localMin":0.0,"localMax":0.01,"exempt":["food","clothing"],"exemptText":"Clothing, Groceries","deadline":"Monthly by 20th","agency":"https://dor.wa.gov/"},
  {"code":"WV","name":"West Virginia","base":0.06,"localMin":0.0,"localMax":0.01,"exempt":["food","clothing"],"exemptText":"Clothing ($20+), Groceries","deadline":"Monthly by 20th","agency":"https://tax.wv.gov/"},
  {"code":"WI","name":"Wisconsin","base":0.05,"localMin":0.0,"localMax":0.01,"exempt":["clothing"],"exemptText":"Used Clothing","deadline":"Monthly by 20th","agency":"https://www.revenue.wi.gov/"},
  {"code":"WY","name":"Wyoming","base":0.04,"localMin":0.0,"localMax":0.0,"exempt":["food"],"exemptText":"Groceries","deadline":"Monthly by 20th","agency":"https://revenue.wyo.gov/"}
  ];
  var CATEGORIES = [
    { id: 'general', label: 'General Merchandise' },
    { id: 'food', label: 'Grocery Food' },
    { id: 'clothing', label: 'Clothing' },
    { id: 'books', label: 'Books' },
    { id: 'medicine', label: 'Prescription Medicine' },
    { id: 'digital', label: 'Digital Products' }
  ];
  function getState(code) {
    if (!code) return null;
    var key = String(code).toUpperCase();
    return STATES.find(function (s) { return s.code === key || s.name.toUpperCase() === key; }) || null;
  }
  function avgLocal(s) { return (s.localMin + s.localMax) / 2; }
  /** rateFor(code, category, mode) — mode: 'combined' (default) or 'state'. */
  function rateFor(code, category, mode) {
    var s = getState(code);
    if (!s) return 0;
    if (s.exempt.indexOf(category) !== -1) return 0;
    return Math.max(0, s.base + (mode === 'state' ? 0 : avgLocal(s)));
  }
  /** calculate(price, code, category, mode, direction) — direction: 'add' or 'extract'. */
  function calculate(price, code, category, mode, direction) {
    var amount = Number(price);
    if (!isFinite(amount) || amount < 0) throw new Error('Price must be a non-negative number');
    var s = getState(code);
    if (!s) throw new Error('Unknown state: ' + code);
    var rate = rateFor(code, category, mode);
    var subtotal, tax, total;
    if (direction === 'extract') {
      total = amount;
      tax = total - total / (1 + rate);
      subtotal = total - tax;
    } else {
      subtotal = amount;
      tax = subtotal * rate;
      total = subtotal + tax;
    }
    return {
      state: s.code, stateName: s.name, category: category || 'general',
      mode: mode === 'state' ? 'state' : 'combined',
      rate: rate, subtotal: subtotal, tax: tax, total: total,
      exempt: s.exempt.indexOf(category) !== -1
    };
  }
  function allStates(price, category, mode) {
    return STATES.map(function (s) {
      var r = calculate(price, s.code, category, mode, 'add');
      return { code: s.code, name: s.name, rate: r.rate, tax: r.tax, total: r.total, exempt: r.exempt };
    }).sort(function (a, b) { return a.total - b.total || a.name.localeCompare(b.name); });
  }
  return { STATES: STATES, CATEGORIES: CATEGORIES, getState: getState,
           rateFor: rateFor, calculate: calculate, allStates: allStates };
});
