---
title: ZenBPM compared with Camunda, Flowable and Temporal
description: How ZenBPM, the open-source BPMN and DMN engine in Go, compares with Camunda 8, Operaton, CIB seven, Flowable and Temporal on architecture, storage and license.
---

# How ZenBPM compares

ZenBPM is an open-source BPMN and DMN engine written in Go. It runs as a server: you deploy BPMN processes and DMN decisions to it, and your own services do the work as job workers that connect over gRPC or REST. This page sets ZenBPM next to the engines it is most often weighed against: Camunda 8, the Camunda 7 forks Operaton and CIB seven, Flowable and Temporal.

Every statement about another product comes from that product's own documentation or announcements, listed under [Sources](#sources). We last checked them on 9 December 2026. If something here is out of date, please [open an issue](https://github.com/pbinitiative/zenbpm/issues).

## At a glance

| | ZenBPM | Camunda 8 | Operaton and CIB seven | Flowable | Temporal |
|---|---|---|---|---|---|
| **What it is** | BPMN and DMN engine | Process orchestration platform built on the Zeebe engine | Continuations of the Camunda 7 engine | BPMN, CMMN and DMN engines | Durable execution platform |
| **What you write** | BPMN 2.0 processes, DMN 1.3 decisions | BPMN processes, DMN decisions | BPMN processes, DMN decisions | BPMN processes, CMMN cases, DMN decisions | Workflows as code |
| **Written in** | Go | Java | Java | Java | Go (server) |
| **How it runs** | A server, alone or as a cluster | An Orchestration Cluster you run, or Camunda's SaaS | Inside your Java application, or as a shared or remote engine | Inside your Java application, or as a service | A service you run, or Temporal Cloud |
| **How your code connects** | Job workers over gRPC or REST, with Go and Java clients | Job workers over gRPC or REST | Java code inside the engine, or external tasks over REST | Java and REST APIs | SDKs for Go, Java, Python, TypeScript, .NET, Ruby, PHP and Rust (preview) |
| **Storage** | rqlite, built in | Zeebe's own storage, plus Elasticsearch, OpenSearch or a relational database | A relational database | A relational database | Cassandra, MySQL or PostgreSQL |
| **License** | AGPL-3.0-or-later, or a commercial Enterprise license | Camunda License 1.0 and proprietary licenses; Self-Managed needs a paid license in production | Apache 2.0 | Apache 2.0 for the engines | MIT |

## Camunda 8

Camunda 8 works most like ZenBPM. Both execute BPMN with FEEL expressions, both evaluate DMN, and both hand work to job workers that run outside the engine. ZenBPM reads the `zeebe:` extensions that Camunda Modeler writes for Camunda 8, such as task definitions, input and output mappings, multi-instance settings, called elements, message subscriptions and task headers, and its DMN engine aims to stay compatible with Camunda 8. [BPM concepts](/explanation/bpm-concepts#terminology-mapping) maps the terms between the two.

The differences are in size, storage and license:

- **Size.** Camunda 8 is a larger platform. Its Orchestration Cluster bundles the Zeebe engine with Operate, Tasklist and Admin, and Camunda adds Optimize, connectors and a web modeler. ZenBPM is one engine with REST and gRPC APIs, plus a community [web UI](https://github.com/pbinitiative/zenbpm-ui).
- **Storage.** Camunda 8 keeps engine state in Zeebe and needs secondary storage for its web apps and search: Elasticsearch, OpenSearch or, since 8.9, a relational database. Optimize needs Elasticsearch or OpenSearch. ZenBPM keeps everything in rqlite, which it runs itself ([storage](/reference/storage)).
- **License.** Since Camunda 8.6, running Camunda 8 Self-Managed in production requires a paid Enterprise license. ZenBPM is open source under AGPL-3.0-or-later, with a commercial Enterprise license for organizations that don't want the AGPL's obligations.

Choose Camunda 8 for a vendor-backed platform with SaaS, analytics and connectors. Choose ZenBPM for an open-source engine with the same worker model that runs without a separate database.

## The Camunda 7 forks: Operaton and CIB seven

Camunda 7 Community Edition reached its end of life with release 7.24 on 14 October 2025: there are no further Community Edition releases or security patches. Camunda 7 Enterprise Edition stays supported until April 2030. Two forks continue the Community Edition under the Apache 2.0 license:

- **Operaton** is a community project with no single owning company and no commercial edition. Operaton 1.0 is compatible with Camunda 7.24, and several companies offer paid support for it.
- **CIB seven** is developed by CIB. Besides the open-source version, CIB sells editions with long-term support and security patches.

Like Camunda 7, both are Java engines. You usually embed them in a Java or Spring application, call Java code from the process, write expressions in JUEL and keep state in a relational database. They keep your existing models, code and database, which makes them the shortest path off Camunda 7.

ZenBPM is not a Camunda 7 fork. It runs as a separate server, your code runs in external workers, and expressions use FEEL. Moving a Camunda 7 application to ZenBPM means rewriting Java delegates as workers and JUEL expressions as FEEL, much like moving it to Camunda 8.

Choose a fork to keep a Camunda 7 application running with little change. Choose ZenBPM for new work, or when you are moving to the external-worker model anyway.

## Flowable

Flowable's BPMN, CMMN and DMN engines are written in Java and open source under Apache 2.0. You run them inside a Java application, for example with Spring Boot, or as a service with a REST API. Flowable AG builds its commercial products on top of the open-source engines.

The main difference is scope. Flowable also handles case management with CMMN, and it fits naturally into Java applications. ZenBPM covers BPMN and DMN, runs as a server, and works the same with workers in any language.

Choose Flowable for a Java or Spring application, or when you need CMMN. Choose ZenBPM when your services aren't all Java, or when you want the engine outside your application.

## Temporal

Temporal takes a different approach. Instead of drawing a process, you write the workflow as ordinary code with one of its SDKs, and Temporal makes that code durable, so it survives crashes and restarts. The server is open source under the MIT license and written in Go. You run it on Cassandra, MySQL or PostgreSQL, or use Temporal Cloud.

Both run your business code in workers, and both are at home in Go. The difference is the model. In ZenBPM the process is a BPMN diagram that business and IT can read together, decisions can live in DMN tables, and work done by people is modeled as user tasks. In Temporal the process is code that developers own and test like any other code.

Choose Temporal when developers own the flow end to end and it reads best as code. Choose ZenBPM when the process should stay visible as a standard BPMN model.

## Where ZenBPM fits, and where it doesn't yet

ZenBPM is a good fit when you want:

- an open-source BPMN and DMN engine for production, under AGPL-3.0-or-later or a commercial license
- the external-worker model of Camunda 8, with Go and Java clients, or any language over REST and gRPC
- one server with its storage built in, which can grow into a Raft cluster with partitions and replicas ([cluster](/reference/cluster))
- a DMN engine you can also use as a [Go library](https://github.com/pbinitiative/zenbpm/tree/main/pkg/dmn)

It isn't the right choice yet when you need:

- BPMN elements that ZenBPM 1.10 doesn't support: signal, escalation, conditional and compensation events, script tasks, loop markers, ad-hoc sub-processes and complex gateways ([supported elements](/reference/bpmn/supported-elements/))
- case management with CMMN
- a long production track record: ZenBPM 1.0 was released in February 2026

## Sources

Checked on 9 December 2026.

- Camunda: [Camunda Licensing: What You Need to Know](https://camunda.com/blog/2024/10/camunda-licensing-what-you-need-to-know/) and [Licenses](https://docs.camunda.io/docs/reference/licenses/)
- Camunda: [Reference architecture](https://docs.camunda.io/docs/self-managed/reference-architecture/), [Secondary storage](https://docs.camunda.io/docs/self-managed/concepts/secondary-storage/) and [Configure RDBMS in the Helm chart](https://docs.camunda.io/docs/self-managed/deployment/helm/configure/database/rdbms/)
- Camunda: [Camunda 7 Community End of Life clarification](https://forum.camunda.io/t/camunda-7-community-end-of-life-eol-clarification/60208)
- Operaton: [operaton/operaton on GitHub](https://github.com/operaton/operaton); on paid support, WZ-IT's [Operaton, CIB seven and Fluxnova compared](https://wz-it.com/en/blog/camunda-7-end-of-life-operaton-cibseven-fluxnova-compared/)
- CIB seven: [CIB seven FAQ](https://cibseven.org/en/faq/) and [CIB seven](https://cib.de/en/seven)
- Flowable: [Flowable Open Source](https://www.flowable.com/open-source) and [flowable/flowable-engine on GitHub](https://github.com/flowable/flowable-engine)
- Temporal: [Official information about Temporal](https://temporal.io/llm-info) and [Persistence](https://docs.temporal.io/temporal-service/persistence)
