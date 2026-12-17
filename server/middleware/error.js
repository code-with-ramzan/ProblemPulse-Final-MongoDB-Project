function notFound(req, res) {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ message: 'API route not found.' });
  }
  return res.status(404).send('Page not found. <a href="/">Go to the home page</a>');
}

function errorHandler(error, req, res, next) {
  console.error(error);
  if (error && error.type === 'entity.too.large') {
    return res.status(413).json({ message: 'The photo or data is too large. Please choose a smaller photo.' });
  }
  return res.status(error.status || 500).json({
    message: error.publicMessage || 'Something went wrong on the server. Please try again shortly.',
  });
}

module.exports = { notFound, errorHandler };
