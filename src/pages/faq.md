---
title: ZenBPM FAQ
description: Answers about ZenBPM, the open-source BPMN and DMN engine in Go - license, stability, supported elements, Camunda models, clustering, storage and clients.
---

# Frequently asked questions

## What is ZenBPM?

ZenBPM is an open-source Business Process Management (BPM) engine written in Go. It executes BPMN 2.0 processes and DMN 1.3 decisions, runs as a server with REST and gRPC APIs, and stores its state in rqlite. It is maintained by the Process Builders Initiative, a non-profit organization.

## Is ZenBPM free to use?

Yes. ZenBPM is open source under the GNU Affero General Public License v3.0 or later (AGPL-3.0-or-later). For organizations that want to embed, modify or distribute ZenBPM without open-sourcing their own code, a commercial Enterprise license is available from the Process Builders Initiative. The [license files](https://github.com/pbinitiative/zenbpm/blob/main/LICENSE.md) have the details.

## Is ZenBPM stable?

ZenBPM 1.0, released in February 2026, was the first stable version. A new minor version has followed about once a month since, and the current release is 1.10, from November 2026. The [release notes](/blog/tags/release) list what changed in each version.

## Which BPMN elements does ZenBPM support?

ZenBPM 1.10 supports:

- **Events:** none, message and timer start events; message, timer and link intermediate events; message, timer and error boundary events; none, message and error end events
- **Tasks:** service, user, business rule, send, receive and manual tasks
- **Activities:** call activities, sub-processes, event sub-processes, and parallel and sequential multi-instance
- **Gateways:** exclusive, inclusive, parallel and event-based

Not supported yet: signal, escalation, conditional and compensation events, script tasks, loop markers, ad-hoc sub-processes and complex gateways. [Supported elements](/reference/bpmn/supported-elements/) has the full table.

## Does ZenBPM support DMN?

Yes. The DMN engine evaluates DMN 1.3 decision tables and literal expressions, connected in decision requirements graphs, with the logic written in FEEL. You can evaluate a decision on its own or from a business rule task. The DMN engine is also available as a [Go library](https://github.com/pbinitiative/zenbpm/tree/main/pkg/dmn). Decision services aren't supported, and business knowledge models are ignored. See the [DMN engine](/reference/dmn/dmn-engine) page.

## Can I run models made for Camunda 8 or in Camunda Modeler?

Yes, if they use elements that ZenBPM supports. ZenBPM reads the `zeebe:` extensions that Camunda Modeler writes for Camunda 8, such as task definitions, input and output mappings, multi-instance settings, called elements, message subscriptions and task headers, and its own test suite runs models that use them. Expressions are FEEL, as in Camunda 8. [BPM concepts](/explanation/bpm-concepts#terminology-mapping) maps the terms between ZenBPM, Camunda 8 and Camunda 7.

## Is ZenBPM a fork of Camunda?

No. ZenBPM is a separate engine written in Go, and it doesn't share code with Camunda's Java engines. It uses the same external-worker model as Camunda 8 and can run Camunda 8 models, but the engine is its own. [How ZenBPM compares](/compare) sets it next to Camunda 8, the Camunda 7 forks, Flowable and Temporal.

## How does my code connect to ZenBPM?

Your code runs as job workers. When a process instance reaches a service task, the engine creates a job; a worker picks it up over gRPC or REST, does the work and completes the job. There are official [Go and Java clients](/static/client-libraries), and any other language can use the [REST API](/openapi-api) or the gRPC API. [Jobs](/reference/jobs) covers retries, backoff and locks.

## Which database does ZenBPM need?

None besides itself. ZenBPM stores its state in rqlite, which it runs embedded, so there's no separate database server to operate. See [Storage](/reference/storage).

## Can ZenBPM run as a cluster?

Yes. The nodes of a cluster coordinate through Raft. Data is split into partitions, each stored in its own replicated rqlite cluster, and you choose how many partitions and replicas to run. A backup API takes a snapshot of every partition in one archive, and you can restore it to an empty or a running cluster. See [Cluster](/reference/cluster).

## Is there a user interface?

Yes. [ZenBPM UI](https://github.com/pbinitiative/zenbpm-ui) is a community frontend for managing process definitions, instances, decisions and incidents. You can draw models in it or in any other BPMN modeler, such as bpmn.io or Camunda Modeler.

## How do I monitor ZenBPM?

ZenBPM exposes Prometheus metrics, sends OpenTelemetry traces over OTLP, and has health endpoints for orchestrators and load balancers. See [Observability](/reference/observability).

## How do I try it?

Start the engine with Docker:

```bash
docker run -d -p 8080:8080 -p 9090:9090 --name zenbpm ghcr.io/pbinitiative/zenbpm
```

Then follow [Getting Started](/category/getting-started) to deploy a first process and write a worker.

## Where can I ask questions?

In [GitHub Discussions](https://github.com/pbinitiative/zenbpm/discussions). Report bugs in [GitHub Issues](https://github.com/pbinitiative/zenbpm/issues).
