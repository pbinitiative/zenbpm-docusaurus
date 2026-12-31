---
title: ZenBPM examples
description: Runnable ZenBPM examples - the Getting Started projects, the code behind the how-to guides, ready-made BPMN processes with workers, a full showcase application and the VanillaBP adapter examples.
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
| Learn ZenBPM step by step | [Getting Started projects](#getting-started) |
| See the complete code behind a how-to guide | [How-to guide code](#how-to) |
| Run a finished process and look around in the UI | [Ready-made processes](#processes) |
| See a whole application built on ZenBPM | [Showcase](#showcase) |
| Write process applications in Java that are not tied to one engine | [VanillaBP adapter examples](#vanillabp) |

## Getting Started projects {#getting-started}

The projects behind the [Getting Started](/category/getting-started) chapters, one folder per chapter. They share one engine: run `docker compose up -d` in the `getting-started` folder, then follow the chapter.

| Example | What it shows | BPMN elements | Languages |
|---|---|---|---|
| [Run the engine](https://github.com/pbinitiative/zenbpm-examples/tree/main/getting-started/01-run-the-engine) | Starting the engine with Docker Compose. Chapter: [Run the engine](/getting-started/run-the-engine). | None | None |
| [First BPMN process](https://github.com/pbinitiative/zenbpm-examples/tree/main/getting-started/02-first-bpmn-process) | A process deployed over REST and a job worker that completes its task over gRPC. Chapter: [First BPMN process](/getting-started/first-bpmn-process). | Service task | Go, Java |
| [Orchestrate human tasks](https://github.com/pbinitiative/zenbpm-examples/tree/main/getting-started/03-orchestrate-human-tasks) | A task that waits for a person, with a form, completed over REST. No worker. Chapter: [Orchestrate human tasks](/getting-started/orchestrate-human-tasks). | User task | cURL |

## How-to guide code {#how-to}

The complete programs behind the how-to guides. The guides show the parts that matter; the folder holds programs you can run. Run `docker compose up -d` in the root of the repository, then the commands in the folder's README.

| Example | What it shows | BPMN elements | Languages |
|---|---|---|---|
| [Model, deploy and start](https://github.com/pbinitiative/zenbpm-examples/tree/main/how-to/model-deploy-start) | An order-shipping process with job types, input and output mappings and a gateway condition; deploying a process and a decision; starting instances with variables and a business key; archiving and deleting a process | Service tasks, exclusive gateways | Go, Java |

It belongs to three guides: [Model a process for ZenBPM](pathname:///next/how-to/model-a-process), [Deploy processes and decisions](pathname:///next/how-to/deploy-processes-and-decisions) and [Start process instances](pathname:///next/how-to/start-process-instances). The how-to guides are part of the documentation for the next release, so these links open the **Next** version of the docs.

## Ready-made processes {#processes}

Finished processes with their workers. Run `docker compose up -d` in the [`examples`](https://github.com/pbinitiative/zenbpm-examples/tree/main/examples) folder: it starts the engine and the UI, deploys both processes and runs the workers.

| Example | What it shows | BPMN elements | Languages |
|---|---|---|---|
| [Hello World](https://github.com/pbinitiative/zenbpm-examples/tree/main/examples/processes/01-hello-world) | An input mapping sets a variable, and a worker logs it | Service task | Go |
| [Commission Payout](https://github.com/pbinitiative/zenbpm-examples/tree/main/examples/processes/02-commission-payout) | A request form, a worker that asks OpenAI to pre-check the request, and a manual approval. Needs an OpenAI API key. | User tasks, service tasks, exclusive gateways | Go |

## Showcase {#showcase}

A complete application around one process: a web frontend, a backend, job workers and the process itself. Run `docker compose up -d` in the showcase's folder.

| Example | What it shows | BPMN elements | Languages |
|---|---|---|---|
| [Contract closing and commission settlement](https://github.com/pbinitiative/zenbpm-examples/tree/main/showcases/contract-closing-commission-settlement) | A contract goes from creation through electronic signature to the client, a DMN decision table sets the commission, and a director approves it for some regions | User tasks, send task, business rule task, exclusive gateways | Java (backend and workers), React (frontend) |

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
