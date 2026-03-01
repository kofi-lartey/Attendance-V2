import express from 'express';
import { getLoginOptions, getRegistrationOptions, verifyRegistration, verifyLogin } from '../controllers/fingerprintController.js';



export const fingerPrintRouter = express.Router();

// Route 1: Get the "Challenge" from the server for registration
fingerPrintRouter.get('/fingerprint/register-options/:staffID', getRegistrationOptions);

// Route 2: Send the fingerprint data back to the server to save (verify registration)
fingerPrintRouter.post('/fingerprint/verify-registration', verifyRegistration);

// Route 3: Get login options (start fingerprint login)
fingerPrintRouter.post('/fingerprint/login-options/:staffID', getLoginOptions);

// Route 4: Verify fingerprint login
fingerPrintRouter.post('/fingerprint/verify-login', verifyLogin);

