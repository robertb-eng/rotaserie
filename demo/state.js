/* The sample business every demo on this site shares: Harbor Street Gifts, the week of Mon Nov 16 to Sun Nov 22, 2026.
   All made up. Nothing here is read from or sent to anywhere. */
(function (root) {
  'use strict';
  var state = {
    business: 'Harbor Street Gifts',
    week: ['2026-11-16', '2026-11-17', '2026-11-18', '2026-11-19', '2026-11-20', '2026-11-21', '2026-11-22'],
    dates: [16, 17, 18, 19, 20, 21, 22],
    now: '2026-11-13T16:00',
    // key, the colour set it uses (tokens.css --s0..), its name and the Spanish words the app would read for it
    roles: [
      {key: 'sales', tone: 0, en: 'Sales', es: 'Vendedor', words: ['vendedor', 'vendedora', 'ventas']},
      {key: 'cashier', tone: 1, en: 'Cashier', es: 'Cajero', words: ['cajero', 'cajera', 'caja']},
      {key: 'stock', tone: 2, en: 'Stock', es: 'Inventario', words: ['inventario', 'almacén', 'almacen']}
    ],
    people: [
      {id: 1, name: 'Maya Torres', roles: ['sales']},
      {id: 2, name: 'Diego Ruiz', roles: ['sales']},
      {id: 3, name: 'Priya Nair', roles: ['cashier']},
      {id: 4, name: 'Sam Okafor', roles: ['cashier']},
      {id: 5, name: 'Lena Park', roles: ['stock']},
      {id: 6, name: 'Tom Becker', roles: ['stock']}
    ],
    // business hours, Monday first
    hours: {0: ['09:00', '20:00'], 1: ['09:00', '20:00'], 2: ['09:00', '20:00'], 3: ['09:00', '20:00'],
            4: ['09:00', '21:00'], 5: ['09:00', '21:00'], 6: ['10:00', '19:00']},
    // the week as it starts: [person, day (0 = Monday), start, end, role]
    start: [
      [1, 0, '09:00', '15:00', 'sales'], [1, 1, '09:00', '15:00', 'sales'], [1, 3, '09:00', '15:00', 'sales'],
      [2, 0, '14:00', '20:00', 'sales'], [2, 1, '14:00', '20:00', 'sales'], [2, 5, '14:00', '20:00', 'sales'], [2, 6, '14:00', '19:00', 'sales'],
      [3, 1, '09:00', '15:00', 'cashier'], [3, 3, '09:00', '15:00', 'cashier'],
      [4, 2, '14:00', '20:00', 'cashier'], [4, 3, '14:00', '20:00', 'cashier'], [4, 4, '14:00', '20:00', 'cashier'], [4, 5, '14:00', '20:00', 'cashier'],
      [5, 4, '10:00', '16:00', 'stock'], [5, 5, '10:00', '16:00', 'stock'],
      [6, 5, '15:00', '21:00', 'stock'], [6, 6, '13:00', '19:00', 'stock']
    ]
  };
  // approved time off, and open shifts someone could pick up
  state.off = [{p: 4, d: 6}];
  state.open = [{d: 2, a: '09:00', b: '15:00', r: 'stock'}, {d: 5, a: '09:00', b: '15:00', r: 'sales'}, {d: 6, a: '14:00', b: '19:00', r: 'cashier'}];
  state.fresh = function () { return state.start.map(function (s) { return {p: s[0], d: s[1], a: s[2], b: s[3], r: s[4]}; }); };
  // the week as it stands on this page: every demo reads it and tells the others when it changes it
  state.shifts = state.fresh();
  state.last = null;  // (the person a shift was last typed for: the Employee view opens on their phone)
  var subs = [];
  state.on = function (f) { subs.push(f); };
  state.set = function (week, from) { state.shifts = week; subs.forEach(function (f) { f(from); }); };
  if (typeof module !== 'undefined' && module.exports) module.exports = state;
  root.RotaDemoState = state;
})(typeof window !== 'undefined' ? window : this);
