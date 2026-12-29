import jwt from 'jsonwebtoken';
import User from '../models/user.js';

// Proteger rutas privadas
export const protect = async (req, res, next) => {
    try {
        let token;
        if (req.headers.authorization?.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }
        if (!token) {
            return res.status(401).json({ success: false, message: 'No estás autenticado. Por favor inicia sesión.' });
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('-password');
        if (!user) {
            return res.status(401).json({ success: false, message: 'El usuario de este token ya no existe.' });
        }
        if (!user.isActive) {
            return res.status(401).json({ success: false, message: 'Tu cuenta está inactiva. Contacta al administrador.' });
        }
        if (user.changedPasswordAfter(decoded.iat)) {
            return res.status(401).json({ success: false, message: 'Contraseña cambiada recientemente. Inicia sesión de nuevo.' });
        }
        req.user = user;
        next();
    } catch (error) {
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ success: false, message: 'Token inválido.' });
        }
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ success: false, message: 'Tu sesión ha expirado. Inicia sesión de nuevo.' });
        }
        res.status(500).json({ success: false, message: 'Error al verificar autenticación.' });
    }
};

// Autenticación opcional (no bloquea si no hay token)
export const optionalAuth = async (req, res, next) => {
    try {
        let token;
        if (req.headers.authorization?.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }
        if (!token) { req.user = null; return next(); }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select('-password');
        // Mismas condiciones que protect: si la sesión ya no es válida, es un visitante más
        const isValid = user?.isActive && !user.changedPasswordAfter(decoded.iat);
        req.user = isValid ? user : null;
        next();
    } catch (error) {
        req.user = null;
        next();
    }
};

// Jerarquía de roles: superadmin > admin
export const ROLE_LEVEL = { superadmin: 2, admin: 1 };

// Admin o superior. Acepta null (visitante sin sesión, ver optionalAuth)
export const isAdmin = (user) => (ROLE_LEVEL[user?.role] || 0) >= ROLE_LEVEL.admin;

// authorize('admin') → permite admin y superadmin
// authorize('superadmin') → solo superadmin
export const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ success: false, message: 'No estás autenticado.' });
        }
        const userLevel = ROLE_LEVEL[req.user.role] || 0;
        const minRequired = Math.min(...roles.map(r => ROLE_LEVEL[r] || 99));
        if (userLevel < minRequired) {
            return res.status(403).json({
                success: false,
                message: 'No tienes permisos suficientes para esta acción.',
            });
        }
        next();
    };
};