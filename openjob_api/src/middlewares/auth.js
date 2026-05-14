const TokenManager = require('../utils/TokenManager');

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      status: 'failed',
      message: 'Missing or invalid authentication token',
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = TokenManager.verifyAccessToken(token);
    req.userId = decoded.id;
    next();
  } catch (error) {
    return res.status(401).json({
      status: 'failed',
      message: 'Invalid or expired access token',
    });
  }
};

module.exports = authMiddleware;
