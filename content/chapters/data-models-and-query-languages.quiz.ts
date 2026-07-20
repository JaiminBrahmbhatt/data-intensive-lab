import { QuizQuestion } from "@/components/quiz/quiz-logic";

export const dataModelsAndQueryLanguagesQuizQuestions: QuizQuestion[] = [
  {
    id: "dmql-object-relational-mismatch",
    prompt:
      "What does the term 'object-relational mismatch' refer to?",
    choices: [
      "The fact that relational databases are slower than object stores",
      "The translation effort needed between an application's in-memory objects (with nested structures and references) and the flat, normalized rows and tables of a relational schema",
      "A bug that occurs when two ORMs are used in the same project",
      "The inability of relational databases to store numbers and strings",
    ],
    correctIndex: 1,
    explanation:
      "Application code typically works with objects that can nest and reference other objects freely. Relational tables store flat rows connected by keys, so an application-side or ORM layer has to translate between the two shapes on every read and write.",
  },
  {
    id: "dmql-one-to-many",
    prompt:
      "A movie has many cast members, and a movie has exactly one director. Which statement best describes how a document model typically handles these two relationships?",
    choices: [
      "Both relationships must be stored in separate join tables",
      "The one-to-many cast list is naturally embedded as an array within the movie document, while the director is often better handled as a reference if the same person appears in many movies",
      "Document databases cannot express one-to-many relationships at all",
      "Both relationships require exactly the same treatment: embedding",
    ],
    correctIndex: 1,
    explanation:
      "Embedding works well for data that is only ever accessed together with its parent, like a movie's list of cast members. Data referenced from many places, like a director who directed several movies, is usually better kept as a separate document referenced by ID so an update doesn't have to be repeated everywhere.",
  },
  {
    id: "dmql-many-to-many",
    prompt:
      "Why do many-to-many relationships tend to push a document database design back toward something that looks relational?",
    choices: [
      "Because document databases cannot store arrays",
      "Because if a piece of data (like a tag or category) is referenced by many different documents, embedding it everywhere duplicates it and makes updates inconsistent, so it ends up as a separately stored, referenced record much like a normalized row",
      "Because many-to-many relationships are illegal in JSON",
      "Because document databases require a fixed schema for every field",
    ],
    correctIndex: 1,
    explanation:
      "Once a related record needs to be reached from many different parent documents, keeping one authoritative copy and referencing it avoids duplicate, drifting copies — which is the same motivation behind normalization in the relational model.",
  },
  {
    id: "dmql-relational-vs-document-today",
    prompt:
      "Which factor most commonly favors choosing a document model over a relational model for a given part of an application today?",
    choices: [
      "The data has a simple, self-contained tree structure that is usually read and written as a single unit, with few relationships to other records",
      "The data has many interconnected many-to-many relationships that need to be queried flexibly",
      "The application requires strict multi-record transactional guarantees across many different entities",
      "The schema needs to be enforced identically for every record for regulatory reasons",
    ],
    correctIndex: 0,
    explanation:
      "Document models shine when a record's natural shape is a self-contained tree that's usually fetched and stored whole. Heavily interconnected data, complex ad hoc queries across many entities, and strict cross-record transactions tend to favor the relational model instead.",
  },
  {
    id: "dmql-declarative-queries",
    prompt:
      "What is the key difference between a declarative query language like SQL and an imperative approach to fetching data?",
    choices: [
      "Declarative queries are always executed faster with no exceptions",
      "A declarative query states what result is wanted and lets the database decide how to obtain it, while imperative code specifies the exact step-by-step procedure to produce that result",
      "Imperative code cannot filter or sort data",
      "Declarative queries can only be used for read operations, never inserts or updates",
    ],
    correctIndex: 1,
    explanation:
      "SQL describes the desired result set (e.g. which rows and columns) and leaves the database's query planner free to choose and even change the execution strategy, including using indexes, without the application code changing. Imperative code hardcodes a specific sequence of operations.",
  },
  {
    id: "dmql-mapreduce",
    prompt:
      "What is a notable practical drawback of MapReduce as a query mechanism compared to a declarative query language?",
    choices: [
      "MapReduce cannot process large volumes of data",
      "Expressing even a fairly simple query requires writing two coordinated functions (map and reduce), which is harder to write and harder for a query planner to optimize automatically than a single declarative expression",
      "MapReduce only works with relational databases",
      "MapReduce always returns unsorted results with no way to sort them",
    ],
    correctIndex: 1,
    explanation:
      "MapReduce gives an application fine-grained control by having it supply snippets of code, but that flexibility comes at the cost of needing more code for simple queries and reduced opportunity for the database to automatically optimize the query, since the logic is opaque custom code rather than a declared intent.",
  },
  {
    id: "dmql-graph-vs-triple-store",
    prompt:
      "What is the core structural difference between the property graph model (as used by Cypher) and the triple-store model (as used by SPARQL)?",
    choices: [
      "Property graphs cannot have edges with labels, while triple-stores can",
      "A property graph stores data as vertices and edges that can each carry arbitrary key-value properties, while a triple-store represents all facts uniformly as subject-predicate-object statements",
      "Triple-stores are a type of relational database with no support for joins",
      "There is no meaningful difference; they are two names for the same model",
    ],
    correctIndex: 1,
    explanation:
      "Property graphs attach arbitrary properties directly to vertices and edges. Triple-stores instead express everything, including what would be a vertex's own attributes, as individual (subject, predicate, object) triples, which is a more uniform but more verbose representation of the same kind of highly connected data.",
  },
  {
    id: "dmql-datalog",
    prompt:
      "What distinguishes a Datalog-style query from a typical SQL query when it comes to expressing multi-step relationships, such as 'find everything reachable by following a chain of connections'?",
    choices: [
      "Datalog cannot express any query that SQL can express",
      "Datalog lets you define reusable rules that can refer to each other (including themselves), which makes recursive, multi-hop traversals easy to express as a small set of rules rather than a long chain of repeated joins",
      "Datalog only works on data stored as JSON documents",
      "Datalog is a purely imperative, step-by-step language like a general-purpose programming language",
    ],
    correctIndex: 1,
    explanation:
      "Datalog builds up query logic from small, composable, potentially self-referential rules. This makes it well suited to recursive graph traversals — following a chain of relationships an arbitrary number of steps deep — which is awkward to express as a fixed number of SQL joins.",
  },
];
