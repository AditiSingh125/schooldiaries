const d1 = new Date("2026-07-07");
console.log("Parsed '2026-07-07':", d1.toISOString());
d1.setHours(0, 0, 0, 0);
console.log("After setHours(0,0,0,0) local:", d1.toISOString());

const d2 = new Date("2026-07-07T00:00:00.000Z");
console.log("Parsed ISO string:", d2.toISOString());
d2.setHours(0, 0, 0, 0);
console.log("After setHours(0,0,0,0) ISO:", d2.toISOString());
