
import { Attendee } from '../models/attendeeModel.js';
import { prepareLogin, prepareRegistration, validateLogin, validateRegistration } from '../utils/webauthn.js';


export const getRegistrationOptions = async (req, res) => {
    try {
        const { staffID } = req.params;
        const user = await Attendee.findOne({ staffID });

        if (!user) {
            return res.status(404).json({ message: "Staff member not found" });
        }

        // Generate the options (the "Challenge")
        const options = await prepareRegistration(user);

        // Save challenge to the user record temporarily
        user.fingerprint.currentChallenge = options.challenge;
        await user.save();

        return res.json(options);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

export const verifyRegistration = async (req, res) => {
    try {
        const { staffID, registrationBody } = req.body;
        const user = await Attendee.findOne({ staffID });

        if (!user || !user.fingerprint.currentChallenge) {
            return res.status(400).json({ message: "Registration session expired" });
        }

        // Verify the response from the browser
        const verification = await validateRegistration(
            registrationBody, 
            user.fingerprint.currentChallenge
        );

        if (verification.verified) {
            const { registrationInfo } = verification;
            
            // Store the permanent cryptographic keys
            user.fingerprint.registered = true;
            user.fingerprint.credentialID = registrationInfo.credentialID;
            user.fingerprint.publicKey = registrationInfo.credentialPublicKey;
            user.fingerprint.counter = registrationInfo.counter;
            user.fingerprint.currentChallenge = null; // Clear the challenge
            
            await user.save();
            return res.status(200).json({ message: "Fingerprint linked successfully!" });
        }

        return res.status(400).json({ message: "Fingerprint verification failed" });
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
};

// STEP 1: Start Login (Staff enters their ID/Email)
export const getLoginOptions = async (req, res) => {
    try {
        const { staffID } = req.params;
        const user = await Attendee.findOne({ staffID });

        if (!user || !user.fingerprint.registered) {
            return res.status(400).json({ message: "Fingerprint not registered for this staff" });
        }

        const options = await prepareLogin(user);
        
        user.fingerprint.currentChallenge = options.challenge;
        await user.save();

        res.json(options);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// STEP 2: Verify Login (Staff touches sensor)
export const verifyLogin = async (req, res) => {
    try {
        const { staffID, authenticationBody } = req.body;
        const user = await Attendee.findOne({ staffID });

        const verification = await validateLogin(
            authenticationBody,
            user.fingerprint.currentChallenge,
            user.fingerprint.publicKey,
            user.fingerprint.counter
        );

        if (verification.verified) {
            // Update the counter to prevent replay attacks
            user.fingerprint.counter = verification.authenticationInfo.newCounter;
            user.fingerprint.currentChallenge = null;
            await user.save();

            // SUCCESS: You can now trigger your check-in logic here!
            return res.status(200).json({ message: "Check-in successful!", staff: user.fullName });
        }

        res.status(400).json({ message: "Invalid fingerprint" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};