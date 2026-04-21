module.exports = (req, res) => {
  res.status(200).json({
    status: 'healthy',
    service: 'xml-formatter-pro',
    timestamp: new Date().toISOString()
  });
};
