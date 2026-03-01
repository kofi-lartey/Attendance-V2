import Joi from "joi"

export const checkInattendance = Joi.object({
    checkIn: Joi.string(),
    ID: Joi.string().required(),
    // Allow the fingerprint response, but don't make it 'required' 
    // so PIN-based login still works as a fallback.
    fingerprintBody: Joi.object().optional(),
    // IP: Joi.string(),
    staffID: Joi.string(),
    workID: Joi.string(),
    date: Joi.date(),
    images: Joi.string(),
    status: Joi.string()
        .valid('early', 'late', 'ontime'),
})

export const checkOutattendance = Joi.object({
    checkOut: Joi.string(),
    ID: Joi.string().required(),
    fingerprintBody: Joi.object().optional(),
    staffID: Joi.string(),
    workID: Joi.string(),
    date: Joi.date(),
    images: Joi.string()
})