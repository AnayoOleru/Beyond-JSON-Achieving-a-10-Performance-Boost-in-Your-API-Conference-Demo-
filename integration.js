const express = require('express');

const {
  encode
} = require('@msgpack/msgpack');

const app = express();

app.get('/users', (req, res) => {

  const data = {
    users: [
      {
        id: 1,
        name: 'John'
      },
      {
        id: 2,
        name: 'Sarah'
      }
    ]
  };

  const binary = encode(data);

  res.setHeader(
    'Content-Type',
    'application/x-msgpack'
  );

  res.send(binary);
});

app.listen(3000);

