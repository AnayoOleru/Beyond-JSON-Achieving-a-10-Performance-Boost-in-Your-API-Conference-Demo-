

const { performance } = require('perf_hooks');

/**
 * MessagePack
 */
const {
  encode: mpEncode,
  decode: mpDecode
} = require('@msgpack/msgpack');

/**
 * CBOR
 */
const {
  encode: cborEncode,
  decode: cborDecode
} = require('cbor-x');

/**
 * Avro
 */
const avro = require('avsc');

/**
 * Protobuf
 */
const protobuf = require('protobufjs/light');

/* -------------------------------------------------- */
/* BIG PAYLOAD */
/* -------------------------------------------------- */

function buildBigResponse() {
  return {
    userId: "45362",
    name: "John Doe",
    email: "john@example.com",
    preferences: {
      theme: "dark",
      notifications: true
    },
    transactions: Array.from({ length: 1000 }, (_, i) => ({
      id: `T${i}`,
      amount: Math.random() * 100,
      currency: "USD"
    }))
  };
}

const payload = buildBigResponse();

/* -------------------------------------------------- */
/* PROTOBUF SETUP */
/* -------------------------------------------------- */

const root = protobuf.Root.fromJSON({
  nested: {
    MyResponse: {
      fields: {
        userId: { type: "string", id: 1 },
        name: { type: "string", id: 2 },
        email: { type: "string", id: 3 }
      }
    }
  }
});

const ProtoMessage = root.lookupType("MyResponse");

/* -------------------------------------------------- */
/* AVRO SETUP */
/* -------------------------------------------------- */

const AvroType = avro.Type.forSchema({
  type: 'record',
  name: 'MyResponse',
  fields: [
    { name: 'userId', type: 'string' },
    { name: 'name', type: 'string' },
    { name: 'email', type: 'string' }
  ]
});

/* -------------------------------------------------- */
/* JSON */
/* -------------------------------------------------- */

const t1 = performance.now();

const jsonBytes = JSON.stringify(payload);
const jsonParsed = JSON.parse(jsonBytes);

const t2 = performance.now();

/* -------------------------------------------------- */
/* MESSAGEPACK */
/* -------------------------------------------------- */

const msgpackBytes = mpEncode(payload);
const msgpackParsed = mpDecode(msgpackBytes);

const t3 = performance.now();

/* -------------------------------------------------- */
/* PROTOBUF */
/* -------------------------------------------------- */

const protoBytes =
  ProtoMessage.encode(payload).finish();

const protoParsed =
  ProtoMessage.decode(protoBytes);

const t4 = performance.now();

/* -------------------------------------------------- */
/* AVRO */
/* -------------------------------------------------- */

const avroBytes =
  AvroType.toBuffer(payload);

const avroParsed =
  AvroType.fromBuffer(avroBytes);

const t5 = performance.now();

/* -------------------------------------------------- */
/* CBOR */
/* -------------------------------------------------- */

const cborBytes = cborEncode(payload);
const cborParsed = cborDecode(cborBytes);

const t6 = performance.now();

/* -------------------------------------------------- */
/* RESULTS */
/* -------------------------------------------------- */

console.log('----- Benchmark Results -----');

console.log(
  `JSON: ${(t2 - t1).toFixed(2)} ms`
);

console.log(
  `MessagePack: ${(t3 - t2).toFixed(2)} ms`
);

console.log(
  `Protobuf: ${(t4 - t3).toFixed(2)} ms`
);

console.log(
  `Avro: ${(t5 - t4).toFixed(2)} ms`
);

console.log(
  `CBOR: ${(t6 - t5).toFixed(2)} ms`
);

console.log('\n----- Payload Sizes -----');

console.log(
  `JSON Size: ${Buffer.byteLength(jsonBytes)} bytes`
);

console.log(
  `MessagePack Size: ${msgpackBytes.length} bytes`
);

console.log(
  `Protobuf Size: ${protoBytes.length} bytes`
);

console.log(
  `Avro Size: ${avroBytes.length} bytes`
);

console.log(
  `CBOR Size: ${cborBytes.length} bytes`
);