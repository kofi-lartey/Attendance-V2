import {
    generateRegistrationOptions,
    verifyRegistrationResponse
} from '@simplewebauthn/server';

// These must be consistent across your app
const rpName = 'Attendance System';
const rpID = 'localhost'; // Change to your domain in production (e.g., 'app.yoursite.com')
const origin = `http://${rpID}:5173`; // Your React Frontend URL

export const prepareRegistration = async (user) => {
    return await generateRegistrationOptions({
        rpName,
        rpID,
        userID: user._id.toString(),
        userName: user.email,
        attestationType: 'none',
        authenticatorSelection: {
            residentKey: 'preferred',
            userVerification: 'preferred',
            authenticatorAttachment: 'platform', // This forces 'Fingerprint/FaceID' on the device
        },
    });
};

export const validateRegistration = async (registrationBody, expectedChallenge) => {
    return await verifyRegistrationResponse({
        response: registrationBody,
        expectedChallenge,
        expectedOrigin: origin,
        expectedRPID: rpID,
    });
};

export const prepareLogin = async (user) => {
    return await generateAuthenticationOptions({
        rpID: 'localhost',
        // We tell the browser: "Only allow the specific finger we registered before"
        allowCredentials: [{
            id: user.fingerprint.credentialID,
            type: 'public-key',
            transports: ['internal'], // Forces the built-in sensor (TouchID/Windows Hello)
        }],
        userVerification: 'preferred',
    });
};

export const validateLogin = async (body, expectedChallenge, publicKey, counter) => {
    return await verifyAuthenticationResponse({
        response: body,
        expectedChallenge,
        expectedOrigin: `http://localhost:5173`,
        expectedRPID: 'localhost',
        authenticator: {
            credentialID: body.id,
            credentialPublicKey: publicKey,
            counter: counter,
        },
    });
};