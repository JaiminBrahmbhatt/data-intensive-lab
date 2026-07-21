import { QuizQuestion } from "@/components/quiz/quiz-logic";

export const futureOfDataSystemsQuizQuestions: QuizQuestion[] = [
  {
    id: "fds-data-integration",
    prompt:
      "Per the chapter's Data Integration section, what's the core problem with an application writing directly to a primary database, a search index, and an analytics store as three separate calls on every write, and what does the log-derivation pattern do instead?",
    choices: [
      "If one of the three calls fails after another has succeeded, the systems silently disagree about what happened; deriving every system's state by consuming one shared, ordered log instead means every consumer eventually converges on the same facts, even if some are currently behind",
      "There is no real problem with separate writes as long as each individual call succeeds quickly",
      "The log-derivation pattern requires removing all but one of the specialized systems entirely",
      "Separate writes are only a problem if the three systems are hosted on different physical machines",
    ],
    correctIndex: 0,
    explanation:
      "The chapter describes dual/triple writes as fragile because a partial failure leaves systems silently disagreeing, while deriving each system's state from one ordered log means every consumer converges on the same facts even when one is currently behind.",
  },
  {
    id: "fds-composing-storage",
    prompt:
      "In the chapter's library example (and the accompanying diagram), what does it mean for the search index, availability cache, circulation analytics table, and 'My Loans' view to each be 'derived' from the event log?",
    choices: [
      "Each view is entirely rebuilt by replaying the log's events, is optimized for a different access pattern, and is not itself the authoritative source of truth — the log is",
      "Each view writes back to the log after computing its own result, making all four equally authoritative",
      "The four views are actually copies of each other kept in sync by direct connections between them",
      "Only the search index is derived; the other three are written to directly by the application",
    ],
    correctIndex: 0,
    explanation:
      "The chapter describes all four views as rebuilt by replaying the same log, each optimized for a different access pattern, with the log itself — not any of the views — as the authoritative source.",
  },
  {
    id: "fds-dataflow-observing",
    prompt:
      "According to 'Designing applications around dataflow' and 'Observing derived state,' how does an application built around dataflow typically answer a question, compared to a traditional one-time query?",
    choices: [
      "It maintains its own small view by continuously consuming relevant events from a stream, and can let interested parties subscribe to updates as they happen rather than requiring repeated on-demand queries",
      "It still queries every other service directly on each request, but simply caches the result for a few milliseconds",
      "It requires a human to manually refresh each derived view on a fixed daily schedule",
      "It eliminates the need for any local state, always fetching a fresh answer from the primary database",
    ],
    correctIndex: 0,
    explanation:
      "The chapter contrasts stitching together answers from several services on every request with maintaining a local view from a consumed stream and subscribing to updates instead of re-polling.",
  },
  {
    id: "fds-end-to-end",
    prompt:
      "In the chapter's photo-backup example, why isn't an 'upload complete' response from the storage service, combined with reliable delivery at lower layers, sufficient to know the backup genuinely succeeded?",
    choices: [
      "Each lower layer only verifies its own narrower job (like transferring bytes intact for one hop), not the end-to-end outcome the application actually needs — only comparing a hash computed by the phone before upload against a hash of what was actually stored, at the two true endpoints, can confirm that",
      "Lower network layers never perform any error checking at all, so nothing about the transfer is ever verified",
      "The storage service is incapable of ever returning a success response",
      "End-to-end verification is only relevant to financial transactions, not file uploads",
    ],
    correctIndex: 0,
    explanation:
      "The chapter's end-to-end argument is that intermediate layers each check only their own hop, so only the two true endpoints — comparing hashes before upload and after storage — can verify the outcome the application actually cares about.",
  },
  {
    id: "fds-enforcing-constraints",
    prompt:
      "In the chapter's example of two members trying to check out a library's last remaining physical copy at nearly the same moment, how does routing all events about that copy through a single log partition enforce the 'only one member at a time' constraint?",
    choices: [
      "Whichever checkout event is appended to that partition first is unambiguously first, so a later conflicting checkout can be rejected because it arrives already knowing an earlier event came before it — without needing every branch terminal to coordinate with each other in real time",
      "It works by having every branch terminal independently guess whether the book is available, then average their guesses",
      "It requires physically locking every book in the library whenever any checkout is attempted anywhere",
      "Routing events through one partition has no effect on which checkout succeeds; that's decided randomly",
    ],
    correctIndex: 0,
    explanation:
      "The chapter explains that funneling events for one copy through a single ordering point makes 'what happened first' unambiguous, so a conflicting later event can be rejected without real-time coordination between terminals.",
  },
  {
    id: "fds-timeliness-integrity",
    prompt:
      "How does the chapter distinguish timeliness from integrity, and why does it treat integrity failures as the more serious of the two?",
    choices: [
      "Timeliness is about how promptly a system reflects an already-happened write (tolerable to relax briefly); integrity is about whether data is ever wrong, duplicated, or contradictory, and an integrity failure corrupts every other view derived from the same log, typically requiring a full replay to fix rather than a quick patch",
      "Timeliness and integrity mean exactly the same thing and are used interchangeably in the chapter",
      "Integrity is only about how fast a query returns, while timeliness is about whether the answer is ever wrong",
      "The chapter argues integrity failures are always trivial to fix and therefore less serious than timeliness gaps",
    ],
    correctIndex: 0,
    explanation:
      "The chapter defines timeliness as promptness and integrity as correctness/non-corruption, and argues integrity failures are worse because they propagate into every view derived from the same log and usually require a full replay to fix.",
  },
  {
    id: "fds-trust-but-verify",
    prompt:
      "What does the chapter's library reconciliation example illustrate about the 'trust but verify' idea?",
    choices: [
      "Independently recomputing the 'copies currently checked out' count from a full log replay and comparing it against the live cache can surface a broken derivation pipeline (a dropped event, a stalled consumer) before a member ever notices something is wrong",
      "Once a derivation pipeline's logic has been reviewed and looks correct, it never needs to be checked again",
      "Trust but verify means the availability cache should be deleted and never rebuilt from the log",
      "Reconciliation jobs are only useful for detecting hardware failures, not logic bugs",
    ],
    correctIndex: 0,
    explanation:
      "The chapter's reconciliation example is exactly an independent check — recomputing from the log and comparing against the live cache — that catches a broken pipeline before it causes visible harm.",
  },
  {
    id: "fds-ethics",
    prompt:
      "According to 'Doing the Right Thing,' what do the chapter's discussions of predictive analytics and of privacy/tracking have in common?",
    choices: [
      "In both cases, the same log-and-derived-views architecture that enables useful outcomes (automated decisions, personalization) also creates real risk (reinforcing historical bias through feedback loops, enabling repurposed surveillance) unless the organization deliberately builds in scrutiny, restraint, and visibility for the people affected",
      "Predictive analytics and privacy tracking are described as entirely unrelated concerns with no shared architecture or risk",
      "The chapter concludes that predictive models should never be built under any circumstances",
      "The chapter argues that data collected for one purpose can never technically be repurposed for another",
    ],
    correctIndex: 0,
    explanation:
      "The chapter ties both discussions back to the same architecture: the log-and-derived-views design that makes useful automation and personalization possible is the same design that makes bias reinforcement and repurposed tracking possible, unless deliberately guarded against.",
  },
];
