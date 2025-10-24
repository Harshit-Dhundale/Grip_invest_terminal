"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toDecimal = toDecimal;
exports.add = add;
exports.sub = sub;
exports.mul = mul;
exports.div = div;
exports.cmp = cmp;
exports.round2 = round2;
exports.asNumber = asNumber;
exports.formatINR = formatINR;
exports.formatIndian = formatIndian;
const client_1 = require("@prisma/client");
function toDecimal(v) {
    return v instanceof client_1.Prisma.Decimal ? v : new client_1.Prisma.Decimal(v);
}
function add(a, b) {
    return toDecimal(a).add(toDecimal(b));
}
function sub(a, b) {
    return toDecimal(a).sub(toDecimal(b));
}
function mul(a, b) {
    return toDecimal(a).mul(toDecimal(b));
}
function div(a, b) {
    return toDecimal(a).div(toDecimal(b));
}
function cmp(a, b) {
    const x = toDecimal(a);
    const y = toDecimal(b);
    if (x.lessThan(y))
        return -1;
    if (x.greaterThan(y))
        return 1;
    return 0;
}
function round2(a) {
    return toDecimal(a).toDecimalPlaces(2);
}
function asNumber(a) {
    return Number(toDecimal(a).toString());
}
function formatINR(a) {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
        .format(asNumber(a));
}
function formatIndian(a) {
    return new Intl.NumberFormat('en-IN').format(asNumber(a));
}
//# sourceMappingURL=money.util.js.map