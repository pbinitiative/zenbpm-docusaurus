---
title: ZenBPM FAQ
description: Answers about ZenBPM, the open-source BPMN and DMN engine in Go - license, supported elements, Camunda models, integration, operations and security.
---

# Frequently asked questions

## About ZenBPM

### What is ZenBPM?

ZenBPM is an open-source Business Process Management (BPM) engine written in Go. It executes BPMN 2.0 processes and DMN 1.3 decisions, runs as a server with REST and gRPC APIs, and stores its state in rqlite. It is maintained by the [Process Builders Initiative](https://pbinitiative.org), a non-profit organization.

### Is ZenBPM stable?

ZenBPM 1.0, released in February 2026, was the first stable version. A new minor version has followed about once a month since, and the current release is 1.10, from November 2026. The [release notes](/blog/tags/release) list what changed in each version.

### Is ZenBPM a fork of Camunda?

No. ZenBPM is a separate engine written in Go, and it doesn't share code with Camunda's Java engines. It follows the same external-worker approach as Camunda 8 and can run Camunda 8 models, but its engine and its APIs are its own. [How ZenBPM compares](/compare) sets it next to Camunda 8, the Camunda 7 forks, Flowable and Temporal.

### How do I try it?

Start the engine with Docker:

```bash
docker run -d -p 8080:8080 -p 9090:9090 --name zenbpm ghcr.io/pbinitiative/zenbpm
```

Then follow [Getting Started](/category/getting-started) to deploy a first process and write a worker.

### Where can I ask questions?

In [GitHub Discussions](https://github.com/pbinitiative/zenbpm/discussions). Report bugs in [GitHub Issues](https://github.com/pbinitiative/zenbpm/issues).

## License

### Is ZenBPM free to use?

Yes. ZenBPM is open source under the GNU Affero General Public License v3.0 or later (AGPL-3.0-or-later). For organizations that want to embed, modify or distribute ZenBPM without open-sourcing their own code, a commercial Enterprise license is available from the Process Builders Initiative. The [license files](https://github.com/pbinitiative/zenbpm/blob/main/LICENSE.md) have the details.

## Modeling

### Which BPMN elements does ZenBPM support?

ZenBPM 1.10 supports:

- **Events:** none, message and timer start events; message, timer and link intermediate events; message, timer and error boundary events; none, message and error end events
- **Tasks:** service, user, business rule, send, receive and manual tasks
- **Activities:** call activities, sub-processes, event sub-processes, and parallel and sequential multi-instance
- **Gateways:** exclusive, inclusive, parallel and event-based

Not supported yet: signal, escalation, conditional and compensation events, script tasks, loop markers, ad-hoc sub-processes and complex gateways. [Supported elements](/reference/bpmn/supported-elements/) has the full table.

### Does ZenBPM support DMN?

Yes. The DMN engine evaluates DMN 1.3 decision tables and literal expressions, connected in decision requirements graphs, with the logic written in FEEL. You can evaluate a decision on its own or from a business rule task. The DMN engine is also available as a [Go library](https://github.com/pbinitiative/zenbpm/tree/main/pkg/dmn). Decision services aren't supported, and business knowledge models are ignored. See the [DMN engine](/reference/dmn/dmn-engine) page.

### Can I run models made for Camunda 8 or in Camunda Modeler?

Yes, if they use elements that ZenBPM supports. ZenBPM reads the `zeebe:` extensions that Camunda Modeler writes for Camunda 8, and expressions are FEEL in both, so the models carry over. Workers don't: ZenBPM has its own REST and gRPC APIs, so workers built on Camunda's clients move to the ZenBPM clients. [ZenBPM vs Camunda 8](/compare/camunda-8) lists the extensions ZenBPM reads and what else changes, and [BPM concepts](/explanation/bpm-concepts#terminology-mapping) maps the terms between ZenBPM, Camunda 8 and Camunda 7.

### Can I move a Camunda 7 application to ZenBPM?

Yes, but it takes work. ZenBPM runs the BPMN diagrams, as far as it supports their elements, and DMN decisions written in FEEL. Java delegates become job workers, JUEL expressions become FEEL, and service tasks need a task definition in place of their `camunda:` settings. To keep a Camunda 7 application running with little change, the forks Operaton and CIB seven are the shorter path. [ZenBPM vs. Camunda 7 and its forks (Operaton, CIB seven etc.)](/compare/camunda-7) compares the options and walks through the move.

### Which timers can I use?

Timer start events, intermediate timer events, and timer boundary events, interrupting or not. A timer fires at a fixed date (`timeDate`), after a duration (`timeDuration`) or repeatedly on a cycle (`timeCycle`), written in ISO 8601. A cycle can also be a cron expression. See [Timer events](/reference/bpmn/supported-elements/events/timer-events).

### What happens to running instances when I deploy a new version?

They keep running on the version they started with. Deploying a changed diagram with the same process ID creates a new version. A new instance started by process ID uses the latest version, and one started by process definition key uses exactly that version. See [BPM concepts](/explanation/bpm-concepts).

## Integration

### How does my code connect to ZenBPM?

Your code runs as job workers. When a process instance reaches a service task, the engine creates a job; a worker picks it up over gRPC or REST, does the work and completes the job. There are official [Go and Java clients](/static/client-libraries), and any other language can use the [REST API](/static/openapi) or the gRPC API. Java applications can also build on [VanillaBP](https://www.vanillabp.io), which keeps the business code independent of the engine, through the [VanillaBP adapter for ZenBPM](https://github.com/pbinitiative/zenbpm-vanillabp-adapter/wiki). [Jobs](/reference/jobs) covers retries, backoff and locks.

### Can a worker receive the same job twice?

Yes. A job can be delivered again when its lock runs out or the cluster's leader changes, and a failed job is retried. The job keeps its key and its input variables across attempts, so make every side effect idempotent on the job key, or on a key of the business operation it performs. A worker that needs more time can extend the job's lock. See [Jobs](/reference/jobs).

### What happens when a worker fails?

The worker reports the failure, and the engine retries the job, with a backoff between attempts, until its retries run out. Then it raises an incident. Once you've fixed the cause, you resolve the incident over the REST API and can give the job new retries. A worker can also throw a BPMN error by failing with an error code, which an error boundary event or an error event sub-process catches. See [Jobs](/reference/jobs).

### How do external events reach a process?

Through messages. An external system publishes a message over the REST API, and the engine matches it to a waiting message event by the message name and correlation key. A message start event starts a new instance instead. See [Message events](/reference/bpmn/supported-elements/events/message-events).

### How do user tasks work?

A user task creates a job, of type `user-task-type` unless the model sets another, with an optional assignee and candidate groups. Your application, or a person in the ZenBPM UI, lists the waiting tasks, assigns one and completes it over the REST API, and the result goes back into the process as variables. ZenBPM has no form builder, so forms are up to your own UI. The [human tasks tutorial](/getting-started/orchestrate-human-tasks) walks through it.

### Can ZenBPM call a REST API without a worker?

No. ZenBPM has no built-in connectors: a service task creates a job, and a worker makes the call. One generic worker can serve many such tasks, for example an HTTP worker that reads the URL and payload from the job's variables or task headers.

### Can I embed ZenBPM in my Go application?

Yes. The BPMN and DMN engines are the Go packages `github.com/pbinitiative/zenbpm/pkg/bpmn` and `github.com/pbinitiative/zenbpm/pkg/dmn`, which you can import and run inside your own application. Both keep their state behind a storage interface. The ZenBPM server backs it with rqlite and adds clustering and the REST and gRPC APIs, but that storage is part of the server: an embedded engine uses in-memory storage by default, the one the unit tests run against, or a storage implementation of your own. The packages come under the same [licenses](#is-zenbpm-free-to-use) as the rest of ZenBPM. See [BPMN engine](/reference/bpmn/bpmn-engine) and [DMN engine](/reference/dmn/dmn-engine).

## Operations

### Which database does ZenBPM need?

None besides itself. ZenBPM stores its state in rqlite, which it runs embedded, so there's no separate database server to operate. See [Storage](/reference/storage).

### How long does ZenBPM keep finished instances?

Until you set a limit. With `persistence.instanceHistoryTTL` (environment variable `PERSISTENCE_INSTANCE_HISTORY_TTL`), finished process instances are removed once the TTL has passed. The default, `0`, keeps them. See [Configuration](/reference/configuration).

### Can ZenBPM run as a cluster?

Yes. The nodes of a cluster coordinate through Raft. Data is split into partitions, each stored in its own replicated rqlite cluster, and you choose how many partitions and replicas to run. A backup API takes a snapshot of every partition in one archive, and you can restore it to an empty or a running cluster. See [Cluster](/reference/cluster).

### Is there a user interface?

Yes. [ZenBPM UI](https://github.com/pbinitiative/zenbpm-ui) is a community frontend for managing process definitions, instances, decisions and incidents. You can draw models in it or in any other BPMN modeler, such as bpmn.io or Camunda Modeler.

### How do I monitor ZenBPM?

ZenBPM exposes Prometheus metrics, sends OpenTelemetry traces over OTLP, and has health endpoints for orchestrators and load balancers. See [Observability](/reference/observability).

## Security

### How are the REST and gRPC APIs secured?

ZenBPM 1.10 doesn't authenticate callers or encrypt traffic on its REST and gRPC APIs. Run it on a private network and put an API gateway, ingress or service mesh in front of it for TLS and access control; the client libraries can connect over TLS. Keep the operational endpoints under `/system`, such as backup, restore and status, reachable only by operators.

### Does ZenBPM support multi-tenancy?

No. ZenBPM has no tenant concept, so everything deployed to an engine or cluster is visible to every caller. To separate tenants, run one instance or cluster per tenant. ZenBPM needs very little hardware and has its storage built in, so starting another instance for a tenant is easy.
