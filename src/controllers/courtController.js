import courtService from '../services/courtService.js';

function handleError(res, error, fallbackMessage) {
  if (error.statusCode) {
    return res.status(error.statusCode).json({ error: error.message });
  }
  console.error(fallbackMessage, error);
  return res.status(500).json({ error: fallbackMessage });
}

const courtController = {
  async getAll(req, res) {
    try {
      const { sport, is_active } = req.query;
      const courts = await courtService.getAllCourts({ sport, is_active });
      return res.status(200).json({ courts });
    } catch (error) {
      return handleError(res, error, 'Error al obtener las canchas');
    }
  },

  async getById(req, res) {
    try {
      const court = await courtService.getCourtById(req.params.id);
      return res.status(200).json({ court });
    } catch (error) {
      return handleError(res, error, 'Error al obtener la cancha');
    }
  },

  async create(req, res) {
    try {
      const court = await courtService.createCourt(req.body);
      return res.status(201).json({
        message: 'Cancha creada correctamente',
        court,
      });
    } catch (error) {
      return handleError(res, error, 'Error al crear la cancha');
    }
  },

  async update(req, res) {
    try {
      const court = await courtService.updateCourt(req.params.id, req.body);
      return res.status(200).json({
        message: 'Cancha actualizada correctamente',
        court,
      });
    } catch (error) {
      return handleError(res, error, 'Error al actualizar la cancha');
    }
  },

  async remove(req, res) {
    try {
      await courtService.deleteCourt(req.params.id);
      return res.status(200).json({
        message: 'Cancha eliminada correctamente',
      });
    } catch (error) {
      return handleError(res, error, 'Error al eliminar la cancha');
    }
  },
};

export default courtController;