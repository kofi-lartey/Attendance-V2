import Joi from "joi";

export const attendanceSchema = Joi.object({
    workID: Joi.string(),
    staffID: Joi.string(),
    fullName: Joi.string().required(),
    position: Joi.string().valid('CEO', 'CONSULTANT', 'DEVELOPER', 'MARKETING/SALES OFFICER', 'MARKETING/SALES LEAD', 'OPERATIONS LEAD', 'TECHNICAL LEAD', 'INTERN', 'SERVICE PERSONNEL').required(),
    email: Joi.string().required(),
    contact: Joi.string().required(),
    role: Joi.string()
        .valid('admin', 'member', 'visitor')
        .required(),
    // Add this to allow the fingerprint object in your Attendee document
    fingerprint: Joi.object({
        registered: Joi.boolean(),
        credentialID: Joi.string(),
        publicKey: Joi.string(),
        counter: Joi.number(),
        currentChallenge: Joi.string().allow(null)
    }).optional()
})

export const attendanceloginSchema = Joi.object({
    ID: Joi.string(),
    workID: Joi.string(),
    staffID: Joi.string(),
    fullName: Joi.string().required(),
    // Add this to allow the biometric data from the frontend
    fingerprintBody: Joi.object().optional()
})
