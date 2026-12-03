import bookingService from '../services/bookingService.js';

function handleError(res, error, fallbackMessage) {
  if (error.statusCode) {
    return res.status(error.statusCode).json({ error: error.message });
  }
  console.error(fallbackMessage, error);
  return res.status(500).json({ error: fallbackMessage });
}

const bookingController = {
  async getAll(req, res) {
    try {
      const { court_id, user_id, booking_date, status } = req.query;
      const bookings = await bookingService.getAllBookings({
        court_id,
        user_id,
        booking_date,
        status,
      });
      return res.status(200).json({ bookings });
    } catch (error) {
      return handleError(res, error, 'Error al obtener las reservas');
    }
  },

  async getById(req, res) {
    try {
      const booking = await bookingService.getBookingById(req.params.id, req.user);
      return res.status(200).json({ booking });
    } catch (error) {
      return handleError(res, error, 'Error al obtener la reserva');
    }
  },

  async availability(req, res) {
    try {
      const court_id = req.params.id || req.query.court_id;
      const { date } = req.query;
      const result = await bookingService.getCourtAvailability({ court_id, date });
      return res.status(200).json(result);
    } catch (error) {
      return handleError(res, error, 'Error al consultar la disponibilidad');
    }
  },

  async create(req, res) {
    try {
      const booking = await bookingService.createBooking(req.user, req.body);
      return res.status(201).json({
        message: 'Reserva creada correctamente',
        booking,
      });
    } catch (error) {
      return handleError(res, error, 'Error al crear la reserva');
    }
  },

  async cancel(req, res) {
    try {
      const booking = await bookingService.cancelBooking(req.params.id, req.user);
      return res.status(200).json({
        message: 'Reserva cancelada correctamente',
        booking,
      });
    } catch (error) {
      return handleError(res, error, 'Error al cancelar la reserva');
    }
  },
};

export default bookingController;