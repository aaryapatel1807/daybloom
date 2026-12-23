"use strict";
/* Vercel serverless entry — all /api/* routes land here (see vercel.json). */
const { handler } = require("../backend/handler");
module.exports = handler;
