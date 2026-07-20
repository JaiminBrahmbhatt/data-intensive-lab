import { Flashcard } from "@/components/flashcards/flashcard-logic";

export const dataModelsAndQueryLanguagesFlashcards: Flashcard[] = [
  {
    id: "object-relational-mismatch",
    term: "Object-relational mismatch",
    definition:
      "The translation gap between an application's in-memory objects, which can nest and reference each other freely, and the flat, normalized rows of a relational schema — usually bridged by application code or an ORM.",
  },
  {
    id: "embedding-vs-referencing",
    term: "Embedding vs. referencing",
    definition:
      "Two ways a document model can represent a related record: embedding copies it directly inside the parent document (fast to read together, but duplicated if shared), while referencing stores just an ID and looks it up separately (avoids duplication, costs a second lookup).",
  },
  {
    id: "many-to-one",
    term: "Many-to-one relationship",
    definition:
      "A relationship where many records point to one shared record (e.g. many recipes reference the same ingredient). Normalizing this shared record out avoids storing duplicate copies that could drift out of sync.",
  },
  {
    id: "many-to-many",
    term: "Many-to-many relationship",
    definition:
      "A relationship where records on both sides can be linked to multiple records on the other side. Relational databases represent this with a join table; document databases tend to need references rather than embedding once relationships become many-to-many.",
  },
  {
    id: "object-relational-mapping",
    term: "Object-relational mapping (ORM)",
    definition:
      "A library that automates translating between an application's in-memory objects and relational rows — converting rows into objects on read and splitting objects back into rows on write — without eliminating the underlying object-relational mismatch.",
  },
  {
    id: "declarative-query-language",
    term: "Declarative query language",
    definition:
      "A query language, like SQL, where the caller states what result is wanted rather than the exact steps to compute it, leaving the database's query planner free to choose (and change) an execution strategy.",
  },
  {
    id: "mapreduce-querying",
    term: "MapReduce querying",
    definition:
      "A query mechanism where the caller supplies a map function (to filter/transform records) and a reduce function (to aggregate results), giving fine-grained control at the cost of more code and less automatic query optimization than a declarative query.",
  },
  {
    id: "property-graph",
    term: "Property graph model",
    definition:
      "A graph data model where each vertex and each edge can carry an arbitrary set of key-value properties, and edges have a direction and a label describing the relationship they represent.",
  },
  {
    id: "cypher",
    term: "Cypher",
    definition:
      "A declarative query language for property graphs that lets a query describe patterns of vertices and edges to match, originally created for the Neo4j graph database.",
  },
  {
    id: "triple-store-sparql",
    term: "Triple-store and SPARQL",
    definition:
      "A data model that represents all facts uniformly as (subject, predicate, object) triples; SPARQL is a declarative query language for pattern-matching over data stored this way.",
  },
];
