// Runs the functions in /api during `npm start`. Not part of the build.
const express = require('express');

module.exports = (app) => {
  app.all('/api/tmdb', require('../api/tmdb'));
  app.all('/api/recommend', express.json(), require('../api/recommend'));
};
