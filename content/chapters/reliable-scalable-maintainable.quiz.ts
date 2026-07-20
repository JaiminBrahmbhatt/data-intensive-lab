import { QuizQuestion } from "@/components/quiz/quiz-logic";

export const reliableScalableMaintainableQuizQuestions: QuizQuestion[] = [
  {
    id: "rsm-thinking-about-data-systems",
    prompt:
      "Why do modern data-intensive applications tend to be built from several specialized pieces (database, cache, search index, message queue) instead of one general-purpose tool?",
    choices: [
      "Because a single database can never store more than a few gigabytes",
      "Because no individual tool handles every access pattern well, so applications compose several specialized tools behind an API that hides which one serves a given request",
      "Because regulations require separating storage from computation",
      "Because caches and databases cannot run on the same network",
    ],
    correctIndex: 1,
    explanation:
      "Different tools are optimized for different access patterns (fast lookups, full-text search, high write throughput). Applications typically combine several of them behind application code, so from the outside it looks like one coherent data system.",
  },
  {
    id: "rsm-reliability-fault-vs-failure",
    prompt:
      "What is the distinction between a 'fault' and a 'failure' in a reliable system's vocabulary?",
    choices: [
      "They are two words for the same thing",
      "A fault is one component deviating from its spec; a failure is the system as a whole stopping providing the required service. A fault-tolerant system is built to prevent faults from causing failures",
      "A failure always causes a fault, never the other way around",
      "A fault only refers to hardware problems and a failure only refers to software problems",
    ],
    correctIndex: 1,
    explanation:
      "Fault-tolerant design assumes faults will happen — a disk will fail, a process will crash — and builds in mechanisms so that individual faults don't cascade into the whole system failing.",
  },
  {
    id: "rsm-reliability-human-errors",
    prompt:
      "Since humans are a leading cause of outages, which combination of measures best reduces the impact of human error according to the chapter?",
    choices: [
      "Removing all human access to production systems",
      "Well-designed abstractions and APIs that guide correct usage, sandbox environments for safely testing changes, automated testing, easy rollback, and good monitoring",
      "Requiring every change to be approved by at least five engineers",
      "Relying on hardware redundancy, since it also protects against human mistakes",
    ],
    correctIndex: 1,
    explanation:
      "Because human error can't be eliminated, the practical approach is to design systems and processes that make mistakes less likely and, when they do happen, cheap to detect and reverse.",
  },
  {
    id: "rsm-scalability-describing-load",
    prompt:
      "Why is 'requests per second' not always a sufficient way to describe the load on a system?",
    choices: [
      "Requests per second cannot be measured accurately",
      "The right load parameters depend on the system's architecture — for a database, the ratio of reads to writes may matter more; for a chat feature, the number of simultaneously active connections may matter more",
      "Only throughput, never request rate, is a valid load parameter",
      "Load parameters are irrelevant once a system is deployed",
    ],
    correctIndex: 1,
    explanation:
      "Describing load requires picking parameters relevant to the specific system's bottlenecks. A single generic number rarely captures what will actually strain a given architecture.",
  },
  {
    id: "rsm-scalability-percentiles",
    prompt:
      "Why do engineers typically look at response time percentiles (like p95 or p99) instead of just the average response time?",
    choices: [
      "Percentiles are easier to compute than an average",
      "The average can hide how bad the experience is for a meaningful slice of requests; percentiles show how many requests experience response times at or below a given threshold, exposing the slow tail that an average smooths over",
      "Percentiles and averages always give the same number for skewed distributions",
      "Regulators require percentile reporting for all web services",
    ],
    correctIndex: 1,
    explanation:
      "A handful of very slow requests can pull an average up without most users noticing anything, or can be masked entirely by many fast requests. High percentiles (the 'tail') reveal how the slowest requests actually behave.",
  },
  {
    id: "rsm-scalability-tail-amplification",
    prompt:
      "In a request that requires calling several backend services, why does high-percentile latency matter more as the number of backend calls grows?",
    choices: [
      "Because each additional call makes every other call faster",
      "Because the overall request only finishes once all the backend calls finish, so even a small chance that any single call is slow compounds across many calls, making a slow response more likely the more calls are involved",
      "Because backend calls are always made in parallel and never affect the response time",
      "Because adding backend calls always reduces the number of database queries needed",
    ],
    correctIndex: 1,
    explanation:
      "This is sometimes called tail latency amplification: if each of several calls independently has, say, a 1% chance of being slow, the chance that at least one of them is slow rises quickly as more calls are added to a single request.",
  },
  {
    id: "rsm-scalability-scaling-approaches",
    prompt:
      "What is the key practical difference between scaling up (vertical scaling) and scaling out (horizontal scaling)?",
    choices: [
      "Scaling up adds more machines; scaling out buys a more powerful single machine",
      "Scaling up moves work to a single, more powerful machine; scaling out distributes the same load across many smaller machines, which is usually simpler for stateless services than for systems that hold state",
      "They are two names for exactly the same technique",
      "Scaling out is only possible for read-only workloads",
    ],
    correctIndex: 1,
    explanation:
      "Scaling up is conceptually simple but has a ceiling and a single point of failure. Scaling out avoids that ceiling but distributing state across many machines introduces real complexity, which is why stateless components are far easier to scale out than stateful ones.",
  },
  {
    id: "rsm-maintainability-three-principles",
    prompt:
      "The chapter groups maintainability concerns into three design principles. What are they, and what does each one address?",
    choices: [
      "Speed, cost, and popularity",
      "Operability (making a system easy to keep running smoothly), simplicity (managing complexity through good abstractions), and evolvability (making it easy to adapt the system as requirements change)",
      "Security, scalability, and portability",
      "Documentation, testing, and marketing",
    ],
    correctIndex: 1,
    explanation:
      "Most of a system's lifetime cost is spent in maintenance rather than initial development, so these three principles are aimed at minimizing the pain of running, understanding, and changing a system over time.",
  },
];
