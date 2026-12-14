---
title: ZenBPM compared with Camunda, Flowable and Temporal
description: How ZenBPM, the open-source BPMN and DMN engine in Go, compares with Camunda 8, Operaton, CIB seven, Flowable and Temporal on architecture, storage and license.
---

# How ZenBPM compares

ZenBPM is an open-source BPMN and DMN engine written in Go. It runs as a server: you deploy BPMN processes and DMN decisions to it, and your own services do the work as job workers that connect over gRPC or REST. This page sets ZenBPM next to the engines it is most often weighed against: Camunda 8, the Camunda 7 forks Operaton and CIB seven, Flowable and Temporal. Camunda 8 and Camunda 7 have pages of their own: [ZenBPM vs Camunda 8](/compare/camunda-8) and [ZenBPM vs. Camunda 7 and its forks (Operaton, CIB seven etc.)](/compare/camunda-7).

Every statement about another product comes from that product's own documentation or announcements, listed under [Sources](#sources). We last checked them on 9 December 2026. If something here is out of date, please [open an issue](https://github.com/pbinitiative/zenbpm/issues).

## At a glance

| | ZenBPM | Camunda 8 | Operaton and CIB seven | Flowable | Temporal |
|---|---|---|---|---|---|
| **What it is** | BPMN and DMN engine | Process orchestration platform built on the Zeebe engine | Continuations of the Camunda 7 engine | BPMN, CMMN and DMN engines | Durable execution platform |
| **What you write** | BPMN 2.0 processes, DMN 1.3 decisions | BPMN processes, DMN decisions | BPMN processes, DMN decisions | BPMN processes, CMMN cases, DMN decisions | Workflows as code |
| **Written in** | Go | Java | Java | Java | Go (server) |
| **How it runs** | A server, alone or as a cluster; the BPMN and DMN engines also embed as Go libraries | An Orchestration Cluster you run, or Camunda's SaaS | Inside your Java application, or as a shared or remote engine | Inside your Java application, or as a service | A service you run, or Temporal Cloud |
| **How your code connects** | Job workers over gRPC or REST, with Go and Java clients | Job workers over gRPC or REST | Java code inside the engine, or external tasks over REST | Java and REST APIs | SDKs for Go, Java, Python, TypeScript, .NET, Ruby, PHP and Rust (preview) |
| **Expressions** | FEEL | FEEL | JUEL by default in BPMN, FEEL in DMN | UEL | Code |
| **Scaling** | Partitions, each in its own replicated rqlite cluster | Partitions replicated with Raft across brokers | More engine nodes on one shared database | More engine nodes on one shared database | History shards spread over History Service processes |
| **Storage** | rqlite, built in | Zeebe's own storage, plus Elasticsearch, OpenSearch or a relational database | A relational database | A relational database | Cassandra, MySQL or PostgreSQL |
| **UIs and human tasks** | Community ZenBPM UI; user tasks through the REST API, with no form builder | Operate, Tasklist and Camunda Forms | Cockpit, Tasklist and Admin web apps; CIB seven rebuilt them in 2.0 | User tasks through the engine APIs; no UI apps in open source since Flowable 7 | Web UI for inspecting workflow executions |
| **License** | AGPL-3.0-or-later, or a commercial Enterprise license | Camunda License 1.0 and proprietary licenses; Self-Managed needs a paid license in production | Apache 2.0 | Apache 2.0 for the engines | MIT |

## ZenBPM vs Camunda 8

Camunda 8 works most like ZenBPM. Both execute BPMN with FEEL expressions, evaluate DMN, and hand work to job workers that run outside the engine, and ZenBPM reads the `zeebe:` extensions that Camunda Modeler writes for Camunda 8. The differences are in size, storage and license: Camunda 8 is a larger platform that needs a paid license to run Self-Managed in production, while ZenBPM is one open-source engine with its storage built in. Models carry over, but workers move to the ZenBPM clients.

[ZenBPM vs Camunda 8](/compare/camunda-8) has the full comparison and what changes when you move.

## ZenBPM vs the Camunda 7 forks

Camunda 7 Community Edition reached its end of life in October 2025, and two forks continue it under the Apache 2.0 license: Operaton, a community project, and CIB seven, developed by CIB. They keep a Camunda 7 application running with little change. ZenBPM runs as a separate server, with external workers and FEEL, so it suits new work, or teams moving to the external-worker model anyway.

[ZenBPM vs. Camunda 7 and its forks (Operaton, CIB seven etc.)](/compare/camunda-7) compares the three and shows what moving a Camunda 7 application to ZenBPM involves.

## ZenBPM vs Flowable

Flowable's BPMN, CMMN and DMN engines are written in Java and open source under Apache 2.0. You run them inside a Java application, for example with Spring Boot, or as a service with a REST API. Since Flowable 7, the open-source distribution comes without UI applications, and Flowable AG builds its commercial products, UIs included, on top of the open-source engines.

The main difference is scope. Flowable also handles case management with CMMN, and it fits naturally into Java applications. ZenBPM covers BPMN and DMN, runs as a server, and works the same with workers in any language.

Choose Flowable for a Java or Spring application, or when you need CMMN. Choose ZenBPM when your services aren't all Java, or when you want the engine outside your application.

## ZenBPM vs Temporal

Temporal takes a different approach. Instead of drawing a process, you write the workflow as ordinary code with one of its SDKs, and Temporal makes that code durable, so it survives crashes and restarts. The server is open source under the MIT license and written in Go. You run it on Cassandra, MySQL or PostgreSQL, or use Temporal Cloud.

Both run your business code in workers, and both are at home in Go. The difference is the model. In ZenBPM the process is a BPMN diagram that business and IT can read together, decisions can live in DMN tables, and work done by people is modeled as user tasks. In Temporal the process is code that developers own and test like any other code.

Choose Temporal when developers own the flow end to end and it reads best as code. Choose ZenBPM when the process should stay visible as a standard BPMN model.

## Moving to ZenBPM

What carries over depends on where you come from. The pages on [Camunda 8](/compare/camunda-8#moving-from-camunda-8-to-zenbpm) and [Camunda 7](/compare/camunda-7#moving-from-camunda-7-to-zenbpm) go into more detail.

| From | What carries over | What changes |
|---|---|---|
| **Camunda 8** | BPMN and DMN models, `zeebe:` extensions included, as far as ZenBPM supports their elements; FEEL expressions | Workers move from Camunda's clients to the ZenBPM clients or APIs. Connectors become workers, and Camunda Forms become forms in your own UI. |
| **Camunda 7, Operaton, CIB seven** | BPMN diagrams and DMN 1.3 decisions written in FEEL, as far as ZenBPM supports their elements | Service tasks need a task definition, as in Camunda 8, in place of their `camunda:` settings. Java delegates and external tasks become job workers, JUEL expressions become FEEL, and task forms move to your own UI. |
| **Flowable** | BPMN diagrams, as far as ZenBPM supports their elements | Service tasks need a task definition in place of their `flowable:` settings. Java delegates become workers, UEL expressions become FEEL, and CMMN cases have no counterpart. |
| **Temporal** | The code inside your activities, which can become worker code | The workflow itself is redrawn as a BPMN process. |

You don't have to wait for the instances running in the old engine to finish. The REST API can start a new process instance at chosen elements, with its variables, and can modify a running instance by starting and terminating tokens and setting variables. With these you can recreate an in-flight instance at the step it had reached, while its history stays in the old engine ([REST API](/static/openapi)).

For Java applications there is [VanillaBP](https://www.vanillabp.io), built on the idea that your business code should outlive your workflow engine. It is an independent process API for Spring Boot and Quarkus, with adapters for Camunda 7 and Camunda 8, and the [VanillaBP adapter for ZenBPM](https://github.com/pbinitiative/zenbpm-vanillabp-adapter/wiki) adds ZenBPM. An application built on VanillaBP keeps its business code when it moves to ZenBPM; its models change as the table above shows.

## Where ZenBPM fits, and where it doesn't yet

ZenBPM is a good fit when you want:

- an open-source BPMN and DMN engine for production, under AGPL-3.0-or-later or a commercial license
- external job workers in the style of Camunda 8, with Go and Java clients, or any language over REST and gRPC
- one server with its storage built in, which can grow into a Raft cluster with partitions and replicas ([cluster](/reference/cluster))
- BPMN and DMN engines you can also embed in a Go application as libraries ([FAQ](/faq#can-i-embed-zenbpm-in-my-go-application))

It isn't the right choice yet when you need:

- BPMN elements that ZenBPM 1.10 doesn't support: signal, escalation, conditional and compensation events, script tasks, loop markers, ad-hoc sub-processes and complex gateways ([supported elements](/reference/bpmn/supported-elements/))
- case management with CMMN
- authentication or TLS in the engine itself: its REST and gRPC APIs need a gateway, ingress or service mesh in front of them ([FAQ](/faq#how-are-the-rest-and-grpc-apis-secured))
- multi-tenancy
- built-in connectors, because every call to another system goes through a worker
- a Helm chart, or published performance benchmarks
- a long production track record: ZenBPM 1.0 was released in February 2026

## Sources

Checked on 9 December 2026.

- Camunda 8: [Camunda Licensing: What You Need to Know](https://camunda.com/blog/2024/10/camunda-licensing-what-you-need-to-know/), [Licenses](https://docs.camunda.io/docs/reference/licenses/), [Reference architecture](https://docs.camunda.io/docs/self-managed/reference-architecture/), [Secondary storage](https://docs.camunda.io/docs/self-managed/concepts/secondary-storage/), [Configure RDBMS in the Helm chart](https://docs.camunda.io/docs/self-managed/deployment/helm/configure/database/rdbms/), [Expressions](https://docs.camunda.io/docs/components/concepts/expressions/), [Clustering](https://docs.camunda.io/docs/components/zeebe/technical-concepts/clustering/), [Tasklist](https://docs.camunda.io/docs/components/tasklist/userguide/using-tasklist/) and [Build forms with Modeler](https://docs.camunda.io/docs/guides/utilizing-forms/)
- Camunda 7: [Camunda 7 Community End of Life clarification](https://forum.camunda.io/t/camunda-7-community-end-of-life-eol-clarification/60208), [Expression Language](https://docs.camunda.org/manual/latest/user-guide/process-engine/expression-language/), [Friendly Enough Expression Language](https://docs.camunda.org/manual/latest/user-guide/process-engine/expression-language/friendly-enough-expression-language/), [Expressions in the DMN Engine](https://docs.camunda.org/manual/latest/user-guide/dmn-engine/expressions-and-scripts/) and [Architecture Overview](https://docs.camunda.org/manual/latest/introduction/architecture/)
- Operaton: [operaton/operaton on GitHub](https://github.com/operaton/operaton); on paid support, WZ-IT's [Operaton, CIB seven and Fluxnova compared](https://wz-it.com/en/blog/camunda-7-end-of-life-operaton-cibseven-fluxnova-compared/)
- CIB seven: [CIB seven FAQ](https://cibseven.org/en/faq/), [CIB seven](https://cib.de/en/seven), [Web Applications](https://docs.cibseven.org/manual/latest/webapps/) and [iX sees CIB seven as a Camunda alternative](https://www.cib.de/en/?p=132686)
- Flowable: [Flowable Open Source](https://www.flowable.com/open-source), [flowable/flowable-engine on GitHub](https://github.com/flowable/flowable-engine), [Flowable Open Source 7.0.0 release](https://www.flowable.com/blog/releases/flowable-open-source-7-0-0-release) and [The Flowable API](https://www.flowable.com/open-source/docs/bpmn/ch04-API)
- Temporal: [Official information about Temporal](https://temporal.io/llm-info), [Persistence](https://docs.temporal.io/temporal-service/persistence), [Temporal Server](https://docs.temporal.io/temporal-service/temporal-server) and [Web UI](https://docs.temporal.io/web-ui)
- VanillaBP: [VanillaBP](https://www.vanillabp.io), [VanillaBP on GitHub](https://github.com/vanillabp) and the [VanillaBP adapter for ZenBPM](https://github.com/pbinitiative/zenbpm-vanillabp-adapter)
