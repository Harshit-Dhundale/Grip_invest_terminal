"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.isAdminEmail = isAdminEmail;
function isAdminEmail(email) {
    const allow = (process.env.ADMIN_EMAILS || '')
        .split(',')
        .map(s => s.trim().toLowerCase())
        .filter(Boolean);
    return !!email && allow.includes(email.toLowerCase());
}
//# sourceMappingURL=roles.util.js.map