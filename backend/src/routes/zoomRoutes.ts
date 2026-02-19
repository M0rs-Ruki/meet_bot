import { Router, type IRouter } from 'express';
import {
  zoomAuth,
  zoomCallback,
  zoomStatus,
  addMeeting,
  listMeetings,
} from '../controllers/zoomController';

const router: IRouter = Router();

router.get('/auth', zoomAuth);
router.get('/callback', zoomCallback);
router.get('/status', zoomStatus);
router.post('/meetings', addMeeting);
router.get('/meetings', listMeetings);

export default router;
