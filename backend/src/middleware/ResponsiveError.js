class ResponsiveError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.name = 'ResponsiveError';
    this.statusCode = statusCode;
  }
}

export default ResponsiveError;
