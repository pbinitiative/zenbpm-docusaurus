---
title: ZenBPM vs Camunda 8
description: How ZenBPM compares with Camunda 8. Both run BPMN with FEEL and external job workers; they differ in APIs, storage and license. What changes when you move.
---

# ZenBPM vs Camunda 8

ZenBPM and Camunda 8 work the same way at heart: both execute BPMN processes with FEEL expressions, evaluate DMN decisions and hand the work to job workers that run outside the engine. Camunda 8 is a larger platform built on the Zeebe engine, and running it Self-Managed in production needs a paid license. ZenBPM is one open-source engine written in Go, with its storage built in. Models made for Camunda 8 run on ZenBPM as far as it supports their elements, while workers move to the ZenBPM clients.

We last checked the facts about Camunda 8 on 9 December 2026, against the [sources](#sources) at the end of this page. [How ZenBPM compares](/compare) sets ZenBPM next to the other engines it is weighed against.

## At a glance

| | ZenBPM | Camunda 8 |
|---|---|---|
| **What it is** | BPMN and DMN engine | Process orchestration platform built on the Zeebe engine |
| **Written in** | Go | Java |
| **How it runs** | A server, alone or as a cluster; the BPMN and DMN engines also embed as Go libraries | An Orchestration Cluster you run, or Camunda's SaaS |
| **How your code connects** | Job workers over gRPC or REST, with Go and Java clients | Job workers over gRPC or REST |
| **Expressions** | FEEL | FEEL |
| **Scaling** | Partitions, each in its own replicated rqlite cluster | Partitions replicated with Raft across brokers |
| **Storage** | rqlite, built in | Zeebe's own storage, plus Elasticsearch, OpenSearch or a relational database |
| **UIs and human tasks** | Community ZenBPM UI; user tasks through the REST API, with no form builder | Operate, Tasklist and Camunda Forms |
| **License** | AGPL-3.0-or-later, or a commercial Enterprise license | Camunda License 1.0 and proprietary licenses; Self-Managed needs a paid license in production |

## What works the same

- **Models.** ZenBPM reads the `zeebe:` extensions that Camunda Modeler writes for Camunda 8: task definitions, input and output mappings, multi-instance settings, called elements, message subscriptions and task headers. Its own test suite runs models that use them, and you can keep drawing in Camunda Modeler.
- **Expressions.** Both use FEEL, in BPMN and in DMN.
- **Decisions.** ZenBPM's DMN engine evaluates DMN 1.3 decision tables and literal expressions and aims to stay compatible with Camunda 8 ([DMN engine](/reference/dmn/dmn-engine)).
- **Workers.** In both, the engine creates a job when a process reaches a service task, and a worker outside the engine picks it up, does the work and completes the job.

[BPM concepts](/explanation/bpm-concepts#terminology-mapping) maps the terms between ZenBPM and Camunda 8.

## Where they differ

- **APIs.** ZenBPM has its own REST API, and its gRPC API is a single job stream for workers. Workers written with Camunda's clients therefore move to the ZenBPM clients, or call ZenBPM's APIs directly.
- **Size.** Camunda 8's Orchestration Cluster bundles the Zeebe engine with Operate, Tasklist and Admin, and Camunda adds Optimize, connectors and a web modeler. ZenBPM is one engine with REST and gRPC APIs, plus a community [web UI](https://github.com/pbinitiative/zenbpm-ui).
- **Storage.** Camunda 8 keeps engine state in Zeebe and needs secondary storage for its web apps and search: Elasticsearch, OpenSearch or, since 8.9, a relational database. Optimize needs Elasticsearch or OpenSearch. ZenBPM keeps everything in rqlite, which it runs itself ([storage](/reference/storage)).
- **License.** Since Camunda 8.6, running Camunda 8 Self-Managed in production requires a paid Enterprise license. ZenBPM is open source under AGPL-3.0-or-later, with a commercial Enterprise license for organizations that don't want the AGPL's obligations.
- **FEEL engine.** Camunda 8 evaluates FEEL with the FEEL Scala engine, and ZenBPM 1.10 with [feelin](https://github.com/nikku/feelin), a FEEL interpreter written in JavaScript. The language is the same, but test the expressions you rely on when you move.
- **Human tasks.** Camunda 8 has Tasklist and Camunda Forms. In ZenBPM, a user task creates a job that your application, or a person in the ZenBPM UI, lists, assigns and completes over the REST API, and forms are up to your own UI.
- **Connectors.** ZenBPM has no built-in connectors. Every call to another system goes through a worker, and one generic worker, such as an HTTP worker, can serve many tasks.

## Which to choose

Choose Camunda 8 for a vendor-backed platform with SaaS, analytics and connectors. Choose ZenBPM for an open-source engine with the same style of external workers that runs without a separate database. [Where ZenBPM fits, and where it doesn't yet](/compare#where-zenbpm-fits-and-where-it-doesnt-yet) lists what ZenBPM doesn't do yet.

## Moving from Camunda 8 to ZenBPM

What carries over:

- BPMN and DMN models, `zeebe:` extensions included, as far as ZenBPM supports their elements ([supported elements](/reference/bpmn/supported-elements/))
- FEEL expressions, which you test as described above

What changes:

- **Workers** move from Camunda's clients to the ZenBPM [Go or Java clients](/static/client-libraries), or call the REST or gRPC API directly. In Java, the Spring Boot starter provides a `@JobWorker` annotation.
- **Connector tasks** need workers of your own.
- **Camunda Forms** become forms in your own UI, and the work done in Tasklist moves to your application or the ZenBPM UI.
- **Running instances** don't have to finish in Camunda 8 first. ZenBPM's REST API can start a new process instance at chosen elements, with its variables, and can modify a running instance, so you can recreate an in-flight instance at the step it had reached. Its history stays in Camunda 8 ([REST API](/static/openapi)).

Java applications built on [VanillaBP](https://www.vanillabp.io) with its Camunda 8 adapter can switch to the [VanillaBP adapter for ZenBPM](https://github.com/pbinitiative/zenbpm-vanillabp-adapter/wiki) and keep their business code. ZenBPM is a remote engine like Camunda 8, so VanillaBP's two-phase start and transaction outbox apply as they do for Camunda 8.

## Sources

Checked on 9 December 2026.

- Camunda 8: [Camunda Licensing: What You Need to Know](https://camunda.com/blog/2024/10/camunda-licensing-what-you-need-to-know/), [Licenses](https://docs.camunda.io/docs/reference/licenses/), [Reference architecture](https://docs.camunda.io/docs/self-managed/reference-architecture/), [Secondary storage](https://docs.camunda.io/docs/self-managed/concepts/secondary-storage/), [Configure RDBMS in the Helm chart](https://docs.camunda.io/docs/self-managed/deployment/helm/configure/database/rdbms/), [Expressions](https://docs.camunda.io/docs/components/concepts/expressions/), [Clustering](https://docs.camunda.io/docs/components/zeebe/technical-concepts/clustering/), [Tasklist](https://docs.camunda.io/docs/components/tasklist/userguide/using-tasklist/) and [Build forms with Modeler](https://docs.camunda.io/docs/guides/utilizing-forms/)
- VanillaBP: [VanillaBP](https://www.vanillabp.io) and the [VanillaBP adapter for ZenBPM](https://github.com/pbinitiative/zenbpm-vanillabp-adapter/wiki)
