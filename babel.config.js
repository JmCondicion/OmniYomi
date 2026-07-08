module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'inline-import',
        {
          extensions: ['.sql'], // <-- Tells Babel to inline your .sql database migrations
        },
      ],
    ],
  };
};
  