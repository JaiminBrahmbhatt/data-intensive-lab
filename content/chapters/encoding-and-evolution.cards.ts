import { Flashcard } from "@/components/flashcards/flashcard-logic";

export const encodingAndEvolutionFlashcards: Flashcard[] = [
  {
    id: "encoding",
    term: "Encoding (serialization)",
    definition:
      "Translating an in-memory representation of data — objects, structs — into a sequence of bytes suitable for writing to a file or sending over a network, and the reverse translation (decoding) back into an in-memory form.",
  },
  {
    id: "language-specific-format",
    term: "Language-specific serialization format",
    definition:
      "A built-in encoding (Java's Serializable, Python's pickle, Ruby's Marshal) tied to one language, often insecure to decode from an untrusted source since decoding can instantiate arbitrary classes named in the byte stream.",
  },
  {
    id: "self-describing-format",
    term: "Self-describing format",
    definition:
      "A format like JSON or XML where every value is tagged with its field name directly in the document, letting a reader parse the structure without external information, even though no schema enforces which fields must be present.",
  },
  {
    id: "tagged-field-encoding",
    term: "Tagged-field encoding",
    definition:
      "The Thrift/Protocol Buffers approach of encoding each field as a numeric tag plus a type marker and value, never the field name, so a decoder can skip a tag it doesn't recognize using the type marker to know how many bytes to skip.",
  },
  {
    id: "required-field",
    term: "Required field",
    definition:
      "A field a schema promises will be present in every encoded record; in Thrift and Protocol Buffers a required field can never later be removed or made optional without breaking code still compiled against a schema that demands it.",
  },
  {
    id: "avro-schema-resolution",
    term: "Avro schema resolution",
    definition:
      "The process by which Avro reconciles a reader's schema against a writer's schema at read time, matching fields by name, filling in default values for fields the reader expects but the writer didn't produce, and dropping fields the writer produced that the reader doesn't ask for.",
  },
  {
    id: "schema-registry",
    term: "Schema registry",
    definition:
      "A shared service that stores schema versions (often keyed by a short id embedded in each message) and can check whether a new schema is compatible with versions already in use before it's deployed.",
  },
  {
    id: "backward-compatibility",
    term: "Backward compatibility (dataflow sense)",
    definition:
      "The property that code still running against an older schema can successfully read data produced by a newer schema — the property JSON only guarantees for pure field additions, tagged-field formats extend to non-required removals, and Avro extends to any removal but only additions carrying a default value.",
  },
  {
    id: "rest",
    term: "REST",
    definition:
      "An architectural style layered on HTTP where resources are addressed by URLs and manipulated with standard verbs (GET, POST, PUT, DELETE), typically carrying JSON bodies, leaning on existing web tooling and conventions.",
  },
  {
    id: "message-broker",
    term: "Message broker",
    definition:
      "An intermediary a sender publishes messages to, which holds and later delivers them to one or more consumers, decoupling sender from receiver, buffering load spikes, and allowing redelivery if a consumer crashes before acknowledging a message.",
  },
];
