"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toDate = toDate;
exports.addMonths = addMonths;
exports.startOfDay = startOfDay;
exports.endOfDay = endOfDay;
exports.formatYmdLocal = formatYmdLocal;
exports.formatYmdUtc = formatYmdUtc;
function toDate(input) {
    if (input instanceof Date)
        return new Date(input.getTime());
    if (typeof input === 'string' || typeof input === 'number')
        return new Date(input);
    throw new TypeError('Invalid date input');
}
function clampDay(year, monthIndex, desiredDay) {
    const lastDay = new Date(year, monthIndex + 1, 0).getDate();
    return Math.min(desiredDay, lastDay);
}
function addMonths(base, months) {
    const d = toDate(base);
    const y = d.getFullYear();
    const m = d.getMonth();
    const day = d.getDate();
    const targetMonthIndex = m + months;
    const targetYear = y + Math.floor(targetMonthIndex / 12);
    const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;
    const safeDay = clampDay(targetYear, normalizedMonth, day);
    const out = new Date(d.getTime());
    out.setFullYear(targetYear, normalizedMonth, safeDay);
    return out;
}
function startOfDay(base) {
    const d = toDate(base);
    d.setHours(0, 0, 0, 0);
    return d;
}
function endOfDay(base) {
    const d = toDate(base);
    d.setHours(23, 59, 59, 999);
    return d;
}
function formatYmdLocal(base) {
    const d = toDate(base);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}
function formatYmdUtc(base) {
    const d = toDate(base);
    return d.toISOString().slice(0, 10);
}
//# sourceMappingURL=date.util.js.map