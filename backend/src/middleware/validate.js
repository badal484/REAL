/**
 * Zod validation middleware
 * Validates request body, query, and params against a Zod schema.
 * Attaches the validated data to req.validated.
 */
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    query: req.query,
    params: req.params,
  });

  if (!result.success) {
    const errors = result.error.errors.map(e => ({
      field: e.path.join('.'),
      message: e.message
    }));

    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
      errorCode: 'VALIDATION_ERROR'
    });
  }

  // Attach validated data (with transformations applied) to req
  req.validated = result.data;
  next();
};

module.exports = validate;
