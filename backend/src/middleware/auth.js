import jwt from 'jsonwebtoken';

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload;
    // derive admin role from env if configured
    try {
      const adminEmails = (process.env.ADMIN_EMAILS || '').split(',').map(s=>s.trim().toLowerCase()).filter(Boolean);
      const adminIds = (process.env.ADMIN_USER_IDS || '').split(',').map(s=>Number(s.trim())).filter(n=>!Number.isNaN(n));
      const isAdmin = (payload.email && adminEmails.includes(String(payload.email).toLowerCase())) || (payload.id && adminIds.includes(Number(payload.id)));
      if (isAdmin) req.user.role = 'admin';
    } catch {}
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  next();
}
