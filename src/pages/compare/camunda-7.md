---
title: "ZenBPM vs. Camunda 7 and its forks (Operaton, CIB seven etc.)"
description: Camunda 7 Community Edition reached its end of life in October 2025. How ZenBPM compares with the forks Operaton and CIB seven, and how to move a Camunda 7 application.
---

# ZenBPM vs. Camunda 7 and its forks (Operaton, CIB seven etc.)

Camunda 7 Community Edition reached its end of life with release 7.24 on 14 October 2025: there are no further Community Edition releases or security patches. Camunda 7 Enterprise Edition stays supported until April 2030. Teams on the Community Edition can move to one of the open-source forks, Operaton or CIB seven, to Camunda 8, or to another engine such as ZenBPM. This page compares ZenBPM with the two forks and shows what moving a Camunda 7 application to ZenBPM involves. For Camunda 8, see [ZenBPM vs Camunda 8](/compare/camunda-8).

We last checked the facts about Camunda 7 and the forks on 9 December 2026, against the [sources](#sources) at the end of this page.

## At a glance

| | ZenBPM | Operaton | CIB seven |
|---|---|---|---|
| **What it is** | A separate BPMN and DMN engine, written in Go | A fork of Camunda 7; version 1.0 is compatible with Camunda 7.24 | A fork of Camunda 7 |
| **Maintained by** | The Process Builders Initiative, a non-profit organization | A community, with no single owning company | CIB |
| **Commercial offer** | A commercial Enterprise license | No commercial edition; several companies offer paid support | Editions with long-term support and security patches |
| **License** | AGPL-3.0-or-later, or the commercial license | Apache 2.0 | Apache 2.0 |
| **How it runs** | A server, alone or as a cluster | Inside your Java application, or as a shared or remote engine | Inside your Java application, or as a shared or remote engine |
| **How your code connects** | Job workers over gRPC or REST | Java code inside the engine, or external tasks over REST | Java code inside the engine, or external tasks over REST |
| **Expressions** | FEEL | JUEL by default in BPMN, FEEL in DMN | JUEL by default in BPMN, FEEL in DMN |
| **Storage and scaling** | rqlite, built in, split into replicated partitions | One shared relational database, with more engine nodes for scale | One shared relational database, with more engine nodes for scale |
| **Web apps** | Community ZenBPM UI | Cockpit, Tasklist and Admin | Its own web client since 2.0, with Tasklist, Cockpit and Admin |

## Why the forks are the shortest path

Operaton and CIB seven continue the Camunda 7 Community Edition, so they keep your existing models, Java code and database. Like Camunda 7, both are Java engines: you usually embed them in a Java or Spring application, call Java code from the process, write BPMN expressions in JUEL by default and DMN logic in FEEL, and keep state in a relational database.

- **Operaton** is a community project with no single owning company and no commercial edition. Operaton 1.0 is compatible with Camunda 7.24, and several companies offer paid support for it.
- **CIB seven** is developed by CIB. Besides the open-source version, CIB sells editions with long-term support and security patches. Since version 2.0 it has its own web client, and the old Camunda web applications are deprecated.

## How ZenBPM differs

ZenBPM is not a Camunda 7 fork and shares no code with it. It runs as a separate server instead of inside your application, your code runs in external job workers instead of Java delegates, and expressions use FEEL throughout. It keeps its state in rqlite, which it runs itself, so there's no separate database to operate, and it scales by splitting data into replicated partitions ([cluster](/reference/cluster)). The flip side is that moving a Camunda 7 application to ZenBPM is real work, much like moving it to Camunda 8.

## Which to choose

Choose Operaton or CIB seven to keep a Camunda 7 application running with little change: Operaton if you want a community project, CIB seven if you want a vendor with long-term support editions. Choose ZenBPM for new work, or when you are moving to the external-worker model anyway. [Where ZenBPM fits, and where it doesn't yet](/compare#where-zenbpm-fits-and-where-it-doesnt-yet) lists what ZenBPM doesn't do yet.

## Moving from Camunda 7 to ZenBPM

What carries over:

- BPMN diagrams, as far as ZenBPM supports their elements ([supported elements](/reference/bpmn/supported-elements/))
- DMN 1.3 decisions written in FEEL, except decision services, which ZenBPM doesn't support ([DMN engine](/reference/dmn/dmn-engine)). Camunda 7 evaluates FEEL with the FEEL Scala engine and ZenBPM 1.10 with [feelin](https://github.com/nikku/feelin), so test the expressions you rely on.

What changes:

- **Service tasks** need a task definition, as in Camunda 8, in place of their `camunda:` settings, which ZenBPM doesn't read.
- **Java delegates** become job workers, written with the ZenBPM [Go or Java clients](/static/client-libraries). If your application already uses external tasks, it is closer to ZenBPM's model, and those workers move to the ZenBPM clients.
- **JUEL expressions** become FEEL.
- **Transactions** change if your application embeds Camunda 7: ZenBPM runs as a separate server, so the engine no longer takes part in your database transactions.
- **Task forms** move to your own UI. Monitoring and incident handling move from Cockpit to the ZenBPM UI and the REST API.
- **Running instances** can be recreated in ZenBPM at the step they had reached. The REST API can start a new process instance at chosen elements, with its variables, and modify a running one. Their history stays in Camunda 7 ([REST API](/static/openapi)).

## Keep your business code with VanillaBP

[VanillaBP](https://www.vanillabp.io) is built on the idea that your business code should outlive your workflow engine. It is an independent process API for Java applications on Spring Boot and Quarkus, with adapters for Camunda 7 and Camunda 8, and the [VanillaBP adapter for ZenBPM](https://github.com/pbinitiative/zenbpm-vanillabp-adapter/wiki) adds ZenBPM.

An application built on VanillaBP's Camunda 7 adapter keeps its business code when it moves to ZenBPM: it switches the adapter, and its models change as described above. VanillaBP also covers the change in transactions. Because ZenBPM is a remote engine, VanillaBP's two-phase start and transaction outbox apply, as they do for Camunda 8. If your application isn't on VanillaBP yet, moving its business code onto VanillaBP first decouples it from the engine, so a later move happens in the adapter and the models rather than in the business code.

## Sources

Checked on 9 December 2026.

- Camunda 7: [Camunda 7 Community End of Life clarification](https://forum.camunda.io/t/camunda-7-community-end-of-life-eol-clarification/60208), [Expression Language](https://docs.camunda.org/manual/latest/user-guide/process-engine/expression-language/), [Friendly Enough Expression Language](https://docs.camunda.org/manual/latest/user-guide/process-engine/expression-language/friendly-enough-expression-language/), [Expressions in the DMN Engine](https://docs.camunda.org/manual/latest/user-guide/dmn-engine/expressions-and-scripts/), [FEEL Engine](https://docs.camunda.org/manual/latest/user-guide/dmn-engine/feel/) and [Architecture Overview](https://docs.camunda.org/manual/latest/introduction/architecture/)
- Operaton: [operaton/operaton on GitHub](https://github.com/operaton/operaton); on paid support, WZ-IT's [Operaton, CIB seven and Fluxnova compared](https://wz-it.com/en/blog/camunda-7-end-of-life-operaton-cibseven-fluxnova-compared/)
- CIB seven: [CIB seven FAQ](https://cibseven.org/en/faq/), [CIB seven](https://cib.de/en/seven), [Web Applications](https://docs.cibseven.org/manual/latest/webapps/), [CIB seven 2.0.0 release notes](https://docs.cibseven.org/manual/latest/release-notes/release-notes-2.0.0-ce/) and [iX sees CIB seven as a Camunda alternative](https://www.cib.de/en/?p=132686)
- VanillaBP: [VanillaBP](https://www.vanillabp.io), [VanillaBP on GitHub](https://github.com/vanillabp) and the [VanillaBP adapter for ZenBPM](https://github.com/pbinitiative/zenbpm-vanillabp-adapter/wiki)
