import { Router } from 'express';
import { GeocodeController } from '../controllers/geocode.controller';
import { rateLimitGeocode } from '../middleware/rateLimit';

const router = Router();
const geocodeController = new GeocodeController();

// Geocode single address
router.post('/address',
  rateLimitGeocode,
  geocodeController.geocodeAddress
);

// Batch geocode addresses
router.post('/batch',
  rateLimitGeocode,
  geocodeController.batchGeocodeAddresses
);

// Reverse geocode coordinates
router.get('/reverse/:lat/:lng',
  rateLimitGeocode,
  geocodeController.reverseGeocode
);

// Get geocoding cache stats
router.get('/cache/stats', geocodeController.getCacheStats);

// Clear geocoding cache (admin only)
router.delete('/cache', geocodeController.clearCache);

export default router;