export function success(res, data, status = 200, meta = null) {
  return res.status(status).json({ ok: true, data, meta, error: null });
}

export function pagination(query) {
  if ((query.page !== undefined && !/^\d+$/.test(String(query.page)))
      || (query.limit !== undefined && !/^\d+$/.test(String(query.limit)))) return null;
  const page = Number.parseInt(query.page || '1', 10);
  const limit = Number.parseInt(query.limit || '10', 10);
  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
    return null;
  }
  return { page, limit, offset: (page - 1) * limit };
}

export function paginated(res, rows, page, limit, total) {
  return success(res, rows, 200, { page, limit, total });
}
