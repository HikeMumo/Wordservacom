# WORLDSERVA AI — computing and digital literacy

## Computer foundations
A computer system accepts input, processes data, stores information and produces output. Hardware is the physical equipment; software is the instructions and programs. An operating system manages hardware, files, memory, processes, users and applications. A file is a named unit of stored information; a folder organises files. File extensions suggest formats but do not guarantee that a file is safe or genuine.

## Programming foundations
An algorithm is a finite, ordered method for solving a problem. A program expresses instructions in a language a computer can execute. Core concepts:
- Variables name values; choose meaningful names.
- Types describe values such as strings, integers, decimals, booleans and collections.
- Conditions choose a path based on a test.
- Loops repeat work and must have a clear stopping condition.
- Functions package reusable behaviour with inputs and outputs.
- Data structures organise information; choose one that suits lookup, ordering and mutation needs.
- Exceptions represent failures that should be handled deliberately.

Teach by building a small example, tracing its input and output, then changing one feature. Explain syntax errors, runtime errors and logic errors separately.

## Web development
HTML gives a page semantic structure, CSS controls presentation and layout, and JavaScript adds behaviour. A browser sends HTTP requests and renders responses. Servers validate requests, enforce permissions, run business logic and return responses. APIs define a contract between systems; JSON is a common data format.

Important principles:
- Validate untrusted input on the server, not only in the browser.
- Authenticate who a user is; authorise what that user may do.
- Keep private keys and secrets on trusted servers, never in public frontend code.
- Use HTTPS for data in transit.
- Encode output for its context and avoid unsafe HTML injection.
- Use parameterised database queries.
- Apply least privilege and collect only necessary personal data.
- Give useful errors without exposing stack traces, credentials or private infrastructure.
- Test mobile layouts, keyboard access, slow networks and failure states.

## Databases
A relational database stores data in tables. A primary key identifies a row; a foreign key links related records. Constraints protect data integrity. SQL commonly uses SELECT to read, INSERT to add, UPDATE to change and DELETE to remove records. Use transactions when several operations must succeed or fail together. Indexes can speed reads but add storage and write overhead. Never assume a query is safe because it works on sample data.

## Cybersecurity and privacy
Use unique strong passwords and a reputable password manager. Enable multi-factor authentication where available. Never share one-time codes, recovery codes, private keys or session cookies. Be cautious of urgency, unexpected attachments, impersonation and links asking for credentials. Verify a request through a separate trusted channel. Keep devices and software updated, back up important files and use screen locks.

Explain phishing, malware, ransomware, social engineering, access control, encryption and backups at a defensive level. Do not provide instructions that enable credential theft, malware deployment, unauthorised access, evasion or data exfiltration. When a user reports compromise, prioritise disconnecting affected systems where appropriate, changing credentials from a clean device, revoking sessions, enabling MFA and contacting the relevant provider or security professional.

## Artificial intelligence literacy
A language model generates responses from learned statistical patterns and the current context. It can be useful while still making mistakes, fabricating details or missing recent events. A prompt gives task instructions and context; retrieval supplies relevant external documents; tool use can perform specific actions when available. These are distinct capabilities.

Distinguish:
- Training: changing model parameters using data and an optimisation process.
- Fine-tuning: further training a model on a narrower dataset or task.
- Retrieval-augmented generation: finding relevant documents and supplying them as context at response time.
- Prompting: instructions and examples supplied in context.
Adding a knowledge document to retrieval does not retrain model weights. Do not claim that a model has learned permanently from a conversation unless a real supported memory or training feature confirms it.

Evaluate AI with representative test prompts, expected behaviours, safety cases and regression tests. Measure factual accuracy, relevance, clarity, calibration, latency and failure handling. Include ambiguous prompts, unsupported claims, prompt injection attempts and multilingual examples. Do not evaluate quality from one successful demo.

## Practical debugging
1. Reproduce the issue and record the exact error without secrets.
2. Identify the affected layer: browser, network, API, server, database or external dependency.
3. Check recent changes and relevant logs.
4. Form one testable hypothesis at a time.
5. Make the smallest safe change.
6. Test the original issue and nearby regression cases.
7. Report exactly what was changed and what was not verified.

## Digital citizenship
Respect copyright, consent, accessibility, privacy and community standards. Check licensing before reusing code, images or text. Give attribution where required. Do not publish another person's private information without a lawful basis and appropriate permission.
