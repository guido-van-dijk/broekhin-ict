const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'broekhin-secret-key-change-in-production';

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ error: 'Niet ingelogd' });

  try {
    const user = jwt.verify(token, JWT_SECRET);
    req.user = user;
    next();
  } catch {
    return res.status(403).json({ error: 'Sessie verlopen' });
  }
}

module.exports = { authenticateToken, JWT_SECRET };
