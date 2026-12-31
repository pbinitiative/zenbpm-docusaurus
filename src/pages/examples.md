---
title: ZenBPM examples
description: Runnable ZenBPM examples - the code behind the Getting Started chapters and the how-to guides, complete processes and applications, and the VanillaBP adapter examples.
---

# Examples

Every example on this page is a folder on GitHub with a README that has the exact commands. Most are in the [zenbpm-examples](https://github.com/pbinitiative/zenbpm-examples) repository, run on your machine with Docker, and use ZenBPM 1.11.0.

```bash
git clone https://github.com/pbinitiative/zenbpm-examples.git
```

All stacks in zenbpm-examples use the same ports, so stop one with `docker compose down` in its folder before you start another.

## Which one to start with

| You want to | Start with |
|---|---|
| Run the code that a page of the docs explains | [Code for the docs](#docs-code) |
| See ZenBPM run a finished process or application | [Complete examples](#complete-examples) |
| Write process applications in Java that are not tied to one engine | [VanillaBP adapter examples](#vanillabp) |

## Code for the docs {#docs-code}

Each of these belongs to a page of the documentation: the page explains, the folder holds code you can run.

| Example | Belongs to | What it shows | BPMN elements | Languages |
|---|---|---|---|---|
| [Run the engine](https://github.com/pbinitiative/zenbpm-examples/tree/main/getting-started/01-run-the-engine) | Getting Started: [Run the engine](/getting-started/run-the-engine) | Starting the engine with Docker Compose | None | None |
| [First BPMN process](https://github.com/pbinitiative/zenbpm-examples/tree/main/getting-started/02-first-bpmn-process) | Getting Started: [First BPMN process](/getting-started/first-bpmn-process) | A process deployed over REST and a job worker that completes its task over gRPC | Service task | Go, Java |
| [Orchestrate human tasks](https://github.com/pbinitiative/zenbpm-examples/tree/main/getting-started/03-orchestrate-human-tasks) | Getting Started: [Orchestrate human tasks](/getting-started/orchestrate-human-tasks) | A task that waits for a person, with a form, completed over REST. No worker. | User task | cURL |
| [Model, deploy and start](https://github.com/pbinitiative/zenbpm-examples/tree/main/how-to/model-deploy-start) | How-to guides: [Model a process for ZenBPM](pathname:///next/how-to/model-a-process), [Deploy processes and decisions](pathname:///next/how-to/deploy-processes-and-decisions), [Start process instances](pathname:///next/how-to/start-process-instances) | An order-shipping process with job types, mappings and a gateway condition; deploying a process and a decision; starting, archiving and deleting | Service tasks, exclusive gateways | Go, Java |
| [Decide with DMN](https://github.com/pbinitiative/zenbpm-examples/tree/main/how-to/decide-with-dmn) | How-to guides: [Make a decision with a DMN table](pathname:///next/how-to/make-a-decision-with-dmn) | A decision table that chooses the delivery of an order, and a process that calls it and follows its answer | Business rule task, service tasks, exclusive gateways | cURL |
| [Handle failures](https://github.com/pbinitiative/zenbpm-examples/tree/main/how-to/handle-failures) | How-to guides: [Let the engine retry a failed job](pathname:///next/how-to/retry-a-failed-job), [Handle a business error in the process](pathname:///next/how-to/handle-a-business-error), [Find and resolve an incident](pathname:///next/how-to/resolve-an-incident) | A payment process whose job you fail: with retries, with an error code that the process catches, and until an incident stops it | Service tasks with retries, error boundary event | cURL |
| [Wait for messages and timers](https://github.com/pbinitiative/zenbpm-examples/tree/main/how-to/wait-for-messages-and-timers) | How-to guides: [Send a message to a process](pathname:///next/how-to/send-a-message-to-a-process), [Make a process wait](pathname:///next/how-to/make-a-process-wait), [Set a deadline or a reminder on a task](pathname:///next/how-to/set-a-deadline-or-a-reminder-on-a-task) | An order that a message starts, that waits for its payment and for a pickup time, with a reminder and a deadline on the packing task | Message start and catch events, timer catch and boundary events, user task | cURL |

To run them:

- **Getting Started projects** share one engine. Run `docker compose up -d` in the `getting-started` folder, then follow the chapter.
- **How-to guide code** runs against the engine in the root of the repository. Run `docker compose up -d` there, then the commands in the folder's README.

The how-to guides are part of the documentation for the next release, so their links open the **Next** version of the docs.

## Complete examples {#complete-examples}

Finished processes and applications, from the simplest to the largest. Start one, then look around in the UI.

| Example | What you get | What it shows | BPMN elements | Languages |
|---|---|---|---|---|
| [Hello World](https://github.com/pbinitiative/zenbpm-examples/tree/main/examples/processes/01-hello-world) | A process and its worker | An input mapping sets a variable, and a worker logs it | Service task | Go |
| [Commission Payout](https://github.com/pbinitiative/zenbpm-examples/tree/main/examples/processes/02-commission-payout) | A process with forms and two workers | A request form, a worker that asks OpenAI to pre-check the request, and a manual approval. Needs an OpenAI API key. | User tasks, service tasks, exclusive gateways | Go |
| [Contract closing and commission settlement](https://github.com/pbinitiative/zenbpm-examples/tree/main/showcases/contract-closing-commission-settlement) | A full application: web frontend, backend, workers and the process | A contract goes from creation through electronic signature to the client, a DMN decision table sets the commission, and a director approves it for some regions | User tasks, send task, business rule task, exclusive gateways | Java, React |

To run them:

- **Hello World and Commission Payout** start together. Run `docker compose up -d` in the [`examples`](https://github.com/pbinitiative/zenbpm-examples/tree/main/examples) folder: it starts the engine and the UI, deploys both processes and runs their workers.
- **Contract closing and commission settlement** starts on its own. Run `docker compose up -d` in its folder, then open the application at `http://localhost:3000`.

## VanillaBP adapter examples {#vanillabp}

[VanillaBP](https://www.vanillabp.io) lets you write a process application in Java against one interface and choose the engine in the configuration. These five examples run on ZenBPM through the [ZenBPM adapter](https://github.com/pbinitiative/zenbpm-vanillabp-adapter) and live in the adapter's repository. Each comes as a Spring Boot and as a Quarkus application and needs Java 21, Maven and Docker. The [examples README](https://github.com/pbinitiative/zenbpm-vanillabp-adapter/tree/main/examples) has the commands and the engine version they are tested with.

| Example | What it shows |
|---|---|
| [Purchase approval](https://github.com/pbinitiative/zenbpm-vanillabp-adapter/tree/main/examples/purchase-approval) | User tasks completed through a REST API, and gateways that decide on the application's own data |
| [Card payment](https://github.com/pbinitiative/zenbpm-vanillabp-adapter/tree/main/examples/card-payment) | A BPMN error on a boundary event, retries with a backoff, and an incident |
| [Bank transfer order](https://github.com/pbinitiative/zenbpm-vanillabp-adapter/tree/main/examples/bank-transfer-order) | A message the application correlates, an interrupting and a non-interrupting timer |
| [Insurance claim](https://github.com/pbinitiative/zenbpm-vanillabp-adapter/tree/main/examples/insurance-claim) | A business rule task with a DMN table, and a user task |
| [Employee onboarding](https://github.com/pbinitiative/zenbpm-vanillabp-adapter/tree/main/examples/employee-onboarding) | A call activity and parallel branches |

[Change your process engine with a configuration change, not a rewrite](/blog/vanillabp-adapter) explains the approach.

## Versions

The examples in zenbpm-examples follow the current ZenBPM release. Today every one of them uses the 1.11.0 engine and UI images, version 1.11.0 of the Go module and version 1.11.0 of the Java client. Keep the client at the version of your engine when you copy code into your own project.

## Missing an example?

Tell us which one would help you: [open an issue](https://github.com/pbinitiative/zenbpm-examples/issues) in the examples repository or ask on [Discord](https://discord.gg/tYjghKRMyX).
