import courtRepository from '../repositories/courtRepository.js';

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function parseCourtId(id) {
  const parsed = Number(id);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw createHttpError('El ID de la cancha debe ser un número entero positivo', 400);
  }
  return parsed;
}

function parsePrice(price) {
  const parsed = Number(price);
  if (price === undefined || price === null || price === '' || Number.isNaN(parsed) || parsed < 0) {
    throw createHttpError('El precio por hora debe ser un número mayor o igual a 0', 400);
  }
  return parsed;
}

function parseBooleanFilter(value) {
  if (value === undefined) return undefined;
  if (typeof value === 'boolean') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  throw createHttpError('El parámetro is_active debe ser true o false', 400);
}

const courtService = {
  async getAllCourts({ sport, is_active } = {}) {
    const normalizedSport = sport ? String(sport).trim() : undefined;
    const isActive = parseBooleanFilter(is_active);
    return courtRepository.findAll({ sport: normalizedSport, isActive });
  },

  async getCourtById(id) {
    const courtId = parseCourtId(id);
    const court = await courtRepository.findById(courtId);
    if (!court) {
      throw createHttpError('Cancha no encontrada', 404);
    }
    return court;
  },

  async createCourt({ name, sport, surface, hourly_rate, is_active }) {
    if (!name || !String(name).trim()) {
      throw createHttpError('El nombre de la cancha es obligatorio', 400);
    }
    if (!sport || !String(sport).trim()) {
      throw createHttpError('El deporte es obligatorio', 400);
    }

    const rate = parsePrice(hourly_rate);
    const active = is_active === undefined ? true : parseBooleanFilter(is_active);

    return courtRepository.create({
      name: String(name).trim(),
      sport: String(sport).trim(),
      surface: surface ? String(surface).trim() : null,
      hourly_rate: rate,
      is_active: active,
    });
  },

  async updateCourt(id, payload = {}) {
    const courtId = parseCourtId(id);
    const existing = await courtRepository.findById(courtId);
    if (!existing) {
      throw createHttpError('Cancha no encontrada', 404);
    }

    const dataToUpdate = {};

    if (payload.name !== undefined) {
      if (!String(payload.name).trim()) {
        throw createHttpError('El nombre de la cancha no puede estar vacío', 400);
      }
      dataToUpdate.name = String(payload.name).trim();
    }

    if (payload.sport !== undefined) {
      if (!String(payload.sport).trim()) {
        throw createHttpError('El deporte no puede estar vacío', 400);
      }
      dataToUpdate.sport = String(payload.sport).trim();
    }

    if (payload.surface !== undefined) {
      dataToUpdate.surface = payload.surface ? String(payload.surface).trim() : null;
    }

    if (payload.hourly_rate !== undefined) {
      dataToUpdate.hourly_rate = parsePrice(payload.hourly_rate);
    }

    if (payload.is_active !== undefined) {
      dataToUpdate.is_active = parseBooleanFilter(payload.is_active);
    }

    return courtRepository.update(courtId, dataToUpdate);
  },

  async deleteCourt(id) {
    const courtId = parseCourtId(id);
    const deleted = await courtRepository.remove(courtId);
    if (!deleted) {
      throw createHttpError('Cancha no encontrada', 404);
    }
    return deleted;
  },
};

export default courtService;