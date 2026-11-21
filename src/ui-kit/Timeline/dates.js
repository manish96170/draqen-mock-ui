export const D = 86400000;
export const toDay = (iso) => Math.floor(Date.parse(iso) / D);
export const toIso = (day) => new Date(day * D).toISOString().slice(0, 10);
export const PPD = { month: 14, quarter: 6, year: 2 };
