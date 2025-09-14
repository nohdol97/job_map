import { Router } from 'express';
import { GeoController } from '../controllers/geo.controller';
import { validate } from '../middleware/validation.middleware';
import { geoValidation } from '../validators/geo.validation';
import { cacheMiddleware } from '../middleware/cache.middleware';

const router = Router();
const geoController = new GeoController();

// Geocoding routes
router.post('/geocode', validate(geoValidation.geocode), geoController.geocodeAddress);
router.post('/geocode/batch', validate(geoValidation.batchGeocode), geoController.batchGeocodeAddresses);
router.get('/reverse-geocode', validate(geoValidation.reverseGeocode), geoController.reverseGeocode);

// Map data routes
router.get('/clusters', cacheMiddleware(300), validate(geoValidation.getClusters), geoController.getMapClusters);
router.get('/bounds', validate(geoValidation.getBounds), geoController.getJobsInBounds);
router.get('/regions', cacheMiddleware(3600), geoController.getRegions);
router.get('/regions/:regionId/stats', cacheMiddleware(600), validate(geoValidation.getRegionStats), geoController.getRegionStatistics);

// Location search
router.get('/search', validate(geoValidation.searchLocation), geoController.searchLocation);
router.get('/nearby', validate(geoValidation.getNearby), geoController.getNearbyJobs);

// Admin routes for updating geocoding data
router.post('/update-coordinates', validate(geoValidation.updateCoordinates), geoController.updateCompanyCoordinates);

export default router;