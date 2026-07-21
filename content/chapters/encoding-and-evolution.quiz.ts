import { QuizQuestion } from "@/components/quiz/quiz-logic";

export const encodingAndEvolutionQuizQuestions: QuizQuestion[] = [
  {
    id: "ee-language-specific",
    prompt:
      "What is the main security risk of language-specific serialization formats like Java's Serializable or Python's pickle?",
    choices: [
      "They cannot represent numbers larger than 32 bits",
      "Decoding has to be able to instantiate arbitrary classes named in the byte stream, which lets crafted bytes make the decoder run unintended code",
      "They require a schema registry to decode any data at all",
      "They always transmit data in plaintext with no encoding",
    ],
    correctIndex: 1,
    explanation:
      "To reconstruct an object graph, the decoder has to be able to instantiate whatever classes the byte stream names. Bytes from an untrusted source can exploit that to make the decoder construct and run code the receiving program never intended to run.",
  },
  {
    id: "ee-json-self-describing",
    prompt:
      "In what sense is JSON 'self-describing,' and what's the limit of that self-description?",
    choices: [
      "Every value is tagged with its field name directly in the document, but there's no schema enforcing which fields exist or are required",
      "JSON embeds a full schema definition inside every document by default",
      "JSON automatically distinguishes integers from floating-point numbers with no ambiguity",
      "JSON documents include a checksum that detects any tampering",
    ],
    correctIndex: 0,
    explanation:
      "A JSON reader doesn't need outside information to at least parse the structure, since every value carries its field name in the text. But nothing in the format itself declares which fields must be present, so compatibility depends entirely on the reading code's own assumptions.",
  },
  {
    id: "ee-tagged-fields-skip",
    prompt:
      "How does a Protocol Buffers or Thrift decoder handle a field tag it doesn't recognize?",
    choices: [
      "It throws an error and stops decoding the entire record",
      "It looks up the tag in a schema registry over the network before continuing",
      "The type marker paired with the tag tells it exactly how many bytes to skip, so it can step over the unfamiliar field",
      "It assumes the field is a string and decodes it as text",
    ],
    correctIndex: 2,
    explanation:
      "Because each field's byte stream pairs its tag number with a compact type marker, a decoder that doesn't recognize a given tag still knows, from the type marker, exactly how many bytes that field occupies and can skip past it without understanding its meaning.",
  },
  {
    id: "ee-required-field-rule",
    prompt:
      "Why can a field marked 'required' in Thrift or Protocol Buffers never later be removed or turned optional?",
    choices: [
      "Required fields are stored in a completely different section of the byte stream",
      "Removing it would leave no way to compress the remaining fields",
      "Some code may still be compiled against a schema that demands the field be present, and that code will break on data missing it",
      "Required fields are the only ones that support default values",
    ],
    correctIndex: 2,
    explanation:
      "A required field is a promise that every encoded record includes it. As long as any deployed code is still compiled against a schema making that promise, dropping the field out of newly written data breaks that code's expectations.",
  },
  {
    id: "ee-avro-bytes",
    prompt:
      "What's distinctive about Avro's encoded bytes compared to JSON or Protocol Buffers?",
    choices: [
      "They contain field names, just like JSON",
      "They contain tag numbers for each field, just like Protocol Buffers",
      "They contain only the field values in schema-defined order, with no names or tags identifying which value is which",
      "They contain a full copy of both the reader's and writer's schema in every record",
    ],
    correctIndex: 2,
    explanation:
      "Avro drops field names and tag numbers alike — the bytes are just values concatenated in the exact order the schema lists them. That makes the encoding compact but means a reader needs the precise writer's schema to parse the bytes at all.",
  },
  {
    id: "ee-avro-schema-resolution",
    prompt:
      "How does Avro let a reader use a different schema version than the one data was written with?",
    choices: [
      "It re-encodes every record into JSON first, then decodes from JSON",
      "It walks the reader's and writer's schemas together, matching fields by name, filling in defaults for fields the reader expects but the writer didn't produce, and dropping fields the writer produced that the reader doesn't ask for",
      "It requires the reader's schema to be byte-for-byte identical to the writer's schema",
      "It stores a separate copy of the data for every schema version ever used",
    ],
    correctIndex: 1,
    explanation:
      "Avro's resolution process reconciles the reader's schema against the writer's schema by field name at read time, substituting default values where the reader expects a field absent from the writer's schema and ignoring fields the reader's schema doesn't ask for.",
  },
  {
    id: "ee-schema-merits",
    prompt:
      "According to the chapter, what's one concrete benefit a schema registry provides for schema-based formats like Avro?",
    choices: [
      "It automatically writes application code for you",
      "It can check whether a new schema version is compatible with versions still in use before that version is ever deployed, catching a breaking change at review time",
      "It eliminates the need to ever version a schema",
      "It removes the need for a schema in the first place",
    ],
    correctIndex: 1,
    explanation:
      "A schema registry can verify compatibility before a new schema is deployed, turning what would otherwise be a production incident discovered after the fact into something caught during review.",
  },
  {
    id: "ee-message-passing",
    prompt:
      "What advantage does message-passing dataflow (a sender publishing to a broker) have over a direct RPC call?",
    choices: [
      "It guarantees lower latency than any local function call",
      "The broker can buffer messages during a load spike and deliver the same message to multiple independent consumers without the sender needing to know who they are",
      "It removes the need for the message format to be backward or forward compatible",
      "It replaces the need for a database entirely",
    ],
    correctIndex: 1,
    explanation:
      "Because the sender doesn't wait on an immediate reply, the broker can absorb bursts of messages until consumers catch up, and it can deliver a single message to several independent, decoupled consumers — something a direct RPC call to one specific server doesn't provide.",
  },
];
