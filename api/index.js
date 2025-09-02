// api/index.js - This file should be in your ROOT directory
// This redirects all API requests to your Express app

import app from '../Backend/index.js';

export default async (req, res) => {
    // Convert Vercel's request to work with Express
    await app(req, res);
};