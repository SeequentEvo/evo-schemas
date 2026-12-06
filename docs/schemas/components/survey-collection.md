---
seoTitle: survey-collection Component for Evo Schemas | Seequent Developer Portal
description: Review the survey collection component schema for Geoscience Objects, supporting consistent data structures and reliable Seequent Evo workflows.
---

import SchemaUri from '@theme/SchemaUri';
import FlatProperties from '../generated/flatmd/components/survey-collection-1.0.1.md';

# survey-collection

<SchemaUri uri="schema/components/survey-collection/1.0.1/survey-collection.schema.json" />

The `survey-collection` component groups survey data into a collection with a collection number, type,
identifier, and associated survey attributes.

Collections represent a logical grouping of measurements — for example, all data collected along a single
flight line or traverse.

**Used by:** [gravity](../objects/gravity-2.0.0.md), [magnetics](../objects/magnetics-2.0.0.md), [radiometric](../objects/radiometric-2.0.0.md).

**See also:** [survey-line](survey-line.md), [survey-attribute](survey-attribute.md).

## Properties

<FlatProperties />
