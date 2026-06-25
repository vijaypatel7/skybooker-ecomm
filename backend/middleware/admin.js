const adminAuth = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }
  
  if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
  }

  if (req.user.status !== 'active') {
    return res.status(403).json({ message: 'Account is not active' });
  }

  next();
};

const superAdminAuth = (req, res, next) => {
  if (req.user?.role !== 'super_admin') {
    return res.status(403).json({ message: 'Super admin access required' });
  }
  next();
};

module.exports = { adminAuth, superAdminAuth };