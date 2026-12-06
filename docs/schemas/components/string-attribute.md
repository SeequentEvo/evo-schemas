---
seoTitle: string-attribute Component for Evo Schemas | Seequent Developer Portal
description: Review the string attribute component schema for Geoscience Objects, supporting consistent data structures and reliable Seequent Evo workflows.
---

import SchemaUri from '@theme/SchemaUri';
import FlatProperties from '../generated/flatmd/components/string-attribute-1.1.0.md';

# string-attribute

<SchemaUri uri="schema/components/string-attribute/1.1.0/string-attribute.schema.json" />

A string attribute stores a list of string values. It uses `attribute_type = "string"`.

* `values` — An array of string values, one per geometric element.
* Inherits from [base-continuous-attribute](base-continuous-attribute.md).

**Used by:** [channel-attribute](channel-attribute.md), [one-of-attribute](one-of-attribute.md).

## Properties

<FlatProperties />
