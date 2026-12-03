import bookingRepository from '../repositories/bookingRepository.js';
import courtRepository from '../repositories/courtRepository.js';

function createHttpError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function parsePositiveInt(value, fieldLabel) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw createHttpError(`${fieldLabel} debe ser un número entero positivo`, 400);
  }
  return parsed;
}

function normalizeDate(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') {
    throw createHttpError('La fecha de reserva (booking_date) es obligatoria', 400);
  }
  const trimmed = dateStr.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) {
    throw createHttpError('La fecha de reserva debe tener el formato YYYY-MM-DD', 400);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dateObj = new Date(Date.UTC(year, month - 1, day));

  if (
    dateObj.getUTCFullYear() !== year ||
    dateObj.getUTCMonth() !== month - 1 ||
    dateObj.getUTCDate() !== day
  ) {
    throw createHttpError('La fecha de reserva no es válida', 400);
  }

  return trimmed;
}

function parseTimeToMinutes(timeStr, fieldLabel) {
  if (!timeStr || typeof timeStr !== 'string') {
    throw createHttpError(`${fieldLabel} es obligatorio`, 400);
  }
  const trimmed = timeStr.trim();
  const match = /^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/.exec(trimmed);
  if (!match) {
    throw createHttpError(`${fieldLabel} debe tener el formato HH:MM o HH:MM:SS`, 400);
  }

  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  const seconds = match[3] ? Number(match[3]) : 0;
  const normalized = match[3] ? trimmed : `${trimmed}:00`;

  return {
    normalized,
    totalMinutes: hours * 60 + minutes + seconds / 60,
  };
}

const bookingService = {
  async getAllBookings({ court_id, user_id, booking_date, status } = {}) {
    const courtId = court_id !== undefined ? parsePositiveInt(court_id, 'court_id') : undefined;
    const userId = user_id !== undefined ? parsePositiveInt(user_id, 'user_id') : undefined;
    const bookingDate = booking_date !== undefined ? normalizeDate(booking_date) : undefined;

    let normalizedStatus;
    if (status !== undefined) {
      if (!['confirmed', 'cancelled'].includes(status)) {
        throw createHttpError('El estado debe ser confirmed o cancelled', 400);
      }
      normalizedStatus = status;
    }

    return bookingRepository.findAll({
      courtId,
      userId,
      bookingDate,
      status: normalizedStatus,
    });
  },

  async getBookingById(id, currentUser) {
    const bookingId = parsePositiveInt(id, 'El ID de la reserva');
    const booking = await bookingRepository.findById(bookingId);

    if (!booking) {
      throw createHttpError('Reserva no encontrada', 404);
    }

    if (currentUser.role !== 'admin' && booking.user_id !== currentUser.id) {
      throw createHttpError('No tenés permisos para ver esta reserva', 403);
    }

    return booking;
  },

  async getCourtAvailability({ court_id, date }) {
    const courtId = parsePositiveInt(court_id, 'court_id');
    const bookingDate = normalizeDate(date);

    const court = await courtRepository.findById(courtId);
    if (!court) {
      throw createHttpError('La cancha seleccionada no existe', 404);
    }

    const confirmedBookings = await bookingRepository.findAll({
      courtId,
      bookingDate,
      status: 'confirmed',
    });

    const bookedSlots = confirmedBookings.map((booking) => ({
      id: booking.id,
      start_time: booking.start_time,
      end_time: booking.end_time,
      status: booking.status,
    }));

    return {
      court_id: court.id,
      court_name: court.name,
      is_active: court.is_active,
      date: bookingDate,
      bookedSlots,
    };
  },

  async createBooking(currentUser, { court_id, booking_date, start_time, end_time }) {
    const courtId = parsePositiveInt(court_id, 'court_id');
    const bookingDate = normalizeDate(booking_date);
    const start = parseTimeToMinutes(start_time, 'start_time');
    const end = parseTimeToMinutes(end_time, 'end_time');

    if (end.totalMinutes <= start.totalMinutes) {
      throw createHttpError('La hora de fin (end_time) debe ser mayor que la hora de inicio (start_time)', 400);
    }

    const court = await courtRepository.findById(courtId);
    if (!court) {
      throw createHttpError('La cancha seleccionada no existe', 404);
    }

    if (!court.is_active) {
      throw createHttpError('La cancha seleccionada no está disponible actualmente', 400);
    }

    const overlapping = await bookingRepository.findOverlapping({
      courtId,
      bookingDate,
      startTime: start.normalized,
      endTime: end.normalized,
    });

    if (overlapping.length > 0) {
      throw createHttpError('Ya existe una reserva confirmada en ese horario para esta cancha', 409);
    }

    return bookingRepository.create({
      user_id: currentUser.id,
      court_id: courtId,
      booking_date: bookingDate,
      start_time: start.normalized,
      end_time: end.normalized,
      status: 'confirmed',
    });
  },

  async cancelBooking(id, currentUser) {
    const bookingId = parsePositiveInt(id, 'El ID de la reserva');
    const booking = await bookingRepository.findById(bookingId);

    if (!booking) {
      throw createHttpError('Reserva no encontrada', 404);
    }

    if (currentUser.role !== 'admin' && booking.user_id !== currentUser.id) {
      throw createHttpError('No tenés permisos para cancelar esta reserva', 403);
    }

    if (booking.status === 'cancelled') {
      throw createHttpError('La reserva ya se encuentra cancelada', 400);
    }

    return bookingRepository.updateStatus(bookingId, 'cancelled');
  },
};

export default bookingService;